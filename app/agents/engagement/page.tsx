'use client';

import { useState, useEffect, Suspense } from 'react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { EngagementPlanningWorkflow } from '@/components/agents/workflows/EngagementPlanningWorkflow';
import { engagementPlanningWorkflow, executeWorkflowStep } from '@/lib/workflows/engagement-planning-workflow';
import { useAgentDataFlow } from '@/lib/contexts/AgentDataContext';
import { AgentHeader } from '@/components/ui/AgentHeader';
import { TrendingUp } from 'lucide-react';

function EngagementPlanningAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(engagementPlanningWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX',
    budget: 15000000,
    objectives: ['Maximize ROI', 'Optimize channel mix', 'Improve engagement efficiency']
  });
  
  // Data flow integration
  const { updateData } = useAgentDataFlow('engagement');
  
  // Start workflow automatically
  useEffect(() => {
    console.log('[EngagementPlanning] Initializing workflow...');
    // Start from the first module (index 0)
    let updated = { ...engagementPlanningWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    console.log('[EngagementPlanning] Updated workflow:', updated);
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
      <AgentHeader agentName="MMx" agentIcon={TrendingUp} agentColor="#34d399" />
      
      <div className="relative z-10 p-6 pt-20">
        <EngagementPlanningWorkflow 
          workflow={activeWorkflow}
          onWorkflowUpdate={setActiveWorkflow}
          brandContext={brandContext} 
        />
      </div>
    </div>
  );
}

export default function EngagementPlanningAgent() {
  return (
    <DarkThemeWrapper>
      <Suspense fallback={<div>Loading...</div>}>
        <EngagementPlanningAgentContent />
      </Suspense>
    </DarkThemeWrapper>
  );
}