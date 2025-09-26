'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, CheckCircle, Loader2, MessageSquare, 
  User, ChevronRight, Eye, EyeOff, Play, Pause, RotateCw
} from 'lucide-react';
import { Workflow, WorkflowStep } from '@/lib/workflows/engagement-planning-workflow';
import {
  executeWorkflowStep,
  processModuleStep,
  approveModuleStep,
  getWorkflowProgress,
  rerunWorkflowStep
} from '@/lib/workflows/workflow-utils';
import { ModuleChatInterfaceDark } from '../ModuleChatInterfaceDark';
import { ModuleExecutorDark } from '../ModuleExecutorDark';
import { AgentReasoningPanelDark } from '../AgentReasoningPanelDark';
import { AppleLayout } from '@/components/design-system/AppleLayout';
import { AppleCard, CardHeader } from '@/components/design-system/AppleCard';
import { AppleButton } from '@/components/design-system/AppleButton';
import { appleTheme } from '@/components/design-system/AppleTheme';

export interface ModuleConfig {
  id: string;
  name: string;
  icon: any;
  color: { primary: string; light: string; dark?: string };
  description: string;
}

interface AgentWorkflowLayoutDarkProps {
  workflow: Workflow;
  onWorkflowUpdate: (workflow: Workflow) => void;
  agentName: string;
  agentIcon: React.ElementType;
  agentColor: { primary: string; light: string; dark?: string };
  moduleConfigs: Record<string, ModuleConfig>;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    objectives?: string[];
  };
  renderModuleVisualization: (moduleId: string, results: any, analysisUpdates?: any[]) => React.ReactNode;
  generateModuleResults?: (moduleId: string) => any;
  onGeminiModification?: (intent: any) => void;
  customWorkflowContext?: any; // Allow custom workflow context for specific agents
  hideHeader?: boolean; // Hide the header when used within a page that already has AgentHeader
}

export function AgentWorkflowLayoutDark({ 
  workflow, 
  onWorkflowUpdate,
  agentName,
  agentIcon: AgentIcon,
  agentColor,
  moduleConfigs,
  brandContext,
  renderModuleVisualization,
  generateModuleResults,
  onGeminiModification,
  customWorkflowContext,
  hideHeader = false
}: AgentWorkflowLayoutDarkProps) {
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [showReasoningPanel, setShowReasoningPanel] = useState(true);
  const [showExecutor, setShowExecutor] = useState(false);
  const [processingModule, setProcessingModule] = useState(false);
  const [moduleResults, setModuleResults] = useState<Record<string, any>>({});
  const [additionalVisualizations, setAdditionalVisualizations] = useState<Record<string, any[]>>({});
  const [analysisUpdates, setAnalysisUpdates] = useState<Record<string, any[]>>({});
  
  const processingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const currentStep = workflow.steps[workflow.currentStep];
  const currentModuleConfig = currentStep?.module ? moduleConfigs[currentStep.module] : null;
  const progress = getWorkflowProgress(workflow);

  useEffect(() => {
    // Handle active status - start processing
    if (currentStep?.status === 'active' && currentStep.module && !processingModule) {
      if (processingTimerRef.current) {
        clearTimeout(processingTimerRef.current);
        processingTimerRef.current = null;
      }
      
      setProcessingModule(true);
      setActiveModule(currentStep.module);
      setShowExecutor(true);

      processingTimerRef.current = setTimeout(() => {
        const currentStepIndex = workflow.currentStep;
        const currentModule = workflow.steps[currentStepIndex]?.module;
        
        if (currentModule && generateModuleResults) {
          generateModuleResults(currentModule).then((results: any) => {
            setModuleResults(prev => ({ ...prev, [currentModule]: results }));
          });
        }
        
        const updatedWorkflow = processModuleStep(workflow, currentStepIndex);
        onWorkflowUpdate(updatedWorkflow);
        setProcessingModule(false);
      }, 5000);
    }
    
    // Handle approved status - show completed results immediately
    if (currentStep?.status === 'approved' && currentStep.module && currentStep.data?.autoPopulated) {
      setActiveModule(currentStep.module);
      setShowExecutor(false);
      setProcessingModule(false);
      
      // Generate and display results if not already present
      if (generateModuleResults && currentStep.module && !moduleResults[currentStep.module]) {
        const moduleId = currentStep.module;
        generateModuleResults(moduleId).then((results: any) => {
          setModuleResults(prev => ({ ...prev, [moduleId]: results }));
        });
      }
    }
  }, [currentStep?.status, currentStep?.module, processingModule, workflow.currentStep, generateModuleResults, onWorkflowUpdate]);

  useEffect(() => {
    return () => {
      if (processingTimerRef.current) {
        clearTimeout(processingTimerRef.current);
      }
    };
  }, []);

  const handleApproveModule = () => {
    const updatedWorkflow = approveModuleStep(workflow, workflow.currentStep);
    const nextWorkflow = executeWorkflowStep(updatedWorkflow, workflow.currentStep + 1);
    onWorkflowUpdate(nextWorkflow);
    setShowExecutor(false);
  };

  const handleRerunModule = (config?: any) => {
    try {
      setProcessingModule(true);
      
      // If config contains analysisData (from chat interface), use it directly
      if (config?.analysisData && config?.moduleId) {
        console.log('[handleRerunModule] Received analysis data:', {
          moduleId: config.moduleId,
          hasSegments: !!config.analysisData.segments,
          segmentsLength: config.analysisData.segments?.length,
          dataKeys: Object.keys(config.analysisData),
          skipServerRefresh: config.skipServerRefresh,
          barriersCount: config.analysisData.barriers_identified?.length
        });
        
        // Force a state update with new data
        setModuleResults(prev => {
          const newResults = { ...prev, [config.moduleId]: config.analysisData };
          console.log('[handleRerunModule] Updating module results:', {
            moduleId: config.moduleId,
            previousBarriers: prev[config.moduleId]?.barriers_identified?.length,
            newBarriers: config.analysisData.barriers_identified?.length
          });
          return newResults;
        });
        
        setProcessingModule(false);
        
        // Also trigger any visualization updates if provided
        if (config.visualizationUpdates) {
          handleVisualizationRequest('update', config.visualizationUpdates);
        }
        
        // IMPORTANT: Do not regenerate module if we already have updated data
        // This prevents the barrier updates from being overwritten
        return;
      }
    } catch (error) {
      console.error('[handleRerunModule] Error:', error);
      setProcessingModule(false);
    }
    
    // Only regenerate if we don't have updated data from chat
    // Check if module results already exist and skip if skipServerRefresh is indicated
    const currentModule = currentStep?.module;
    if (currentModule && moduleResults[currentModule] && config?.skipServerRefresh) {
      console.log('[handleRerunModule] Skipping regeneration, using existing results');
      setProcessingModule(false);
      return;
    }
    
    // Otherwise, regenerate through normal flow
    setTimeout(() => {
      if (currentModule && generateModuleResults) {
        console.log('[handleRerunModule] Regenerating module results for:', currentModule);
        // Pass config to the generateModuleResults if provided
        const generateWithConfig = async () => {
          // generateModuleResults only takes one argument
          return generateModuleResults(currentModule);
        };
        
        generateWithConfig().then(results => {
          setModuleResults(prev => ({ ...prev, [currentModule]: results }));
          setProcessingModule(false);
        });
      } else {
        setProcessingModule(false);
      }
    }, 3000);
  };
  
  const handleVisualizationRequest = (type: string, data: any) => {
    const currentModule = currentStep?.module;
    if (currentModule) {
      setAdditionalVisualizations(prev => ({
        ...prev,
        [currentModule]: [...(prev[currentModule] || []), { type, data }]
      }));
    }
  };
  
  const handleAnalysisUpdate = (update: any) => {
    const currentModule = currentStep?.module;
    if (currentModule) {
      console.log('[handleAnalysisUpdate] Adding update for module:', currentModule, update);
      setAnalysisUpdates(prev => ({
        ...prev,
        [currentModule]: [...(prev[currentModule] || []), update]
      }));
    }
  };

  // Content component that can be used with or without header
  const content = (
    <div className="w-full space-y-6">
        {/* Progress Bar */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AppleCard noPadding>
            <div className="p-4">
              <div className="flex justify-between items-center mb-2">
                <span style={{ color: appleTheme.colors.text.secondary, fontSize: '14px' }}>
                  Workflow Progress
                </span>
                <span style={{ color: appleTheme.colors.text.primary, fontWeight: 600 }}>
                  {Math.round(progress)}%
                </span>
              </div>
              <div className="w-full h-2 rounded-full overflow-hidden"
                style={{ backgroundColor: appleTheme.colors.border.light }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${agentColor.primary}, ${agentColor.light})` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </div>
          </AppleCard>
        </motion.div>

        {/* Module Steps */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <AppleCard>
            <div className="flex items-center justify-between flex-wrap gap-2">
              {(() => {
                const filteredSteps = workflow.steps
                  .map((step, originalIndex) => ({ step, originalIndex }))
                  .filter(({ step }) => step.module && moduleConfigs[step.module]);
                
                return filteredSteps.map(({ step, originalIndex }, displayIndex) => {
                  const moduleConfig = moduleConfigs[step.module!];
                  const isActive = workflow.currentStep === originalIndex;
                  const isCompleted = step.status === 'completed' || step.status === 'approved' || step.status === 'review';
                  const isPending = step.status === 'pending';
                  
                  return (
                    <motion.div
                      key={originalIndex}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: displayIndex * 0.1 }}
                    className="flex items-center gap-2"
                  >
                    <motion.div
                      className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all relative group"
                      style={{
                        background: isActive 
                          ? `linear-gradient(135deg, ${moduleConfig.color.primary}, ${moduleConfig.color.light})`
                          : isCompleted
                          ? appleTheme.colors.background.secondary
                          : 'transparent',
                        border: `1px solid ${isActive ? moduleConfig.color.primary : appleTheme.colors.border.light}`,
                        cursor: 'pointer',
                        opacity: isPending ? 0.7 : 1,
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      title={isCompleted ? 'Click to re-run this module' : isPending ? 'Click to jump to this module' : 'Currently active'}
                      onClick={() => {
                        // Allow navigation to any module - use rerunWorkflowStep for all cases
                        const updatedWorkflow = rerunWorkflowStep(workflow, originalIndex);
                        onWorkflowUpdate(updatedWorkflow);
                        setActiveModule(step.module!);
                        
                        // Clear previous results to force regeneration when re-running
                        if (step.module && moduleResults[step.module]) {
                          setModuleResults(prev => {
                            const newResults = { ...prev };
                            delete newResults[step.module!];
                            return newResults;
                          });
                        }
                        
                        // Generate results for the selected module
                        if (step.module && generateModuleResults) {
                          setTimeout(() => {
                            generateModuleResults(step.module!).then((results: any) => {
                              setModuleResults(prev => ({ ...prev, [step.module!]: results }));
                            });
                          }, 100);
                        }
                      }}
                    >
                      <moduleConfig.icon size={16} style={{ 
                        color: isActive || isCompleted ? '#fff' : appleTheme.colors.text.muted 
                      }} />
                      <span style={{ 
                        color: isActive || isCompleted ? '#fff' : appleTheme.colors.text.muted,
                        fontSize: '14px',
                        fontWeight: isActive ? 600 : 400,
                      }}>
                        {moduleConfig.name}
                      </span>
                      {(step.status === 'completed' || step.status === 'approved') && (
                        <div className="flex items-center gap-1">
                          <CheckCircle size={16} />
                          <RotateCw size={12} className="opacity-70" />
                        </div>
                      )}
                      {isActive && processingModule && (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                        >
                          <Loader2 size={16} />
                        </motion.div>
                      )}
                    </motion.div>
                    
                    {displayIndex < filteredSteps.length - 1 && displayIndex >= 0 && (
                      <ChevronRight size={16} style={{ color: appleTheme.colors.text.muted }} />
                    )}
                  </motion.div>
                );
                });
              })()}
            </div>
          </AppleCard>
        </motion.div>

        {/* Main 3-Column Grid Layout - Apple Design Principles */}
        <div className="grid grid-cols-1 lg:grid-cols-[20%_50%_30%] gap-6 items-start">
        {/* Column 1: Agent Reasoning (20%) */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          {/* Agent Reasoning Panel - Fixed Height with Scroll */}
          <AppleCard className="h-[calc(100vh-280px)] flex flex-col">
            <div className="flex justify-between items-center mb-3 flex-shrink-0">
              <CardHeader
                title="Agent Reasoning"
                icon={Brain}
                color={{ primary: '#6B46C1', dark: '#9F7AEA' }}
              />
              <AppleButton
                variant="ghost"
                size="sm"
                onClick={() => setShowReasoningPanel(!showReasoningPanel)}
                icon={showReasoningPanel ? EyeOff : Eye}
              >
                {showReasoningPanel ? 'Hide' : 'Show'}
              </AppleButton>
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent">
              {showReasoningPanel && currentStep && (
                <AgentReasoningPanelDark
                  reasoningSteps={currentStep.reasoning || []}
                  isActive={currentStep.status === 'active'}
                />
              )}
            </div>
          </AppleCard>
        </motion.div>

        {/* Column 2: Module Output (40%) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          {/* Module Output - Fixed Height with Scroll */}
          <AppleCard className="h-[calc(100vh-280px)] flex flex-col">
            <div className="flex-shrink-0">
              <CardHeader
                title="Module Output"
                subtitle={currentModuleConfig?.name || 'Visualization'}
                icon={currentModuleConfig?.icon}
                color={currentModuleConfig ? {
                  primary: currentModuleConfig.color.primary,
                  dark: currentModuleConfig.color.dark || currentModuleConfig.color.light
                } : undefined}
              />
            </div>
            <div className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent p-4">
              {currentStep?.module && moduleResults[currentStep.module] && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                >
                  {renderModuleVisualization(currentStep.module, moduleResults[currentStep.module], analysisUpdates[currentStep.module])}
                  
                  {/* Additional visualizations requested via chat */}
                  {additionalVisualizations[currentStep.module]?.map((viz, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 * index }}
                      className="mt-6"
                    >
                      {currentStep.module && renderModuleVisualization(currentStep.module, viz.data, undefined)}
                    </motion.div>
                  ))}
                </motion.div>
              )}
              {currentStep?.status === 'review' && (
                <div className="mt-4 flex gap-2 sticky bottom-0 bg-gradient-to-t from-gray-900 to-transparent pt-4">
                  <AppleButton
                    variant="primary"
                    onClick={handleApproveModule}
                    icon={CheckCircle}
                    size="sm"
                    fullWidth
                  >
                    Approve & Continue
                  </AppleButton>
                  <AppleButton
                    variant="secondary"
                    onClick={() => handleRerunModule()}
                    size="sm"
                    fullWidth
                  >
                    Re-run Module
                  </AppleButton>
                </div>
              )}
              {currentStep?.status === 'approved' && currentStep?.data?.autoPopulated && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-lg" 
                  style={{ 
                    background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(16, 185, 129, 0.05))',
                    border: '1px solid rgba(16, 185, 129, 0.2)'
                  }}
                >
                  <div className="flex items-center gap-2 text-green-500">
                    <CheckCircle size={20} />
                    <span className="font-medium">Module Completed - Viewing Results</span>
                  </div>
                  <p className="text-sm mt-1" style={{ color: appleTheme.colors.text.muted }}>
                    This module has been completed with auto-populated results for quick review
                  </p>
                </motion.div>
              )}
            </div>
          </AppleCard>
        </motion.div>

        {/* Column 3: Module Assistant (40%) */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
        >
          {/* Chat Interface - Fixed Height */}
          <AppleCard className="h-[calc(100vh-280px)] flex flex-col">
            <div className="flex-shrink-0">
              <CardHeader
                title="Module Assistant"
                subtitle="Interactive Q&A"
                icon={MessageSquare}
                color={currentModuleConfig ? {
                  primary: currentModuleConfig.color.primary,
                  dark: currentModuleConfig.color.dark || currentModuleConfig.color.light
                } : undefined}
              />
            </div>
            <div className="flex-1 min-h-0 flex flex-col">
              {currentModuleConfig && (
                <ModuleChatInterfaceDark
                  moduleId={currentModuleConfig.id}
                  moduleName={currentModuleConfig.name}
                  moduleResults={currentStep?.module ? moduleResults[currentStep.module] : undefined}
                  sessionId={workflow.id || 'demo-session'}
                  workflowContext={customWorkflowContext || {
                    workflowId: workflow.id,
                    currentStep: workflow.currentStep,
                    brandContext
                  }}
                  onParameterUpdate={(params) => {
                    // Handle backend modifications
                    if ((params.modifications || params.executionResult) && onGeminiModification) {
                      onGeminiModification(params);
                      
                      // If we have visualization updates from backend, apply them
                      // Note: Do NOT call handleRerunModule here as it causes the barrier updates to revert
                      // The visualization updates are already handled by the onRerunRequest callback
                      if (params.visualizationUpdates && currentStep?.module) {
                        const currentModule = currentStep.module;
                        console.log('[onParameterUpdate] Visualization updates received for module:', currentModule);
                        // The visualization updates are already applied via onRerunRequest
                      }
                    }
                  }}
                  onRerunRequest={handleRerunModule}
                  onVisualizationRequest={handleVisualizationRequest}
                  onAnalysisUpdate={handleAnalysisUpdate}
                />
              )}
            </div>
          </AppleCard>
        </motion.div>
      </div>
      </div>
  );

  // Return with or without header based on hideHeader prop
  return hideHeader ? content : (
    <AppleLayout
      title={agentName}
      subtitle="AI-Powered Workflow Automation"
      icon={AgentIcon}
      showBackButton={true}
    >
      {content}
    </AppleLayout>
  );
}