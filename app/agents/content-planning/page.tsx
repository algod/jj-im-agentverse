'use client';

import { useState, useEffect, Suspense } from 'react';
import { ContentPlanningWorkflow } from '@/components/agents/workflows/ContentPlanningWorkflow';
import { contentPlanningWorkflow } from '@/lib/workflows/content-planning-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

function ContentPlanningAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(contentPlanningWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX'
  });
  
  // Start workflow automatically
  useEffect(() => {
    const updated = executeWorkflowStep(activeWorkflow, 1);
    setActiveWorkflow(updated);
  }, []);

  // Just return the workflow component directly
  return <ContentPlanningWorkflow brandContext={brandContext} />;
}

export default function ContentPlanningAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContentPlanningAgentContent />
    </Suspense>
  );
}