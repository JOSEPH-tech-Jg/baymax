# 🏥 Project Baymax - Personal Healthcare Companion Dashboard

A real-time personal healthcare companion dashboard inspired by Baymax from Disney's Big Hero 6. This system uses advanced AI, real-time vision processing, and WebSocket communication to provide empathetic health monitoring and support.

## 📋 Table of Contents

1. [Overview](#overview)
2. [Architecture](#architecture)
3. [Features](#features)
4. [Technical Stack](#technical-stack)
5. [Installation & Setup](#installation--setup)
6. [Environment Configuration](#environment-configuration)
7. [Running the Application](#running-the-application)
8. [Project Structure](#project-structure)
9. [Core Components](#core-components)
10. [API Documentation](#api-documentation)
11. [Performance Optimization](#performance-optimization)

---

## 🎯 Overview

Project Baymax is a sophisticated healthcare companion system that:

- **Monitors Vitals**: Tracks heart rate, stress level, body temperature, oxygen saturation, blood pressure, and respiratory rate
- **Detects Emotions**: Uses AI-powered emotion recognition from facial analysis
- **Provides Support**: Offers real-time healthcare interventions and emotional support through AI conversation
- **Manages State**: Implements a Care Protocol state machine that remains active until patient satisfaction is confirmed
- **Communicates**: Supports hands-free interaction through Speech-to-Text and Text-to-Speech capabilities
- **Visualizes Data**: Displays real-time vital sign trends with interactive charts

### Target Device
- **ThinkPad T480s**: Intel i7-8650U, 16GB RAM
- **Performance Optimized**: Uses WebGL acceleration for TensorFlow.js models
- **HMR Support**: Vite provides instant hot module replacement during development

---

## 🏗️ Architecture

### System Layers

```
┌─────────────────────────────────────────────────────┐
│                     Frontend (React)                 │
│  - Vision Provider Component                         │
│  - Vital Signs Dashboard                             │
│  - Emotion Recognition UI                            │
│  - Baymax Chat Interface                             │
└──────────────────────┬──────────────────────────────┘
                       │
        ┌──────────────┴──────────────┐
        │   WebSocket (Socket.io)     │
        │   Low-Latency Updates        │
        └──────────────┬──────────────┘
                       │
┌──────────────────────v──────────────────────────────┐
│                  Backend (Node.js/Express)          │
│  - WebSocket Server (Socket.io)                      │
│  - LLM Integration (Gemini/OpenAI)                  │
│  - Vitals Analysis Engine                            │
│  - Conversation Management                           │
└─────────────────────────────────────────────────────┘
```

### Data Flow

1. **Vision Capture**: Webcam → TensorFlow.js (Face Detection)
2. **Emotion Analysis**: Face Detection → Emotion Recognition
3. **Vitals Simulation**: Real-time vital signs generation
4. **State Management**: Zustand stores → React components
5. **AI Processing**: WebSocket → Backend → LLM API
6. **Response**: LLM → Backend → Frontend → UI Update

---

## ✨ Features

### 1. Core Logic & State Management
- **Care Protocol State Machine**: 
  - States: `idle`, `scanning`, `analyzing`, `intervention`, `monitoring`, `alert`, `recovery`
  - Remains active until patient satisfaction flag is toggled
  - Risk level assessment: `low`, `medium`, `high`, `critical`

- **Vital Signs Interface** (`PatientVitals`):
  - Heart Rate (bpm)
  - Stress Level (0-100%)
  - Body Temperature (°C)
  - Respiratory Rate (rpm)
  - Oxygen Saturation (%)
  - Blood Pressure (mmHg)
  - Measurement Confidence (%)

### 2. Real-Time Vision Integration
- **TensorFlow.js Integration**:
  - Face detection
  - Emotion recognition
  - Real-time processing

- **Emotion Detection**:
  - Supported emotions: neutral, happy, sad, angry, fearful, disgusted, surprised, pain
  - Confidence scoring
  - Triggers healthcare interventions

- **Visual Feedback**:
  - Baymax-style scanning overlay
  - Real-time emotion display
  - Vital sign indicators

### 3. Behavioral Engine (The "Green Chip")
- **Baymax AI Personality**:
  - Literal, empathetic, non-violent
  - Medical triage focused
  - Practical wellness recommendations

- **LLM Integration**:
  - Supports Google Gemini and OpenAI APIs
  - System instruction-based personality
  - Context-aware responses

- **Speech Capabilities**:
  - Speech-to-Text recognition
  - Text-to-Speech synthesis
  - Hands-free interaction

### 4. Dashboard UI (React + Tailwind CSS)
- **Aesthetic Medical Design**:
  - Soft whites and blues color palette
  - Modern glassmorphism effects
  - Smooth Framer Motion animations

- **Components**:
  - Real-time scanning overlay
  - Live vital signs sidebar
  - Interactive charts (Recharts)
  - Intervention alerts
  - Chat interface
  - Status bar

### 5. Connection & Hardware Simulation
- **Socket.io Bridge**:
  - Real-time vision data transmission
  - AI request/response handling
  - Conversation updates

- **Simulation Engine**:
  - Realistic vital signs variation
  - Emotion detection simulation
  - Stress-based heart rate variation

---

## 🛠️ Technical Stack

### Frontend
- **Framework**: React 19.2 with TypeScript
- **Build Tool**: Vite 8.0 (optimized for i7-8650U)
- **Styling**: Tailwind CSS 4.2
- **Animation**: Framer Motion 10.16
- **State Management**: Zustand 4.4
- **Charts**: Recharts 2.10 + Chart.js 4.4
- **Vision**: TensorFlow.js 4.11 + Face Landmarks Detection
- **Real-Time**: Socket.io Client 4.7
- **HTTP**: Axios 1.6

### Backend
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express 4.18
- **Real-Time**: Socket.io 4.7
- **API Integration**: Axios 1.6
- **LLM Support**: Gemini API, OpenAI API

### Development
- **Language**: TypeScript 5.3
- **Linting**: ESLint 9.39
- **Package Manager**: npm
- **Task Runner**: Concurrently 8.2

---

## 📦 Installation & Setup

### Prerequisites
- Node.js 16+ (recommend Node 18+)
- npm or yarn
- Webcam (for vision processing)
- API key for LLM provider (Google Gemini or OpenAI)

### Step 1: Clone & Install Dependencies

```bash
# Navigate to project directory
cd "New folder (11)"

# Install dependencies
npm install
```

### Step 2: TensorFlow.js Models

TensorFlow.js models are loaded automatically from CDN. No manual installation required.

### Step 3: Environment Configuration

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your configuration
# See Environment Configuration section below
```

### Step 4: Verify Installation

```bash
# Check Node version
node --version  # Should be 16+

# Check npm version
npm --version

# Verify dependencies
npm list | head -20
```

---

## ⚙️ Environment Configuration

### Frontend Configuration

Create/update `.env` file in the root directory:

```env
# Backend WebSocket URL
VITE_WS_URL=http://localhost:3001
```

### Backend Configuration

Update `.env` file with backend settings:

```env
# Server Port
PORT=3001

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# LLM Provider Configuration
# Options: 'google' or 'openai'
LLM_PROVIDER=google

# LLM API Key
LLM_API_KEY=your_api_key_here

# (Optional) For OpenAI
# LLM_MODEL=gpt-4
```

### Getting API Keys

#### Google Gemini API
1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Click "Create API Key"
3. Copy the key to `.env` as `LLM_API_KEY`

#### OpenAI API
1. Go to [OpenAI Platform](https://platform.openai.com/api-keys)
2. Create new API key
3. Set `LLM_PROVIDER=openai` and copy key to `LLM_API_KEY`

---

## 🚀 Running the Application

### Development Mode (Recommended)

**Terminal 1 - Frontend**:
```bash
npm run dev
# Frontend runs at http://localhost:5173
```

**Terminal 2 - Backend**:
```bash
npm run server
# Backend runs at http://localhost:3001
```

Or run both concurrently:
```bash
npm run dev:all
# Both services start automatically
# Frontend: http://localhost:5173
# Backend: http://localhost:3001
```

### Production Build

```bash
# Build frontend
npm run build

# Start backend (from dist if needed)
npm run server

# Preview production build
npm run preview
```

---

## 📁 Project Structure

```
Project Baymax/
├── src/
│   ├── components/          # React Components
│   │   ├── VisionProvider.tsx       # Camera & scanning overlay
│   │   ├── VitalsCard.tsx           # Vital signs display
│   │   ├── InterventionAlert.tsx    # Alert component
│   │   ├── BaymaxChat.tsx           # Chat interface
│   │   ├── VitalsChart.tsx          # Trend charts
│   │   ├── StatusBar.tsx            # Status bar
│   │   └── index.ts                 # Component exports
│   │
│   ├── hooks/               # Custom React Hooks
│   │   ├── useVisionProvider.ts     # Vision & emotion detection
│   │   ├── useWebSocket.ts          # WebSocket communication
│   │   ├── useSpeech.ts             # Speech recognition & synthesis
│   │   └── index.ts                 # Hook exports
│   │
│   ├── store/               # State Management (Zustand)
│   │   ├── careProtocol.ts          # Care Protocol state machine
│   │   ├── dashboardStore.ts        # Dashboard state
│   │   └── index.ts                 # Store exports
│   │
│   ├── types/               # TypeScript Interfaces
│   │   └── index.ts                 # All type definitions
│   │
│   ├── utils/               # Utility Functions
│   │   └── (future utilities)
│   │
│   ├── App.tsx              # Main component
│   ├── App.css              # App styles
│   ├── main.jsx             # React entry point
│   ├── index.css            # Global styles
│   └── assets/              # Static assets
│
├── server/
│   ├── index.ts             # Express server & Socket.io
│   └── (future modules)
│
├── public/                  # Static public files
├── eslint.config.js         # ESLint configuration
├── vite.config.js           # Vite configuration
├── tsconfig.json            # TypeScript configuration
├── package.json             # Dependencies
├── .env                     # Environment variables
└── README.md                # This file
```

---

## 🎨 Core Components

### VisionProvider Component
Displays webcam feed with Baymax-style scanning overlay.

**Features**:
- Real-time video stream
- Animated scanning frame
- Emotion indicator
- Vital sign display
- Performance indicator (FPS)

### VitalsCard Component
Shows all vital signs with color-coded status indicators.

**Displays**:
- Heart rate with status
- Stress level
- Body temperature
- Oxygen saturation
- Blood pressure
- Respiratory rate
- Emotion state

### BaymaxChat Component
Conversation interface for hands-free interaction.

**Capabilities**:
- Text input with send button
- Speech recognition (🎤)
- Conversation history
- Speaking indicator
- Message clear button

### VitalsChart Component
Real-time trend visualization using Recharts.

**Shows**:
- Heart rate trend (red)
- Stress level trend (yellow)
- Temperature trend (orange)
- Oxygen saturation (blue)
- Time-based x-axis

### InterventionAlert Component
Displays healthcare alerts and recommendations.

**Alert Types**:
- Alert (blue) - Informational
- Emergency (red) - Critical
- Recommendation (yellow) - Wellness tips
- Wellness (green) - General advice

### StatusBar Component
System status and performance indicators.

**Displays**:
- Risk level with color coding
- Current state
- System uptime
- Connection status
- FPS counter

---

## 🔌 API Documentation

### WebSocket Events

#### Client → Server

```typescript
// Send vision data
socket.emit('vision:data', {
  vitals: PatientVitals,
  emotion: EmotionState,
  faceDetection: FaceDetectionResult,
  frameData?: string // base64
});

// Send AI request
socket.emit('ai:request', {
  userInput: string,
  currentVitals: PatientVitals | null,
  currentEmotion: EmotionState | null,
  conversationHistory: BaymaxConversation[],
  context: 'medical_triage' | 'emotional_support' | 'wellness_check' | 'emergency'
});
```

#### Server → Client

```typescript
// Receive AI response
socket.on('ai:response', (data: {
  text: string,
  recommendation: string,
  severity: 'low' | 'medium' | 'high' | 'critical',
  shouldAlert: boolean,
  timestamp: number
}));

// Receive vitals update
socket.on('vitals:update', (vitals: PatientVitals));

// Receive conversation update
socket.on('conversation:update', (data: {
  userMessage: string,
  baymaxResponse: string,
  timestamp: number
}));
```

### REST API Endpoints

```
GET /api/health
Response: { status: 'healthy', timestamp, version }

POST /api/analyze-vitals
Body: { vitals: PatientVitals }
Response: { analysis: string, timestamp }
```

---

## ⚡ Performance Optimization

### For ThinkPad T480s (i7-8650U)

1. **WebGL Acceleration**
   - TensorFlow.js uses WebGL by default
   - Processes on GPU when available
   - Falls back to CPU smoothly

2. **Vite Optimization**
   - Fast HMR for instant feedback
   - Optimized build output
   - Minimal JavaScript bundle

3. **State Management**
   - Zustand for lightweight state
   - Selective subscriptions prevent re-renders
   - Efficient trend data storage (120 points max)

4. **Component Optimization**
   - Framer Motion with GPU acceleration
   - Memoized expensive calculations
   - Canvas-based animations for smooth performance

5. **Network Optimization**
   - WebSocket for low-latency updates
   - Batched vision data transmission
   - Efficient JSON serialization

### Recommended Settings

- **Vision Update Interval**: 1000ms (1 update/second)
- **Max Conversation History**: 50 messages
- **Max Vital Trends**: 120 data points (2 minutes @ 1/sec)
- **Chart Time Window**: 60 seconds

---

## 🔐 Security Considerations

1. **API Key Management**
   - Store in `.env` files (never commit)
   - Use environment variables only
   - Rotate keys regularly

2. **WebSocket Security**
   - CORS configuration for frontend origin
   - Message validation on server
   - Input sanitization

3. **Privacy**
   - Vision data stays local on client
   - No video frames transmitted
   - Aggregate metrics only sent to backend

---

## 🐛 Troubleshooting

### Camera Not Detected
```javascript
// Check browser console for permission errors
// Grant camera permission when browser asks
// Ensure HTTPS (localhost works) or HTTP with localhost
```

### WebSocket Connection Failed
```bash
# Ensure backend is running on port 3001
# Check VITE_WS_URL in .env matches backend address
# Verify firewall isn't blocking connections
```

### Speech Recognition Not Working
```javascript
// Speech Recognition requires:
// - HTTPS or localhost
// - Chrome/Chromium browser (best support)
// - User permission granted
```

### LLM API Errors
```bash
# Verify API key is correct and has credits
# Check LLM_PROVIDER setting matches your provider
# Ensure internet connection is active
# Check API rate limits
```

---

## 📊 Vital Signs Reference

| Metric | Normal | Elevated | Warning | Critical |
|--------|--------|----------|---------|----------|
| Heart Rate | 60-100 | 100-120 | 120-140 | >140 |
| Stress Level | <40% | 40-60% | 60-80% | >80% |
| Temperature | 36.5-37.5°C | 37.5-38°C | 38-39°C | >39°C |
| O₂ Saturation | >98% | 95-98% | 92-95% | <92% |
| Systolic BP | <120 | 120-140 | 140-160 | >160 |

---

## 🎓 Learning Resources

- [React 19 Documentation](https://react.dev)
- [TensorFlow.js Guide](https://www.tensorflow.org/js)
- [Socket.io Documentation](https://socket.io/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/)

---

## 📝 Future Enhancements

- [ ] Real wearable device integration
- [ ] Historical data persistence (database)
- [ ] Advanced ECG pattern recognition
- [ ] Multi-user support
- [ ] Mobile app version
- [ ] Doctor collaboration features
- [ ] Insurance integration
- [ ] Telehealth appointment scheduling

---

## 👨‍⚕️ Disclaimer

This is a demonstration project inspired by fictional healthcare systems. For any real medical needs, always consult qualified healthcare professionals. This system should not be used as a substitute for professional medical advice, diagnosis, or treatment.

---

## 📄 License

Project Baymax © 2024

---

## 🙋 Support

For issues, questions, or suggestions:
1. Check this README
2. Review the troubleshooting section
3. Check browser console for errors
4. Verify `.env` configuration

---

**Built with ❤️ for healthcare innovation**
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
