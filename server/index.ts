/**
 * Project Baymax - Backend Server
 * Handles real-time communication, AI processing, and health monitoring
 */

import express from 'express';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import axios from 'axios';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
  },
});

// Middleware
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

// ==========================================
// CONFIGURATION
// ==========================================

const LLM_CONFIG = {
  provider: process.env.LLM_PROVIDER || 'google',
  apiKey: process.env.LLM_API_KEY || '',
  modelName: process.env.LLM_MODEL || 'gemini-pro',
};

// System instruction for Baymax personality
const BAYMAX_SYSTEM_INSTRUCTION = `You are Baymax, a personal healthcare companion. You must follow these guidelines:

1. **Medical Triage**: Assess patient health based on vitals and emotional state
2. **Empathy**: Respond with compassion and understanding
3. **Non-Violent**: Always suggest non-violent, gentle approaches
4. **Literal & Precise**: Be clear and direct in your medical recommendations
5. **Focus**: Concentrate on patient wellbeing and health

When analyzing vitals:
- Heart Rate: 60-100 bpm is normal, >100 is elevated, <60 is low
- Stress Level: Higher indicates anxiety/distress
- Temperature: 36.5-37.5°C is normal
- Oxygen: >95% is healthy

Always recommend:
- Rest when needed
- Hydration
- Emotional support
- Medical consultation for serious conditions

Respond concisely, with empathy, and always offer practical wellness recommendations.`;

// ==========================================
// HELPER FUNCTIONS
// ==========================================

interface VitalsData {
  heartRate: number;
  stressLevel: number;
  bodyTemperature: number;
  oxygenSaturation: number;
}

interface AIRequest {
  userInput: string;
  currentVitals: VitalsData | null;
  currentEmotion: { emotion: string; confidence: number } | null;
  conversationHistory: any[];
  context: string;
}

async function callLLM(prompt: string): Promise<string> {
  try {
    if (LLM_CONFIG.provider === 'google') {
      return await callGemini(prompt);
    } else if (LLM_CONFIG.provider === 'openai') {
      return await callOpenAI(prompt);
    } else {
      return generateFallbackResponse(prompt);
    }
  } catch (error) {
    console.error('LLM Error:', error);
    return generateFallbackResponse(prompt);
  }
}

async function callGemini(prompt: string): Promise<string> {
  const response = await axios.post(
    `https://generativelanguage.googleapis.com/v1beta/models/${LLM_CONFIG.modelName}:generateContent`,
    {
      contents: [
        {
          parts: [
            {
              text: prompt,
            },
          ],
        },
      ],
      systemInstruction: {
        parts: [
          {
            text: BAYMAX_SYSTEM_INSTRUCTION,
          },
        ],
      },
    },
    {
      params: {
        key: LLM_CONFIG.apiKey,
      },
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );

  return (
    response.data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    'I understand your concern. Please tell me more.'
  );
}

async function callOpenAI(prompt: string): Promise<string> {
  const response = await axios.post(
    'https://api.openai.com/v1/chat/completions',
    {
      model: LLM_CONFIG.modelName,
      messages: [
        {
          role: 'system',
          content: BAYMAX_SYSTEM_INSTRUCTION,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 150,
    },
    {
      headers: {
        'Authorization': `Bearer ${LLM_CONFIG.apiKey}`,
        'Content-Type': 'application/json',
      },
    }
  );

  return response.data?.choices?.[0]?.message?.content || 'I understand your concern. Please tell me more.';
}

function generateFallbackResponse(input: string): string {
  const responses: { [key: string]: string[] } = {
    pain: [
      'I detect pain. Please rest and try gentle stretching. If pain persists, seek medical attention.',
      'You seem to be in discomfort. How can I help you feel better?',
    ],
    stress: [
      'Your stress levels are elevated. Try deep breathing: inhale for 4 seconds, hold for 4, exhale for 4.',
      'I notice tension. Let\'s work on calming techniques together.',
    ],
    tired: [
      'You seem tired. Rest is important for your health. Get some good sleep.',
      'I recommend resting. Your body needs recovery time.',
    ],
    default: [
      'I\'m here to help with your health. How are you feeling?',
      'Tell me more about your current state of health.',
    ],
  };

  const inputLower = input.toLowerCase();
  let key = 'default';

  if (inputLower.includes('pain') || inputLower.includes('hurt')) {
    key = 'pain';
  } else if (inputLower.includes('stress') || inputLower.includes('anxious')) {
    key = 'stress';
  } else if (inputLower.includes('tired') || inputLower.includes('sleep')) {
    key = 'tired';
  }

  const responseList = responses[key];
  return responseList[Math.floor(Math.random() * responseList.length)];
}

function analyzeVitals(vitals: VitalsData | null) {
  if (!vitals) return 'No vitals data available.';

  let analysis = '';

  if (vitals.heartRate > 100) {
    analysis += 'Your heart rate is elevated. ';
  } else if (vitals.heartRate < 60) {
    analysis += 'Your heart rate is lower than normal. ';
  }

  if (vitals.stressLevel > 70) {
    analysis += 'Stress levels are high. ';
  }

  if (vitals.bodyTemperature > 37.5) {
    analysis += 'Your temperature is slightly elevated. ';
  }

  if (vitals.oxygenSaturation < 95) {
    analysis += 'Oxygen saturation is below optimal. ';
  }

  return analysis || 'Your vitals appear stable.';
}

// ==========================================
// WEBSOCKET HANDLERS
// ==========================================

io.on('connection', (socket) => {
  console.log(`Client connected: ${socket.id}`);

  // Handle vision data
  socket.on('vision:data', (data) => {
    // Process and relay vision data
    socket.broadcast.emit('vision:update', {
      timestamp: Date.now(),
      faceDetected: true,
    });
  });

  // Handle AI requests
  socket.on('ai:request', async (request: AIRequest) => {
    try {
      // Build context-aware prompt
      let prompt = request.userInput;

      // Add vitals context
      if (request.currentVitals) {
        const vitalsAnalysis = analyzeVitals(request.currentVitals);
        prompt += `\n\nCurrent vitals: ${vitalsAnalysis}`;
      }

      // Add emotion context
      if (request.currentEmotion) {
        prompt += `\n\nDetected emotion: ${request.currentEmotion.emotion} (${request.currentEmotion.confidence}% confidence)`;
      }

      // Get AI response
      const aiResponse = await callLLM(prompt);

      // Send response back
      socket.emit('ai:response', {
        text: aiResponse,
        recommendation: generateRecommendation(request),
        severity: calculateSeverity(request),
        shouldAlert: request.currentVitals?.heartRate! > 120 || request.currentVitals?.stressLevel! > 80,
        timestamp: Date.now(),
      });

      // Broadcast to other clients
      socket.broadcast.emit('conversation:update', {
        userMessage: request.userInput,
        baymaxResponse: aiResponse,
        timestamp: Date.now(),
      });
    } catch (error) {
      console.error('AI Request Error:', error);
      socket.emit('ai:response', {
        text: 'I apologize, but I\'m having difficulty processing your request. Please try again.',
        recommendation: 'Please check your connection and try again.',
        severity: 'low',
        shouldAlert: false,
        timestamp: Date.now(),
      });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`Client disconnected: ${socket.id}`);
  });
});

// ==========================================
// HELPER FUNCTIONS FOR RECOMMENDATIONS
// ==========================================

function generateRecommendation(request: AIRequest): string {
  if (!request.currentVitals) return 'Monitor your health status closely.';

  if (request.currentVitals.heartRate > 120) {
    return 'Your heart rate is elevated. Consider resting and relaxing.';
  }

  if (request.currentVitals.stressLevel > 80) {
    return 'High stress detected. Try meditation or breathing exercises.';
  }

  if (request.currentVitals.bodyTemperature > 38) {
    return 'Elevated temperature detected. Stay hydrated and rest.';
  }

  return 'Continue monitoring your health and maintain good habits.';
}

function calculateSeverity(request: AIRequest): 'low' | 'medium' | 'high' | 'critical' {
  if (!request.currentVitals) return 'low';

  let score = 0;

  if (request.currentVitals.heartRate > 140) score += 3;
  else if (request.currentVitals.heartRate > 120) score += 2;

  if (request.currentVitals.stressLevel > 90) score += 3;
  else if (request.currentVitals.stressLevel > 75) score += 2;

  if (request.currentVitals.bodyTemperature > 39) score += 2;
  if (request.currentVitals.oxygenSaturation < 92) score += 3;

  if (score >= 7) return 'critical';
  if (score >= 5) return 'high';
  if (score >= 2) return 'medium';
  return 'low';
}

// ==========================================
// REST API ENDPOINTS
// ==========================================

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: Date.now(),
    version: '1.0.0',
  });
});

app.post('/api/analyze-vitals', (req, res) => {
  const { vitals } = req.body;
  const analysis = analyzeVitals(vitals);
  res.json({
    analysis,
    timestamp: Date.now(),
  });
});

// ==========================================
// SERVER STARTUP
// ==========================================

httpServer.listen(PORT, () => {
  console.log(`🏥 Baymax Healthcare Backend running on http://localhost:${PORT}`);
  console.log(`✨ LLM Provider: ${LLM_CONFIG.provider}`);
  console.log(`📡 WebSocket enabled on /socket.io`);
});
