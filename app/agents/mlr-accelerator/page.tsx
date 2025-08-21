'use client';

import { useState, useEffect, Suspense } from 'react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { MLRAcceleratorWorkflow } from '@/components/agents/workflows/MLRAcceleratorWorkflow';
import { mlrAcceleratorWorkflow } from '@/lib/workflows/mlr-accelerator-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';

function MLRAcceleratorAgentContent() {
  const [activeWorkflow, setActiveWorkflow] = useState(mlrAcceleratorWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'Ledipasvir'
  });
  
  // Start workflow automatically
  useEffect(() => {
    // Start from the first module step
    let updated = { ...mlrAcceleratorWorkflow };
    updated.currentStep = 0;
    updated = executeWorkflowStep(updated, 0);
    setActiveWorkflow(updated);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden"
      style={{ 
        background: 'linear-gradient(180deg, #000000 0%, #0a0f1c 50%, #111827 100%)'
      }}>
      {/* Ambient background effect */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>
      
      <div className="relative z-10 p-6">
        <MLRAcceleratorWorkflow 
          workflow={activeWorkflow}
          onWorkflowUpdate={setActiveWorkflow}
          brandContext={brandContext} 
        />
      </div>
    </div>
  );
}

export default function MLRAcceleratorAgent() {
  return (
    <DarkThemeWrapper>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center bg-gray-900">
          <div className="text-white">Loading MLR Accelerator...</div>
        </div>
      }>
        <MLRAcceleratorAgentContent />
      </Suspense>
    </DarkThemeWrapper>
  );
}