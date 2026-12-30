import React from 'react';
import { motion } from 'framer-motion';
import type { CareProtocol } from '@types/index';

interface StatusBarProps {
  careProtocol: CareProtocol;
  isConnected: boolean;
  fpsCounter: number;
}

/**
 * StatusBar Component
 * Displays system status and connection information
 */
export const StatusBar: React.FC<StatusBarProps> = ({
  careProtocol,
  isConnected,
  fpsCounter,
}) => {
  const getRiskColor = () => {
    switch (careProtocol.riskLevel) {
      case 'critical':
        return 'bg-red-500';
      case 'high':
        return 'bg-orange-500';
      case 'medium':
        return 'bg-yellow-500';
      default:
        return 'bg-green-500';
    }
  };

  const getStateColor = () => {
    switch (careProtocol.state) {
      case 'alert':
        return 'text-red-500';
      case 'intervention':
        return 'text-orange-500';
      case 'monitoring':
        return 'text-blue-500';
      default:
        return 'text-gray-500';
    }
  };

  const uptime = careProtocol.isActive
    ? Math.floor((Date.now() - careProtocol.startTime) / 1000)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full bg-gradient-to-r from-gray-900 to-gray-800 text-white px-6 py-3 shadow-lg"
    >
      <div className="flex items-center justify-between">
        {/* Left: System Status */}
        <div className="flex items-center gap-4">
          <motion.div
            animate={{ scale: [1, 1.1] }}
            transition={{ duration: 0.6, repeat: Infinity }}
            className="flex items-center gap-2"
          >
            <div className={`w-3 h-3 rounded-full ${getRiskColor()}`} />
            <span className="text-xs font-semibold uppercase">
              {careProtocol.riskLevel} RISK
            </span>
          </motion.div>

          <div className="h-6 w-px bg-gray-600" />

          <div className="text-xs">
            <p className={`font-semibold ${getStateColor()}`}>
              {careProtocol.state.toUpperCase()}
            </p>
            <p className="text-gray-400 text-xs">State</p>
          </div>

          <div className="h-6 w-px bg-gray-600" />

          <div className="text-xs">
            <p className="font-semibold">{uptime}s</p>
            <p className="text-gray-400">Uptime</p>
          </div>
        </div>

        {/* Center: Care Protocol Status */}
        <div className="flex items-center gap-2">
          <motion.div
            animate={{ scale: careProtocol.isActive ? [1, 1.15] : 1 }}
            transition={{ duration: 0.6, repeat: careProtocol.isActive ? Infinity : 0 }}
            className={`w-8 h-8 rounded-full flex items-center justify-center ${
              careProtocol.isActive ? 'bg-green-500' : 'bg-gray-600'
            }`}
          >
            <span className="text-xs font-bold">❤️</span>
          </motion.div>
          <div className="text-xs">
            <p className="font-semibold">{careProtocol.isActive ? 'ACTIVE' : 'INACTIVE'}</p>
            <p className="text-gray-400">Care Protocol</p>
          </div>
        </div>

        {/* Right: Connection & Performance */}
        <div className="flex items-center gap-4">
          <div className="text-xs text-right">
            <p className="font-semibold">{fpsCounter} FPS</p>
            <p className="text-gray-400">Performance</p>
          </div>

          <div className="h-6 w-px bg-gray-600" />

          <motion.div
            animate={{ scale: isConnected ? [1, 1.1] : 1 }}
            className={`text-xs text-right flex items-center gap-2`}
          >
            <div
              className={`w-3 h-3 rounded-full ${
                isConnected ? 'bg-green-400' : 'bg-red-500'
              }`}
            />
            <div>
              <p className="font-semibold">{isConnected ? 'CONNECTED' : 'OFFLINE'}</p>
              <p className="text-gray-400">Backend</p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};
