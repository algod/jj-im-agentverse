'use client';

import { useState } from 'react';
import { Bot, Calendar, Map, MessageSquare, TrendingUp } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { fieldCopilotWorkflow } from '@/lib/workflows/field-copilot-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, ComposedChart,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  context: {
    id: 'context',
    name: 'Context Gathering',
    icon: Map,
    color: { primary: '#002B5C', light: '#0075BE', dark: '#002B5C' },
    description: 'Gather HCP and territory context'
  },
  planning: {
    id: 'planning',
    name: 'Pre-Call Planning',
    icon: Calendar,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Generate pre-call insights and recommendations'
  },
  coaching: {
    id: 'coaching',
    name: 'Virtual Coaching',
    icon: Bot,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Provide AI-powered coaching scenarios'
  },
  assistance: {
    id: 'assistance',
    name: 'Call Assistance',
    icon: MessageSquare,
    color: { primary: '#F59E0B', light: '#FBBF24', dark: '#F59E0B' },
    description: 'Support during calls and follow-ups'
  },
  analytics: {
    id: 'analytics',
    name: 'Performance Analytics',
    icon: TrendingUp,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#3B82F6' },
    description: 'Track and analyze field performance'
  }
};

interface FieldCopilotWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function FieldCopilotWorkflow({ workflow, onWorkflowUpdate, brandContext }: FieldCopilotWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || fieldCopilotWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      context: {
        territory_overview: {
          territory: 'Northeast Region',
          total_hcps: 342,
          priority_hcps: 87,
          active_suggestions: 18,
          weekly_calls: 45,
          monthly_target: 180
        },
        hcp_segments: [
          { segment: 'Champions', count: 23, coverage: 91 },
          { segment: 'Growers', count: 31, coverage: 84 },
          { segment: 'Converters', count: 18, coverage: 72 },
          { segment: 'Maintainers', count: 12, coverage: 67 },
          { segment: 'Defenders', count: 3, coverage: 33 }
        ],
        top_barriers: [
          { barrier: 'Formulary', hcps: 32, impact: 'High' },
          { barrier: 'Referral Pathways', hcps: 28, impact: 'High' },
          { barrier: 'Side Effects', hcps: 15, impact: 'Medium' },
          { barrier: 'Insurance', hcps: 9, impact: 'Low' },
          { barrier: 'Diagnostic', hcps: 3, impact: 'Low' }
        ],
        recent_activity: {
          calls_this_week: 12,
          emails_sent: 23,
          samples_delivered: 8,
          events_scheduled: 2
        },
        performance_vs_peers: {
          call_frequency: { rep: 45, peer_avg: 42, percentile: 65 },
          conversion_rate: { rep: 18, peer_avg: 15, percentile: 78 },
          engagement_score: { rep: 7.8, peer_avg: 7.2, percentile: 72 }
        }
      },
      planning: {
        todays_calls: [
          {
            hcp: 'Dr. Sarah Johnson',
            time: '9:00 AM',
            type: 'In-Person',
            priority: 'High',
            barrier: 'Formulary',
            last_interaction: '3 weeks ago',
            objective: 'Address formulary concerns',
            talking_points: ['New coverage data', 'Patient access program', 'Success stories']
          },
          {
            hcp: 'Dr. Michael Chen',
            time: '11:30 AM',
            type: 'Virtual',
            priority: 'Medium',
            barrier: 'Side Effects',
            last_interaction: '6 weeks ago',
            objective: 'Discuss safety profile',
            talking_points: ['Updated safety data', 'Management strategies', 'Patient selection']
          },
          {
            hcp: 'Dr. Emily Rodriguez',
            time: '2:00 PM',
            type: 'In-Person',
            priority: 'High',
            barrier: 'Referral',
            last_interaction: '2 weeks ago',
            objective: 'Establish referral pathway',
            talking_points: ['Specialist network', 'Referral process', 'Care coordination']
          }
        ],
        content_recommendations: [
          { content: 'Formulary Coverage Guide', relevance: 95, hcp_count: 3 },
          { content: 'Safety Management Toolkit', relevance: 88, hcp_count: 2 },
          { content: 'Referral Network Map', relevance: 82, hcp_count: 2 },
          { content: 'Patient Success Stories', relevance: 78, hcp_count: 3 }
        ],
        weekly_priorities: {
          must_see: 8,
          should_see: 12,
          nice_to_see: 15,
          total_planned: 35
        },
        suggested_routing: [
          { day: 'Monday', locations: ['Hospital A', 'Clinic B'], distance: '42 miles' },
          { day: 'Tuesday', locations: ['Office Park C', 'Medical Center D'], distance: '38 miles' },
          { day: 'Wednesday', locations: ['Hospital E', 'Clinic F'], distance: '45 miles' },
          { day: 'Thursday', locations: ['Virtual Calls'], distance: '0 miles' },
          { day: 'Friday', locations: ['Hospital A', 'Office Park C'], distance: '35 miles' }
        ]
      },
      coaching: {
        scenario_results: [
          {
            scenario: 'Formulary Objection',
            attempts: 3,
            best_score: 8.5,
            improvement: '+2.1',
            feedback: 'Good use of data, strengthen value proposition'
          },
          {
            scenario: 'Safety Concerns',
            attempts: 2,
            best_score: 7.8,
            improvement: '+1.5',
            feedback: 'Excellent empathy, include more clinical evidence'
          },
          {
            scenario: 'Competition Comparison',
            attempts: 4,
            best_score: 9.1,
            improvement: '+3.2',
            feedback: 'Strong differentiation, maintain professional tone'
          }
        ],
        skill_assessment: {
          clinical_knowledge: 85,
          objection_handling: 78,
          relationship_building: 92,
          product_positioning: 81,
          closing_skills: 74
        },
        improvement_areas: [
          { area: 'Closing Skills', current: 74, target: 85, action: 'Practice trial closes' },
          { area: 'Objection Handling', current: 78, target: 90, action: 'Review common objections' },
          { area: 'Product Positioning', current: 81, target: 90, action: 'Study competitive landscape' }
        ],
        coaching_sessions: {
          completed: 12,
          scheduled: 3,
          average_duration: '15 min',
          satisfaction: 4.6
        }
      },
      assistance: {
        real_time_support: {
          calls_supported: 34,
          questions_answered: 67,
          materials_provided: 89,
          average_response: '< 30 sec'
        },
        common_questions: [
          { question: 'Dosing adjustments for elderly?', frequency: 12, category: 'Clinical' },
          { question: 'Coverage verification process?', frequency: 9, category: 'Access' },
          { question: 'Comparative efficacy data?', frequency: 7, category: 'Product' },
          { question: 'Patient assistance programs?', frequency: 6, category: 'Support' },
          { question: 'Drug interactions?', frequency: 5, category: 'Safety' }
        ],
        email_templates: [
          { template: 'Follow-up after speaker program', usage: 23, success_rate: 78 },
          { template: 'New coverage announcement', usage: 18, success_rate: 82 },
          { template: 'Clinical trial results', usage: 15, success_rate: 71 },
          { template: 'Thank you for meeting', usage: 34, success_rate: 85 }
        ],
        scheduling_assistance: {
          appointments_scheduled: 28,
          reschedules_handled: 7,
          conflicts_resolved: 4,
          optimization_savings: '6 hours/week'
        }
      },
      analytics: {
        performance_metrics: {
          calls_completed: 178,
          conversion_rate: 18.5,
          average_call_duration: '12 min',
          follow_up_rate: 82,
          sample_drop_rate: 45
        },
        trend_analysis: [
          { month: 'Jan', calls: 165, conversions: 28 },
          { month: 'Feb', calls: 172, conversions: 31 },
          { month: 'Mar', calls: 178, conversions: 33 },
          { month: 'Apr', calls: 185, conversions: 37 },
          { month: 'May', calls: 192, conversions: 41 },
          { month: 'Jun', calls: 198, conversions: 44 }
        ],
        territory_rankings: {
          overall: { rank: 3, total: 15, percentile: 80 },
          call_activity: { rank: 5, total: 15, percentile: 67 },
          conversion: { rank: 2, total: 15, percentile: 87 },
          engagement: { rank: 4, total: 15, percentile: 73 }
        },
        feedback_summary: {
          hcp_satisfaction: 8.2,
          rep_confidence: 7.8,
          manager_rating: 4.5,
          peer_benchmark: '+0.6'
        },
        roi_impact: {
          prescriptions_influenced: 234,
          revenue_generated: '$2.8M',
          efficiency_gain: '18%',
          time_saved: '8 hours/week'
        }
      }
    };

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const COLORS = ['#002B5C', '#10B981', '#8B5CF6', '#F59E0B', '#3B82F6'];

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'context':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Territory Overview
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-2 rounded text-center" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.context.color.primary }}>
                    {results.territory_overview.total_hcps}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Total HCPs</p>
                </div>
                <div className="p-2 rounded text-center" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-xl font-bold" style={{ color: '#10B981' }}>
                    {results.territory_overview.priority_hcps}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Priority HCPs</p>
                </div>
                <div className="p-2 rounded text-center" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-xl font-bold" style={{ color: '#F59E0B' }}>
                    {results.territory_overview.active_suggestions}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Active Suggestions</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                HCP Segment Coverage
              </h4>
              <div className="space-y-2">
                {results.hcp_segments.map((item: any) => (
                  <div key={item.segment} className="flex items-center justify-between">
                    <span className="text-sm w-24" style={{ color: zsColors.neutral.charcoal }}>
                      {item.segment}
                    </span>
                    <div className="flex items-center gap-2 flex-1">
                      <div className="flex-1 h-2 bg-gray-100 rounded-full">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.coverage}%` }}
                          className="h-full rounded-full"
                          style={{ 
                            backgroundColor: item.coverage >= 80 ? '#10B981' : 
                              item.coverage >= 60 ? '#F59E0B' : '#EF4444'
                          }}
                        />
                      </div>
                      <span className="text-xs w-8 text-right">{item.coverage}%</span>
                      <span className="text-xs w-12 text-right">{item.count} HCPs</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Performance vs Peers
              </h4>
              <div className="space-y-2">
                {Object.entries(results.performance_vs_peers).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs capitalize" style={{ color: zsColors.neutral.gray }}>
                        {key.replace('_', ' ')}
                      </span>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium">{value.rep}</span>
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>
                          vs {value.peer_avg} avg
                        </span>
                        <span className={`px-2 py-1 text-xs rounded ${
                          value.percentile >= 75 ? 'bg-green-100 text-green-700' :
                          value.percentile >= 50 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {value.percentile}th %ile
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'planning':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Today&apos;s Call Schedule
              </h4>
              <div className="space-y-2">
                {results.todays_calls.map((call: any, index: number) => (
                  <div key={index} className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-sm font-medium" style={{ color: zsColors.neutral.charcoal }}>
                          {call.hcp}
                        </p>
                        <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                          {call.time} • {call.type}
                        </p>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded ${
                        call.priority === 'High' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {call.priority}
                      </span>
                    </div>
                    <div className="text-xs" style={{ color: zsColors.neutral.gray }}>
                      <p>Barrier: {call.barrier} • Last: {call.last_interaction}</p>
                      <p className="mt-1">Objective: {call.objective}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Weekly Priorities
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={[
                  { category: 'Must See', value: results.weekly_priorities.must_see },
                  { category: 'Should See', value: results.weekly_priorities.should_see },
                  { category: 'Nice to See', value: results.weekly_priorities.nice_to_see }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill={moduleConfigs.planning.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Content Recommendations
              </h4>
              <div className="space-y-1">
                {results.content_recommendations.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between p-2 rounded"
                    style={{ backgroundColor: '#10B98110' }}>
                    <span className="text-xs" style={{ color: zsColors.neutral.charcoal }}>
                      {item.content}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{item.relevance}% match</span>
                      <span className="text-xs font-medium">{item.hcp_count} HCPs</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'coaching':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Skill Assessment Radar
              </h4>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={Object.entries(results.skill_assessment).map(([key, value]) => ({
                  skill: key.split('_').map(word => 
                    word.charAt(0).toUpperCase() + word.slice(1)
                  ).join(' '),
                  score: value
                }))}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="skill" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar name="Skills" dataKey="score" stroke={moduleConfigs.coaching.color.primary} 
                    fill={moduleConfigs.coaching.color.primary} fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Recent Coaching Scenarios
              </h4>
              <div className="space-y-2">
                {results.scenario_results.map((item: any) => (
                  <div key={item.scenario} className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium" style={{ color: zsColors.neutral.charcoal }}>
                          {item.scenario}
                        </p>
                        <p className="text-xs mt-1" style={{ color: zsColors.neutral.gray }}>
                          {item.feedback}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold" style={{ color: moduleConfigs.coaching.color.primary }}>
                          {item.best_score}
                        </p>
                        <p className="text-xs" style={{ color: '#10B981' }}>
                          {item.improvement}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Improvement Focus Areas
              </h4>
              <div className="space-y-2">
                {results.improvement_areas.map((item: any) => (
                  <div key={item.area} className="flex items-center justify-between">
                    <span className="text-xs" style={{ color: zsColors.neutral.gray }}>
                      {item.area}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs">{item.current}</span>
                      <div className="w-20 h-2 bg-gray-100 rounded-full">
                        <div className="h-full rounded-full" 
                          style={{ 
                            width: `${(item.current / item.target) * 100}%`,
                            backgroundColor: moduleConfigs.coaching.color.primary
                          }} />
                      </div>
                      <span className="text-xs font-medium">{item.target}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'assistance':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Real-Time Support Metrics
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(results.real_time_support).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-2 rounded text-center" 
                    style={{ backgroundColor: `${moduleConfigs.assistance.color.primary}10` }}>
                    <p className="text-lg font-bold" style={{ color: moduleConfigs.assistance.color.primary }}>
                      {value}
                    </p>
                    <p className="text-xs capitalize" style={{ color: zsColors.neutral.gray }}>
                      {key.replace('_', ' ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Common Questions
              </h4>
              <div className="space-y-1">
                {results.common_questions.slice(0, 3).map((item: any, index: number) => (
                  <div key={index} className="flex justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div>
                      <p className="text-xs" style={{ color: zsColors.neutral.charcoal }}>
                        {item.question}
                      </p>
                      <span className="text-xs" style={{ color: zsColors.neutral.gray }}>
                        {item.category}
                      </span>
                    </div>
                    <span className="text-sm font-medium">{item.frequency}x</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Email Template Performance
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={results.email_templates} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 100]} />
                  <YAxis dataKey="template" type="category" width={120} />
                  <Tooltip />
                  <Bar dataKey="success_rate" fill={moduleConfigs.assistance.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Performance Trend
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <ComposedChart data={results.trend_analysis}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Bar yAxisId="left" dataKey="calls" fill={moduleConfigs.analytics.color.light} />
                  <Line yAxisId="right" type="monotone" dataKey="conversions" 
                    stroke={moduleConfigs.analytics.color.primary} strokeWidth={2} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Territory Rankings
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(results.territory_rankings).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <p className="text-xs capitalize mb-1" style={{ color: zsColors.neutral.gray }}>
                      {key.replace('_', ' ')}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold" style={{ 
                        color: value.percentile >= 80 ? '#10B981' : 
                          value.percentile >= 60 ? '#F59E0B' : '#EF4444'
                      }}>
                        #{value.rank}
                      </span>
                      <span className="text-xs">of {value.total}</span>
                      <span className={`px-2 py-1 text-xs rounded ${
                        value.percentile >= 80 ? 'bg-green-100 text-green-700' :
                        value.percentile >= 60 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {value.percentile}%ile
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded" style={{ 
              background: `linear-gradient(135deg, ${moduleConfigs.analytics.color.primary}, ${moduleConfigs.analytics.color.light})` 
            }}>
              <h4 className="text-sm font-medium mb-3 text-white">ROI Impact</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="text-white">
                  <p className="text-xl font-bold">{results.roi_impact.prescriptions_influenced}</p>
                  <p className="text-xs opacity-90">Prescriptions Influenced</p>
                </div>
                <div className="text-white">
                  <p className="text-xl font-bold">{results.roi_impact.revenue_generated}</p>
                  <p className="text-xs opacity-90">Revenue Generated</p>
                </div>
                <div className="text-white">
                  <p className="text-xl font-bold">{results.roi_impact.efficiency_gain}</p>
                  <p className="text-xs opacity-90">Efficiency Gain</p>
                </div>
                <div className="text-white">
                  <p className="text-xl font-bold">{results.roi_impact.time_saved}</p>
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
      agentName="Field Copilot Agent"
      agentIcon={Bot}
      agentColor={{ primary: '#002B5C', light: '#0075BE' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
    />
  );
}