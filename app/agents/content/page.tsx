'use client';

import { useState, useEffect, Suspense } from 'react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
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
    // Start from the first module step (index 1, skipping the omni agent step)
    let updated = { ...contentApprovalWorkflow };
    updated.currentStep = 1;
    updated = executeWorkflowStep(updated, 1);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden"
      style={{ 
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
      }}>
      {/* Ambient background effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>
      
      <div className="relative z-10 p-6">
        <ContentApprovalWorkflow 
          workflow={activeWorkflow}
          onWorkflowUpdate={setActiveWorkflow}
          brandContext={brandContext} 
        />
      </div>
    </div>
  );
}

export default function ContentApprovalAgent() {
  return (
    <DarkThemeWrapper>
      <Suspense fallback={<div>Loading...</div>}>
        <ContentApprovalAgentContent />
      </Suspense>
    </DarkThemeWrapper>
  );
}