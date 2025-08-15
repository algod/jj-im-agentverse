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
    // Start from the first module (index 0)
    let updated = { ...aiOrchestrationWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <OrchestrationWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
    </div>
  );
}

export default function OrchestrationAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <OrchestrationAgentContent />
    </Suspense>
  );
}