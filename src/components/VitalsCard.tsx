import React from 'react';
import { motion } from 'framer-motion';
import type { VitalsCardProps } from '@types/index';

/**
 * VitalsCard Component
 * Displays patient vital signs with visual indicators
 */
export const VitalsCard: React.FC<VitalsCardProps> = ({ vitals, emotion }) => {
  if (!vitals) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-6 bg-white rounded-lg shadow-lg border-2 border-blue-200"
      >
        <div className="text-center text-gray-400">Waiting for vitals...</div>
      </motion.div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'critical':
        return 'text-red-500 bg-red-50';
      case 'warning':
        return 'text-orange-500 bg-orange-50';
      case 'elevated':
        return 'text-yellow-500 bg-yellow-50';
      default:
        return 'text-green-500 bg-green-50';
    }
  };

  const vitalItem = (label: string, value: number | string, unit: string, status?: string) => (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`p-4 rounded-lg border-2 border-blue-100 ${status ? getStatusColor(status) : 'bg-blue-50'}`}
    >
      <div className="text-sm text-gray-600">{label}</div>
      <div className="text-2xl font-bold">
        {typeof value === 'number' ? value.toFixed(1) : value}
        <span className="text-sm ml-1">{unit}</span>
      </div>
    </motion.div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-800">VITAL SIGNS</h2>
        <motion.div
          animate={{ scale: [1, 1.1] }}
          transition={{ duration: 0.6, repeat: Infinity }}
          className="w-3 h-3 bg-green-500 rounded-full"
        />
      </div>

      {/* Main Vitals Grid */}
      <div className="grid grid-cols-2 gap-4">
        {vitalItem('Heart Rate', vitals.heartRate, 'bpm', vitals.heartRateStatus)}
        {vitalItem('Stress Level', vitals.stressLevel, '%')}
        {vitalItem('Body Temperature', vitals.bodyTemperature, '°C', vitals.temperatureStatus)}
        {vitalItem('Oxygen Saturation', vitals.oxygenSaturation, '%')}
      </div>

      {/* Blood Pressure */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        className="p-4 rounded-lg border-2 border-blue-100 bg-blue-50"
      >
        <div className="text-sm text-gray-600">Blood Pressure</div>
        <div className="text-2xl font-bold">
          {vitals.bloodPressure.systolic}/{vitals.bloodPressure.diastolic}
          <span className="text-sm ml-1">mmHg</span>
        </div>
      </motion.div>

      {/* Respiratory Rate */}
      <div className="grid grid-cols-2 gap-4">
        {vitalItem('Respiratory Rate', vitals.respiratoryRate, 'rpm')}
        {vitalItem('Measurement Confidence', vitals.confidence, '%')}
      </div>

      {/* Emotion Status */}
      {emotion && (
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          className={`p-4 rounded-lg border-2 ${
            emotion.emotion === 'pain' ? 'border-red-300 bg-red-50' : 'border-purple-300 bg-purple-50'
          }`}
        >
          <div className="text-sm text-gray-600">Detected Emotion</div>
          <div className="flex items-center justify-between">
            <div className="text-xl font-bold capitalize">{emotion.emotion}</div>
            <div className="text-sm text-gray-600">{emotion.confidence}% confident</div>
          </div>
        </motion.div>
      )}

      {/* Risk Assessment */}
      <motion.div
        className={`p-4 rounded-lg border-2 ${
          vitals.heartRateStatus === 'critical'
            ? 'border-red-300 bg-red-50'
            : 'border-green-300 bg-green-50'
        }`}
      >
        <div className="text-sm text-gray-600">Status</div>
        <div className="text-lg font-bold capitalize text-gray-800">
          {vitals.heartRateStatus === 'critical'
            ? '🚨 Attention Required'
            : '✓ Vitals Stable'}
        </div>
      </motion.div>
    </motion.div>
  );
};
