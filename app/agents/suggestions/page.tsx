'use client';

import { useState, useEffect, Suspense } from 'react';
import { FieldSuggestionsWorkflow } from '@/components/agents/workflows/FieldSuggestionsWorkflow';
import { fieldSuggestionsWorkflow } from '@/lib/workflows/field-suggestions-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

function FieldSuggestionsAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(fieldSuggestionsWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX'
  });
  
  // Start workflow automatically
  useEffect(() => {
    // Start from the first module (index 0)
    let updated = { ...fieldSuggestionsWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <FieldSuggestionsWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
    </div>
  );
}

export default function FieldSuggestionsAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FieldSuggestionsAgentContent />
    </Suspense>
  );
}