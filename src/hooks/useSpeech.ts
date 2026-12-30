/**
 * Speech Recognition and Synthesis Hook
 * Enables hands-free interaction with Baymax via speech
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import type { SpeechInput, SpeechOutput } from '@types/index';

interface UseSpeechOptions {
  language?: string;
  voiceId?: string;
  onRecognized?: (input: SpeechInput) => void;
  onError?: (error: string) => void;
  enabled?: boolean;
}

export const useSpeech = (options: UseSpeechOptions = {}) => {
  const {
    language = 'en-US',
    voiceId = 'default',
    onRecognized,
    onError,
    enabled = true,
  } = options;

  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesisUtterance | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string>();

  // Initialize Speech Recognition API
  useEffect(() => {
    if (!enabled) return;

    const SpeechRecognition = window.webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (!SpeechRecognition) {
      const errorMsg = 'Speech Recognition API not supported';
      setError(errorMsg);
      onError?.(errorMsg);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = language;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
      setError(undefined);
    };

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }

      if (finalTranscript) {
        const input: SpeechInput = {
          text: finalTranscript,
          language,
          confidence: event.results[event.results.length - 1][0].confidence,
        };
        onRecognized?.(input);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event: any) => {
      const errorMsg = `Speech recognition error: ${event.error}`;
      setError(errorMsg);
      onError?.(errorMsg);
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, [language, enabled, onRecognized, onError]);

  // Start listening
  const startListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
  }, []);

  // Stop listening
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  // Text to Speech
  const speak = useCallback((text: string, options: Partial<SpeechOutput> = {}) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = options.rate || 1;
    utterance.pitch = options.pitch || 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
    };

    utterance.onerror = (event) => {
      const errorMsg = `Speech synthesis error: ${event.error}`;
      setError(errorMsg);
      onError?.(errorMsg);
      setIsSpeaking(false);
    };

    // Get available voices
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      // Try to select a female voice for Baymax (more empathetic)
      const femaleVoice = voices.find(
        (v) => v.name.includes('Female') || v.name.includes('female')
      ) || voices[0];
      utterance.voice = femaleVoice;
    }

    synthRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [language, onError]);

  // Cancel speech
  const cancelSpeech = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, []);

  return {
    isListening,
    isSpeaking,
    error,
    startListening,
    stopListening,
    speak,
    cancelSpeech,
  };
};
