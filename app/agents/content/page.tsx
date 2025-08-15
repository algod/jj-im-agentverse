'use client';

import { useState, useEffect, Suspense } from 'react';
import { ContentApprovalWorkflow } from '@/components/agents/workflows/ContentApprovalWorkflow';
import { contentApprovalWorkflow } from '@/lib/workflows/content-approval-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

function ContentApprovalAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(contentApprovalWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX'
  });
  
  // Start workflow automatically
  useEffect(() => {
    // Start from the first module (index 0)
    let updated = { ...contentApprovalWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: '#F5F5F5' }}>
      <ContentApprovalWorkflow 
        workflow={activeWorkflow}
        onWorkflowUpdate={setActiveWorkflow}
        brandContext={brandContext} 
      />
    </div>
  );
}

export default function ContentApprovalAgent() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ContentApprovalAgentContent />
    </Suspense>
  );
}