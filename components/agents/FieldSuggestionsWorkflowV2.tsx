'use client';

import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { Lightbulb, AlertCircle, BarChart3, Settings, TrendingUp, MessageSquare } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './workflows/AgentWorkflowLayoutDark';
import { ModuleChatInterfaceDark } from './ModuleChatInterfaceDark';
import { fieldSuggestionsWorkflow } from '@/lib/workflows/field-suggestions-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Treemap, Funnel, FunnelChart
} from 'recharts';
import type { Suggestion } from '@/lib/types/field-suggestions';
import { 
  INITIAL_SUGGESTIONS, 
  BRAND_OBJECTIVES, 
  FEEDBACK_INFO, 
  REPORTING_INFO, 
  PERFORMANCE_DATA 
} from '@/lib/data/field-suggestions-data';

const moduleConfigs: Record<string, ModuleConfig> = {
  suggestions: {
    id: 'suggestions',
    name: 'Active Suggestions',
    icon: Lightbulb,
    color: { primary: '#F59E0B', light: '#FBBF24', dark: '#D97706' },
    description: 'Review current field suggestions and trigger configurations'
  },
  feedback: {
    id: 'feedback',
    name: 'Field Feedback Analytics',
    icon: TrendingUp,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#2563EB' },
    description: 'Analyze field feedback and performance data'
  },
  configuration: {
    id: 'configuration',
    name: 'Configuration & Optimization',
    icon: Settings,
    color: { primary: '#10B981', light: '#34D399', dark: '#059669' },
    description: 'Configure trigger sensitivity and prioritization'
  }
};

interface FieldSuggestionsWorkflowV2Props {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    objectives?: string[];
  };
}

function FieldSuggestionsWorkflowV2({ workflow, onWorkflowUpdate, brandContext }: FieldSuggestionsWorkflowV2Props) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || fieldSuggestionsWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;
  
  // Auto-start workflow on mount
  useEffect(() => {
    if (currentWorkflow.currentStep === 0 && currentWorkflow.steps[0].status === 'pending') {
      const startedWorkflow = executeWorkflowStep(currentWorkflow, 0);
      updateWorkflow(startedWorkflow);
    }
  }, []); // Only run once on mount
  
  // Module state for chat integration
  const [currentModuleId, setCurrentModuleId] = useState('suggestions');
  const [currentModuleResults, setCurrentModuleResults] = useState<any>(null);

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      suggestions: {
        active_triggers: 7,
        total_suggestions_fired: 28081,
        suggestions_list: INITIAL_SUGGESTIONS,
        trigger_performance: [
          { name: 'Speaker Program Follow-Up', fired: 501, completed: 48, dismissed: 5 },
          { name: 'Low Fulfillment Rate', fired: 7396, completed: 52, dismissed: 5 },
          { name: 'Positive Payer Coverage', fired: 1830, completed: 48, dismissed: 6 },
          { name: 'Prescribing Pace Slowdown', fired: 4931, completed: 57, dismissed: 4 },
          { name: 'One-Time Writer Follow-up', fired: 8980, completed: 39, dismissed: 9 },
          { name: 'High Engagement, No Script', fired: 2559, completed: 27, dismissed: 11 },
          { name: 'High Potential, No Script', fired: 1884, completed: 21, dismissed: 14 }
        ],
        completion_rate: 44,
        avg_time_to_action: '3.2 days',
        top_performing_trigger: 'Prescribing Pace Slowdown (57% completion)',
        configuration_status: {
          volume_constraint: '20 suggestions/week',
          expiration: '14 days',
          prioritization: '40/40/20 rule active'
        }
      },
      feedback: {
        overall_completion_rate: 44,
        dismissal_reasons: [
          { reason: 'Inappropriate Action', percentage: 15, count: 1234 },
          { reason: 'Handled by Colleague', percentage: 8, count: 658 },
          { reason: 'Logistical Reasons', percentage: 22, count: 1808 },
          { reason: 'HCP Not Accessible', percentage: 28, count: 2302 },
          { reason: 'Already Completed', percentage: 12, count: 987 },
          { reason: 'Not Clear', percentage: 2, count: 164 },
          { reason: 'Moved out of Territory', percentage: 13, count: 1069 }
        ],
        engagement_metrics: {
          unique_hcps_reached: 7265,
          hcps_called: '29%',
          hcps_emailed: '5%',
          avg_suggestions_per_hcp: 3.9
        },
        trend_data: [
          { month: 'Jan', completion_rate: 38, dismissal_rate: 14, not_engaged: 48 },
          { month: 'Feb', completion_rate: 41, dismissal_rate: 12, not_engaged: 47 },
          { month: 'Mar', completion_rate: 43, dismissal_rate: 11, not_engaged: 46 },
          { month: 'Apr', completion_rate: 44, dismissal_rate: 10, not_engaged: 46 },
          { month: 'May', completion_rate: 45, dismissal_rate: 9, not_engaged: 46 },
          { month: 'Jun', completion_rate: 44, dismissal_rate: 9, not_engaged: 47 }
        ],
        feedback_sentiment: {
          positive: 62,
          neutral: 28,
          negative: 10
        },
        improvement_areas: [
          'Reduce false positives for "HCP Not Accessible" triggers',
          'Improve timing of speaker program follow-ups',
          'Better coordination between co-located reps'
        ]
      },
      configuration: {
        current_triggers: [
          { trigger: 'Speaker Program Follow-up', priority: 1, sensitivity: 85, threshold: '7 days no contact' },
          { trigger: 'Low Fulfillment Rate', priority: 2, sensitivity: 75, threshold: '<60% fulfillment' },
          { trigger: 'Positive Payer Coverage', priority: 3, sensitivity: 70, threshold: 'New favorable status' },
          { trigger: 'Prescribing Pace Slowdown', priority: 4, sensitivity: 65, threshold: '30% decline' },
          { trigger: 'One-Time Writer', priority: 5, sensitivity: 60, threshold: '42 days no repeat' },
          { trigger: 'High Engagement', priority: 6, sensitivity: 55, threshold: '3+ email opens' },
          { trigger: 'High Potential', priority: 7, sensitivity: 50, threshold: 'Target patient volume' }
        ],
        prioritization_weights: {
          rep_feedback: 40,
          strategic_priority: 40,
          behavior_severity: 20
        },
        volume_constraints: {
          max_per_week: 20,
          max_per_hcp: 3,
          cooldown_period: '14 days'
        },
        suppression_rules: [
          'HCP marked permanently inaccessible',
          'Action completed in last 14 days',
          'HCP in vacation/leave status'
        ],
        optimization_recommendations: [
          'Increase sensitivity for "Positive Payer Coverage" (+10%)',
          'Reduce cooldown period to 10 days for high-priority triggers',
          'Add new trigger: "Competitive switch risk"'
        ]
      }
    };

    return results[moduleId];
  };

  const COLORS = ['#E87722', '#1A1D2D', '#8D939C', '#A9B2BC', '#F2994A', '#4F4F4F'];

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'suggestions':
        return (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-3">
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <p className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.active_triggers}
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Active Triggers</p>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <p className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.total_suggestions_fired.toLocaleString()}
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Total Fired</p>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <p className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.completion_rate}%
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Completion Rate</p>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <p className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.avg_time_to_action}
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Avg Action Time</p>
              </div>
            </div>

            {/* Trigger Performance Chart */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                Trigger Performance Overview
              </h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={results.trigger_performance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#D1D5DB' }} angle={-45} textAnchor="end" height={80} />
                  <YAxis tick={{ fontSize: 11, fill: '#D1D5DB' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Bar dataKey="completed" stackId="a" fill="#10B981" />
                  <Bar dataKey="dismissed" stackId="a" fill="#EF4444" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Active Suggestions List */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                Active Suggestion Types
              </h4>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {results.suggestions_list.map((suggestion: Suggestion) => (
                  <div key={suggestion.id} className="p-3 rounded-lg border" 
                    style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)', borderColor: '#374151' }}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium" style={{ color: '#ffffff' }}>
                          {suggestion.name}
                        </p>
                        <p className="text-xs mt-1" style={{ color: '#D1D5DB' }}>
                          {suggestion.description}
                        </p>
                      </div>
                      <span className="text-xs px-2 py-1 rounded" 
                        style={{ 
                          backgroundColor: suggestion.category === 'Physician Engagement' ? 'rgba(245, 158, 11, 0.2)' :
                                         suggestion.category === 'Access & Reimbursement' ? 'rgba(59, 130, 246, 0.2)' :
                                         'rgba(16, 185, 129, 0.2)',
                          color: suggestion.category === 'Physician Engagement' ? '#FBBF24' :
                                suggestion.category === 'Access & Reimbursement' ? '#60A5FA' :
                                '#34D399'
                        }}>
                        {suggestion.category}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Configuration Status */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
              <h4 className="text-xs font-medium mb-2" style={{ color: '#ffffff' }}>
                Current Configuration
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <p className="text-xs" style={{ color: '#D1D5DB' }}>Volume Limit</p>
                  <p className="text-sm font-medium" style={{ color: moduleConfigs.suggestions.color.primary }}>
                    {results.configuration_status.volume_constraint}
                  </p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#D1D5DB' }}>Expiration</p>
                  <p className="text-sm font-medium" style={{ color: moduleConfigs.suggestions.color.primary }}>
                    {results.configuration_status.expiration}
                  </p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#D1D5DB' }}>Priority Rule</p>
                  <p className="text-sm font-medium" style={{ color: moduleConfigs.suggestions.color.primary }}>
                    {results.configuration_status.prioritization}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'feedback':
        return (
          <div className="space-y-6">
            {/* Dismissal Reasons Pie Chart */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                Dismissal Reason Breakdown
              </h4>
              <ResponsiveContainer width="100%" height={200}>
                <RePieChart>
                  <Pie
                    data={results.dismissal_reasons}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="percentage"
                    nameKey="reason"
                    label={({reason, percentage}) => `${reason}: ${percentage}%`}
                  >
                    {results.dismissal_reasons.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </div>

            {/* Trend Analysis */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                Performance Trends
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={results.trend_data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#D1D5DB' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#D1D5DB' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                  />
                  <Legend />
                  <Line type="monotone" dataKey="completion_rate" stroke="#10B981" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="dismissal_rate" stroke="#EF4444" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="not_engaged" stroke="#6B7280" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Engagement Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                <p className="text-2xl font-bold" style={{ color: moduleConfigs.feedback.color.primary }}>
                  {results.engagement_metrics.unique_hcps_reached.toLocaleString()}
                </p>
                <p className="text-xs" style={{ color: '#D1D5DB' }}>Unique HCPs Reached</p>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                <p className="text-2xl font-bold" style={{ color: moduleConfigs.feedback.color.primary }}>
                  {results.engagement_metrics.avg_suggestions_per_hcp}
                </p>
                <p className="text-xs" style={{ color: '#D1D5DB' }}>Avg Suggestions/HCP</p>
              </div>
            </div>

            {/* Sentiment Analysis */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                Field Feedback Sentiment
              </h4>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-8 bg-gray-700 rounded-full overflow-hidden flex">
                  <div 
                    className="h-full transition-all duration-500"
                    style={{ 
                      width: `${results.feedback_sentiment.positive}%`,
                      backgroundColor: '#10B981'
                    }}
                  />
                  <div 
                    className="h-full transition-all duration-500"
                    style={{ 
                      width: `${results.feedback_sentiment.neutral}%`,
                      backgroundColor: '#6B7280'
                    }}
                  />
                  <div 
                    className="h-full transition-all duration-500"
                    style={{ 
                      width: `${results.feedback_sentiment.negative}%`,
                      backgroundColor: '#EF4444'
                    }}
                  />
                </div>
              </div>
              <div className="flex justify-between mt-2">
                <span className="text-xs" style={{ color: '#10B981' }}>Positive: {results.feedback_sentiment.positive}%</span>
                <span className="text-xs" style={{ color: '#6B7280' }}>Neutral: {results.feedback_sentiment.neutral}%</span>
                <span className="text-xs" style={{ color: '#EF4444' }}>Negative: {results.feedback_sentiment.negative}%</span>
              </div>
            </div>

            {/* Improvement Areas */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
              <h4 className="text-xs font-medium mb-2" style={{ color: '#ffffff' }}>
                Key Improvement Areas
              </h4>
              {results.improvement_areas.map((area: string, idx: number) => (
                <p key={idx} className="text-xs mb-1" style={{ color: '#D1D5DB' }}>
                  • {area}
                </p>
              ))}
            </div>
          </div>
        );

      case 'configuration':
        return (
          <div className="space-y-6">
            {/* Trigger Configuration Table */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                Trigger Configuration & Sensitivity
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
                      <th className="text-left p-2" style={{ color: '#D1D5DB' }}>Trigger</th>
                      <th className="text-center p-2" style={{ color: '#D1D5DB' }}>Priority</th>
                      <th className="text-center p-2" style={{ color: '#D1D5DB' }}>Sensitivity</th>
                      <th className="text-left p-2" style={{ color: '#D1D5DB' }}>Threshold</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.current_triggers.map((trigger: any, idx: number) => (
                      <tr key={idx} className="border-t" style={{ borderColor: '#374151' }}>
                        <td className="p-2" style={{ color: '#ffffff' }}>{trigger.trigger}</td>
                        <td className="text-center p-2">
                          <span className="px-2 py-1 rounded text-xs font-medium"
                            style={{ 
                              backgroundColor: trigger.priority <= 2 ? 'rgba(239, 68, 68, 0.2)' :
                                            trigger.priority <= 4 ? 'rgba(245, 158, 11, 0.2)' :
                                            'rgba(107, 114, 128, 0.2)',
                              color: trigger.priority <= 2 ? '#F87171' :
                                    trigger.priority <= 4 ? '#FBBF24' :
                                    '#9CA3AF'
                            }}>
                            P{trigger.priority}
                          </span>
                        </td>
                        <td className="text-center p-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className="w-16 h-2 bg-gray-700 rounded-full overflow-hidden">
                              <div 
                                className="h-full rounded-full"
                                style={{ 
                                  width: `${trigger.sensitivity}%`,
                                  backgroundColor: moduleConfigs.configuration.color.primary
                                }}
                              />
                            </div>
                            <span style={{ color: '#D1D5DB' }}>{trigger.sensitivity}%</span>
                          </div>
                        </td>
                        <td className="p-2" style={{ color: '#9CA3AF' }}>{trigger.threshold}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Prioritization Weights */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                40/40/20 Prioritization Rule
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <RadarChart data={[
                  { category: 'Rep Feedback', value: results.prioritization_weights.rep_feedback },
                  { category: 'Strategic Priority', value: results.prioritization_weights.strategic_priority },
                  { category: 'Behavior Severity', value: results.prioritization_weights.behavior_severity }
                ]}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="category" tick={{ fontSize: 11, fill: '#D1D5DB' }} />
                  <PolarRadiusAxis angle={90} domain={[0, 50]} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                  <Radar 
                    name="Weight %" 
                    dataKey="value" 
                    stroke={moduleConfigs.configuration.color.primary}
                    fill={moduleConfigs.configuration.color.primary}
                    fillOpacity={0.3}
                  />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Volume Constraints */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                <p className="text-xl font-bold" style={{ color: moduleConfigs.configuration.color.primary }}>
                  {results.volume_constraints.max_per_week}
                </p>
                <p className="text-xs" style={{ color: '#D1D5DB' }}>Max/Week</p>
              </div>
              <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                <p className="text-xl font-bold" style={{ color: moduleConfigs.configuration.color.primary }}>
                  {results.volume_constraints.max_per_hcp}
                </p>
                <p className="text-xs" style={{ color: '#D1D5DB' }}>Max/HCP</p>
              </div>
              <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                <p className="text-xl font-bold" style={{ color: moduleConfigs.configuration.color.primary }}>
                  {results.volume_constraints.cooldown_period}
                </p>
                <p className="text-xs" style={{ color: '#D1D5DB' }}>Cooldown</p>
              </div>
            </div>

            {/* Suppression Rules */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
              <h4 className="text-xs font-medium mb-2" style={{ color: '#ffffff' }}>
                Active Suppression Rules
              </h4>
              {results.suppression_rules.map((rule: string, idx: number) => (
                <div key={idx} className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#10B981' }} />
                  <p className="text-xs" style={{ color: '#D1D5DB' }}>{rule}</p>
                </div>
              ))}
            </div>

            {/* Optimization Recommendations */}
            <div className="p-3 rounded-lg border" style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', borderColor: moduleConfigs.configuration.color.primary }}>
              <h4 className="text-xs font-medium mb-2" style={{ color: moduleConfigs.configuration.color.primary }}>
                Optimization Recommendations
              </h4>
              {results.optimization_recommendations.map((rec: string, idx: number) => (
                <p key={idx} className="text-xs mb-1" style={{ color: '#D1D5DB' }}>
                  → {rec}
                </p>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Callback handlers for chat interface
  const handleParameterUpdate = useCallback((params: any) => {
    // Handle parameter updates from chat
    console.log('Parameter update:', params);
  }, []);
  
  const handleRerunRequest = useCallback((config: any) => {
    // Handle module re-run requests from chat
    console.log('Rerun request:', config);
  }, []);
  
  const handleVisualizationRequest = useCallback((type: string, data: any) => {
    // Handle visualization requests from chat
    console.log('Visualization request:', type, data);
  }, []);

  // Update current module when workflow changes
  useEffect(() => {
    const activeStep = currentWorkflow.steps[currentWorkflow.currentStep];
    if (activeStep && activeStep.module) {
      setCurrentModuleId(activeStep.module);
      // Get module results if available
      generateModuleResults(activeStep.module).then(results => {
        setCurrentModuleResults(results);
      });
    }
  }, [currentWorkflow.currentStep]);

  // Custom chat interface that uses ZAIDYN
  const renderChatInterface = () => (
    <ModuleChatInterfaceDark
      moduleId="field-suggestions"
      moduleName="ZAIDYN FieldScribe AI"
      moduleResults={currentModuleResults}
      workflowContext={{
        suggestions: INITIAL_SUGGESTIONS,
        brandObjectives: BRAND_OBJECTIVES,
        feedbackInfo: FEEDBACK_INFO,
        reportingInfo: REPORTING_INFO,
        performanceData: PERFORMANCE_DATA
      }}
      onParameterUpdate={handleParameterUpdate}
      onRerunRequest={handleRerunRequest}
      onVisualizationRequest={handleVisualizationRequest}
      sessionId={currentWorkflow.id}
    />
  );

  return (
    <AgentWorkflowLayout
      workflow={currentWorkflow}
      onWorkflowUpdate={updateWorkflow}
      agentName="Field Suggestions Agent"
      agentIcon={AlertCircle}
      agentColor={{ primary: '#F59E0B', light: '#FBBF24', dark: '#D97706' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
      customWorkflowContext={{
        workflowId: currentWorkflow.id,
        currentStep: currentWorkflow.currentStep,
        brandContext,
        suggestions: INITIAL_SUGGESTIONS,
        brandObjectives: BRAND_OBJECTIVES,
        feedbackInfo: FEEDBACK_INFO,
        reportingInfo: REPORTING_INFO,
        performanceData: PERFORMANCE_DATA
      }}
    />
  );
}

export default FieldSuggestionsWorkflowV2;