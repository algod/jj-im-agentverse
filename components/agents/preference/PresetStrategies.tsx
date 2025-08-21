'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Users, TrendingUp, Sliders, Check } from 'lucide-react';

export interface PresetStrategy {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
  color: string;
  channelThresholds: {
    low: number;
    high: number;
  };
  contentThresholds: {
    low: number;
    high: number;
  };
  weights?: {
    channels?: Record<string, number>;
    content?: Record<string, number>;
  };
}

interface PresetStrategiesProps {
  strategies: PresetStrategy[];
  activeStrategy?: string;
  onStrategySelect: (strategy: PresetStrategy) => void;
  showDetails?: boolean;
}

const defaultStrategies: PresetStrategy[] = [
  {
    id: 'digital-first',
    name: 'Digital First',
    description: 'Optimize for digital-savvy HCPs with lower thresholds for digital channels',
    icon: Zap,
    color: '#6366F1',
    channelThresholds: { low: 30, high: 60 },
    contentThresholds: { low: 35, high: 65 },
    weights: {
      channels: {
        'E-Detail': 0.25,
        'HQ Email': 0.20,
        'Virtual Call': 0.15,
        'Field Call': 0.15,
        'Alert': 0.10,
        'Display Ad': 0.10,
        'Conference': 0.05
      }
    }
  },
  {
    id: 'field-priority',
    name: 'Field Priority',
    description: 'Traditional approach with emphasis on face-to-face interactions',
    icon: Users,
    color: '#10B981',
    channelThresholds: { low: 40, high: 75 },
    contentThresholds: { low: 40, high: 70 },
    weights: {
      channels: {
        'Field Call': 0.35,
        'Field Email': 0.20,
        'Speaker Program': 0.15,
        'Conference': 0.10,
        'HQ Email': 0.10,
        'E-Detail': 0.05,
        'Virtual Call': 0.05
      }
    }
  },
  {
    id: 'balanced',
    name: 'Balanced Approach',
    description: 'Equal distribution across all engagement channels',
    icon: Sliders,
    color: '#F59E0B',
    channelThresholds: { low: 40, high: 70 },
    contentThresholds: { low: 40, high: 70 },
    weights: {
      channels: {
        'Field Call': 0.20,
        'E-Detail': 0.15,
        'HQ Email': 0.15,
        'Field Email': 0.15,
        'Virtual Call': 0.10,
        'Conference': 0.10,
        'Speaker Program': 0.10,
        'Alert': 0.05
      }
    }
  },
  {
    id: 'high-value',
    name: 'High Value Focus',
    description: 'Strict thresholds to identify top-tier engaged HCPs',
    icon: TrendingUp,
    color: '#EF4444',
    channelThresholds: { low: 50, high: 80 },
    contentThresholds: { low: 45, high: 75 },
    weights: {
      channels: {
        'Speaker Program': 0.25,
        'Field Call': 0.25,
        'Conference': 0.20,
        'E-Detail': 0.15,
        'Virtual Call': 0.10,
        'HQ Email': 0.05
      }
    }
  }
];

export function PresetStrategies({
  strategies = defaultStrategies,
  activeStrategy,
  onStrategySelect,
  showDetails = true
}: PresetStrategiesProps) {
  const [hoveredStrategy, setHoveredStrategy] = React.useState<string | null>(null);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-300">Quick Presets</h3>
        {activeStrategy && (
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400 flex items-center gap-1"
          >
            <Check size={12} />
            Active
          </motion.span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {strategies.map((strategy) => {
          const Icon = strategy.icon;
          const isActive = activeStrategy === strategy.id;
          const isHovered = hoveredStrategy === strategy.id;

          return (
            <motion.button
              key={strategy.id}
              className={`
                relative p-4 rounded-xl border transition-all duration-200
                ${isActive 
                  ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-600' 
                  : 'bg-gray-900/50 border-gray-700/50 hover:border-gray-600'
                }
              `}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onMouseEnter={() => setHoveredStrategy(strategy.id)}
              onMouseLeave={() => setHoveredStrategy(null)}
              onClick={() => onStrategySelect(strategy)}
            >
              {/* Active indicator */}
              {isActive && (
                <motion.div
                  layoutId="activeStrategy"
                  className="absolute inset-0 rounded-xl border-2"
                  style={{ borderColor: strategy.color }}
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}

              {/* Content */}
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-2">
                  <div 
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${strategy.color}20` }}
                  >
                    <Icon size={20} style={{ color: strategy.color }} />
                  </div>
                  <div className="text-left">
                    <h4 className="text-sm font-medium text-white">
                      {strategy.name}
                    </h4>
                  </div>
                </div>

                {showDetails && (
                  <p className="text-xs text-gray-400 text-left line-clamp-2">
                    {strategy.description}
                  </p>
                )}

                {/* Threshold preview on hover */}
                <AnimatePresence>
                  {isHovered && showDetails && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-3 pt-3 border-t border-gray-700"
                    >
                      <div className="space-y-2">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Channel:</span>
                          <span className="text-gray-300">
                            {strategy.channelThresholds.low}% - {strategy.channelThresholds.high}%
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Content:</span>
                          <span className="text-gray-300">
                            {strategy.contentThresholds.low}% - {strategy.contentThresholds.high}%
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Selection checkmark */}
              {isActive && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: strategy.color }}
                >
                  <Check size={14} className="text-white" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Custom configuration option */}
      <motion.button
        className="w-full p-3 rounded-xl border border-dashed border-gray-700 
                   hover:border-gray-600 transition-colors bg-gray-900/30"
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => onStrategySelect({
          id: 'custom',
          name: 'Custom',
          description: 'Configure your own thresholds',
          icon: Sliders,
          color: '#9333EA',
          channelThresholds: { low: 40, high: 70 },
          contentThresholds: { low: 40, high: 70 }
        })}
      >
        <div className="flex items-center justify-center gap-2">
          <Sliders size={16} className="text-gray-400" />
          <span className="text-sm text-gray-400">Custom Configuration</span>
        </div>
      </motion.button>
    </div>
  );
}