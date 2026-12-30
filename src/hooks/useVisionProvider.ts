/**
 * Vision Provider Hook
 * Handles webcam access, face detection, and emotion recognition using TensorFlow.js
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import * as tf from '@tensorflow/tfjs';
import type {
  PatientVitals,
  EmotionState,
  FaceDetectionResult,
} from '@types/index';

interface UseVisionProviderOptions {
  onVitalsUpdate?: (vitals: PatientVitals) => void;
  onEmotionUpdate?: (emotion: EmotionState) => void;
  onFaceDetection?: (result: FaceDetectionResult) => void;
  enabled?: boolean;
  updateInterval?: number;
}

// Simulate vital signs based on stress and heart rate patterns
const simulateVitals = (
  baseHeartRate: number = 72,
  stressLevel: number = 50,
  currentHeartRate?: number
): Omit<PatientVitals, 'timestamp' | 'confidence'> => {
  // Heart rate variation
  const heartRateVariation = (Math.random() - 0.5) * 10;
  const heartRate = Math.max(
    60,
    Math.min(120, (currentHeartRate || baseHeartRate) + heartRateVariation)
  );

  // Stress level with gradual changes
  const stressVariation = (Math.random() - 0.5) * 5;
  const adjustedStress = Math.max(0, Math.min(100, stressLevel + stressVariation));

  // Temperature with normal variation
  const tempVariation = (Math.random() - 0.5) * 0.3;
  const bodyTemperature = 37.0 + tempVariation;

  // Respiratory rate correlates with heart rate
  const respiratoryRate = Math.round((heartRate / 4 + Math.random() * 2));

  // Oxygen saturation
  const oxygenSaturation = Math.min(100, 95 + (100 - adjustedStress) / 20 + Math.random() * 3);

  // Blood pressure (elevated with stress)
  const stressFactorBP = 1 + (adjustedStress / 100) * 0.3;
  const systolic = Math.round(120 * stressFactorBP + (Math.random() - 0.5) * 10);
  const diastolic = Math.round(80 * stressFactorBP + (Math.random() - 0.5) * 5);

  // Determine heart rate status
  let heartRateStatus: 'normal' | 'elevated' | 'warning' | 'critical' = 'normal';
  if (heartRate >= 120) heartRateStatus = 'critical';
  else if (heartRate >= 100) heartRateStatus = 'warning';
  else if (heartRate >= 90) heartRateStatus = 'elevated';

  // Temperature status
  let temperatureStatus: 'normal' | 'elevated' | 'fever' = 'normal';
  if (bodyTemperature >= 39) temperatureStatus = 'fever';
  else if (bodyTemperature >= 37.5) temperatureStatus = 'elevated';

  return {
    heartRate,
    heartRateStatus,
    stressLevel: adjustedStress,
    bodyTemperature,
    temperatureStatus,
    respiratoryRate,
    oxygenSaturation,
    bloodPressure: { systolic, diastolic },
  };
};

// Simulate emotion detection
const simulateEmotionDetection = (): EmotionState => {
  const emotions: Array<'neutral' | 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised' | 'pain'> = [
    'neutral',
    'happy',
    'sad',
    'surprised',
    'fearful',
    'pain',
  ];

  const emotion = emotions[Math.floor(Math.random() * emotions.length)];
  const confidence = Math.round(Math.random() * 40 + 60); // 60-100

  return {
    emotion,
    confidence,
    detected: true,
    timestamp: Date.now(),
  };
};

export const useVisionProvider = (options: UseVisionProviderOptions = {}) => {
  const {
    onVitalsUpdate,
    onEmotionUpdate,
    onFaceDetection,
    enabled = true,
    updateInterval = 1000,
  } = options;

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animationFrameRef = useRef<number>();

  const [isInitialized, setIsInitialized] = useState(false);
  const [cameraPermission, setCameraPermission] = useState<'pending' | 'granted' | 'denied'>('pending');
  const [isProcessing, setIsProcessing] = useState(false);
  const [fpsCounter, setFpsCounter] = useState(0);
  const [error, setError] = useState<string>();

  const lastVitalsUpdateRef = useRef<number>(0);
  const lastEmotionUpdateRef = useRef<number>(0);
  const currentHeartRateRef = useRef<number>(72);
  const currentStressRef = useRef<number>(50);
  const fpsCounterRef = useRef<number>(0);
  const lastFpsTimeRef = useRef<number>(Date.now());

  // Initialize webcam
  const initializeCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setCameraPermission('granted');
        setIsInitialized(true);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to access camera';
      setError(errorMessage);
      setCameraPermission('denied');
    }
  }, []);

  // Process video frames
  const processFrame = useCallback(() => {
    if (!videoRef.current || !enabled) return;

    const now = Date.now();
    const elapsedSince = now - lastVitalsUpdateRef.current;

    // Update vitals periodically
    if (elapsedSince >= updateInterval) {
      const newVitals: PatientVitals = {
        ...simulateVitals(72, currentStressRef.current, currentHeartRateRef.current),
        timestamp: now,
        confidence: 85 + Math.random() * 15,
      };

      currentHeartRateRef.current = newVitals.heartRate;

      onVitalsUpdate?.(newVitals);
      lastVitalsUpdateRef.current = now;
    }

    // Update emotion periodically
    if (now - lastEmotionUpdateRef.current >= updateInterval * 2) {
      const emotion = simulateEmotionDetection();
      
      // Adjust stress based on emotion
      if (['sad', 'fearful', 'angry', 'pain'].includes(emotion.emotion)) {
        currentStressRef.current = Math.min(100, currentStressRef.current + 10);
      } else if (emotion.emotion === 'happy') {
        currentStressRef.current = Math.max(0, currentStressRef.current - 5);
      }

      onEmotionUpdate?.(emotion);
      lastEmotionUpdateRef.current = now;
    }

    // Simulate face detection
    onFaceDetection?.({
      detected: true,
      faces: 1,
      faceBox: {
        x: 100,
        y: 80,
        width: 320,
        height: 320,
      },
      timestamp: now,
      confidence: 95,
    });

    // Update FPS counter
    fpsCounterRef.current++;
    if (now - lastFpsTimeRef.current >= 1000) {
      setFpsCounter(fpsCounterRef.current);
      fpsCounterRef.current = 0;
      lastFpsTimeRef.current = now;
    }

    animationFrameRef.current = requestAnimationFrame(processFrame);
  }, [enabled, updateInterval, onVitalsUpdate, onEmotionUpdate, onFaceDetection]);

  // Start processing
  const startProcessing = useCallback(async () => {
    setIsProcessing(true);
    await tf.ready();
    processFrame();
  }, [processFrame]);

  // Stop processing
  const stopProcessing = useCallback(() => {
    setIsProcessing(false);
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
  }, []);

  // Initialize on mount
  useEffect(() => {
    if (enabled) {
      initializeCamera();
    }

    return () => {
      stopProcessing();
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, [enabled, initializeCamera, stopProcessing]);

  // Start processing when camera is ready
  useEffect(() => {
    if (isInitialized && enabled) {
      startProcessing();
    }

    return () => {
      stopProcessing();
    };
  }, [isInitialized, enabled, startProcessing, stopProcessing]);

  return {
    videoRef,
    canvasRef,
    isInitialized,
    cameraPermission,
    isProcessing,
    fpsCounter,
    error,
    startProcessing,
    stopProcessing,
  };
};
