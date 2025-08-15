'use client';

import { useState, useEffect, Suspense } from 'react';
import { FieldCopilotWorkflow } from '@/components/agents/workflows/FieldCopilotWorkflow';
import { fieldCopilotWorkflow } from '@/lib/workflows/field-copilot-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

function FieldCopilotAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(fieldCopilotWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX'
  });
  
  // Start workflow automatically
  useEffect(() => {
    // Start from the first module (index 0)
    let updated = { ...fieldCopilotWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <FieldCopilotWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
    </div>
  );
}

export default function FieldCopilotAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FieldCopilotAgentContent />
    </Suspense>
  );
}