'use client';

import { useState, useEffect, Suspense } from 'react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { EngagementPlanningWorkflow } from '@/components/agents/workflows/EngagementPlanningWorkflow';
import { engagementPlanningWorkflow, executeWorkflowStep } from '@/lib/workflows/engagement-planning-workflow';
import { useAgentDataFlow } from '@/lib/contexts/AgentDataContext';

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
    <div className="min-h-screen p-6 glass-card">
      <EngagementPlanningWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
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