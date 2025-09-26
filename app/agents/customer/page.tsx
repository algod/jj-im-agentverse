'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { Users } from 'lucide-react';
// Removed unused imports
import { CustomerPlanningWorkflow } from '@/components/agents/CustomerPlanningWorkflow';
import { customerPriorityWorkflow, executeWorkflowStep } from '@/lib/workflows/customer-priority-workflow';
import { jumpToModule } from '@/lib/workflows/workflow-utils';
import { useAgentDataFlow } from '@/lib/contexts/AgentDataContext';
import { DownstreamImpactPreview } from '@/components/agent-verse/DownstreamImpactPreview';
import { AgentHeader } from '@/components/ui/AgentHeader';
import { motion } from 'framer-motion';

function CustomerPlanningAgentContent() {
  const searchParams = useSearchParams();
  const [workflowMode, setWorkflowMode] = useState(true); // Changed to true by default
  // Generate a unique session ID for this workflow instance
  const [sessionId] = useState(() => `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const [activeWorkflow, setActiveWorkflow] = useState(() => ({
    ...customerPriorityWorkflow,
    id: sessionId // Add session ID to workflow
  }));
  const [brandContext] = useState({
    therapeutic_area: 'Oncology',
    brand_name: 'BrandX',
    objectives: ['Increase market share', 'Improve HCP engagement', 'Optimize resource allocation']
  });
  
  // Data flow integration
  const { currentData, upstreamData, updateData, dataAvailable, previewDownstreamImpact } = useAgentDataFlow('customer');
  const [pendingChanges, setPendingChanges] = useState<any>(null);
  
  // Check for deep linking parameters
  const targetModule = searchParams.get('module');
  const viewMode = searchParams.get('view');
  const autoPopulate = searchParams.get('autoPopulate') === 'true';
  
  // Start workflow automatically with deep linking support
  useEffect(() => {
    let updated = { ...customerPriorityWorkflow, id: sessionId }; // Ensure session ID is preserved
    
    // If deep linking to a specific module with auto-populate
    if (targetModule && autoPopulate) {
      // Map module names to step indices
      const moduleStepMap: Record<string, number> = {
        'persona': 1,
        'persona-analysis': 1,
        'performance': 2,
        'performance-metrics': 2,
        'potential': 3,
        'potential-prediction': 3,
        'preference': 4,
        'preference-mapping': 4,
        'microsegmentation': 5,
        'microsegment': 5
      };
      
      const targetStep = moduleStepMap[targetModule] || 1;
      
      // Use the jumpToModule utility with showAsCompleted flag for output views
      const showAsCompleted = viewMode === 'results';
      updated = jumpToModule(updated, targetStep, true, showAsCompleted);
    } else {
      // Normal workflow start - skip initialization and go to persona
      updated.currentStep = 1;
      updated = executeWorkflowStep(updated, 1);
    }
    
    setActiveWorkflow(updated);
  }, [targetModule, viewMode, autoPopulate, sessionId]);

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
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
      }}>
      {/* Ambient background effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>

      {/* Agent Header */}
      <AgentHeader agentName="Customer Planning" agentIcon={Users} agentColor="#60a5fa" />
      
      <div className="relative z-10 p-6 pt-20">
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