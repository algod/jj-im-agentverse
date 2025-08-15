'use client';

import { useState, useEffect, Suspense } from 'react';
import { OrchestrationWorkflow } from '@/components/agents/workflows/OrchestrationWorkflow';
import { aiOrchestrationWorkflow } from '@/lib/workflows/ai-orchestration-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

function OrchestrationAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(aiOrchestrationWorkflow);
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
  return <OrchestrationWorkflow brandContext={brandContext} />;
}

export default function OrchestrationAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OrchestrationAgentContent />
    </Suspense>
  );
}