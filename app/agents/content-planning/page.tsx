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
    // Start from the first module (index 0)
    let updated = { ...contentPlanningWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <ContentPlanningWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
    </div>
  );
}

export default function ContentPlanningAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContentPlanningAgentContent />
    </Suspense>
  );
}