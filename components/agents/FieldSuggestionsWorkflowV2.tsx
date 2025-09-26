'use client';

import React, { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import { Lightbulb, AlertCircle, BarChart3, Settings, TrendingUp, MessageSquare, Sliders, Save, RotateCcw, CheckCircle, TrendingDown, AlertTriangle, ChevronUp, ChevronDown } from 'lucide-react';
import { ThresholdSlider } from './preference/ThresholdSlider';
import { motion, AnimatePresence } from 'framer-motion';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './workflows/AgentWorkflowLayoutDark';
import { ModuleChatInterfaceDark } from './ModuleChatInterfaceDark';
import { fieldSuggestionsWorkflow } from '@/lib/workflows/field-suggestions-workflow';
import { executeWorkflowStep } from '@/lib/workflows/workflow-utils';
import { zsColors } from '@/lib/design-system/zs-colors';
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
  
  // Configuration state for interactive controls
  const [selectedTrigger, setSelectedTrigger] = useState<string>('speaker-program');
  const [businessRules, setBusinessRules] = useState<Record<string, any>>({
    days_since: 28,
    no_contact: 14
  });
  const [qualifyingHCPs, setQualifyingHCPs] = useState({ total: 0, byMicrosegment: {} });
  const [triggerConfigs, setTriggerConfigs] = useState<any[]>([
    { trigger: 'Speaker Program Follow-up', priority: 1, sensitivity: 85, threshold: '7 days no contact' },
    { trigger: 'Low Fulfillment Rate', priority: 2, sensitivity: 75, threshold: '<60% fulfillment' },
    { trigger: 'Positive Payer Coverage', priority: 3, sensitivity: 70, threshold: 'New favorable status' },
    { trigger: 'Prescribing Pace Slowdown', priority: 4, sensitivity: 65, threshold: '30% decline' },
    { trigger: 'One-Time Writer', priority: 5, sensitivity: 60, threshold: '42 days no repeat' },
    { trigger: 'High Engagement', priority: 6, sensitivity: 55, threshold: '3+ email opens' },
    { trigger: 'High Potential', priority: 7, sensitivity: 50, threshold: 'Target patient volume' }
  ]);
  const [prioritizationWeights, setPrioritizationWeights] = useState({ rep_feedback: 40, strategic_priority: 40, behavior_severity: 20 });
  const [volumeConstraints, setVolumeConstraints] = useState({ max_per_week: 20, max_per_hcp: 3, cooldown_period: 14 });
  const [showDeployPreview, setShowDeployPreview] = useState(false);
  const [deploymentStatus, setDeploymentStatus] = useState<'idle' | 'deploying' | 'success'>('idle');
  const [hasChanges, setHasChanges] = useState(false);
  const [showDeploymentModal, setShowDeploymentModal] = useState(false);
  const [impactMetrics, setImpactMetrics] = useState({
    expectedVolume: 14747,
    completionRate: 44,
    expectedCompleted: 6489
  });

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

  // Calculate qualifying HCPs based on business rules - moved outside renderModuleVisualization
  const calculateQualifyingHCPs = useCallback(() => {
    // Simulate calculation based on business rules
    const baseHCPs = 2847;
    let qualifyingCount = 0;
    
    if (selectedTrigger && businessRules) {
      // Define trigger definitions inline here to avoid reference issues
      const triggerDefinitions = {
        'speaker-program': {
          rules: [
            { id: 'days_since', min: 7, max: 60 },
            { id: 'no_contact', min: 7, max: 30 }
          ]
        },
        'low-fulfillment': {
          rules: [
            { id: 'fulfillment_rate', min: 10, max: 80 },
            { id: 'decline_percent', min: 5, max: 50 },
            { id: 'min_scripts', min: 1, max: 10 }
          ]
        },
        'payer-coverage': {
          rules: [
            { id: 'cancelled_therapies', min: 1, max: 10 },
            { id: 'days_since_coverage', min: 7, max: 90 }
          ]
        },
        'prescribing-slowdown': {
          rules: [
            { id: 'prev_monthly', min: 1, max: 20 },
            { id: 'current_scripts', min: 0, max: 10 },
            { id: 'lookback_days', min: 14, max: 90 }
          ]
        },
        'one-time-writer': {
          rules: [
            { id: 'days_since_script', min: 14, max: 90 },
            { id: 'no_refill_days', min: 14, max: 60 }
          ]
        },
        'high-engagement': {
          rules: [
            { id: 'email_opens', min: 1, max: 10 },
            { id: 'days_window', min: 7, max: 30 },
            { id: 'content_downloads', min: 1, max: 5 }
          ]
        },
        'high-potential': {
          rules: [
            { id: 'patient_count', min: 5, max: 100 },
            { id: 'condition_match', min: 30, max: 100 }
          ]
        }
      };
      
      const rules = triggerDefinitions[selectedTrigger as keyof typeof triggerDefinitions]?.rules || [];
      let multiplier = 1;
      
      rules.forEach(rule => {
        const value = businessRules[rule.id] || 50;
        const normalized = (value - rule.min) / (rule.max - rule.min);
        multiplier *= (1 - normalized * 0.5); // More restrictive = fewer HCPs
      });
      
      qualifyingCount = Math.round(baseHCPs * multiplier * 0.3); // 30% base qualification
    }
    
    // Calculate microsegment distribution
    const microsegments = {
      'Champions': Math.round(qualifyingCount * 0.15),
      'Growers': Math.round(qualifyingCount * 0.25),
      'Converters': Math.round(qualifyingCount * 0.20),
      'Maintainers': Math.round(qualifyingCount * 0.25),
      'Defenders': Math.round(qualifyingCount * 0.15)
    };
    
    setQualifyingHCPs({ total: qualifyingCount, byMicrosegment: microsegments });
  }, [selectedTrigger, businessRules]);

  // Calculate HCPs when rules change
  useEffect(() => {
    calculateQualifyingHCPs();
  }, [calculateQualifyingHCPs]);

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'suggestions':
        return (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-3">
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <div className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.active_triggers}
                </div>
                <div className="text-xs" style={{ color: zsColors.neutral.gray }}>Active Triggers</div>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <div className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.total_suggestions_fired.toLocaleString()}
                </div>
                <div className="text-xs" style={{ color: zsColors.neutral.gray }}>Total Fired</div>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <div className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.completion_rate}%
                </div>
                <div className="text-xs" style={{ color: zsColors.neutral.gray }}>Completion Rate</div>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                <div className="text-2xl font-bold" style={{ color: moduleConfigs.suggestions.color.primary }}>
                  {results.avg_time_to_action}
                </div>
                <div className="text-xs" style={{ color: zsColors.neutral.gray }}>Avg Action Time</div>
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
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#374151', fontWeight: '500' }} angle={-45} textAnchor="end" height={80} />
                  <YAxis tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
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
                  <div className="text-xs" style={{ color: '#D1D5DB' }}>Volume Limit</div>
                  <div className="text-sm font-medium" style={{ color: moduleConfigs.suggestions.color.primary }}>
                    {results.configuration_status.volume_constraint}
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: '#D1D5DB' }}>Expiration</div>
                  <div className="text-sm font-medium" style={{ color: moduleConfigs.suggestions.color.primary }}>
                    {results.configuration_status.expiration}
                  </div>
                </div>
                <div>
                  <div className="text-xs" style={{ color: '#D1D5DB' }}>Priority Rule</div>
                  <div className="text-sm font-medium" style={{ color: moduleConfigs.suggestions.color.primary }}>
                    {results.configuration_status.prioritization}
                  </div>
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
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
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
                <div className="text-2xl font-bold" style={{ color: moduleConfigs.feedback.color.primary }}>
                  {results.engagement_metrics.unique_hcps_reached.toLocaleString()}
                </div>
                <div className="text-xs" style={{ color: '#D1D5DB' }}>Unique HCPs Reached</div>
              </div>
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                <div className="text-2xl font-bold" style={{ color: moduleConfigs.feedback.color.primary }}>
                  {results.engagement_metrics.avg_suggestions_per_hcp}
                </div>
                <div className="text-xs" style={{ color: '#D1D5DB' }}>Avg Suggestions/HCP</div>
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
        // Define trigger configurations with business rules
        const triggerDefinitions = {
          'speaker-program': {
            name: 'Speaker Program Follow-Up',
            rules: [
              { id: 'days_since', label: 'Days since attendance', value: 28, min: 7, max: 60, unit: 'days' },
              { id: 'no_contact', label: 'No contact threshold', value: 14, min: 7, max: 30, unit: 'days' }
            ]
          },
          'low-fulfillment': {
            name: 'Low/Declining Fulfillment Rate',
            rules: [
              { id: 'fulfillment_rate', label: 'Fulfillment rate threshold', value: 40, min: 10, max: 80, unit: '%' },
              { id: 'decline_percent', label: 'Decline percentage', value: 20, min: 5, max: 50, unit: '%' },
              { id: 'min_scripts', label: 'Minimum scripts', value: 3, min: 1, max: 10, unit: 'scripts' }
            ]
          },
          'payer-coverage': {
            name: 'Positive Payer Coverage Change',
            rules: [
              { id: 'cancelled_therapies', label: 'Cancelled therapies count', value: 3, min: 1, max: 10, unit: 'patients' },
              { id: 'days_since_coverage', label: 'Days since coverage change', value: 30, min: 7, max: 90, unit: 'days' }
            ]
          },
          'prescribing-slowdown': {
            name: 'Prescribing Pace Slowdown',
            rules: [
              { id: 'prev_monthly', label: 'Previous monthly scripts', value: 5, min: 1, max: 20, unit: 'scripts' },
              { id: 'current_scripts', label: 'Current scripts threshold', value: 2, min: 0, max: 10, unit: 'scripts' },
              { id: 'lookback_days', label: 'Lookback period', value: 30, min: 14, max: 90, unit: 'days' }
            ]
          },
          'one-time-writer': {
            name: 'One-Time Writer Follow-up',
            rules: [
              { id: 'days_since_script', label: 'Days since single script', value: 42, min: 14, max: 90, unit: 'days' },
              { id: 'no_refill_days', label: 'No refill period', value: 30, min: 14, max: 60, unit: 'days' }
            ]
          },
          'high-engagement': {
            name: 'High Engagement, No Script',
            rules: [
              { id: 'email_opens', label: 'Email opens threshold', value: 3, min: 1, max: 10, unit: 'opens' },
              { id: 'days_window', label: 'Engagement window', value: 14, min: 7, max: 30, unit: 'days' },
              { id: 'content_downloads', label: 'Content downloads', value: 2, min: 1, max: 5, unit: 'downloads' }
            ]
          },
          'high-potential': {
            name: 'High Potential, No Script',
            rules: [
              { id: 'patient_count', label: 'Relevant patient count', value: 20, min: 5, max: 100, unit: 'patients' },
              { id: 'condition_match', label: 'Condition match score', value: 60, min: 30, max: 100, unit: '%' }
            ]
          }
        };


        // Note: calculateQualifyingHCPs is now defined at component level

        const currentTriggerConfig = selectedTrigger ? triggerDefinitions[selectedTrigger as keyof typeof triggerDefinitions] : null;

        return (
          <div className="space-y-6">
            {/* Business Rule Configuration Dashboard */}
            <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50">
              <h3 className="text-lg font-medium text-white mb-6">
                Trigger Business Rules Configuration
              </h3>
              
              {/* Trigger Selection Dropdown */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-300 mb-2">Select Trigger to Configure</label>
                <select
                  value={selectedTrigger}
                  onChange={(e) => {
                    setSelectedTrigger(e.target.value);
                    const newTrigger = triggerDefinitions[e.target.value as keyof typeof triggerDefinitions];
                    if (newTrigger) {
                      setBusinessRules(newTrigger.rules.reduce((acc, rule) => ({
                        ...acc,
                        [rule.id]: rule.value
                      }), {}));
                    }
                    setHasChanges(true);
                  }}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white text-sm focus:border-blue-500 focus:outline-none"
                >
                  {Object.entries(triggerDefinitions).map(([key, config]) => (
                    <option key={key} value={key}>{config.name}</option>
                  ))}
                </select>
              </div>

              {/* Business Rules Configuration */}
              {currentTriggerConfig && (
                <div className="space-y-4 mb-6">
                  <h4 className="text-sm font-medium text-gray-300">Configure Business Rules</h4>
                  <div className="grid grid-cols-1 gap-4">
                    {currentTriggerConfig.rules.map((rule) => (
                      <div key={rule.id} className="bg-gray-800/50 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-sm text-gray-400">{rule.label}</label>
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={businessRules[rule.id] || rule.value}
                              onChange={(e) => {
                                setBusinessRules({
                                  ...businessRules,
                                  [rule.id]: parseInt(e.target.value)
                                });
                                setHasChanges(true);
                              }}
                              min={rule.min}
                              max={rule.max}
                              className="w-20 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                            />
                            <span className="text-xs text-gray-500">{rule.unit}</span>
                          </div>
                        </div>
                        <input
                          type="range"
                          min={rule.min}
                          max={rule.max}
                          value={businessRules[rule.id] || rule.value}
                          onChange={(e) => {
                            setBusinessRules({
                              ...businessRules,
                              [rule.id]: parseInt(e.target.value)
                            });
                            setHasChanges(true);
                          }}
                          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                          style={{
                            background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${((businessRules[rule.id] || rule.value) - rule.min) / (rule.max - rule.min) * 100}%, #374151 ${((businessRules[rule.id] || rule.value) - rule.min) / (rule.max - rule.min) * 100}%, #374151 100%)`
                          }}
                        />
                        <div className="flex justify-between mt-1">
                          <span className="text-xs text-gray-600">{rule.min}</span>
                          <span className="text-xs text-gray-600">{rule.max}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* HCP Qualification Metrics */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg p-4">
                  <div className="text-xs text-gray-400 mb-1">Qualifying HCPs</div>
                  <div className="text-3xl font-bold text-white">{qualifyingHCPs.total.toLocaleString()}</div>
                  <div className="text-xs text-gray-500 mt-1">out of 2,847 total</div>
                </div>
                <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-lg p-4">
                  <div className="text-xs text-gray-400 mb-1">Qualification Rate</div>
                  <div className="text-3xl font-bold text-green-400">{Math.round((qualifyingHCPs.total / 2847) * 100)}%</div>
                  <div className="text-xs text-gray-500 mt-1">of HCP universe</div>
                </div>
              </div>

              {/* Microsegment Breakdown */}
              <div className="mb-6">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Microsegment Distribution</h4>
                <div className="space-y-2">
                  {Object.entries(qualifyingHCPs.byMicrosegment || {}).map(([segment, count]) => {
                    const percentage = qualifyingHCPs.total > 0 ? Math.round((count as number / qualifyingHCPs.total) * 100) : 0;
                    return (
                      <div key={segment} className="flex items-center gap-3">
                        <span className="text-xs text-gray-400 w-24">{segment}</span>
                        <div className="flex-1 bg-gray-700 rounded-full h-6 relative overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 flex items-center justify-end pr-2"
                            style={{ width: `${percentage}%` }}
                          >
                            <span className="text-xs text-white font-medium">{count as number}</span>
                          </div>
                        </div>
                        <span className="text-xs text-gray-500 w-12 text-right">{percentage}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Trigger Priority Management */}
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 mb-6">
                <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-blue-400" />
                  Trigger Priority Management
                </h3>
                
                <div className="space-y-3">
                  {triggerConfigs.map((trigger, idx) => (
                    <div key={idx} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700/30">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-500/20 flex items-center justify-center text-sm font-bold text-blue-400">
                            {trigger.priority}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">{trigger.trigger}</div>
                            <div className="text-xs text-gray-400">{trigger.threshold}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              if (idx > 0) {
                                const newConfigs = [...triggerConfigs];
                                [newConfigs[idx], newConfigs[idx - 1]] = [newConfigs[idx - 1], newConfigs[idx]];
                                newConfigs[idx].priority = idx + 1;
                                newConfigs[idx - 1].priority = idx;
                                setTriggerConfigs(newConfigs);
                                setHasChanges(true);
                              }
                            }}
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                            disabled={idx === 0}
                          >
                            <ChevronUp className="w-4 h-4 text-gray-400" />
                          </button>
                          <button
                            onClick={() => {
                              if (idx < triggerConfigs.length - 1) {
                                const newConfigs = [...triggerConfigs];
                                [newConfigs[idx], newConfigs[idx + 1]] = [newConfigs[idx + 1], newConfigs[idx]];
                                newConfigs[idx].priority = idx + 1;
                                newConfigs[idx + 1].priority = idx + 2;
                                setTriggerConfigs(newConfigs);
                                setHasChanges(true);
                              }
                            }}
                            className="p-1 hover:bg-gray-700 rounded transition-colors"
                            disabled={idx === triggerConfigs.length - 1}
                          >
                            <ChevronDown className="w-4 h-4 text-gray-400" />
                          </button>
                        </div>
                      </div>
                      
                      {/* Sensitivity Slider */}
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs text-gray-400">Sensitivity</label>
                          <span className="text-xs font-medium text-white">{trigger.sensitivity}%</span>
                        </div>
                        <input
                          type="range"
                          min="0"
                          max="100"
                          value={trigger.sensitivity}
                          onChange={(e) => {
                            const newConfigs = [...triggerConfigs];
                            newConfigs[idx].sensitivity = parseInt(e.target.value);
                            setTriggerConfigs(newConfigs);
                            setHasChanges(true);
                          }}
                          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                          style={{
                            background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${trigger.sensitivity}%, #374151 ${trigger.sensitivity}%, #374151 100%)`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Prioritization Weights Configuration */}
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 mb-6">
                <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-purple-400" />
                  Suggestion Prioritization Weights
                </h3>
                
                <div className="space-y-4">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-gray-300">Rep Feedback Weight</label>
                      <span className="text-sm font-medium text-white">{prioritizationWeights.rep_feedback}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={prioritizationWeights.rep_feedback}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        const remaining = 100 - value;
                        const strategic = Math.min(prioritizationWeights.strategic_priority, remaining);
                        const behavior = remaining - strategic;
                        setPrioritizationWeights({
                          rep_feedback: value,
                          strategic_priority: strategic,
                          behavior_severity: behavior
                        });
                        setHasChanges(true);
                      }}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #10B981 0%, #10B981 ${prioritizationWeights.rep_feedback}%, #374151 ${prioritizationWeights.rep_feedback}%, #374151 100%)`
                      }}
                    />
                  </div>
                  
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-gray-300">Strategic Priority Weight</label>
                      <span className="text-sm font-medium text-white">{prioritizationWeights.strategic_priority}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={prioritizationWeights.strategic_priority}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        const remaining = 100 - value;
                        const feedback = Math.min(prioritizationWeights.rep_feedback, remaining);
                        const behavior = remaining - feedback;
                        setPrioritizationWeights({
                          rep_feedback: feedback,
                          strategic_priority: value,
                          behavior_severity: behavior
                        });
                        setHasChanges(true);
                      }}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #8B5CF6 0%, #8B5CF6 ${prioritizationWeights.strategic_priority}%, #374151 ${prioritizationWeights.strategic_priority}%, #374151 100%)`
                      }}
                    />
                  </div>
                  
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-gray-300">Behavior Severity Weight</label>
                      <span className="text-sm font-medium text-white">{prioritizationWeights.behavior_severity}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={prioritizationWeights.behavior_severity}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        const remaining = 100 - value;
                        const feedback = Math.min(prioritizationWeights.rep_feedback, remaining);
                        const strategic = remaining - feedback;
                        setPrioritizationWeights({
                          rep_feedback: feedback,
                          strategic_priority: strategic,
                          behavior_severity: value
                        });
                        setHasChanges(true);
                      }}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #F59E0B 0%, #F59E0B ${prioritizationWeights.behavior_severity}%, #374151 ${prioritizationWeights.behavior_severity}%, #374151 100%)`
                      }}
                    />
                  </div>
                  
                  {/* Visual representation of the weights */}
                  <div className="mt-4 p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <div className="text-xs text-gray-400">Current Distribution:</div>
                      <div className="text-xs font-medium text-white">
                        {prioritizationWeights.rep_feedback}/{prioritizationWeights.strategic_priority}/{prioritizationWeights.behavior_severity}
                      </div>
                    </div>
                    <div className="flex h-6 rounded-full overflow-hidden">
                      <div 
                        className="bg-green-500 transition-all duration-300"
                        style={{ width: `${prioritizationWeights.rep_feedback}%` }}
                      />
                      <div 
                        className="bg-purple-500 transition-all duration-300"
                        style={{ width: `${prioritizationWeights.strategic_priority}%` }}
                      />
                      <div 
                        className="bg-amber-500 transition-all duration-300"
                        style={{ width: `${prioritizationWeights.behavior_severity}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Volume Constraints Configuration */}
              <div className="bg-gray-900/50 backdrop-blur-xl rounded-2xl p-6 border border-gray-700/50 mb-6">
                <h3 className="text-lg font-medium text-white mb-6 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-orange-400" />
                  Volume Constraints & Limits
                </h3>
                
                <div className="space-y-4">
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-gray-300">Max Suggestions per Week</label>
                      <span className="text-sm font-medium text-white">{volumeConstraints.max_per_week}</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="50"
                      value={volumeConstraints.max_per_week}
                      onChange={(e) => {
                        setVolumeConstraints({
                          ...volumeConstraints,
                          max_per_week: parseInt(e.target.value)
                        });
                        setHasChanges(true);
                      }}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #EF4444 0%, #EF4444 ${((volumeConstraints.max_per_week - 5) / 45) * 100}%, #374151 ${((volumeConstraints.max_per_week - 5) / 45) * 100}%, #374151 100%)`
                      }}
                    />
                    <div className="flex justify-between mt-1">
                      <span className="text-xs text-gray-600">5</span>
                      <span className="text-xs text-gray-600">50</span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-gray-300">Max Suggestions per HCP</label>
                      <span className="text-sm font-medium text-white">{volumeConstraints.max_per_hcp}</span>
                    </div>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      value={volumeConstraints.max_per_hcp}
                      onChange={(e) => {
                        setVolumeConstraints({
                          ...volumeConstraints,
                          max_per_hcp: parseInt(e.target.value)
                        });
                        setHasChanges(true);
                      }}
                      className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, #3B82F6 0%, #3B82F6 ${((volumeConstraints.max_per_hcp - 1) / 9) * 100}%, #374151 ${((volumeConstraints.max_per_hcp - 1) / 9) * 100}%, #374151 100%)`
                      }}
                    />
                    <div className="flex justify-between mt-1">
                      <span className="text-xs text-gray-600">1</span>
                      <span className="text-xs text-gray-600">10</span>
                    </div>
                  </div>
                  
                  <div className="bg-gray-800/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-sm text-gray-300">Cooldown Period (days)</label>
                      <input
                        type="number"
                        min="1"
                        max="30"
                        value={volumeConstraints.cooldown_period}
                        onChange={(e) => {
                          setVolumeConstraints({
                            ...volumeConstraints,
                            cooldown_period: parseInt(e.target.value) || 14
                          });
                          setHasChanges(true);
                        }}
                        className="w-20 px-2 py-1 bg-gray-700 border border-gray-600 rounded text-white text-sm"
                      />
                    </div>
                    <div className="text-xs text-gray-400 mt-2">
                      Minimum days between suggestions for the same HCP
                    </div>
                  </div>
                  
                  {/* Volume Impact Preview */}
                  <div className="mt-4 p-3 bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-lg">
                    <div className="text-xs text-gray-300 mb-2">Estimated Impact:</div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <div className="text-lg font-bold text-orange-400">
                          {Math.round(qualifyingHCPs.total * volumeConstraints.max_per_week / 7)}
                        </div>
                        <div className="text-xs text-gray-500">Daily Volume</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-red-400">
                          {volumeConstraints.max_per_week * 52}
                        </div>
                        <div className="text-xs text-gray-500">Annual/Rep</div>
                      </div>
                      <div>
                        <div className="text-lg font-bold text-amber-400">
                          {Math.round(365 / volumeConstraints.cooldown_period)}
                        </div>
                        <div className="text-xs text-gray-500">Max Touches/Year</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Impact Metrics */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="text-xs text-gray-400 mb-1">Expected Volume</div>
                  <div className="text-2xl font-bold text-white">{Math.round(qualifyingHCPs.total * 3.9).toLocaleString()}</div>
                  <div className="text-xs text-gray-500 mt-1">suggestions/month</div>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="text-xs text-gray-400 mb-1">Completion Rate</div>
                  <div className="text-2xl font-bold text-green-400">44%</div>
                  <div className="text-xs text-gray-500 mt-1">expected</div>
                </div>
                <div className="bg-gray-800/50 rounded-lg p-4">
                  <div className="text-xs text-gray-400 mb-1">Completed Actions</div>
                  <div className="text-2xl font-bold text-blue-400">{Math.round(qualifyingHCPs.total * 3.9 * 0.44).toLocaleString()}</div>
                  <div className="text-xs text-gray-500 mt-1">per month</div>
                </div>
              </div>

              {/* Deployment Preview */}
              <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 rounded-lg p-4 mb-6">
                <h4 className="text-sm font-medium text-white mb-3">Deployment Preview</h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2 text-xs text-gray-300">
                    <div className="flex items-center justify-between">
                      <span>Active Triggers:</span>
                      <span className="font-medium text-white">{triggerConfigs.length}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Avg Sensitivity:</span>
                      <span className="font-medium text-white">
                        {Math.round(triggerConfigs.reduce((sum, t) => sum + t.sensitivity, 0) / triggerConfigs.length)}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Qualifying HCPs:</span>
                      <span className="font-medium text-white">{qualifyingHCPs.total.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Field Reps Impacted:</span>
                      <span className="font-medium text-white">287</span>
                    </div>
                  </div>
                  <div className="space-y-2 text-xs text-gray-300">
                    <div className="flex items-center justify-between">
                      <span>Priority Weights:</span>
                      <span className="font-medium text-white">
                        {prioritizationWeights.rep_feedback}/{prioritizationWeights.strategic_priority}/{prioritizationWeights.behavior_severity}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Weekly Volume:</span>
                      <span className="font-medium text-white">{volumeConstraints.max_per_week}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Per HCP Limit:</span>
                      <span className="font-medium text-white">{volumeConstraints.max_per_hcp}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Cooldown:</span>
                      <span className="font-medium text-white">{volumeConstraints.cooldown_period} days</span>
                    </div>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-blue-500/20">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-300">Estimated Monthly Volume:</span>
                    <span className="font-bold text-white">
                      {Math.round(qualifyingHCPs.total * volumeConstraints.max_per_week * 4.3).toLocaleString()} suggestions
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeploymentModal(true)}
                  className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                  disabled={!hasChanges}
                >
                  Deploy Configuration
                </button>
                <button
                  onClick={() => {
                    // Reset all configurations to defaults
                    if (selectedTrigger) {
                      const trigger = triggerDefinitions[selectedTrigger as keyof typeof triggerDefinitions];
                      setBusinessRules(trigger.rules.reduce((acc, rule) => ({
                        ...acc,
                        [rule.id]: rule.value
                      }), {}));
                    }
                    // Reset trigger configs
                    setTriggerConfigs([
                      { trigger: 'Speaker Program Follow-up', priority: 1, sensitivity: 85, threshold: '7 days no contact' },
                      { trigger: 'Low Fulfillment Rate', priority: 2, sensitivity: 75, threshold: '<60% fulfillment' },
                      { trigger: 'Positive Payer Coverage', priority: 3, sensitivity: 70, threshold: 'New favorable status' },
                      { trigger: 'Prescribing Pace Slowdown', priority: 4, sensitivity: 65, threshold: '30% decline' },
                      { trigger: 'One-Time Writer', priority: 5, sensitivity: 60, threshold: '42 days no repeat' },
                      { trigger: 'High Engagement', priority: 6, sensitivity: 55, threshold: '3+ email opens' },
                      { trigger: 'High Potential', priority: 7, sensitivity: 50, threshold: 'Target patient volume' }
                    ]);
                    // Reset prioritization weights
                    setPrioritizationWeights({ rep_feedback: 40, strategic_priority: 40, behavior_severity: 20 });
                    // Reset volume constraints
                    setVolumeConstraints({ max_per_week: 20, max_per_hcp: 3, cooldown_period: 14 });
                    setHasChanges(false);
                  }}
                  className="px-4 py-3 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors"
                >
                  Reset All
                </button>
                <button className="px-4 py-3 bg-gray-800 text-gray-400 rounded-lg font-medium hover:bg-gray-700 transition-colors">
                  Save Draft
                </button>
              </div>
            </div>

            {/* Deployment Modal */}
            {showDeploymentModal && (
              <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
                <div className="bg-gray-900 rounded-2xl p-6 max-w-md w-full mx-4">
                  <h3 className="text-lg font-medium text-white mb-4">Confirm Deployment</h3>
                  <div className="text-sm text-gray-300 mb-6">
                    This will update the field suggestion configuration for all active territories. 
                    The changes will take effect immediately.
                  </div>
                  <div className="bg-gray-800/50 rounded-lg p-4 mb-6 max-h-60 overflow-y-auto">
                    <h4 className="text-xs font-medium text-gray-400 mb-2">Configuration Summary</h4>
                    <div className="space-y-3">
                      <div>
                        <div className="text-xs font-medium text-gray-300 mb-1">Trigger Configuration</div>
                        <ul className="space-y-1 text-xs text-gray-400">
                          <li>• Active Triggers: {triggerConfigs.length}</li>
                          <li>• Average Sensitivity: {Math.round(triggerConfigs.reduce((sum, t) => sum + t.sensitivity, 0) / triggerConfigs.length)}%</li>
                          <li>• Top Priority: {triggerConfigs[0]?.trigger}</li>
                        </ul>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-gray-300 mb-1">Prioritization Weights</div>
                        <ul className="space-y-1 text-xs text-gray-400">
                          <li>• Rep Feedback: {prioritizationWeights.rep_feedback}%</li>
                          <li>• Strategic Priority: {prioritizationWeights.strategic_priority}%</li>
                          <li>• Behavior Severity: {prioritizationWeights.behavior_severity}%</li>
                        </ul>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-gray-300 mb-1">Volume Constraints</div>
                        <ul className="space-y-1 text-xs text-gray-400">
                          <li>• Max per Week: {volumeConstraints.max_per_week} suggestions</li>
                          <li>• Max per HCP: {volumeConstraints.max_per_hcp} suggestions</li>
                          <li>• Cooldown Period: {volumeConstraints.cooldown_period} days</li>
                        </ul>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-gray-300 mb-1">Expected Impact</div>
                        <ul className="space-y-1 text-xs text-gray-400">
                          <li>• Qualifying HCPs: {qualifyingHCPs.total.toLocaleString()}</li>
                          <li>• Monthly Volume: {Math.round(qualifyingHCPs.total * volumeConstraints.max_per_week * 4.3).toLocaleString()}</li>
                          <li>• Projected Completion Rate: 44%</li>
                        </ul>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setShowDeploymentModal(false);
                        setDeploymentStatus('deploying');
                        // Simulate deployment
                        setTimeout(() => {
                          setDeploymentStatus('success');
                          setTimeout(() => {
                            setDeploymentStatus('idle');
                            setHasChanges(false);
                            alert('Configuration deployed successfully!');
                          }, 1500);
                        }, 2000);
                      }}
                      className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
                    >
                      Confirm Deployment
                    </button>
                    <button
                      onClick={() => setShowDeploymentModal(false)}
                      className="flex-1 px-4 py-2 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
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

  // Helper function for impact calculation (must be before return)
  const calculateImpact = useMemo(() => {
    return () => {
      const totalSuggestions = 28081;
      // Use default triggers if generateModuleResults is not available
      const defaultTriggers = [
        { sensitivity: 85 },
        { sensitivity: 75 },
        { sensitivity: 70 },
        { sensitivity: 65 },
        { sensitivity: 60 },
        { sensitivity: 55 },
        { sensitivity: 50 }
      ];
      
      const avgSensitivity = triggerConfigs.length > 0 
        ? triggerConfigs.reduce((sum, t) => sum + (t.sensitivity || 0), 0) / triggerConfigs.length
        : 65;
      
      const originalAvg = defaultTriggers.length > 0
        ? defaultTriggers.reduce((sum: number, t: any) => sum + (t.sensitivity || 0), 0) / defaultTriggers.length
        : 65;
      
      const changePercent = originalAvg !== 0 ? ((avgSensitivity - originalAvg) / originalAvg) * 100 : 0;
      const ratio = originalAvg !== 0 ? (avgSensitivity / originalAvg) : 1;
      const newSuggestions = Math.round(totalSuggestions * ratio);
      const hcpReach = Math.round(7265 * ratio);
      
      return {
        avgSensitivity: Math.round(avgSensitivity),
        changePercent: changePercent,
        changePercentStr: changePercent.toFixed(1),
        newSuggestions: isNaN(newSuggestions) ? totalSuggestions : newSuggestions,
        hcpReach: isNaN(hcpReach) ? 7265 : hcpReach,
        volumePerWeek: Math.round((isNaN(newSuggestions) ? totalSuggestions : newSuggestions) / 52)
      };
    };
  }, [triggerConfigs]);

  return (
    <>
      <AgentWorkflowLayout
        workflow={currentWorkflow}
        onWorkflowUpdate={updateWorkflow}
        agentName="Field Suggestions"
        agentIcon={Lightbulb}
        agentColor={{ primary: '#fbbf24', light: '#fcd34d', dark: '#f59e0b' }}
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
      
      {/* Deployment Preview Modal */}
      <AnimatePresence>
      {showDeployPreview && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0, 0, 0, 0.8)' }}
          onClick={() => setShowDeployPreview(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="bg-gray-900 rounded-2xl p-6 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold mb-4 text-white">Configuration Deployment Preview</h3>
            
            {/* Impact Summary */}
            <div className="mb-6 p-4 rounded-lg" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
              <h4 className="text-sm font-medium mb-3 text-white">Expected Impact</h4>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-xs text-gray-400">Suggestions Volume</div>
                  <div className="text-lg font-bold text-white">
                    {28081} → {calculateImpact().newSuggestions.toLocaleString()}
                    <span className="text-xs ml-2" style={{ color: calculateImpact().changePercent > 0 ? '#10B981' : '#EF4444' }}>
                      ({calculateImpact().changePercent > 0 ? '+' : ''}{calculateImpact().changePercentStr}%)
                    </span>
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">HCP Coverage</div>
                  <div className="text-lg font-bold text-white">
                    7,265 → {calculateImpact().hcpReach.toLocaleString()}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Weekly Volume</div>
                  <div className="text-lg font-bold text-white">
                    540 → {calculateImpact().volumePerWeek}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-gray-400">Est. Completion Rate</div>
                  <div className="text-lg font-bold text-white">
                    44% → {Math.min(60, Math.max(30, 44 + (calculateImpact().changePercent * 0.2))).toFixed(0)}%
                  </div>
                </div>
              </div>
            </div>
            
            {/* Changed Triggers List */}
            <div className="mb-6">
              <h4 className="text-sm font-medium mb-3 text-white">Configuration Changes</h4>
              <div className="space-y-2">
                {triggerConfigs.map((trigger, idx) => {
                  // Use the initial trigger configs as the baseline for comparison
                  const originalConfigs = [
                    { trigger: 'Speaker Program Follow-up', priority: 1, sensitivity: 85, threshold: '7 days no contact' },
                    { trigger: 'Low Fulfillment Rate', priority: 2, sensitivity: 75, threshold: '<60% fulfillment' },
                    { trigger: 'Positive Payer Coverage', priority: 3, sensitivity: 70, threshold: 'New favorable status' },
                    { trigger: 'Prescribing Pace Slowdown', priority: 4, sensitivity: 65, threshold: '30% decline' },
                    { trigger: 'One-Time Writer', priority: 5, sensitivity: 60, threshold: '42 days no repeat' },
                    { trigger: 'High Engagement', priority: 6, sensitivity: 55, threshold: '3+ email opens' },
                    { trigger: 'High Potential', priority: 7, sensitivity: 50, threshold: 'Target patient volume' }
                  ];
                  const original = originalConfigs[idx];
                  if (!original) return null;
                  
                  if (trigger.sensitivity !== original.sensitivity) {
                    return (
                      <div key={idx} className="flex items-center justify-between p-2 rounded" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
                        <span className="text-xs text-white">{trigger.trigger}</span>
                        <span className="text-xs">
                          <span className="text-gray-400">Sensitivity: </span>
                          <span className="text-gray-500 line-through">{original.sensitivity}%</span>
                          <span className="mx-2">→</span>
                          <span style={{ color: trigger.sensitivity > original.sensitivity ? '#10B981' : '#EF4444' }}>
                            {trigger.sensitivity}%
                          </span>
                        </span>
                      </div>
                    );
                  }
                  return null;
                })}
                
                {/* Show weight changes if any */}
                {(prioritizationWeights.rep_feedback !== 40 || 
                  prioritizationWeights.strategic_priority !== 40 || 
                  prioritizationWeights.behavior_severity !== 20) && (
                  <div className="p-2 rounded" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
                    <span className="text-xs text-white">Prioritization Weights: </span>
                    <span className="text-xs text-gray-400">
                      {prioritizationWeights.rep_feedback}/{prioritizationWeights.strategic_priority}/{prioritizationWeights.behavior_severity}
                    </span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeployPreview(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium"
                style={{ backgroundColor: 'rgba(107, 114, 128, 0.2)', color: '#9CA3AF' }}
              >
                Cancel
              </button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setDeploymentStatus('deploying');
                  setTimeout(() => {
                    setDeploymentStatus('success');
                    setTimeout(() => {
                      setShowDeployPreview(false);
                      setHasChanges(false);
                      setDeploymentStatus('idle');
                      // In a real app, this would save the configuration
                    }, 2000);
                  }, 2000);
                }}
                className="px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
                style={{ 
                  backgroundColor: moduleConfigs.configuration.color.primary,
                  color: '#ffffff'
                }}
                disabled={deploymentStatus !== 'idle'}
              >
                {deploymentStatus === 'deploying' && (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Settings size={16} />
                    </motion.div>
                    Deploying...
                  </>
                )}
                {deploymentStatus === 'success' && (
                  <>
                    <CheckCircle size={16} />
                    Deployed Successfully!
                  </>
                )}
                {deploymentStatus === 'idle' && (
                  <>
                    <Save size={16} />
                    Deploy Configuration
                  </>
                )}
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}

export default FieldSuggestionsWorkflowV2;