import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  VisionProvider,
  VitalsCard,
  InterventionAlert,
  BaymaxChat,
  VitalsChart,
  StatusBar,
} from '@components/index';
import { useCareProtocol } from '@store/careProtocol';
import { useDashboardStore } from '@store/dashboardStore';
import { useVisionProvider } from '@hooks/useVisionProvider';
import { useWebSocket } from '@hooks/useWebSocket';
import { useSpeech } from '@hooks/useSpeech';
import type {
  PatientVitals,
  EmotionState,
  FaceDetectionResult,
  BaymaxConversation,
  HealthcareIntervention,
} from '@types/index';
import './App.css';

/**
 * Main App Component
 * Project Baymax - Personal Healthcare Companion Dashboard
 */
function App() {
  // Store subscriptions
  const careProtocol = useCareProtocol();
  const dashboardStore = useDashboardStore();

  // Vision provider
  const visionProvider = useVisionProvider({
    enabled: true,
    updateInterval: 1000,
    onVitalsUpdate: (vitals: PatientVitals) => {
      careProtocol.setCurrentVitals(vitals);
      dashboardStore.updateVitals(vitals);
    },
    onEmotionUpdate: (emotion: EmotionState) => {
      careProtocol.setCurrentEmotion(emotion);
      dashboardStore.updateEmotion(emotion);
      
      // Trigger intervention if needed
      if (careProtocol.shouldTriggerIntervention(
        dashboardStore.vitals!,
        emotion
      )) {
        const intervention: HealthcareIntervention = {
          id: `int-${Date.now()}`,
          type: emotion.emotion === 'pain' ? 'emergency' : 'alert',
          severity: emotion.emotion === 'pain' ? 'critical' : 'high',
          message: `I detect you're feeling ${emotion.emotion}. How can I help?`,
          emotionalTrigger: emotion.emotion,
          timestamp: Date.now(),
          responded: false,
        };
        careProtocol.addIntervention(intervention);
        dashboardStore.addIntervention(intervention);
      }
    },
    onFaceDetection: (result: FaceDetectionResult) => {
      if (!result.detected && careProtocol.state !== 'idle') {
        careProtocol.setState('scanning');
      }
    },
  });

  // WebSocket communication
  const websocket = useWebSocket({
    url: import.meta.env.VITE_WS_URL || 'http://localhost:3001',
    autoConnect: true,
    onVitalsUpdate: (vitals: PatientVitals) => {
      dashboardStore.updateVitals(vitals);
    },
    onError: (error: string) => {
      console.error('WebSocket error:', error);
    },
  });

  // Speech interaction
  const speech = useSpeech({
    language: 'en-US',
    enabled: true,
    onRecognized: (input) => {
      handleUserMessage(input.text);
    },
    onError: (error: string) => {
      console.error('Speech error:', error);
    },
  });

  const [isInitialized, setIsInitialized] = useState(false);
  const [conversationHistory, setConversationHistory] = useState<BaymaxConversation[]>([]);

  // Initialize system
  useEffect(() => {
    if (visionProvider.isInitialized && websocket.isConnected) {
      careProtocol.initialize();
      dashboardStore.setConnected(true);
      setIsInitialized(true);
    }
  }, [visionProvider.isInitialized, websocket.isConnected]);

  // Handle user messages
  const handleUserMessage = useCallback(
    (userMessage: string) => {
      // Send to backend for AI processing
      websocket.sendAIRequest({
        userInput: userMessage,
        currentVitals: dashboardStore.vitals,
        currentEmotion: dashboardStore.emotion,
        conversationHistory: conversationHistory.slice(-5), // Last 5 messages for context
        context: 'medical_triage',
      });

      // Add to UI immediately
      const conversation: BaymaxConversation = {
        id: `conv-${Date.now()}`,
        userMessage,
        baymaxResponse: '...processing...', // Placeholder
        emotion: dashboardStore.emotion,
        vitals: dashboardStore.vitals,
        timestamp: Date.now(),
        type: 'query',
      };

      setConversationHistory((prev) => [conversation, ...prev]);
      dashboardStore.addConversation(conversation);

      // Speak the message if enabled
      speech.speak(`You said: ${userMessage}`);
    },
    [websocket, dashboardStore, conversationHistory, speech]
  );

  // Handle interventions
  const handleRespondToIntervention = useCallback((interventionId: string) => {
    careProtocol.respondToIntervention(interventionId);
    dashboardStore.respondToIntervention(interventionId);
    
    const intervention = dashboardStore.interventions.find((iv) => iv.id === interventionId);
    if (intervention) {
      speech.speak(`Understood. I will monitor your ${intervention.emotionalTrigger || 'condition'} closely.`);
    }
  }, [careProtocol, dashboardStore, speech]);

  const handleDismissIntervention = useCallback((interventionId: string) => {
    dashboardStore.respondToIntervention(interventionId);
  }, [dashboardStore]);

  if (!isInitialized) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.2] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="text-6xl mb-4"
          >
            ❤️
          </motion.div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Project Baymax</h1>
          <p className="text-gray-600">Initializing Healthcare Companion...</p>
          <div className="mt-4 flex gap-2 justify-center">
            <div
              className={`w-3 h-3 rounded-full ${
                visionProvider.isInitialized ? 'bg-green-500' : 'bg-gray-300'
              }`}
            />
            <div
              className={`w-3 h-3 rounded-full ${
                websocket.isConnected ? 'bg-green-500' : 'bg-gray-300'
              }`}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Status Bar */}
      <StatusBar
        careProtocol={careProtocol}
        isConnected={websocket.isConnected}
        fpsCounter={visionProvider.fpsCounter}
      />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ staggerChildren: 0.1 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          {/* Left Column: Vision & Chart */}
          <motion.div className="lg:col-span-2 space-y-6">
            {/* Camera Feed with Scanning Overlay */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-lg shadow-lg overflow-hidden border-2 border-blue-200"
            >
              <div className="aspect-video">
                <VisionProvider
                  isScanning={careProtocol.isActive}
                  videoRef={visionProvider.videoRef}
                  vitals={dashboardStore.vitals}
                  emotion={dashboardStore.emotion}
                />
              </div>
            </motion.div>

            {/* Vitals Chart */}
            <VitalsChart
              trend={dashboardStore.vitalsTrend}
              timeWindow={60000}
            />
          </motion.div>

          {/* Right Column: Vitals & Chat */}
          <motion.div className="space-y-6">
            {/* Vitals Card */}
            <VitalsCard
              vitals={dashboardStore.vitals}
              emotion={dashboardStore.emotion}
            />

            {/* Baymax Chat */}
            <BaymaxChat
              conversations={conversationHistory}
              isListening={speech.isListening}
              isSpeaking={speech.isSpeaking}
              onSendMessage={handleUserMessage}
              onStartListening={speech.startListening}
              onStopListening={speech.stopListening}
            />
          </motion.div>
        </motion.div>

        {/* Active Interventions */}
        <AnimatePresence>
          {dashboardStore.interventions.filter((iv) => !iv.responded).length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {dashboardStore.interventions
                .filter((iv) => !iv.responded)
                .slice(0, 3)
                .map((intervention) => (
                  <InterventionAlert
                    key={intervention.id}
                    intervention={intervention}
                    onRespond={() => handleRespondToIntervention(intervention.id)}
                    onDismiss={() => handleDismissIntervention(intervention.id)}
                  />
                ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 text-center text-gray-600 text-sm"
        >
          <p>Project Baymax - Healthcare Companion v1.0</p>
          <p className="text-xs text-gray-400">
            {careProtocol.isActive ? '✓ System Active' : 'System Standby'} | Confidence:{' '}
            {dashboardStore.vitals?.confidence.toFixed(0) || '0'}%
          </p>
        </motion.div>
      </div>
    </div>
  );
}

export default App;

      <section id="center">
        <div className="hero">
          <img src={heroImg} className="base" width="170" height="179" alt="" />
          <img src={reactLogo} className="framework" alt="React logo" />
          <img src={viteLogo} className="vite" alt="Vite logo" />
        </div>
        <div>
          <h1>Get started</h1>
          <p>
            Edit <code>src/App.jsx</code> and save to test <code>HMR</code>
          </p>
        </div>
        <button
          className="counter"
          onClick={() => setCount((count) => count + 1)}
        >
          Count is {count}
        </button>
      </section>

      <div className="ticks"></div>

      <section id="next-steps">
        <div id="docs">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#documentation-icon"></use>
          </svg>
          <h2>Documentation</h2>
          <p>Your questions, answered</p>
          <ul>
            <li>
              <a href="https://vite.dev/" target="_blank">
                <img className="logo" src={viteLogo} alt="" />
                Explore Vite
              </a>
            </li>
            <li>
              <a href="https://react.dev/" target="_blank">
                <img className="button-icon" src={reactLogo} alt="" />
                Learn more
              </a>
            </li>
          </ul>
        </div>
        <div id="social">
          <svg className="icon" role="presentation" aria-hidden="true">
            <use href="/icons.svg#social-icon"></use>
          </svg>
          <h2>Connect with us</h2>
          <p>Join the Vite community</p>
          <ul>
            <li>
              <a href="https://github.com/vitejs/vite" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#github-icon"></use>
                </svg>
                GitHub
              </a>
            </li>
            <li>
              <a href="https://chat.vite.dev/" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#discord-icon"></use>
                </svg>
                Discord
              </a>
            </li>
            <li>
              <a href="https://x.com/vite_js" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#x-icon"></use>
                </svg>
                X.com
              </a>
            </li>
            <li>
              <a href="https://bsky.app/profile/vite.dev" target="_blank">
                <svg
                  className="button-icon"
                  role="presentation"
                  aria-hidden="true"
                >
                  <use href="/icons.svg#bluesky-icon"></use>
                </svg>
                Bluesky
              </a>
            </li>
          </ul>
        </div>
      </section>

      <div className="ticks"></div>
      <section id="spacer"></section>
    </>
  )
}

export default App
