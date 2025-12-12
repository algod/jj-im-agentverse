'use client';

import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';

import { useState, useEffect, Suspense } from 'react';
import { OrchestrationWorkflow } from '@/components/agents/workflows/OrchestrationWorkflow';
import { aiOrchestrationWorkflow } from '@/lib/workflows/ai-orchestration-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';
import { AgentHeader } from '@/components/ui/AgentHeader';
import { Brain } from 'lucide-react';

function OrchestrationAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(aiOrchestrationWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX'
  });
  
  // Start workflow automatically
  useEffect(() => {
    // Start from the first module (index 0)
    let updated = { ...aiOrchestrationWorkflow };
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
      <AgentHeader agentName="Omni Orchestration" agentIcon={Brain} agentColor="#f472b6" />
      
      <div className="relative z-10 p-6 pt-20">
        <OrchestrationWorkflow 
          workflow={activeWorkflow}
          onWorkflowUpdate={setActiveWorkflow}
          brandContext={brandContext} 
        />
      </div>
    </div>
  );
}

export default function OrchestrationAgent() {
  return (
    <DarkThemeWrapper>
      <Suspense fallback={<div>Loading...</div>}>
        <OrchestrationAgentContent />
      </Suspense>
    </DarkThemeWrapper>
  );
}