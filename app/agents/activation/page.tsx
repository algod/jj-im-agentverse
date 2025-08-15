'use client';

import { useState, useEffect, Suspense } from 'react';
import { DigitalActivationWorkflow } from '@/components/agents/workflows/DigitalActivationWorkflow';
import { digitalActivationWorkflow } from '@/lib/workflows/digital-activation-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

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
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <DigitalActivationWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
    </div>
  );
}

export default function DigitalActivationAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <DigitalActivationAgentContent />
    </Suspense>
  );
}