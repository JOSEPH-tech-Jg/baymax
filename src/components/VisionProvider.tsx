import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { ScanningScannerProps } from '@types/index';

/**
 * VisionProvider Component
 * Displays the camera feed with Baymax-style scanning overlay
 */
export const VisionProvider: React.FC<ScanningScannerProps> = ({
  isScanning,
  videoRef,
  vitals,
  emotion,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !isScanning) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;

    const drawScanningOverlay = () => {
      const width = canvas.width;
      const height = canvas.height;
      const time = Date.now() / 1000;

      // Clear canvas
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.fillRect(0, 0, width, height);

      // Draw scanning frame
      ctx.strokeStyle = 'rgba(100, 200, 255, 0.8)';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 5]);

      const frameSize = 300;
      const frameX = (width - frameSize) / 2;
      const frameY = (height - frameSize) / 2;

      ctx.strokeRect(frameX, frameY, frameSize, frameSize);

      // Draw corner markers
      const cornerSize = 30;
      const corners = [
        [frameX, frameY],
        [frameX + frameSize - cornerSize, frameY],
        [frameX, frameY + frameSize - cornerSize],
        [frameX + frameSize - cornerSize, frameY + frameSize - cornerSize],
      ];

      ctx.setLineDash([]);
      ctx.strokeStyle = '#64C8FF';
      ctx.lineWidth = 4;

      corners.forEach(([x, y]) => {
        ctx.strokeRect(x, y, cornerSize, cornerSize);
      });

      // Draw scanning line
      const scanLineY = frameY + ((time % 2) / 2) * frameSize;
      ctx.fillStyle = 'rgba(100, 200, 255, 0.4)';
      ctx.fillRect(frameX, scanLineY, frameSize, 2);

      // Draw circles for vital points
      if (vitals) {
        ctx.fillStyle = vitals.heartRateStatus === 'critical' ? '#FF6B6B' : '#64C8FF';
        const points = 8;
        for (let i = 0; i < points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const x = frameX + frameSize / 2 + Math.cos(angle) * (frameSize / 3);
          const y = frameY + frameSize / 2 + Math.sin(angle) * (frameSize / 3);
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw emotion indicator
      if (emotion && emotion.confidence > 60) {
        ctx.fillStyle = emotion.emotion === 'pain' ? '#FF6B6B' : '#64C8FF';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(`${emotion.emotion.toUpperCase()} (${emotion.confidence}%)`, frameX + 10, frameY - 10);
      }

      animationId = requestAnimationFrame(drawScanningOverlay);
    };

    drawScanningOverlay();

    return () => cancelAnimationFrame(animationId);
  }, [isScanning, vitals, emotion]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="relative w-full h-full bg-black rounded-lg overflow-hidden"
    >
      {/* Video Feed */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Scanning Overlay Canvas */}
      {isScanning && (
        <canvas
          ref={canvasRef}
          width={640}
          height={480}
          className="absolute inset-0 w-full h-full"
        />
      )}

      {/* Status Indicator */}
      <motion.div
        animate={{ scale: isScanning ? 1 : 0.8 }}
        className="absolute top-4 right-4 px-4 py-2 bg-black bg-opacity-50 rounded-full text-white text-sm"
      >
        <motion.span
          animate={{ opacity: [0.5, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="inline-block w-2 h-2 bg-green-400 rounded-full mr-2"
        />
        {isScanning ? 'SCANNING' : 'IDLE'}
      </motion.div>

      {/* Vitals Indicator */}
      {vitals && (
        <motion.div
          animate={{ scale: [1, 1.05] }}
          transition={{ duration: 0.5, repeat: Infinity }}
          className="absolute bottom-4 right-4 px-4 py-2 bg-black bg-opacity-50 rounded-lg text-white text-xs"
        >
          <div>HR: {vitals.heartRate} bpm</div>
          <div>Temp: {vitals.bodyTemperature.toFixed(1)}°C</div>
        </motion.div>
      )}
    </motion.div>
  );
};
