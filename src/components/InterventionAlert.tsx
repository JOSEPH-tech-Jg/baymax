import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { InterventionAlertProps } from '@types/index';

/**
 * InterventionAlert Component
 * Displays healthcare intervention alerts and recommendations
 */
export const InterventionAlert: React.FC<InterventionAlertProps> = ({
  intervention,
  onRespond,
  onDismiss,
}) => {
  const getAlertStyle = () => {
    switch (intervention.severity) {
      case 'critical':
        return 'border-red-500 bg-red-50';
      case 'high':
        return 'border-orange-500 bg-orange-50';
      case 'medium':
        return 'border-yellow-500 bg-yellow-50';
      default:
        return 'border-blue-500 bg-blue-50';
    }
  };

  const getIconEmoji = () => {
    switch (intervention.type) {
      case 'alert':
        return '🚨';
      case 'emergency':
        return '🆘';
      case 'recommendation':
        return '💡';
      default:
        return '❤️';
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, x: 100 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 100 }}
        className={`border-2 rounded-lg p-4 ${getAlertStyle()}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-2xl">{getIconEmoji()}</span>
              <div className="text-sm font-semibold uppercase text-gray-700">
                {intervention.type}
              </div>
              <div className="text-xs px-2 py-1 bg-white rounded-full capitalize">
                {intervention.severity}
              </div>
            </div>
            <p className="text-gray-800 font-medium">{intervention.message}</p>
            {intervention.emotionalTrigger && (
              <p className="text-sm text-gray-600 mt-2">
                Triggered by: <span className="font-semibold">{intervention.emotionalTrigger}</span>
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onRespond}
            className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg font-semibold hover:bg-green-600 transition-colors"
          >
            Understood
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onDismiss}
            className="flex-1 px-4 py-2 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
          >
            Dismiss
          </motion.button>
        </div>

        {/* Timestamp */}
        <div className="text-xs text-gray-500 mt-2">
          {new Date(intervention.timestamp).toLocaleTimeString()}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
