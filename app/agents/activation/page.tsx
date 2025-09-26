'use client';

import { useState, useEffect, Suspense } from 'react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { DigitalActivationWorkflow } from '@/components/agents/workflows/DigitalActivationWorkflow';
import { digitalActivationWorkflow } from '@/lib/workflows/digital-activation-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';
import { AgentHeader } from '@/components/ui/AgentHeader';
import { Zap } from 'lucide-react';

function DigitalActivationAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(digitalActivationWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX'
  });
  
  // Start workflow automatically
  useEffect(() => {
    // Start from the first module (index 0)
    let updated = { ...digitalActivationWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden"
      style={{ 
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
      }}>
      {/* Ambient background effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>
      
      {/* Agent Header */}
      <AgentHeader agentName="Digital Activation" agentIcon={Zap} agentColor="#14b8a6" />
      
      <div className="relative z-10 p-6 pt-20">
        <DigitalActivationWorkflow 
          workflow={activeWorkflow}
          onWorkflowUpdate={setActiveWorkflow}
          brandContext={brandContext} 
        />
      </div>
    </div>
  );
}

export default function DigitalActivationAgent() {
  return (
    <DarkThemeWrapper>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-900">
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-500"></div>
            <div className="text-white text-lg">Loading Digital Activation Agent...</div>
          </div>
        </div>
      }>
        <DigitalActivationAgentContent />
      </Suspense>
    </DarkThemeWrapper>
  );
}