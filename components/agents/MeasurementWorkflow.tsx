'use client';

import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Target, Activity, MessageCircle, GitMerge } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './workflows/AgentWorkflowLayoutDark';
import { measurementWorkflow, generateFunnelMetrics, generateDriverAnalysis, generateIntegrationRecommendations } from '@/lib/workflows/measurement-workflow';
import { approveModuleStep, executeWorkflowStep } from '@/lib/workflows/workflow-utils';
import { FunnelOverview } from './measurement/modules/FunnelOverview';
import { PlanningToExecution } from './measurement/modules/PlanningToExecution';
import { ExecutionToEngagement } from './measurement/modules/ExecutionToEngagement';
import { EngagementToConversion } from './measurement/modules/EngagementToConversion';
import { CampaignAnalyticsChat } from './measurement/modules/CampaignAnalyticsChat';
import { IntegrationHub } from './measurement/modules/IntegrationHub';

const moduleConfigs: Record<string, ModuleConfig> = {
  funnel: {
    id: 'funnel',
    name: 'Customer Funnel',
    icon: BarChart3,
    color: { primary: '#f97316', light: '#fb923c', dark: '#ea580c' },
    description: 'Quarterly performance overview & campaign analysis. Try: "How many campaigns are live and show performance report"'
  },
  planningExecution: {
    id: 'planningExecution',
    name: 'Planning → Execution',
    icon: Target,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#2563EB' },
    description: 'Execution rate analysis'
  },
  executionEngagement: {
    id: 'executionEngagement',
    name: 'Execution → Engagement',
    icon: TrendingUp,
    color: { primary: '#10B981', light: '#34D399', dark: '#059669' },
    description: 'CEI and engagement metrics'
  },
  engagementConversion: {
    id: 'engagementConversion',
    name: 'Engagement → Conversion',
    icon: Activity,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#7C3AED' },
    description: 'NBRx, TRx, Claims analysis'
  },
  campaignAnalytics: {
    id: 'campaignAnalytics',
    name: 'Campaign Analytics Chat',
    icon: MessageCircle,
    color: { primary: '#06B6D4', light: '#22D3EE', dark: '#0891B2' },
    description: 'Interactive campaign performance analysis. Ask: "How many campaigns are live and show performance report"'
  },
  integration: {
    id: 'integration',
    name: 'Integration Hub',
    icon: GitMerge,
    color: { primary: '#EF4444', light: '#F87171', dark: '#DC2626' },
    description: 'Action plan generation'
  }
};

interface MeasurementWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  selectedQuarter?: string;
  onQuarterChange?: (quarter: string) => void;
  comparisonQuarters?: string[];
  onComparisonChange?: (quarters: string[]) => void;
  selectedBrand?: string;
  onComplete?: () => void;
}

export function MeasurementWorkflow({ 
  workflow = measurementWorkflow, 
  onWorkflowUpdate = () => {},
  selectedQuarter = 'Q4 2024',
  onQuarterChange = () => {},
  comparisonQuarters = ['Q1 2024', 'Q2 2024', 'Q3 2024'],
  onComparisonChange = () => {},
  selectedBrand = 'Vyndamax',
  onComplete = () => {}
}: MeasurementWorkflowProps) {
  const [moduleResults, setModuleResults] = useState<Record<string, any>>({});

  const generateModuleResults = async (moduleId: string) => {
    switch (moduleId) {
      case 'funnel':
        return {
          metrics: generateFunnelMetrics(),
          quarter: selectedQuarter,
          comparisonQuarters
        };
      
      case 'planningExecution':
        return {
          drivers: generateDriverAnalysis('planning-execution'),
          executionRate: 84.5,
          droppedHCPs: 442
        };
      
      case 'executionEngagement':
        return {
          drivers: generateDriverAnalysis('execution-engagement'),
          cei: 3.2,
          engagementRate: 80.0,
          droppedHCPs: 481
        };
      
      case 'engagementConversion':
        return {
          drivers: generateDriverAnalysis('engagement-conversion'),
          nbrx: 423,
          trx: 1256,
          claims: 892,
          conversionRate: 22.0
        };
      
      case 'campaignAnalytics':
        return {
          selectedBrand: selectedBrand
        };
      
      case 'integration':
        return {
          recommendations: generateIntegrationRecommendations()
        };
      
      default:
        return {};
    }
  };

  const renderModuleVisualization = (moduleId: string, results: any) => {
    const handleModuleComplete = () => {
      // Approve current step and advance to next
      if (workflow && onWorkflowUpdate) {
        const updatedWorkflow = approveModuleStep(workflow, workflow.currentStep);
        const nextWorkflow = executeWorkflowStep(updatedWorkflow, workflow.currentStep + 1);
        onWorkflowUpdate(nextWorkflow);
        
        // Call onComplete if this was the last module
        if (workflow.currentStep === workflow.steps.length - 1) {
          onComplete();
        }
      }
    };

    switch (moduleId) {
      case 'funnel':
        return (
          <FunnelOverview
            metrics={results?.metrics || generateFunnelMetrics()}
            quarter={selectedQuarter}
            comparisonQuarters={comparisonQuarters}
            onComplete={handleModuleComplete}
          />
        );
      
      case 'planningExecution':
        return (
          <PlanningToExecution
            data={results}
            analysis={{ drivers: results?.drivers || [] }}
            onComplete={handleModuleComplete}
          />
        );
      
      case 'executionEngagement':
        return (
          <ExecutionToEngagement
            data={results}
            onComplete={handleModuleComplete}
          />
        );
      
      case 'engagementConversion':
        return (
          <EngagementToConversion
            data={results}
            onComplete={handleModuleComplete}
          />
        );
      
      case 'campaignAnalytics':
        return (
          <CampaignAnalyticsChat
            selectedBrand={results?.selectedBrand || selectedBrand}
            onComplete={handleModuleComplete}
          />
        );
      
      case 'integration':
        return (
          <IntegrationHub
            recommendations={results?.recommendations}
            onComplete={handleModuleComplete}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <AgentWorkflowLayout
      workflow={workflow}
      onWorkflowUpdate={onWorkflowUpdate}
      agentName="Measurement & Insights"
      agentIcon={BarChart3}
      agentColor={{ primary: '#f97316', light: '#fb923c', dark: '#ea580c' }}
      moduleConfigs={moduleConfigs}
      hideHeader={true}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
      hideWorkflowButtons={true}
    />
  );
}