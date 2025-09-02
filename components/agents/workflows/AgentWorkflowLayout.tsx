'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Brain, CheckCircle, Loader2, MessageSquare, Sun,
  User, TrendingUp, Target, Heart, Layers, ChevronLeft
} from 'lucide-react';
import { zsColors } from '@/lib/design-system/zs-colors';
import { Workflow, WorkflowStep } from '@/lib/workflows/engagement-planning-workflow';
import {
  executeWorkflowStep,
  processModuleStep,
  approveModuleStep,
  getWorkflowProgress
} from '@/lib/workflows/workflow-utils';
import { ModuleChatInterface } from '../ModuleChatInterface';
import { ModuleExecutor } from '../ModuleExecutor';
import { AgentReasoningPanel } from '../AgentReasoningPanel';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export interface ModuleConfig {
  id: string;
  name: string;
  icon: any;
  color: { primary: string; light: string };
  description: string;
}

interface AgentWorkflowLayoutProps {
  workflow: Workflow;
  onWorkflowUpdate: (workflow: Workflow) => void;
  agentName: string;
  agentIcon: React.ElementType;
  agentColor: { primary: string; light: string };
  moduleConfigs: Record<string, ModuleConfig>;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    objectives?: string[];
  };
  renderModuleVisualization: (moduleId: string, results: any) => React.ReactNode;
  generateModuleResults?: (moduleId: string) => any;
}

export function AgentWorkflowLayout({ 
  workflow, 
  onWorkflowUpdate,
  agentName,
  agentIcon: AgentIcon,
  agentColor,
  moduleConfigs,
  brandContext,
  renderModuleVisualization,
  generateModuleResults
}: AgentWorkflowLayoutProps) {
  const router = useRouter();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [showReasoningPanel, setShowReasoningPanel] = useState(true);
  const [showExecutor, setShowExecutor] = useState(false);
  const [processingModule, setProcessingModule] = useState(false);
  const [moduleResults, setModuleResults] = useState<Record<string, any>>({});
  
  // Use ref to persist timer across re-renders
  const processingTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Find current active step
  const currentStep = workflow.steps[workflow.currentStep];
  const currentModuleConfig = currentStep?.module ? moduleConfigs[currentStep.module] : null;

  useEffect(() => {
    // Auto-process modules when they become active
    if (currentStep?.status === 'active' && currentStep.module && !processingModule) {
      console.log(`[AgentWorkflowLayout] Auto-processing module: ${currentStep.module}, step: ${workflow.currentStep}`);
      
      // Clear any existing timer
      if (processingTimerRef.current) {
        clearTimeout(processingTimerRef.current);
        processingTimerRef.current = null;
      }
      
      setProcessingModule(true);
      setActiveModule(currentStep.module);
      setShowExecutor(true);

      // Simulate module processing - use ref to persist timer
      processingTimerRef.current = setTimeout(() => {
        // Use the current workflow state, not the stale closure
        const currentStepIndex = workflow.currentStep;
        const currentModule = workflow.steps[currentStepIndex]?.module;
        
        console.log(`[AgentWorkflowLayout] Processing complete for module: ${currentModule}, step: ${currentStepIndex}`);
        
        const updatedWorkflow = processModuleStep(workflow, currentStepIndex);
        onWorkflowUpdate(updatedWorkflow);
        setProcessingModule(false);
        // Keep executor visible during review state
        // setShowExecutor(false); // Removed - keep executor visible
        
        // Generate module-specific results
        if (currentModule && generateModuleResults) {
          const results = generateModuleResults(currentModule);
          setModuleResults(prev => ({
            ...prev,
            [currentModule]: results
          }));
        }
        
        // Clear the timer ref after completion
        processingTimerRef.current = null;
      }, 1000);
    }
  }, [currentStep?.status, currentStep?.module, processingModule, workflow.currentStep, generateModuleResults, onWorkflowUpdate]);
  
  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (processingTimerRef.current) {
        clearTimeout(processingTimerRef.current);
      }
    };
  }, []);

  const handleApproveModule = (adjustments?: any) => {
    const updatedWorkflow = approveModuleStep(workflow, workflow.currentStep, adjustments);
    onWorkflowUpdate(updatedWorkflow);
    setActiveModule(null);
    setShowExecutor(false); // Hide executor when moving to next module
  };

  const calculateProgress = () => {
    const moduleSteps = workflow.steps.filter(s => s.module && Object.keys(moduleConfigs).includes(s.module));
    const completedSteps = moduleSteps.filter(s => s.status === 'approved' || s.status === 'completed' || s.status === 'review' || s.status === 'active');
    return Math.round((completedSteps.length / moduleSteps.length) * 100) || 0;
  };

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      {/* Single Unified Container for ALL Content */}
      <div className="w-full space-y-6">
        {/* Back to Flow Button */}
        <Link href="/" className="inline-flex items-center gap-2 text-sm hover:opacity-80 transition-opacity"
          style={{ color: zsColors.neutral.gray }}>
          <ChevronLeft size={16} />
          Back to Flow
        </Link>

        {/* Workflow Header */}
        <div className="rounded-xl p-6" style={{ backgroundColor: zsColors.neutral.white }}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{ 
                  background: `linear-gradient(135deg, ${agentColor.primary}, ${agentColor.light})`
                }}>
                <AgentIcon className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: zsColors.neutral.charcoal }}>
                  {agentName} Workflow
                </h3>
                <p className="text-sm" style={{ color: zsColors.neutral.gray }}>
                  Analyzing {brandContext?.brand_name || 'your brand'} in {brandContext?.therapeutic_area || 'therapeutic area'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1 rounded-full"
                style={{ backgroundColor: `${zsColors.primary.blue}20` }}>
                <Sun size={14} style={{ color: zsColors.primary.blue }} />
                <span className="text-xs font-medium" style={{ color: zsColors.primary.blue }}>
                  Module {workflow.currentStep + 1} of {workflow.steps.filter(s => s.module && Object.keys(moduleConfigs).includes(s.module)).length}
                </span>
              </div>
              <div className="text-lg font-bold" style={{ color: zsColors.secondary.green }}>
                {calculateProgress()}%
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span style={{ color: zsColors.neutral.gray }}>Overall Progress</span>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${calculateProgress()}%` }}
                transition={{ duration: 0.5 }}
                className="h-full rounded-full"
                style={{ backgroundColor: zsColors.secondary.green }}
              />
            </div>
          </div>
        </div>
        {/* Module Progress Bar */}
        <div className="rounded-xl p-6" style={{ backgroundColor: zsColors.neutral.white }}>
          <h3 className="text-lg font-bold mb-4" style={{ color: zsColors.neutral.charcoal }}>
            Module Progress
          </h3>
          
          <div className="flex items-center gap-2 overflow-x-auto">
            {workflow.steps.filter(step => step.module).map((step, index, filteredSteps) => {
              const config = moduleConfigs[step.module!];
              if (!config) return null;

              const Icon = config.icon;
              const isActive = step.status === 'active' || step.status === 'review';
              const isCompleted = step.status === 'approved' || step.status === 'completed';

              return (
                <div key={index} className="flex items-center gap-2 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                        isActive ? 'animate-pulse' : ''
                      }`}
                        style={{ 
                          background: isCompleted
                            ? zsColors.secondary.green
                            : isActive
                            ? `linear-gradient(135deg, ${config.color.primary}, ${config.color.light})`
                            : zsColors.neutral.lightGray
                        }}>
                        {isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-white" />
                        ) : (
                          <Icon className="w-5 h-5" style={{ 
                            color: isActive ? 'white' : zsColors.neutral.gray 
                          }} />
                        )}
                      </div>
                      
                      {isActive && step.status === 'active' && (
                        <motion.div
                          className="absolute inset-0 rounded-lg"
                          style={{ border: `2px solid ${config.color.primary}` }}
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      )}
                    </div>
                    
                    <div>
                      <h4 className="font-medium text-xs" style={{ color: zsColors.neutral.charcoal }}>
                        {config.name}
                      </h4>
                      <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                        {step.status === 'approved' && 'Completed'}
                        {step.status === 'active' && 'Processing'}
                        {step.status === 'review' && 'Review'}
                        {step.status === 'pending' && 'Waiting'}
                      </p>
                    </div>
                  </div>
                  
                  {index < filteredSteps.length - 1 && (
                    <div className="w-8 h-0.5 bg-gray-300"></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Main 3-Column Grid Layout - Apple Design Principles */}
        <div className="grid grid-cols-1 lg:grid-cols-[20%_50%_30%] gap-6 items-start">
          {/* Column 1: Agent Reasoning (20%) */}
          <div className="h-[calc(100vh-320px)]">
            <div className="rounded-xl h-full flex flex-col" style={{ backgroundColor: zsColors.neutral.white }}>
              {currentModuleConfig ? (
                <div className="h-full flex flex-col">
                  <div className="flex-shrink-0">
                    <AgentReasoningPanel
                      agentName={`${currentModuleConfig.name} Agent Reasoning`}
                      agentColor={currentModuleConfig.color}
                      reasoningSteps={currentStep?.reasoning || ['Initializing module...', 'Preparing analysis...']}
                      isActive={processingModule}
                      showConfidence={true}
                      expandable={true}
                    />
                  </div>
                  
                  {/* Module Executor - Scrollable if overflow */}
                  {(showExecutor || currentStep?.status === 'review') && currentStep?.data && currentModuleConfig && (
                    <div className="flex-1 overflow-y-auto mt-4">
                      <ModuleExecutor
                        moduleId={currentModuleConfig.id}
                        moduleName={currentModuleConfig.name}
                        moduleColor={currentModuleConfig.color}
                        tools={currentStep.data.tools || []}
                        metrics={currentStep.data.metrics || []}
                        onComplete={(results) => {
                          console.log('Module completed with results:', results);
                        }}
                        isActive={processingModule}
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 h-full">
                  <h3 className="text-lg font-bold mb-4" style={{ color: zsColors.neutral.charcoal }}>
                    Agent Reasoning
                  </h3>
                  <p className="text-sm" style={{ color: zsColors.neutral.gray }}>
                    Reasoning will appear here when a module is processing...
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Column 2: Module Output (40%) */}
          <div className="h-[calc(100vh-320px)]">
            <div className="rounded-xl h-full flex flex-col" style={{ backgroundColor: zsColors.neutral.white }}>
              <div className="flex-1 overflow-y-auto p-6">
                {activeModule && moduleResults[activeModule] ? (
                  <>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-bold" style={{ color: zsColors.neutral.charcoal }}>
                        {currentModuleConfig?.name} Results
                      </h3>
                      {processingModule ? (
                        <Loader2 className="animate-spin" size={18} style={{ color: zsColors.primary.blue }} />
                      ) : (
                        <CheckCircle size={18} style={{ color: zsColors.secondary.green }} />
                      )}
                    </div>
                    
                    {/* Add key to force re-render when results change */}
                    <div key={`module-viz-${activeModule}-${JSON.stringify(moduleResults[activeModule]).substring(0, 50)}`}>
                      {renderModuleVisualization(activeModule, moduleResults[activeModule])}
                    </div>

                    {currentStep?.status === 'review' && (
                      <motion.button
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        onClick={() => handleApproveModule()}
                        className="mt-4 w-full py-2 rounded-lg text-white text-sm font-medium transition-all hover:shadow-lg sticky bottom-4"
                        style={{ 
                          background: `linear-gradient(135deg, ${zsColors.secondary.green}, ${zsColors.secondary.teal})` 
                        }}
                      >
                        Approve & Continue
                      </motion.button>
                    )}
                  </>
                ) : (
                  <>
                    <div className="text-center py-8">
                      <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
                        style={{ backgroundColor: `${agentColor.primary}20` }}>
                        <AgentIcon className="w-8 h-8" style={{ color: agentColor.primary }} />
                      </div>
                      <h3 className="text-lg font-bold mb-2" style={{ color: zsColors.neutral.charcoal }}>
                        {currentModuleConfig ? `${currentModuleConfig.name} Results` : `${agentName} Ready`}
                      </h3>
                      <p className="text-sm" style={{ color: zsColors.neutral.gray }}>
                        {processingModule ? 'Processing module...' : 'The workflow will begin processing modules automatically.'}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Column 3: Module Assistant (40%) */}
          <div className="h-[calc(100vh-320px)]">
            <div className="rounded-xl h-full flex flex-col p-6" style={{ backgroundColor: zsColors.neutral.white }}>
              {currentStep?.status === 'review' && currentModuleConfig ? (
                <ModuleChatInterface
                  moduleId={currentModuleConfig.id}
                  moduleName={currentModuleConfig.name}
                  moduleColor={currentModuleConfig.color}
                  moduleResults={moduleResults[currentModuleConfig.id]}
                  onApprove={handleApproveModule}
                  onAdjust={(adjustments) => handleApproveModule(adjustments)}
                  onModuleUpdate={(updatedResults) => {
                    console.log('Module update received:', currentModuleConfig.id, updatedResults);
                    // Update module results with new data
                    setModuleResults(prev => {
                      const updated = {
                        ...prev,
                        [currentModuleConfig.id]: updatedResults
                      };
                      console.log('Updated moduleResults:', updated);
                      return updated;
                    });
                  }}
                  sessionId={workflow.id} // Use workflow ID as session ID
                  initialMessage={`The ${currentModuleConfig.name} analysis is complete. You can review the results, ask questions, or request adjustments before approving.`}
                />
              ) : (
                <div className="h-full flex flex-col">
                  <div className="flex items-center gap-2 mb-4">
                    <MessageSquare size={20} style={{ color: zsColors.primary.blue }} />
                    <h3 className="text-lg font-bold" style={{ color: zsColors.neutral.charcoal }}>
                      {currentModuleConfig ? `${currentModuleConfig.name} Assistant` : 'Workflow Assistant'}
                    </h3>
                  </div>
                  <div className="flex-1 flex items-center justify-center">
                    <p className="text-sm text-center" style={{ color: zsColors.neutral.gray }}>
                      {processingModule 
                        ? `The ${currentModuleConfig?.name || 'module'} is being processed. Chat will be available when ready for review.`
                        : 'Chat interface will activate when a module is ready for review.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}