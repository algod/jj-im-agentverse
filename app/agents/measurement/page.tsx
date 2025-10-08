'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { MeasurementWorkflow } from '@/components/agents/MeasurementWorkflow';
import { measurementWorkflow, executeWorkflowStep } from '@/lib/workflows/measurement-workflow';
import { jumpToModule } from '@/lib/workflows/workflow-utils';
import { useAgentDataFlow } from '@/lib/contexts/AgentDataContext';
import { DownstreamImpactPreview } from '@/components/agent-verse/DownstreamImpactPreview';
import { AgentHeader } from '@/components/ui/AgentHeader';
import { BarChart3 } from 'lucide-react';

function MeasurementAgentContent() {
  const searchParams = useSearchParams();
  const [workflowMode, setWorkflowMode] = useState(true);
  const [sessionId] = useState(() => `measurement-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
  const [activeWorkflow, setActiveWorkflow] = useState(() => ({
    ...measurementWorkflow,
    id: sessionId
  }));
  
  const [selectedQuarter, setSelectedQuarter] = useState('Q4 2024');
  const [comparisonQuarters, setComparisonQuarters] = useState(['Q1 2024', 'Q2 2024', 'Q3 2024']);
  const [selectedBrand, setSelectedBrand] = useState('Vyndamax');
  
  // Data flow integration
  const { currentData, upstreamData, updateData, dataAvailable, previewDownstreamImpact } = useAgentDataFlow('measurement');
  const [pendingChanges, setPendingChanges] = useState<any>(null);
  
  // Check for deep linking parameters
  const targetModule = searchParams.get('module');
  const viewMode = searchParams.get('view');
  const autoPopulate = searchParams.get('autoPopulate') === 'true';
  
  // Start workflow automatically with deep linking support
  useEffect(() => {
    let updated = { ...measurementWorkflow, id: sessionId };
    
    if (targetModule && autoPopulate) {
      const moduleStepMap: Record<string, number> = {
        'funnel': 0,
        'planning-execution': 1,
        'execution-engagement': 2,
        'engagement-conversion': 3,
        'campaign-analytics': 4,
        'integration': 5
      };
      
      const targetStep = moduleStepMap[targetModule] || 0;
      const showAsCompleted = viewMode === 'results';
      updated = jumpToModule(updated, targetStep, true, showAsCompleted);
    } else {
      // Start with funnel overview - skip to first actual module
      updated.currentStep = 0;
      updated = executeWorkflowStep(updated, 0);
    }
    
    setActiveWorkflow(updated);
  }, [targetModule, viewMode, autoPopulate, sessionId]);

  const handleWorkflowComplete = () => {
    // Prepare changes for downstream agents
    const changes = {
      funnelMetrics: {
        planning: { count: 2847, rate: 100 },
        execution: { count: 2405, rate: 84.5 },
        engagement: { count: 1924, rate: 80.0, cei: 3.2 },
        conversion: { nbrx: 423, trx: 1256, claims: 892, rate: 22.0 }
      },
      quarterlyComparison: {
        current: selectedQuarter,
        previous: comparisonQuarters
      },
      recommendations: {
        budget: 'Shift $500K from conferences to digital channels',
        content: 'Develop 15 new assets for Champions segment',
        field: 'Activate speaker program follow-up trigger',
        orchestration: 'Optimize journey for Growers segment'
      },
      roi: {
        current: 3.4,
        projected: 4.2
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
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-orange-200 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-amber-200 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>
      
      {/* Agent Header */}
      <AgentHeader 
        agentName="Measurement & Insights" 
        agentIcon={BarChart3} 
        agentColor="#f97316"
        selectedBrand={selectedBrand}
        onBrandChange={setSelectedBrand}
      />
      
      <div className="relative z-10 p-6 pt-20">
        <MeasurementWorkflow
          workflow={activeWorkflow}
          onWorkflowUpdate={setActiveWorkflow}
          selectedQuarter={selectedQuarter}
          onQuarterChange={setSelectedQuarter}
          comparisonQuarters={comparisonQuarters}
          onComparisonChange={setComparisonQuarters}
          selectedBrand={selectedBrand}
          onComplete={handleWorkflowComplete}
        />
        
        {pendingChanges && (
          <DownstreamImpactPreview
            sourceAgent="Performance Measurement"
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

export default function MeasurementAgent() {
  return (
    <DarkThemeWrapper>
      <Suspense fallback={<div>Loading...</div>}>
        <MeasurementAgentContent />
      </Suspense>
    </DarkThemeWrapper>
  );
}