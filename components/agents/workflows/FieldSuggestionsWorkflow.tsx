'use client';

import { useState } from 'react';
import { Lightbulb, Search, Brain, Filter, BarChart3 } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { fieldSuggestionsWorkflow } from '@/lib/workflows/field-suggestions-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Treemap, Funnel, FunnelChart
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  detection: {
    id: 'detection',
    name: 'Trigger Detection',
    icon: Search,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#3B82F6' },
    description: 'Detect and configure trigger events'
  },
  analysis: {
    id: 'analysis',
    name: 'Behavior Analysis',
    icon: Brain,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Analyze HCP behavior patterns'
  },
  generation: {
    id: 'generation',
    name: 'Suggestion Generation',
    icon: Lightbulb,
    color: { primary: '#F59E0B', light: '#FBBF24', dark: '#F59E0B' },
    description: 'Generate contextual field suggestions'
  },
  prioritization: {
    id: 'prioritization',
    name: 'Priority Scoring',
    icon: Filter,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Prioritize suggestions using 40/40/20 rule'
  },
  monitoring: {
    id: 'monitoring',
    name: 'Performance Monitoring',
    icon: BarChart3,
    color: { primary: '#EF4444', light: '#F87171', dark: '#EF4444' },
    description: 'Track adoption and effectiveness'
  }
};

interface FieldSuggestionsWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function FieldSuggestionsWorkflow({ workflow, onWorkflowUpdate, brandContext }: FieldSuggestionsWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || fieldSuggestionsWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      detection: {
        triggers_configured: 7,
        trigger_details: [
          { 
            trigger: 'Speaker Program Follow-up', 
            priority: 1, 
            sensitivity: 85, 
            detected: 45,
            description: 'HCP attended but no follow-up within 7 days'
          },
          { 
            trigger: 'Low Fulfillment Rate', 
            priority: 2, 
            sensitivity: 75, 
            detected: 38,
            description: 'Prescription fulfillment < 60%'
          },
          { 
            trigger: 'Positive Payer Coverage', 
            priority: 3, 
            sensitivity: 70, 
            detected: 52,
            description: 'New favorable formulary status'
          },
          { 
            trigger: 'Slowed Prescribing', 
            priority: 4, 
            sensitivity: 65, 
            detected: 28,
            description: '30% decline in monthly scripts'
          },
          { 
            trigger: 'Single Script No Continuation', 
            priority: 5, 
            sensitivity: 60, 
            detected: 31,
            description: 'One-time prescriber without refills'
          },
          { 
            trigger: 'Email Engagement Signal', 
            priority: 6, 
            sensitivity: 55, 
            detected: 24,
            description: 'Multiple email opens, no action'
          },
          { 
            trigger: 'Early Potential Indicator', 
            priority: 7, 
            sensitivity: 50, 
            detected: 19,
            description: 'New HCP showing interest signals'
          }
        ],
        detection_timeline: [
          { day: 'Mon', triggered: 32 },
          { day: 'Tue', triggered: 41 },
          { day: 'Wed', triggered: 38 },
          { day: 'Thu', triggered: 45 },
          { day: 'Fri', triggered: 51 },
          { day: 'Sat', triggered: 15 },
          { day: 'Sun', triggered: 15 }
        ],
        sensitivity_impact: {
          high: { threshold: 80, suggestions: 98, accuracy: 92 },
          medium: { threshold: 60, suggestions: 156, accuracy: 85 },
          low: { threshold: 40, suggestions: 287, accuracy: 72 }
        }
      },
      analysis: {
        behavior_patterns: [
          { pattern: 'Declining Engagement', hcps: 143, severity: 'High', trend: -15 },
          { pattern: 'Opportunity Window', hcps: 198, severity: 'Medium', trend: 25 },
          { pattern: 'Stable Prescribing', hcps: 456, severity: 'Low', trend: 0 },
          { pattern: 'Growing Interest', hcps: 234, severity: 'Medium', trend: 35 },
          { pattern: 'At Risk', hcps: 89, severity: 'Critical', trend: -40 }
        ],
        engagement_history: {
          field_visits: { recent: 423, trend: 12 },
          email_opens: { recent: 1847, trend: 28 },
          web_visits: { recent: 632, trend: 45 },
          event_attendance: { recent: 127, trend: -8 }
        },
        barrier_correlation: [
          { barrier: 'Formulary', impact: 38, suggestions: 89 },
          { barrier: 'Referral', impact: 27, suggestions: 63 },
          { barrier: 'Side Effects', impact: 20, suggestions: 47 },
          { barrier: 'Insurance', impact: 10, suggestions: 23 },
          { barrier: 'Diagnostic', impact: 5, suggestions: 12 }
        ],
        predictive_scores: {
          response_likelihood: 72,
          conversion_potential: 65,
          churn_risk: 28,
          growth_opportunity: 81
        }
      },
      generation: {
        suggestions_created: 237,
        suggestion_types: [
          { type: 'Follow-up Call', count: 67, acceptance: 78 },
          { type: 'Email Campaign', count: 52, acceptance: 71 },
          { type: 'Sample Drop', count: 38, acceptance: 82 },
          { type: 'Peer Discussion', count: 31, acceptance: 68 },
          { type: 'Educational Material', count: 28, acceptance: 75 },
          { type: 'Virtual Meeting', count: 21, acceptance: 64 }
        ],
        content_mapping: {
          matched: 198,
          partial: 31,
          missing: 8,
          coverage: 95.7
        },
        personalization_score: 8.4,
        context_relevance: [
          { context: 'Recent Event', score: 9.2 },
          { context: 'Barrier-Specific', score: 8.8 },
          { context: 'Timing', score: 8.1 },
          { context: 'Channel Preference', score: 7.9 },
          { context: 'Historical Response', score: 8.5 }
        ]
      },
      prioritization: {
        priority_distribution: {
          rep_feedback: { weight: 40, suggestions: 95 },
          strategic_priority: { weight: 40, suggestions: 95 },
          behavior_severity: { weight: 20, suggestions: 47 }
        },
        scoring_breakdown: [
          { category: 'Critical', count: 28, score_range: '90-100' },
          { category: 'High', count: 67, score_range: '75-89' },
          { category: 'Medium', count: 89, score_range: '50-74' },
          { category: 'Low', count: 53, score_range: '25-49' }
        ],
        volume_control: {
          weekly_limit: 20,
          current_week: 18,
          utilization: 90,
          suppressed: 12
        },
        territory_distribution: [
          { territory: 'Northeast', suggestions: 45, reps: 12 },
          { territory: 'Southeast', suggestions: 52, reps: 15 },
          { territory: 'Midwest', suggestions: 38, reps: 10 },
          { territory: 'West', suggestions: 61, reps: 18 },
          { territory: 'Southwest', suggestions: 41, reps: 11 }
        ]
      },
      monitoring: {
        adoption_metrics: {
          overall_adoption: 74,
          completion_rate: 68,
          average_time_to_action: 2.3,
          feedback_score: 7.8
        },
        trigger_performance: [
          { trigger: 'Speaker Follow-up', completed: 82, ignored: 18, effectiveness: 8.5 },
          { trigger: 'Low Fulfillment', completed: 71, ignored: 29, effectiveness: 7.9 },
          { trigger: 'Payer Coverage', completed: 76, ignored: 24, effectiveness: 8.2 },
          { trigger: 'Slowed Prescribing', completed: 64, ignored: 36, effectiveness: 7.3 },
          { trigger: 'Single Script', completed: 69, ignored: 31, effectiveness: 7.6 }
        ],
        feedback_sentiment: {
          positive: 156,
          neutral: 58,
          negative: 23,
          categories: [
            { category: 'Helpful', count: 89 },
            { category: 'Timely', count: 67 },
            { category: 'Irrelevant', count: 23 },
            { category: 'Too Many', count: 15 },
            { category: 'Just Right', count: 43 }
          ]
        },
        impact_analysis: {
          prescriptions_influenced: 342,
          hcp_engagement_lift: 28,
          roi_improvement: 32,
          time_saved: '145 hours/month'
        }
      }
    };

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const COLORS = ['#3B82F6', '#8B5CF6', '#F59E0B', '#10B981', '#EF4444'];

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'detection':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Configured Triggers & Detection
              </h4>
              <div className="space-y-2">
                {results.trigger_details.slice(0, 4).map((item: any) => (
                  <div key={item.trigger} className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div className="flex justify-between items-start mb-1">
                      <div className="flex-1">
                        <span className="text-sm font-medium" style={{ color: zsColors.neutral.charcoal }}>
                          {item.trigger}
                        </span>
                        <p className="text-xs mt-1" style={{ color: zsColors.neutral.gray }}>
                          {item.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-bold" style={{ color: moduleConfigs.detection.color.primary }}>
                          {item.detected}
                        </span>
                        <p className="text-xs" style={{ color: zsColors.neutral.gray }}>detected</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs px-2 py-1 rounded bg-blue-100 text-blue-700">
                        Priority {item.priority}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>Sensitivity</span>
                        <div className="w-16 h-1.5 bg-gray-200 rounded-full">
                          <div className="h-full rounded-full" 
                            style={{ width: `${item.sensitivity}%`, backgroundColor: moduleConfigs.detection.color.primary }} />
                        </div>
                        <span className="text-xs font-medium">{item.sensitivity}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Weekly Detection Pattern
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <LineChart data={results.detection_timeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="triggered" stroke={moduleConfigs.detection.color.primary} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'analysis':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Behavior Pattern Analysis
              </h4>
              <div className="space-y-2">
                {results.behavior_patterns.map((item: any) => (
                  <div key={item.pattern} className="flex items-center justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div>
                      <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                        {item.pattern}
                      </span>
                      <span className={`ml-2 px-1.5 py-0.5 text-xs rounded ${
                        item.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                        item.severity === 'High' ? 'bg-orange-100 text-orange-700' :
                        item.severity === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {item.severity}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium">{item.hcps} HCPs</span>
                      <p className="text-xs" style={{ 
                        color: item.trend > 0 ? '#10B981' : item.trend < 0 ? '#EF4444' : zsColors.neutral.gray 
                      }}>
                        {item.trend > 0 ? '+' : ''}{item.trend}% trend
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Barrier Impact on Suggestions
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={results.barrier_correlation}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="barrier" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="suggestions" fill={moduleConfigs.analysis.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Predictive Scores
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(results.predictive_scores).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-2 rounded text-center" 
                    style={{ backgroundColor: `${moduleConfigs.analysis.color.primary}10` }}>
                    <p className="text-lg font-bold" style={{ color: moduleConfigs.analysis.color.primary }}>
                      {value}%
                    </p>
                    <p className="text-xs capitalize" style={{ color: zsColors.neutral.gray }}>
                      {key.replace('_', ' ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'generation':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Suggestion Types Generated
              </h4>
              <div className="space-y-2">
                {results.suggestion_types.map((item: any) => (
                  <div key={item.type} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                      {item.type}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">{item.count}</span>
                      <div className="flex items-center gap-1">
                        <div className="w-12 h-2 bg-gray-100 rounded-full">
                          <div className="h-full rounded-full" 
                            style={{ 
                              width: `${item.acceptance}%`,
                              backgroundColor: item.acceptance >= 75 ? '#10B981' : '#F59E0B'
                            }} />
                        </div>
                        <span className="text-xs">{item.acceptance}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Context Relevance Scores
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <RadarChart data={results.context_relevance}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="context" />
                  <PolarRadiusAxis angle={90} domain={[0, 10]} />
                  <Radar name="Score" dataKey="score" stroke={moduleConfigs.generation.color.primary} 
                    fill={moduleConfigs.generation.color.primary} fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 rounded" style={{ backgroundColor: `${moduleConfigs.generation.color.primary}10` }}>
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center">
                  <p className="text-2xl font-bold" style={{ color: moduleConfigs.generation.color.primary }}>
                    {results.suggestions_created}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Total Generated</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold" style={{ color: moduleConfigs.generation.color.primary }}>
                    {results.personalization_score}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Personalization</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'prioritization':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                40/40/20 Priority Distribution
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <RePieChart>
                  <Pie
                    data={Object.entries(results.priority_distribution).map(([key, value]: [string, any]) => ({
                      name: key.replace('_', ' ').charAt(0).toUpperCase() + key.replace('_', ' ').slice(1),
                      value: value.suggestions,
                      weight: value.weight
                    }))}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {Object.entries(results.priority_distribution).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </RePieChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Territory Distribution
              </h4>
              <div className="space-y-1">
                {results.territory_distribution.map((item: any) => (
                  <div key={item.territory} className="flex justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                      {item.territory}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs">{item.reps} reps</span>
                      <span className="text-sm font-medium">{item.suggestions} suggestions</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
              <h4 className="text-sm font-medium mb-2" style={{ color: zsColors.neutral.darkGray }}>
                Volume Control Status
              </h4>
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>This Week</p>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.prioritization.color.primary }}>
                    {results.volume_control.current_week}/{results.volume_control.weekly_limit}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Utilization</p>
                  <p className="text-lg font-bold" style={{ color: '#F59E0B' }}>
                    {results.volume_control.utilization}%
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Suppressed</p>
                  <p className="text-lg font-bold" style={{ color: '#EF4444' }}>
                    {results.volume_control.suppressed}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'monitoring':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Trigger Performance & Effectiveness
              </h4>
              <div className="space-y-2">
                {results.trigger_performance.slice(0, 3).map((item: any) => (
                  <div key={item.trigger} className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                        {item.trigger}
                      </span>
                      <span className="text-sm font-medium" style={{ 
                        color: item.effectiveness >= 8 ? '#10B981' : '#F59E0B' 
                      }}>
                        {item.effectiveness}/10
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full">
                        <div className="h-full rounded-full bg-green-500" 
                          style={{ width: `${item.completed}%` }} />
                      </div>
                      <span className="text-xs">{item.completed}% completed</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Feedback Sentiment Analysis
              </h4>
              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="text-center p-2 rounded" style={{ backgroundColor: '#10B98120' }}>
                  <p className="text-xl font-bold" style={{ color: '#10B981' }}>
                    {results.feedback_sentiment.positive}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Positive</p>
                </div>
                <div className="text-center p-2 rounded" style={{ backgroundColor: '#F59E0B20' }}>
                  <p className="text-xl font-bold" style={{ color: '#F59E0B' }}>
                    {results.feedback_sentiment.neutral}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Neutral</p>
                </div>
                <div className="text-center p-2 rounded" style={{ backgroundColor: '#EF444420' }}>
                  <p className="text-xl font-bold" style={{ color: '#EF4444' }}>
                    {results.feedback_sentiment.negative}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Negative</p>
                </div>
              </div>
            </div>

            <div className="p-3 rounded" style={{ 
              background: `linear-gradient(135deg, ${moduleConfigs.monitoring.color.primary}, ${moduleConfigs.monitoring.color.light})` 
            }}>
              <h4 className="text-sm font-medium mb-2 text-white">Impact Analysis</h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="text-white">
                  <p className="text-lg font-bold">{results.impact_analysis.prescriptions_influenced}</p>
                  <p className="text-xs opacity-90">Prescriptions Influenced</p>
                </div>
                <div className="text-white">
                  <p className="text-lg font-bold">+{results.impact_analysis.hcp_engagement_lift}%</p>
                  <p className="text-xs opacity-90">Engagement Lift</p>
                </div>
                <div className="text-white">
                  <p className="text-lg font-bold">+{results.impact_analysis.roi_improvement}%</p>
                  <p className="text-xs opacity-90">ROI Improvement</p>
                </div>
                <div className="text-white">
                  <p className="text-lg font-bold">{results.impact_analysis.time_saved}</p>
                  <p className="text-xs opacity-90">Time Saved</p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AgentWorkflowLayout
      workflow={currentWorkflow}
      onWorkflowUpdate={updateWorkflow}
      agentName="Field Suggestions Agent"
      agentIcon={Lightbulb}
      agentColor={{ primary: '#3B82F6', light: '#60A5FA' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
    />
  );
}