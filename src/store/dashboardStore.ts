/**
 * Dashboard State Management
 * Manages overall dashboard state including connectivity and data synchronization
 */

import { create } from 'zustand';
import type {
  DashboardState,
  PatientVitals,
  EmotionState,
  HealthcareIntervention,
  BaymaxConversation,
  VitalsTrend,
  VisionProviderState,
  CareProtocol,
} from '@types/index';

interface DashboardStore extends DashboardState {
  // Setters
  updateVitals: (vitals: PatientVitals) => void;
  updateEmotion: (emotion: EmotionState) => void;
  setVisionState: (state: Partial<VisionProviderState>) => void;
  setConnected: (connected: boolean) => void;
  
  // Intervention management
  addIntervention: (intervention: HealthcareIntervention) => void;
  respondToIntervention: (interventionId: string) => void;
  
  // Conversation management
  addConversation: (conversation: BaymaxConversation) => void;
  clearConversations: () => void;
  
  // Trend tracking
  getTrendData: (timeWindow: number) => VitalsTrend;
  
  // Reset
  reset: () => void;
}

const initialState: DashboardState = {
  careProtocol: {
    state: 'idle',
    isActive: false,
    patientSatisfaction: false,
    startTime: 0,
    lastUpdateTime: Date.now(),
    interventionHistory: [],
    currentVitals: null,
    currentEmotion: null,
    riskLevel: 'low',
  },
  vitals: null,
  emotion: null,
  vitalsTrend: {
    heartRate: [],
    stressLevel: [],
    bodyTemperature: [],
    oxygenSaturation: [],
    timestamps: [],
  },
  interventions: [],
  conversations: [],
  visionState: {
    isActive: false,
    cameraPermission: 'pending',
    isProcessing: false,
    fpsCounter: 0,
    lastFrameTime: Date.now(),
  },
  isConnected: false,
  lastSyncTime: Date.now(),
};

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  ...initialState,

  updateVitals: (vitals: PatientVitals) =>
    set((state) => {
      const trend = { ...state.vitalsTrend };
      const maxTrendLength = 120; // Keep last 2 minutes of data (1 point per second)

      // Add new data to trends
      trend.heartRate.push(vitals.heartRate);
      trend.stressLevel.push(vitals.stressLevel);
      trend.bodyTemperature.push(vitals.bodyTemperature);
      trend.oxygenSaturation.push(vitals.oxygenSaturation);
      trend.timestamps.push(vitals.timestamp);

      // Keep only recent data
      if (trend.heartRate.length > maxTrendLength) {
        trend.heartRate.shift();
        trend.stressLevel.shift();
        trend.bodyTemperature.shift();
        trend.oxygenSaturation.shift();
        trend.timestamps.shift();
      }

      return {
        vitals,
        vitalsTrend: trend,
        lastSyncTime: Date.now(),
      };
    }),

  updateEmotion: (emotion: EmotionState) =>
    set({
      emotion,
      lastSyncTime: Date.now(),
    }),

  setVisionState: (visionState: Partial<VisionProviderState>) =>
    set((state) => ({
      visionState: {
        ...state.visionState,
        ...visionState,
      },
    })),

  setConnected: (connected: boolean) =>
    set({
      isConnected: connected,
      lastSyncTime: Date.now(),
    }),

  addIntervention: (intervention: HealthcareIntervention) =>
    set((state) => ({
      interventions: [intervention, ...state.interventions].slice(0, 20),
    })),

  respondToIntervention: (interventionId: string) =>
    set((state) => ({
      interventions: state.interventions.map((iv) =>
        iv.id === interventionId ? { ...iv, responded: true } : iv
      ),
    })),

  addConversation: (conversation: BaymaxConversation) =>
    set((state) => ({
      conversations: [conversation, ...state.conversations].slice(0, 50),
    })),

  clearConversations: () =>
    set({ conversations: [] }),

  getTrendData: (timeWindow: number): VitalsTrend => {
    const state = get();
    const now = Date.now();
    const startTime = now - timeWindow;

    const filteredIndices = state.vitalsTrend.timestamps
      .map((ts, idx) => (ts >= startTime ? idx : -1))
      .filter((idx) => idx !== -1);

    return {
      heartRate: filteredIndices.map((idx) => state.vitalsTrend.heartRate[idx]),
      stressLevel: filteredIndices.map((idx) => state.vitalsTrend.stressLevel[idx]),
      bodyTemperature: filteredIndices.map((idx) => state.vitalsTrend.bodyTemperature[idx]),
      oxygenSaturation: filteredIndices.map((idx) => state.vitalsTrend.oxygenSaturation[idx]),
      timestamps: filteredIndices.map((idx) => state.vitalsTrend.timestamps[idx]),
    };
  },

  reset: () => set(initialState),
}));
