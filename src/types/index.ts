/**
 * Project Baymax - Healthcare Companion Dashboard
 * Core Type Definitions
 */

// ==========================================
// PATIENT VITALS & HEALTH DATA
// ==========================================

export interface PatientVitals {
  heartRate: number;
  heartRateStatus: 'normal' | 'elevated' | 'warning' | 'critical';
  stressLevel: number; // 0-100, derived from facial emotion recognition
  bodyTemperature: number; // Celsius
  temperatureStatus: 'normal' | 'elevated' | 'fever';
  respiratoryRate: number;
  oxygenSaturation: number; // 0-100
  bloodPressure: {
    systolic: number;
    diastolic: number;
  };
  timestamp: number;
  confidence: number; // 0-100 confidence in measurements
}

export interface EmotionState {
  emotion: 'neutral' | 'happy' | 'sad' | 'angry' | 'fearful' | 'disgusted' | 'surprised' | 'pain';
  confidence: number; // 0-100
  detected: boolean;
  timestamp: number;
}

export interface VitalsTrend {
  heartRate: number[];
  stressLevel: number[];
  bodyTemperature: number[];
  oxygenSaturation: number[];
  timestamps: number[];
}

// ==========================================
// CARE PROTOCOL & STATE MACHINE
// ==========================================

export type CareProtocolState = 
  | 'idle' 
  | 'scanning' 
  | 'analyzing' 
  | 'intervention' 
  | 'monitoring' 
  | 'alert' 
  | 'recovery';

export interface CareProtocol {
  state: CareProtocolState;
  isActive: boolean;
  patientSatisfaction: boolean;
  startTime: number;
  lastUpdateTime: number;
  interventionHistory: HealthcareIntervention[];
  currentVitals: PatientVitals | null;
  currentEmotion: EmotionState | null;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
}

export interface HealthcareIntervention {
  id: string;
  type: 'alert' | 'recommendation' | 'emergency' | 'wellness';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  emotionalTrigger?: string;
  timestamp: number;
  responded: boolean;
}

// ==========================================
// VISION & EMOTION RECOGNITION
// ==========================================

export interface FaceDetectionResult {
  detected: boolean;
  faces: number; // number of faces detected
  faceBox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  timestamp: number;
  confidence: number;
}

export interface VisionProviderState {
  isActive: boolean;
  cameraPermission: 'granted' | 'denied' | 'pending';
  isProcessing: boolean;
  fpsCounter: number;
  lastFrameTime: number;
  errorMessage?: string;
}

// ==========================================
// COMMUNICATION & SPEECH
// ==========================================

export interface SpeechInput {
  text: string;
  language: string;
  confidence: number;
}

export interface SpeechOutput {
  text: string;
  voiceId: string;
  rate: number;
  pitch: number;
}

export interface BaymaxConversation {
  id: string;
  userMessage: string;
  baymaxResponse: string;
  emotion: EmotionState | null;
  vitals: PatientVitals | null;
  timestamp: number;
  type: 'query' | 'alert' | 'intervention' | 'wellness';
}

// ==========================================
// BACKEND COMMUNICATION
// ==========================================

export interface SocketMessage<T = any> {
  type: string;
  payload: T;
  timestamp: number;
}

export interface VisionData {
  vitals: PatientVitals;
  emotion: EmotionState;
  faceDetection: FaceDetectionResult;
  frameData?: string; // base64 image data
}

export interface AIRequest {
  userInput: string;
  currentVitals: PatientVitals | null;
  currentEmotion: EmotionState | null;
  conversationHistory: BaymaxConversation[];
  context: 'medical_triage' | 'emotional_support' | 'wellness_check' | 'emergency';
}

export interface AIResponse {
  text: string;
  recommendation: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  shouldAlert: boolean;
  interventionType?: string;
  timestamp: number;
}

// ==========================================
// DASHBOARD STATE
// ==========================================

export interface DashboardState {
  careProtocol: CareProtocol;
  vitals: PatientVitals | null;
  emotion: EmotionState | null;
  vitalsTrend: VitalsTrend;
  interventions: HealthcareIntervention[];
  conversations: BaymaxConversation[];
  visionState: VisionProviderState;
  isConnected: boolean;
  lastSyncTime: number;
}

// ==========================================
// UI COMPONENT PROPS
// ==========================================

export interface ScanningScannerProps {
  isScanning: boolean;
  videoRef: React.RefObject<HTMLVideoElement>;
  vitals: PatientVitals | null;
  emotion: EmotionState | null;
}

export interface VitalsCardProps {
  vitals: PatientVitals | null;
  emotion: EmotionState | null;
}

export interface InterventionAlertProps {
  intervention: HealthcareIntervention;
  onRespond: () => void;
  onDismiss: () => void;
}

export interface BaymaxChatProps {
  conversations: BaymaxConversation[];
  isListening: boolean;
  isSpeaking: boolean;
  onSendMessage: (message: string) => void;
  onStartListening: () => void;
  onStopListening: () => void;
}

// ==========================================
// CONFIGURATION
// ==========================================

export interface BaymaxConfig {
  apiKey: string;
  modelProvider: 'openai' | 'google' | 'anthropic';
  modelName: string;
  websocketUrl: string;
  voiceId: string;
  emotionDetectionThreshold: number; // 0-100
  vitalsUpdateInterval: number; // milliseconds
  maxConversationHistory: number;
  enableVisionProcessing: boolean;
  enableSpeech: boolean;
}
