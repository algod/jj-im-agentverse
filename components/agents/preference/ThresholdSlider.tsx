'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ThresholdSliderProps {
  title: string;
  lowThreshold: number;
  highThreshold: number;
  onThresholdChange: (low: number, high: number) => void;
  totalCount: number;
  distribution?: {
    low: number;
    medium: number;
    high: number;
  };
  colorScheme?: {
    low: string;
    medium: string;
    high: string;
  };
  disabled?: boolean;
}

export function ThresholdSlider({
  title,
  lowThreshold,
  highThreshold,
  onThresholdChange,
  totalCount,
  distribution,
  colorScheme = {
    low: '#EF4444',
    medium: '#F59E0B',
    high: '#10B981'
  },
  disabled = false
}: ThresholdSliderProps) {
  const [localLow, setLocalLow] = useState(lowThreshold);
  const [localHigh, setLocalHigh] = useState(highThreshold);
  const [isDragging, setIsDragging] = useState<'low' | 'high' | null>(null);
  const [showTooltip, setShowTooltip] = useState<'low' | 'high' | null>(null);

  // Calculate distributions based on thresholds
  const calculateDistribution = useCallback(() => {
    if (!distribution) {
      // Calculate based on thresholds if not provided
      const lowCount = Math.floor(totalCount * (localLow / 100));
      const highCount = Math.floor(totalCount * ((100 - localHigh) / 100));
      const mediumCount = totalCount - lowCount - highCount;
      
      return {
        low: lowCount,
        medium: mediumCount,
        high: highCount
      };
    }
    return distribution;
  }, [localLow, localHigh, totalCount, distribution]);

  const dist = calculateDistribution();
  const lowPercent = Math.round((dist.low / totalCount) * 100);
  const mediumPercent = Math.round((dist.medium / totalCount) * 100);
  const highPercent = Math.round((dist.high / totalCount) * 100);

  // Handle threshold changes with debouncing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (localLow !== lowThreshold || localHigh !== highThreshold) {
        onThresholdChange(localLow, localHigh);
      }
    }, 300); // Debounce for smooth UX

    return () => clearTimeout(timer);
  }, [localLow, localHigh]);

  const handleLowChange = (value: number) => {
    const newValue = Math.min(value, localHigh - 5); // Ensure 5% minimum gap
    setLocalLow(Math.max(0, newValue));
  };

  const handleHighChange = (value: number) => {
    const newValue = Math.max(value, localLow + 5); // Ensure 5% minimum gap
    setLocalHigh(Math.min(100, newValue));
  };

  return (
    <div className="relative p-6 rounded-2xl bg-gradient-to-br from-gray-900/50 to-gray-800/50 
                    backdrop-blur-xl border border-gray-700/50 shadow-2xl">
      {/* Title */}
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-medium text-white">{title}</h3>
        {disabled && (
          <span className="px-2 py-1 text-xs rounded-full bg-gray-700 text-gray-400">
            Locked
          </span>
        )}
      </div>

      {/* Visual Distribution Bar */}
      <div className="relative h-12 mb-8 rounded-xl overflow-hidden bg-gray-800/50">
        <motion.div
          className="absolute inset-y-0 left-0 flex"
          animate={{ width: '100%' }}
        >
          {/* Low segment */}
          <motion.div
            className="relative flex items-center justify-center"
            style={{ 
              backgroundColor: colorScheme.low,
              opacity: 0.8
            }}
            animate={{ width: `${localLow}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {localLow > 15 && (
              <span className="text-xs font-medium text-white">
                Low
              </span>
            )}
          </motion.div>

          {/* Medium segment */}
          <motion.div
            className="relative flex items-center justify-center"
            style={{ 
              backgroundColor: colorScheme.medium,
              opacity: 0.8
            }}
            animate={{ width: `${localHigh - localLow}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {(localHigh - localLow) > 15 && (
              <span className="text-xs font-medium text-white">
                Medium
              </span>
            )}
          </motion.div>

          {/* High segment */}
          <motion.div
            className="relative flex items-center justify-center"
            style={{ 
              backgroundColor: colorScheme.high,
              opacity: 0.8
            }}
            animate={{ width: `${100 - localHigh}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {(100 - localHigh) > 15 && (
              <span className="text-xs font-medium text-white">
                High
              </span>
            )}
          </motion.div>
        </motion.div>

        {/* Threshold handles */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-full 
                     cursor-ew-resize shadow-lg hover:scale-110 transition-transform"
          style={{ left: `${localLow}%` }}
          whileHover={{ scale: 1.2 }}
          whileDrag={{ scale: 1.3 }}
          onMouseEnter={() => setShowTooltip('low')}
          onMouseLeave={() => !isDragging && setShowTooltip(null)}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0}
          onDragStart={() => setIsDragging('low')}
          onDragEnd={() => {
            setIsDragging(null);
            setShowTooltip(null);
          }}
          onDrag={(_, info) => {
            const rect = (info.point.x / window.innerWidth) * 100;
            handleLowChange(rect);
          }}
        />

        <motion.div
          className="absolute top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-full 
                     cursor-ew-resize shadow-lg hover:scale-110 transition-transform"
          style={{ left: `${localHigh}%` }}
          whileHover={{ scale: 1.2 }}
          whileDrag={{ scale: 1.3 }}
          onMouseEnter={() => setShowTooltip('high')}
          onMouseLeave={() => !isDragging && setShowTooltip(null)}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0}
          onDragStart={() => setIsDragging('high')}
          onDragEnd={() => {
            setIsDragging(null);
            setShowTooltip(null);
          }}
          onDrag={(_, info) => {
            const rect = (info.point.x / window.innerWidth) * 100;
            handleHighChange(rect);
          }}
        />

        {/* Tooltips */}
        <AnimatePresence>
          {showTooltip === 'low' && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute -top-10 px-2 py-1 bg-gray-900 rounded text-xs text-white"
              style={{ left: `${localLow}%`, transform: 'translateX(-50%)' }}
            >
              {localLow}%
            </motion.div>
          )}
          {showTooltip === 'high' && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute -top-10 px-2 py-1 bg-gray-900 rounded text-xs text-white"
              style={{ left: `${localHigh}%`, transform: 'translateX(-50%)' }}
            >
              {localHigh}%
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Range Inputs (for accessibility and precision) */}
      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
          <label className="block text-xs text-gray-400 mb-1">Low Threshold</label>
          <input
            type="range"
            min="0"
            max="95"
            value={localLow}
            onChange={(e) => handleLowChange(Number(e.target.value))}
            className="w-full opacity-0 h-2"
            disabled={disabled}
          />
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="0"
              max="95"
              value={localLow}
              onChange={(e) => handleLowChange(Number(e.target.value))}
              className="w-16 px-2 py-1 text-sm bg-gray-800 border border-gray-700 rounded text-white"
              disabled={disabled}
            />
            <span className="text-xs text-gray-400">%</span>
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 mb-1">High Threshold</label>
          <input
            type="range"
            min="5"
            max="100"
            value={localHigh}
            onChange={(e) => handleHighChange(Number(e.target.value))}
            className="w-full opacity-0 h-2"
            disabled={disabled}
          />
          <div className="flex items-center gap-2">
            <input
              type="number"
              min="5"
              max="100"
              value={localHigh}
              onChange={(e) => handleHighChange(Number(e.target.value))}
              className="w-16 px-2 py-1 text-sm bg-gray-800 border border-gray-700 rounded text-white"
              disabled={disabled}
            />
            <span className="text-xs text-gray-400">%</span>
          </div>
        </div>
      </div>

      {/* Distribution Stats */}
      <div className="grid grid-cols-3 gap-2">
        <motion.div 
          className="p-3 rounded-lg"
          style={{ backgroundColor: `${colorScheme.low}20` }}
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Low</span>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colorScheme.low }} />
          </div>
          <motion.p 
            className="text-lg font-bold text-white mt-1"
            key={dist.low}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500 }}
          >
            {dist.low.toLocaleString()}
          </motion.p>
          <p className="text-xs text-gray-400">{lowPercent}% of total</p>
        </motion.div>

        <motion.div 
          className="p-3 rounded-lg"
          style={{ backgroundColor: `${colorScheme.medium}20` }}
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">Medium</span>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colorScheme.medium }} />
          </div>
          <motion.p 
            className="text-lg font-bold text-white mt-1"
            key={dist.medium}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500 }}
          >
            {dist.medium.toLocaleString()}
          </motion.p>
          <p className="text-xs text-gray-400">{mediumPercent}% of total</p>
        </motion.div>

        <motion.div 
          className="p-3 rounded-lg"
          style={{ backgroundColor: `${colorScheme.high}20` }}
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400">High</span>
            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: colorScheme.high }} />
          </div>
          <motion.p 
            className="text-lg font-bold text-white mt-1"
            key={dist.high}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 500 }}
          >
            {dist.high.toLocaleString()}
          </motion.p>
          <p className="text-xs text-gray-400">{highPercent}% of total</p>
        </motion.div>
      </div>
    </div>
  );
}