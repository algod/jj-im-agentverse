'use client';

import { useState, useEffect, Suspense } from 'react';
import { ContentGenerationWorkflow } from '@/components/agents/workflows/ContentGenerationWorkflow';
import { contentGenerationWorkflow } from '@/lib/workflows/content-generation-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

function ContentGenerationAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(contentGenerationWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX'
  });
  
  // Start workflow automatically
  useEffect(() => {
    console.log('[ContentGeneration] Initializing workflow...');
    console.log('[ContentGeneration] Initial workflow:', contentGenerationWorkflow);
    // Start from the first module (index 0)
    let updated = { ...contentGenerationWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    console.log('[ContentGeneration] Updated workflow after executeWorkflowStep:', updated);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <ContentGenerationWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
    </div>
  );
}

export default function ContentGenerationAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContentGenerationAgentContent />
    </Suspense>
  );
}