'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { Users } from 'lucide-react';
// Removed unused imports
import { CustomerPlanningWorkflow } from '@/components/agents/CustomerPlanningWorkflow';
import { customerPriorityWorkflow, executeWorkflowStep } from '@/lib/workflows/customer-priority-workflow';
import { useAgentDataFlow } from '@/lib/contexts/AgentDataContext';
import { DownstreamImpactPreview } from '@/components/agent-verse/DownstreamImpactPreview';
import { motion } from 'framer-motion';

function CustomerPlanningAgentContent() {
  const searchParams = useSearchParams();
  const [workflowMode, setWorkflowMode] = useState(true); // Changed to true by default
  const [activeWorkflow, setActiveWorkflow] = useState(customerPriorityWorkflow);
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX',
    objectives: ['Increase market share', 'Improve HCP engagement', 'Optimize resource allocation']
  });
  
  // Data flow integration
  const { currentData, upstreamData, updateData, dataAvailable, previewDownstreamImpact } = useAgentDataFlow('customer');
  const [pendingChanges, setPendingChanges] = useState<any>(null);
  
  // Start workflow automatically
  useEffect(() => {
    // Skip the initialization step (0) and start from the first actual module (persona at step 1)
    let updated = { ...customerPriorityWorkflow };
    updated.currentStep = 1; // Move to persona module
    updated = executeWorkflowStep(updated, 1);
    setActiveWorkflow(updated);
  }, []);

  const handleWorkflowComplete = () => {
    // Prepare changes for preview when workflow completes
    const changes = {
      prioritizedHCPs: 423,
      microsegments: ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'],
      totalOpportunity: '$45M',
      barriers: {
        'Formulary': 38,
        'Referral Pathways': 27,
        'Side Effects': 20,
        'Insurance': 10,
        'Diagnostic': 5
      },
      channelPreferences: {
        'Field': 62,
        'Digital': 38
      }
    };
    
    setPendingChanges(changes);
    updateData(changes);
  };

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
        <CustomerPlanningWorkflow
          workflow={activeWorkflow}
          onWorkflowUpdate={setActiveWorkflow}
          brandContext={brandContext}
        />
        {pendingChanges && (
          <DownstreamImpactPreview
            sourceAgent="Customer Planning"
            changes={pendingChanges}
            impacts={previewDownstreamImpact(pendingChanges)}
            onConfirm={() => {
              updateData(pendingChanges);
              setPendingChanges(null);
            }}
            onCancel={() => setPendingChanges(null)}
          />
        )}
      </div>
    </div>
  );
}

export default function CustomerPlanningAgent() {
  return (
    <DarkThemeWrapper>
      <Suspense fallback={<div>Loading...</div>}>
        <CustomerPlanningAgentContent />
      </Suspense>
    </DarkThemeWrapper>
  );
}