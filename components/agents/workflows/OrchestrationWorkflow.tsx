'use client';

import { useState } from 'react';
import { Brain, Cpu, Zap, Target } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { aiOrchestrationWorkflow } from '@/lib/workflows/ai-orchestration-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Sankey, AreaChart, Area, Cell
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  training: {
    id: 'training',
    name: 'Model Training',
    icon: Cpu,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Automated BERT model training with NBE prediction'
  },
  explainability: {
    id: 'explainability',
    name: 'Model Explainability',
    icon: Brain,
    color: { primary: '#F97316', light: '#FB923C', dark: '#F97316' },
    description: 'Extract insights and patterns from BERT attention'
  },
  optimization: {
    id: 'optimization',
    name: 'Sequence Optimization',
    icon: Zap,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#3B82F6' },
    description: 'Genetic algorithm optimization for journeys'
  },
  personalization: {
    id: 'personalization',
    name: 'Content Personalization',
    icon: Target,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Micro-affinity based content recommendations'
  }
};

interface OrchestrationWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function OrchestrationWorkflow({ workflow, onWorkflowUpdate, brandContext }: OrchestrationWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || aiOrchestrationWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    // Simulate automated processing with no human intervention
    const results: Record<string, any> = {
      training: {
        dataQuality: {
          status: 'Passed',
          checks: [
            { metric: 'Data Volume', status: 'OK', value: '2,847 HCPs, 24 months' },
            { metric: 'Missing Values', status: 'OK', value: '< 2%' },
            { metric: 'Outliers', status: 'Warning', value: '15 HCPs flagged' },
            { metric: 'Consistency', status: 'OK', value: '98.5% consistent' }
          ]
        },
        modelMetrics: {
          rSquare: 0.78,
          mape: 12.4,
          mae: 4.1,
          overfitting: 3.2
        },
        trainingProgress: [
          { epoch: 1, loss: 0.68, accuracy: 72 },
          { epoch: 5, loss: 0.42, accuracy: 81 },
          { epoch: 10, loss: 0.31, accuracy: 85 },
          { epoch: 15, loss: 0.24, accuracy: 87 },
          { epoch: 20, loss: 0.19, accuracy: 89 }
        ],
        featureImportance: [
          { feature: 'HCP Engagement Score', importance: 0.85 },
          { feature: 'Virtual Engagement', importance: 0.72 },
          { feature: 'Digital Affinity', importance: 0.65 },
          { feature: 'Channel Preference', importance: 0.58 },
          { feature: 'Content Consumption', importance: 0.45 }
        ],
        performanceGoals: {
          rSquare: { target: 0.75, achieved: 0.78, status: 'Exceeded' },
          mape: { target: 15, achieved: 12.4, status: 'Exceeded' },
          mae: { target: 5, achieved: 4.1, status: 'Exceeded' },
          overfitting: { target: 5, achieved: 3.2, status: 'Exceeded' }
        },
        autoConfig: {
          targetVariable: 'CEI',
          timePeriod: 'Q1 2025 - Q3 2025',
          modelType: 'BERT',
          features: 'Top 20 by correlation'
        }
      },
      explainability: {
        channelEffectiveness: [
          { channel: 'Rep Visits', attention: 74.2, volume: 'Low', impact: 'Highest' },
          { channel: 'Email', attention: 45.8, volume: 'High', impact: 'Efficient' },
          { channel: 'Conferences', attention: 38.5, volume: 'Low', conversion: 26.2 },
          { channel: 'Webinars', attention: 32.1, volume: 'Medium', impact: 'Growing' },
          { channel: 'Digital', attention: 28.7, volume: 'High', impact: 'Maintenance' }
        ],
        sequencePatterns: [
          { microsegment: 'Champions', pattern: 'Email → Rep → Digital', effectiveness: 82 },
          { microsegment: 'Growers', pattern: 'Digital → Email → Rep', effectiveness: 78 },
          { microsegment: 'Converters', pattern: 'Rep → Email → Rep', effectiveness: 75 },
          { microsegment: 'Maintainers', pattern: 'Email → Digital → Email', effectiveness: 68 },
          { microsegment: 'Defenders', pattern: 'Rep → Rep → Email', effectiveness: 65 }
        ],
        postSpeakerNBA: [
          { action: 'Follow-up Rep Visit within 7 days', lift: 45, confidence: 92 },
          { action: 'Clinical Update Email within 3 days', lift: 38, confidence: 88 },
          { action: 'Peer Success Story Share', lift: 32, confidence: 85 },
          { action: 'Sample Program Enrollment', lift: 28, confidence: 82 }
        ],
        contentCategoryInsights: [
          { category: 'Clinical Studies', engagement: 78, bestChannel: 'Email' },
          { category: 'Patient Stories', engagement: 72, bestChannel: 'Digital' },
          { category: 'Guidelines', engagement: 68, bestChannel: 'Rep Visits' },
          { category: 'Efficacy Data', engagement: 65, bestChannel: 'Conferences' }
        ],
        recommendations: [
          'Increase webinar frequency for digital-savvy HCPs',
          'Combine email follow-ups after every rep visit',
          'Reduce conference spending by 20%',
          'Expand sample programs for interested HCPs'
        ]
      },
      optimization: {
        geneticProgress: [
          { generation: 0, fitness: 0.45 },
          { generation: 10, fitness: 0.62 },
          { generation: 20, fitness: 0.74 },
          { generation: 30, fitness: 0.81 },
          { generation: 40, fitness: 0.86 },
          { generation: 50, fitness: 0.89 }
        ],
        constraints: {
          blackOutEvents: { applied: 12, satisfied: 'Yes' },
          fixedEvents: { applied: 8, satisfied: 'Yes' },
          flexiEvents: { applied: 15, satisfied: 'Yes' },
          tpGapLimits: { min: 3, max: 14, satisfied: 'Yes' }
        },
        sequenceMetrics: {
          avgLength: 4.2,
          efficiency: 87,
          conversionLift: 32,
          constraintSatisfaction: 100
        },
        optimalSequences: [
          { sequence: 'Numedis Email → Veeva Email → SFMC Email', score: 54, hcps: 253, days: [1, 24, 8] },
          { sequence: 'Rep Visit → Biopharm Email → Numedis Email', score: 48, hcps: 189, days: [0, 7, 5] },
          { sequence: 'SFMC Email → PeerDirect Email → SFMC Email', score: 45, hcps: 167, days: [0, 6, 17] },
          { sequence: 'Numedis Email → Rep Visit → Digital Campaign', score: 42, hcps: 145, days: [0, 14, 7] }
        ],
        nbaOutput: {
          totalGenerated: 1456,
          byMicrosegment: [
            { segment: 'Champions', nbas: 312, avgScore: 82 },
            { segment: 'Growers', nbas: 289, avgScore: 78 },
            { segment: 'Converters', nbas: 345, avgScore: 75 },
            { segment: 'Maintainers', nbas: 267, avgScore: 68 },
            { segment: 'Defenders', nbas: 243, avgScore: 65 }
          ]
        }
      },
      personalization: {
        microAffinityAnalysis: {
          featuresAnalyzed: 12,
          customersProcessed: 2847,
          affinityDimensions: ['Digital/Face', 'Text/Images', 'Key Messages', 'CTA Location', 'Tone']
        },
        contentMapping: [
          { microsegment: 'Champions', topFeatures: ['Digital Focus', 'Text Heavy', 'Study Design'], engagement: 140 },
          { microsegment: 'Growers', topFeatures: ['Face Present', 'Key Messages', 'Safety Info'], engagement: 125 },
          { microsegment: 'Converters', topFeatures: ['Images Heavy', 'Patient Stories', 'CTA Top'], engagement: 110 },
          { microsegment: 'Maintainers', topFeatures: ['Text/Image Mix', 'Guidelines', 'CTA Bottom'], engagement: 85 },
          { microsegment: 'Defenders', topFeatures: ['Digital Minimal', 'Infographics', 'Multiple CTAs'], engagement: 70 }
        ],
        contentRecommendations: [
          { segment: 'Champions', content: 'Clinical Study Results', channel: 'Email', expectedLift: '140%' },
          { segment: 'Growers', content: 'Patient Success Stories', channel: 'Digital', expectedLift: '125%' },
          { segment: 'Converters', content: 'Treatment Guidelines', channel: 'Rep Visit', expectedLift: '110%' },
          { segment: 'Maintainers', content: 'Safety Updates', channel: 'Webinar', expectedLift: '85%' },
          { segment: 'Defenders', content: 'Peer Testimonials', channel: 'Conference', expectedLift: '70%' }
        ],
        contentTags: {
          retrieved: 1245,
          mapped: 1189,
          coverage: '95.5%'
        },
        personalizationMetrics: {
          affinityThreshold: 0.7,
          recommendationsPerSegment: 5,
          expectedImprovement: '50-140%',
          deploymentReadiness: 'Ready'
        }
      },
      validation: {
        performanceMetrics: [
          { metric: 'Journey Completion', actual: 68, predicted: 65, variance: 4.6 },
          { metric: 'Conversion Rate', actual: 42, predicted: 45, variance: -6.7 },
          { metric: 'Engagement Score', actual: 78, predicted: 76, variance: 2.6 },
          { metric: 'Time to Action', actual: 3.2, predicted: 3.5, variance: -8.6 }
        ],
        abTestResults: {
          control: { conversion: 32, engagement: 65, satisfaction: 72 },
          treatment: { conversion: 42, engagement: 78, satisfaction: 85 }
        },
        roiImpact: {
          baseline: 2.8,
          optimized: 3.7,
          lift: 32,
          confidence: 95
        },
        statisticalSignificance: 0.98
      }
    };

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'training':
        return (
          <div className="space-y-6">
            {/* Data Quality Checks */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Automated Data Quality Validation
              </h4>
              <div className="space-y-2">
                {results.dataQuality.checks.map((check: any, idx: number) => (
                  <div key={idx} className="flex justify-between items-center p-2 rounded" 
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <span className="text-sm" style={{ color: '#1F2937' }}>{check.metric}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs" style={{ color: '#6B7280' }}>{check.value}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        check.status === 'OK' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {check.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Goals Achievement */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Performance Goals (All Exceeded)
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(results.performanceGoals).map(([metric, data]: [string, any]) => (
                  <div key={metric} className="p-3 rounded border" style={{ borderColor: zsColors.secondary.green }}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs uppercase" style={{ color: '#9CA3AF' }}>
                        {metric === 'rSquare' ? 'R-Square' : metric.toUpperCase()}
                      </span>
                      <span className="text-xs text-green-600 font-medium">{data.status}</span>
                    </div>
                    <div className="mt-2">
                      <span className="text-lg font-bold" style={{ color: moduleConfigs.training.color.primary }}>
                        {data.achieved}{metric === 'mape' || metric === 'overfitting' ? '%' : ''}
                      </span>
                      <span className="text-xs ml-2" style={{ color: '#9CA3AF' }}>
                        (Target: {data.target}{metric === 'mape' || metric === 'overfitting' ? '%' : ''})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Training Progress */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                BERT Training Progress
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={results.trainingProgress}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="epoch" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Line yAxisId="left" type="monotone" dataKey="loss" stroke="#EF4444" name="Loss" />
                  <Line yAxisId="right" type="monotone" dataKey="accuracy" stroke="#10B981" name="Accuracy" />
                  <Legend />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Auto Configuration */}
            <div className="p-3 rounded" style={{ backgroundColor: `${moduleConfigs.training.color.primary}10` }}>
              <h5 className="text-xs font-medium mb-2" style={{ color: moduleConfigs.training.color.primary }}>
                Auto-Configuration
              </h5>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div><span style={{ color: '#9CA3AF' }}>Model:</span> <span style={{ color: '#E5E7EB' }}>{results.autoConfig.modelType}</span></div>
                <div><span style={{ color: '#9CA3AF' }}>Target:</span> <span style={{ color: '#E5E7EB' }}>{results.autoConfig.targetVariable}</span></div>
                <div><span style={{ color: '#9CA3AF' }}>Period:</span> <span style={{ color: '#E5E7EB' }}>{results.autoConfig.timePeriod}</span></div>
                <div><span style={{ color: '#9CA3AF' }}>Features:</span> <span style={{ color: '#E5E7EB' }}>{results.autoConfig.features}</span></div>
              </div>
            </div>
          </div>
        );

      case 'explainability':
        // Ensure we have data, provide fallback if needed
        const sequenceData = results.sequencePatterns || [
          { microsegment: 'Champions', pattern: 'Email → Rep → Digital', effectiveness: 82 },
          { microsegment: 'Growers', pattern: 'Digital → Email → Rep', effectiveness: 78 },
          { microsegment: 'Converters', pattern: 'Rep → Email → Rep', effectiveness: 75 },
          { microsegment: 'Maintainers', pattern: 'Email → Digital → Email', effectiveness: 68 },
          { microsegment: 'Defenders', pattern: 'Rep → Rep → Email', effectiveness: 65 }
        ];
        
        return (
          <div className="space-y-6">
            {/* Executive ROI Summary - NEW */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <p className="text-2xl font-bold" style={{ color: '#10B981' }}>$3.2M</p>
                <p className="text-xs" style={{ color: '#9CA3AF' }}>Projected ROI Uplift</p>
              </div>
              <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.2)' }}>
                <p className="text-2xl font-bold" style={{ color: '#F59E0B' }}>+17%</p>
                <p className="text-xs" style={{ color: '#9CA3AF' }}>Conversion Improvement</p>
              </div>
              <div className="p-3 rounded-lg text-center" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
                <p className="text-2xl font-bold" style={{ color: '#3B82F6' }}>2,847</p>
                <p className="text-xs" style={{ color: '#9CA3AF' }}>HCPs Optimized</p>
              </div>
            </div>
            
            {/* Channel Effectiveness */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Channel Effectiveness (BERT Attention Weights)
              </h4>
              <div className="space-y-2">
                {results.channelEffectiveness.map((channel: any) => (
                  <div key={channel.channel} className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm font-medium" style={{ color: '#1F2937' }}>{channel.channel}</p>
                        <p className="text-xs" style={{ color: '#6B7280' }}>
                          Volume: {channel.volume} | Impact: {channel.impact}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold" style={{ color: moduleConfigs.explainability.color.primary }}>
                          {channel.attention}%
                        </p>
                        <p className="text-xs" style={{ color: '#9CA3AF' }}>Attention</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sequence Patterns by Microsegment - Hidden as requested */}
            {/* <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Most Effective Sequences by Microsegment
              </h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart 
                  data={sequenceData} 
                  layout="horizontal"
                  margin={{ top: 5, right: 30, left: 80, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis 
                    type="number" 
                    domain={[0, 100]}
                    tick={{ fill: '#374151', fontWeight: '500', fontSize: 11 }}
                    axisLine={{ stroke: '#4B5563' }}
                  />
                  <YAxis 
                    dataKey="microsegment" 
                    type="category" 
                    width={75}
                    tick={{ fill: '#E5E7EB', fontSize: 11 }}
                    axisLine={{ stroke: '#4B5563' }}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1F2937', 
                      border: '1px solid #374151',
                      borderRadius: '6px'
                    }}
                    labelStyle={{ color: '#E5E7EB' }}
                    itemStyle={{ color: '#F59E0B' }}
                    formatter={(value: any) => `${value}%`}
                  />
                  <Bar 
                    dataKey="effectiveness" 
                    fill={moduleConfigs.explainability.color.primary}
                    radius={[0, 4, 4, 0]}
                  >
                    {sequenceData.map((entry: any, index: number) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.effectiveness >= 75 ? '#10B981' : entry.effectiveness >= 70 ? '#F59E0B' : '#EF4444'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer> */}
              
              {/* Executive Insights */}
              {/* <div className="mt-3 p-3 rounded-lg" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
                <p className="text-xs font-medium mb-2" style={{ color: '#10B981' }}>
                  💡 Key Commercial Insights
                </p>
                <ul className="space-y-1 text-xs" style={{ color: '#E5E7EB' }}>
                  <li>• Champions respond 26% better to Email-first sequences (82% effectiveness)</li>
                  <li>• Defenders require high-touch Rep engagement (2x Rep touches)</li>
                  <li>• Digital-first approach works best for Growers segment (78% effectiveness)</li>
                </ul>
              </div> */}
              
              {/* <div className="mt-3 space-y-1">
                {sequenceData.map((pattern: any) => (
                  <div key={pattern.microsegment} className="text-xs flex justify-between p-2 rounded" 
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}>
                    <span style={{ color: '#9CA3AF' }}>{pattern.microsegment}:</span>
                    <span style={{ color: '#E5E7EB', fontWeight: 500 }}>{pattern.pattern}</span>
                  </div>
                ))}
              </div> */}
            {/* </div> */}

            {/* Post-Speaker Program NBAs */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Post-Speaker Program Next Best Actions
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {results.postSpeakerNBA.map((nba: any, idx: number) => (
                  <div key={idx} className="p-2 rounded border" style={{ borderColor: zsColors.neutral.lightGray }}>
                    <p className="text-xs font-medium" style={{ color: '#E5E7EB' }}>{nba.action}</p>
                    <div className="flex justify-between mt-1">
                      <span className="text-xs" style={{ color: zsColors.secondary.green }}>+{nba.lift}% Lift</span>
                      <span className="text-xs" style={{ color: '#9CA3AF' }}>{nba.confidence}% Conf</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Automated Recommendations */}
            <div className="p-3 rounded" style={{ backgroundColor: `${moduleConfigs.explainability.color.primary}10` }}>
              <h5 className="text-xs font-medium mb-2" style={{ color: moduleConfigs.explainability.color.primary }}>
                AI-Generated Optimization Recommendations
              </h5>
              <ul className="space-y-1">
                {results.recommendations.map((rec: string, idx: number) => (
                  <li key={idx} className="text-xs flex items-start gap-2">
                    <span style={{ color: moduleConfigs.explainability.color.primary }}>•</span>
                    <span style={{ color: '#E5E7EB' }}>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );

      case 'optimization':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Genetic Algorithm Progress
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <AreaChart data={results.geneticProgress}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="generation" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="fitness" stroke={moduleConfigs.optimization.color.primary} 
                    fill={moduleConfigs.optimization.color.light} fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {Object.entries(results.sequenceMetrics).map(([metric, value]: [string, any]) => (
                <div key={metric} className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-xs capitalize" style={{ color: '#6B7280' }}>
                    {metric.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.optimization.color.primary }}>
                    {typeof value === 'number' && metric !== 'avgLength' ? `${value}%` : value}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Optimal Engagement Sequences
              </h4>
              <div className="space-y-2">
                {results.optimalSequences.map((seq: any, index: number) => (
                  <div key={index} className="p-3 rounded border" 
                    style={{ borderColor: zsColors.neutral.lightGray }}>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <p className="text-xs font-medium" style={{ color: '#E5E7EB' }}>
                          {seq.sequence}
                        </p>
                        <p className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
                          {seq.hcps} HCPs
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold" style={{ color: moduleConfigs.optimization.color.primary }}>
                          {seq.conversion}%
                        </p>
                        <p className="text-xs" style={{ color: '#9CA3AF' }}>Conversion</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'personalization':
        return (
          <div className="space-y-6">
            {/* Micro-Affinity Analysis */}
            <div className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
              <h4 className="text-sm font-medium mb-2" style={{ color: '#1F2937' }}>
                Micro-Affinity Analysis
              </h4>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.personalization.color.primary }}>
                    {results.microAffinityAnalysis.featuresAnalyzed}
                  </p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>Features</p>
                </div>
                <div>
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.personalization.color.primary }}>
                    {results.microAffinityAnalysis.customersProcessed}
                  </p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>Customers</p>
                </div>
                <div>
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.personalization.color.primary }}>
                    {results.contentTags.coverage}
                  </p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>Coverage</p>
                </div>
              </div>
            </div>

            {/* Content Mapping by Microsegment */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Content Personalization by Microsegment
              </h4>
              <div className="space-y-2">
                {results.contentMapping.map((mapping: any) => (
                  <div key={mapping.microsegment} className="p-3 rounded border" 
                    style={{ borderColor: zsColors.neutral.lightGray }}>
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-sm font-medium" style={{ color: '#E5E7EB' }}>{mapping.microsegment}</p>
                        <p className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
                          {mapping.topFeatures.join(', ')}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold" style={{ color: moduleConfigs.personalization.color.primary }}>
                          +{mapping.engagement}%
                        </p>
                        <p className="text-xs" style={{ color: '#9CA3AF' }}>Expected Lift</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Content Recommendations */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#FFFFFF' }}>
                Personalized Content Recommendations
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={results.contentRecommendations}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="segment" angle={-20} textAnchor="end" height={60} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="expectedLift" fill={moduleConfigs.personalization.color.primary} 
                    label={{ position: 'top', fontSize: 10 }} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Personalization Metrics */}
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded" style={{ backgroundColor: `${moduleConfigs.personalization.color.primary}10` }}>
                <h5 className="text-xs font-medium mb-2" style={{ color: moduleConfigs.personalization.color.primary }}>
                  Affinity Dimensions
                </h5>
                <div className="space-y-1">
                  {results.microAffinityAnalysis.affinityDimensions.map((dim: string) => (
                    <div key={dim} className="text-xs flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full" 
                        style={{ backgroundColor: moduleConfigs.personalization.color.primary }} />
                      <span style={{ color: '#E5E7EB' }}>{dim}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-3 rounded" style={{ backgroundColor: zsColors.secondary.green + '10' }}>
                <h5 className="text-xs font-medium mb-2" style={{ color: zsColors.secondary.green }}>
                  Deployment Status
                </h5>
                <p className="text-2xl font-bold" style={{ color: zsColors.secondary.green }}>
                  {results.personalizationMetrics.deploymentReadiness}
                </p>
                <p className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
                  Expected: {results.personalizationMetrics.expectedImprovement}
                </p>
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
      agentName="Omni Orchestration"
      agentIcon={Brain}
      agentColor={{ primary: '#F97316', light: '#FB923C' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
      hideHeader={true}
    />
  );
}