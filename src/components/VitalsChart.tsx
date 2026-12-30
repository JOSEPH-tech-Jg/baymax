import React from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import type { VitalsTrend } from '@types/index';

interface VitalsChartProps {
  trend: VitalsTrend;
  timeWindow?: number; // milliseconds
}

/**
 * VitalsChart Component
 * Displays vital sign trends over time using Recharts
 */
export const VitalsChart: React.FC<VitalsChartProps> = ({ trend, timeWindow = 60000 }) => {
  // Prepare data for chart
  const chartData = trend.timestamps.map((ts, idx) => ({
    time: new Date(ts).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    heartRate: trend.heartRate[idx],
    stressLevel: trend.stressLevel[idx],
    temperature: trend.bodyTemperature[idx],
    oxygenSaturation: trend.oxygenSaturation[idx],
  }));

  const renderTooltip = (props: any) => {
    if (!props.active || !props.payload) return null;

    return (
      <div className="bg-white p-3 border-2 border-blue-200 rounded-lg shadow-lg">
        {props.payload.map((entry: any, idx: number) => (
          <div key={idx} style={{ color: entry.color }} className="text-xs font-semibold">
            {entry.name}: {entry.value.toFixed(1)}
          </div>
        ))}
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-white rounded-lg shadow-lg border-2 border-blue-200 p-4"
    >
      <h3 className="text-lg font-bold text-gray-800 mb-4">VITAL TRENDS</h3>

      {chartData.length === 0 ? (
        <div className="h-64 flex items-center justify-center text-gray-400">
          Waiting for data...
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
            <XAxis
              dataKey="time"
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => value.split(':').slice(1).join(':')}
            />
            <YAxis yAxisId="left" tick={{ fontSize: 12 }} />
            <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12 }} />
            <Tooltip content={renderTooltip} />
            <Legend
              wrapperStyle={{ paddingTop: '20px', fontSize: '12px' }}
              iconType="line"
            />

            {/* Heart Rate */}
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="heartRate"
              stroke="#FF6B6B"
              dot={false}
              strokeWidth={2}
              name="Heart Rate (bpm)"
              isAnimationActive={false}
            />

            {/* Stress Level */}
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="stressLevel"
              stroke="#FFD93D"
              dot={false}
              strokeWidth={2}
              name="Stress Level (%)"
              isAnimationActive={false}
            />

            {/* Temperature */}
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="temperature"
              stroke="#FF8A65"
              dot={false}
              strokeWidth={2}
              name="Temperature (°C)"
              isAnimationActive={false}
            />

            {/* Oxygen Saturation */}
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="oxygenSaturation"
              stroke="#64C8FF"
              dot={false}
              strokeWidth={2}
              name="O₂ Sat. (%)"
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      )}

      <div className="mt-4 p-3 bg-blue-50 rounded-lg text-xs text-gray-600">
        <p className="font-semibold">📊 Chart Updates in Real-Time</p>
        <p>Displaying vital sign trends over the last {Math.round(timeWindow / 1000)} seconds</p>
      </div>
    </motion.div>
  );
};
