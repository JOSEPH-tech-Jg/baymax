/**
 * WebSocket Communication Hook
 * Manages real-time communication with the backend
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';
import type {
  SocketMessage,
  VisionData,
  AIRequest,
  AIResponse,
  PatientVitals,
  EmotionState,
} from '@types/index';

interface UseWebSocketOptions {
  url?: string;
  autoConnect?: boolean;
  onVitalsUpdate?: (vitals: PatientVitals) => void;
  onAIResponse?: (response: AIResponse) => void;
  onError?: (error: string) => void;
}

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
  const {
    url = import.meta.env.VITE_WS_URL || 'http://localhost:3001',
    autoConnect = true,
    onVitalsUpdate,
    onAIResponse,
    onError,
  } = options;

  const socketRef = useRef<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionError, setConnectionError] = useState<string>();

  // Initialize WebSocket connection
  const connect = useCallback(() => {
    try {
      const socket = io(url, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
      });

      socket.on('connect', () => {
        setIsConnected(true);
        setConnectionError(undefined);
      });

      socket.on('disconnect', () => {
        setIsConnected(false);
      });

      socket.on('error', (error: any) => {
        const errorMsg = error?.message || 'WebSocket error';
        setConnectionError(errorMsg);
        onError?.(errorMsg);
      });

      socket.on('vitals:update', (data: PatientVitals) => {
        onVitalsUpdate?.(data);
      });

      socket.on('ai:response', (data: AIResponse) => {
        onAIResponse?.(data);
      });

      socketRef.current = socket;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to connect';
      setConnectionError(errorMsg);
      onError?.(errorMsg);
    }
  }, [url, onVitalsUpdate, onAIResponse, onError]);

  // Disconnect
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.disconnect();
      setIsConnected(false);
    }
  }, []);

  // Send vision data
  const sendVisionData = useCallback((data: VisionData) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('vision:data', data);
    }
  }, []);

  // Send AI request
  const sendAIRequest = useCallback((request: AIRequest) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('ai:request', request);
    }
  }, []);

  // Send custom message
  const sendMessage = useCallback(<T,>(type: string, payload: T) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(type, payload);
    }
  }, []);

  // Initialize connection
  useEffect(() => {
    if (autoConnect) {
      connect();
    }

    return () => {
      disconnect();
    };
  }, [autoConnect, connect, disconnect]);

  return {
    isConnected,
    connectionError,
    connect,
    disconnect,
    sendVisionData,
    sendAIRequest,
    sendMessage,
  };
};
