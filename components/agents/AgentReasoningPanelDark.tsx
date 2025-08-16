'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, ChevronRight, Loader2, CheckCircle } from 'lucide-react';
import { appleTheme } from '@/components/design-system/AppleTheme';

interface AgentReasoningPanelDarkProps {
  reasoningSteps: string[];
  isActive: boolean;
}

export function AgentReasoningPanelDark({ reasoningSteps, isActive }: AgentReasoningPanelDarkProps) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [processedSteps, setProcessedSteps] = useState<number[]>([]);
  const [thinking, setThinking] = useState(false);

  // Reset state when reasoning steps change (new module)
  useEffect(() => {
    setCurrentStepIndex(0);
    setProcessedSteps([]);
    setThinking(false);
  }, [reasoningSteps]);

  useEffect(() => {
    // Process steps sequentially when active or already started
    if ((isActive || processedSteps.length > 0) && currentStepIndex < reasoningSteps.length) {
      setThinking(true);
      const timer = setTimeout(() => {
        setProcessedSteps(prev => [...prev, currentStepIndex]);
        setCurrentStepIndex(prev => prev + 1);
        setThinking(false);
      }, 800); // Reduced from 1500ms for faster processing

      return () => clearTimeout(timer);
    }
  }, [currentStepIndex, reasoningSteps.length, isActive, processedSteps.length]);

  return (
    <div className="h-full overflow-hidden flex flex-col">
      <div className="flex-1 overflow-y-auto space-y-2 pr-2">
        <AnimatePresence mode="popLayout">
          {reasoningSteps.map((step, index) => {
            const isProcessed = processedSteps.includes(index);
            const isCurrentStep = index === currentStepIndex;
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ 
                  opacity: isProcessed || isCurrentStep ? 1 : 0.3,
                  x: 0 
                }}
                transition={{ duration: 0.3 }}
                className="flex items-start gap-2"
              >
                <div className="mt-1">
                  {isProcessed ? (
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ type: 'spring', stiffness: 500 }}
                    >
                      <CheckCircle size={16} style={{ color: '#4CAF50' }} />
                    </motion.div>
                  ) : isCurrentStep && thinking ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    >
                      <Loader2 size={16} style={{ color: '#FF9800' }} />
                    </motion.div>
                  ) : (
                    <ChevronRight size={16} style={{ color: appleTheme.colors.text.muted }} />
                  )}
                </div>
                
                <motion.p
                  className="text-sm flex-1"
                  style={{
                    color: isProcessed 
                      ? appleTheme.colors.text.primary 
                      : isCurrentStep 
                      ? appleTheme.colors.text.secondary 
                      : appleTheme.colors.text.muted,
                    fontFamily: appleTheme.typography.fontFamily.mono,
                    fontSize: '12px',
                    lineHeight: '1.5',
                  }}
                  animate={isCurrentStep && thinking ? {
                    opacity: [0.5, 1, 0.5]
                  } : {}}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  {step}
                </motion.p>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Thinking Indicator */}
      <AnimatePresence>
        {thinking && currentStepIndex < reasoningSteps.length && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="mt-3 pt-3 border-t flex items-center gap-2"
            style={{ borderColor: appleTheme.colors.border.default }}
          >
            <Brain size={16} style={{ color: '#9F7AEA' }} />
            <span style={{ 
              color: appleTheme.colors.text.secondary,
              fontSize: '12px',
              fontStyle: 'italic'
            }}>
              Analyzing step {currentStepIndex + 1} of {reasoningSteps.length}...
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}