/**
 * Care Protocol State Machine
 * Manages the healthcare companion's operational states and lifecycle
 */

import { create } from 'zustand';
import type {
  CareProtocol,
  CareProtocolState,
  PatientVitals,
  EmotionState,
  HealthcareIntervention,
  VitalsTrend,
} from '@types/index';

interface CareStore extends CareProtocol {
  // State setters
  setState: (state: CareProtocolState) => void;
  setActive: (active: boolean) => void;
  setPatientSatisfaction: (satisfied: boolean) => void;
  setCurrentVitals: (vitals: PatientVitals | null) => void;
  setCurrentEmotion: (emotion: EmotionState | null) => void;
  setRiskLevel: (level: 'low' | 'medium' | 'high' | 'critical') => void;
  
  // Intervention management
  addIntervention: (intervention: HealthcareIntervention) => void;
  respondToIntervention: (interventionId: string) => void;
  clearInterventions: () => void;
  
  // Helper methods
  analyzeRiskLevel: (vitals: PatientVitals, emotion: EmotionState | null) => 'low' | 'medium' | 'high' | 'critical';
  shouldTriggerIntervention: (vitals: PatientVitals, emotion: EmotionState | null) => boolean;
  
  // Lifecycle
  initialize: () => void;
  shutdown: () => void;
}

const calculateRiskLevel = (
  vitals: PatientVitals,
  emotion: EmotionState | null
): 'low' | 'medium' | 'high' | 'critical' => {
  let riskScore = 0;

  // Heart rate analysis
  if (vitals.heartRate > 120) riskScore += 20;
  else if (vitals.heartRate > 100) riskScore += 10;
  else if (vitals.heartRate < 60) riskScore += 15;

  // Stress level analysis
  if (vitals.stressLevel > 80) riskScore += 25;
  else if (vitals.stressLevel > 60) riskScore += 15;

  // Temperature analysis
  if (vitals.bodyTemperature > 39) riskScore += 30;
  else if (vitals.bodyTemperature > 38) riskScore += 20;
  else if (vitals.bodyTemperature < 36) riskScore += 25;

  // Oxygen saturation
  if (vitals.oxygenSaturation < 95) riskScore += 25;
  else if (vitals.oxygenSaturation < 98) riskScore += 10;

  // Blood pressure analysis
  const { systolic, diastolic } = vitals.bloodPressure;
  if (systolic > 160 || diastolic > 100) riskScore += 25;
  else if (systolic > 140 || diastolic > 90) riskScore += 15;

  // Emotion-based risk
  if (emotion) {
    if (['pain', 'fearful', 'angry'].includes(emotion.emotion)) {
      riskScore += 20 * (emotion.confidence / 100);
    }
  }

  // Determine risk level
  if (riskScore >= 80) return 'critical';
  if (riskScore >= 60) return 'high';
  if (riskScore >= 40) return 'medium';
  return 'low';
};

export const useCareProtocol = create<CareStore>((set, get) => ({
  // Initial state
  state: 'idle',
  isActive: false,
  patientSatisfaction: false,
  startTime: 0,
  lastUpdateTime: Date.now(),
  interventionHistory: [],
  currentVitals: null,
  currentEmotion: null,
  riskLevel: 'low',

  // State setters
  setState: (newState: CareProtocolState) =>
    set((state) => ({
      state: newState,
      lastUpdateTime: Date.now(),
    })),

  setActive: (active: boolean) =>
    set((state) => ({
      isActive: active,
      startTime: active ? Date.now() : state.startTime,
      state: active ? 'scanning' : 'idle',
      lastUpdateTime: Date.now(),
    })),

  setPatientSatisfaction: (satisfied: boolean) =>
    set((state) => ({
      patientSatisfaction: satisfied,
      isActive: !satisfied, // Auto-deactivate when satisfied
      state: satisfied ? 'idle' : state.state,
    })),

  setCurrentVitals: (vitals: PatientVitals | null) =>
    set((state) => {
      if (!vitals) return { currentVitals: null };

      const riskLevel = get().analyzeRiskLevel(vitals, state.currentEmotion);
      const newState: Partial<CareStore> = {
        currentVitals: vitals,
        riskLevel,
        lastUpdateTime: Date.now(),
      };

      // Transition to appropriate state based on risk
      if (state.state === 'idle' || state.state === 'scanning') {
        newState.state = riskLevel === 'critical' ? 'alert' : 'monitoring';
      }

      return newState;
    }),

  setCurrentEmotion: (emotion: EmotionState | null) =>
    set((state) => ({
      currentEmotion: emotion,
      lastUpdateTime: Date.now(),
    })),

  setRiskLevel: (level: 'low' | 'medium' | 'high' | 'critical') =>
    set({ riskLevel: level }),

  // Intervention management
  addIntervention: (intervention: HealthcareIntervention) =>
    set((state) => ({
      interventionHistory: [intervention, ...state.interventionHistory].slice(0, 50),
      state: intervention.severity === 'critical' ? 'alert' : state.state,
    })),

  respondToIntervention: (interventionId: string) =>
    set((state) => ({
      interventionHistory: state.interventionHistory.map((iv) =>
        iv.id === interventionId ? { ...iv, responded: true } : iv
      ),
    })),

  clearInterventions: () =>
    set((state) => ({
      interventionHistory: state.interventionHistory.filter((iv) => !iv.responded),
    })),

  // Analysis helpers
  analyzeRiskLevel: calculateRiskLevel,

  shouldTriggerIntervention: (vitals: PatientVitals, emotion: EmotionState | null): boolean => {
    const riskLevel = calculateRiskLevel(vitals, emotion);
    
    // Trigger if high risk or critical emotion detected
    if (riskLevel === 'critical' || riskLevel === 'high') return true;
    
    if (emotion && ['pain', 'fearful'].includes(emotion.emotion)) {
      return emotion.confidence > 70;
    }
    
    return false;
  },

  // Lifecycle
  initialize: () =>
    set({
      state: 'scanning',
      isActive: true,
      startTime: Date.now(),
      lastUpdateTime: Date.now(),
      interventionHistory: [],
      patientSatisfaction: false,
    }),

  shutdown: () =>
    set({
      state: 'idle',
      isActive: false,
      patientSatisfaction: true,
      lastUpdateTime: Date.now(),
    }),
}));
