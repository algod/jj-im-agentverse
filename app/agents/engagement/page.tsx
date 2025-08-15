'use client';

import { useState, useEffect, Suspense } from 'react';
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
    // Start the workflow from the first module
    const updated = executeWorkflowStep(activeWorkflow, 1);
    setActiveWorkflow(updated);
  }, []);

  // Just return the workflow component directly
  return <EngagementPlanningWorkflow brandContext={brandContext} />;
}

export default function EngagementPlanningAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <EngagementPlanningAgentContent />
    </Suspense>
  );
}