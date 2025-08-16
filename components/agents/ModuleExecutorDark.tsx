'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Code, Database, Activity, CheckCircle, Clock, Zap } from 'lucide-react';
import { appleTheme } from '@/components/design-system/AppleTheme';

interface ModuleExecutorDarkProps {
  moduleData: {
    tools?: string[];
    metrics?: string[];
  };
  isActive: boolean;
  executionSteps: Array<{
    step: string;
    status: 'pending' | 'running' | 'completed';
    timestamp?: string;
  }>;
}

export function ModuleExecutorDark({ moduleData, isActive, executionSteps }: ModuleExecutorDarkProps) {
  const tools = moduleData.tools || [];
  const metrics = moduleData.metrics || [];

  // Show content if active or if we have execution steps (during review)
  const showContent = isActive || executionSteps.length > 0;

  if (!showContent) {
    return (
      <div className="flex items-center justify-center h-full">
        <p style={{ color: appleTheme.colors.text.muted, fontSize: '14px' }}>
          Waiting for module activation...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Active Tools */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Code size={14} style={{ color: appleTheme.colors.text.muted }} />
          <span style={{ 
            color: appleTheme.colors.text.secondary, 
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            Active Tools
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {tools.map((tool, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="px-2 py-1 rounded-md flex items-center gap-1"
              style={{
                background: 'rgba(107, 70, 193, 0.15)',
                border: '1px solid rgba(107, 70, 193, 0.3)',
              }}
            >
              <Zap size={12} style={{ color: '#9F7AEA' }} />
              <span style={{ color: '#9F7AEA', fontSize: '11px' }}>{tool}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tracking Metrics */}
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Activity size={14} style={{ color: appleTheme.colors.text.muted }} />
          <span style={{ 
            color: appleTheme.colors.text.secondary, 
            fontSize: '12px',
            fontWeight: 600,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            Tracking Metrics
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {metrics.map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className="flex items-center gap-2"
            >
              <motion.div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: '#4CAF50' }}
                animate={isActive ? { 
                  scale: [1, 1.5, 1],
                  opacity: [0.5, 1, 0.5]
                } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span style={{ color: appleTheme.colors.text.secondary, fontSize: '12px' }}>
                {metric}
              </span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Execution Log */}
      {executionSteps.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Database size={14} style={{ color: appleTheme.colors.text.muted }} />
            <span style={{ 
              color: appleTheme.colors.text.secondary, 
              fontSize: '12px',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.05em'
            }}>
              Execution Log
            </span>
          </div>
          <div className="space-y-1 max-h-32 overflow-y-auto">
            <AnimatePresence>
              {executionSteps.map((step, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex items-center gap-2 py-1"
                  style={{
                    borderLeft: `2px solid ${
                      step.status === 'completed' ? '#4CAF50' :
                      step.status === 'running' ? '#FF9800' : 
                      appleTheme.colors.border.default
                    }`,
                    paddingLeft: '8px',
                  }}
                >
                  {step.status === 'completed' ? (
                    <CheckCircle size={14} style={{ color: '#4CAF50' }} />
                  ) : step.status === 'running' ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Clock size={14} style={{ color: '#FF9800' }} />
                    </motion.div>
                  ) : (
                    <Clock size={14} style={{ color: appleTheme.colors.text.muted }} />
                  )}
                  <span style={{ 
                    color: appleTheme.colors.text.secondary, 
                    fontSize: '11px',
                    fontFamily: appleTheme.typography.fontFamily.mono 
                  }}>
                    {step.step}
                  </span>
                  {step.timestamp && (
                    <span style={{ 
                      color: appleTheme.colors.text.muted, 
                      fontSize: '10px',
                      marginLeft: 'auto' 
                    }}>
                      {step.timestamp}
                    </span>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}