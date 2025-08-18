'use client';

import { useState } from 'react';
import { Sparkles, FileText, Copy, CheckCircle2, Package } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { contentGenerationWorkflow } from '@/lib/workflows/content-generation-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  AreaChart, Area
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  blueprint: {
    id: 'blueprint',
    name: 'Blueprint Analysis',
    icon: FileText,
    color: { primary: '#6366F1', light: '#818CF8', dark: '#6366F1' },
    description: 'Analyze content requirements and create blueprints'
  },
  creative: {
    id: 'creative',
    name: 'Creative Development',
    icon: Sparkles,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Generate base content with brand guidelines'
  },
  variants: {
    id: 'variants',
    name: 'Variant Generation',
    icon: Copy,
    color: { primary: '#EC4899', light: '#F472B6', dark: '#EC4899' },
    description: 'Create channel and segment-specific variants'
  },
  quality: {
    id: 'quality',
    name: 'Quality Assessment',
    icon: CheckCircle2,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Validate MLR compliance and quality standards'
  },
  finalization: {
    id: 'finalization',
    name: 'Asset Finalization',
    icon: Package,
    color: { primary: '#F59E0B', light: '#FBBF24', dark: '#F59E0B' },
    description: 'Package assets for approval workflow'
  }
};

interface ContentGenerationWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function ContentGenerationWorkflow({ workflow, onWorkflowUpdate, brandContext }: ContentGenerationWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || contentGenerationWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;
  
  console.log('[ContentGenerationWorkflow] Current workflow:', currentWorkflow);
  console.log('[ContentGenerationWorkflow] Current step:', currentWorkflow.currentStep);
  console.log('[ContentGenerationWorkflow] Current step data:', currentWorkflow.steps[currentWorkflow.currentStep]);

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      blueprint: {
        requirements_analyzed: 47,
        themes_identified: ['Efficacy', 'Safety', 'Access', 'Quality of Life', 'Innovation'],
        segment_coverage: [
          { segment: 'Champions', required: 12, priority: 'High' },
          { segment: 'Growers', required: 15, priority: 'High' },
          { segment: 'Converters', required: 10, priority: 'Medium' },
          { segment: 'Maintainers', required: 7, priority: 'Low' },
          { segment: 'Defenders', required: 3, priority: 'Low' }
        ],
        channel_distribution: [
          { channel: 'Email', value: 40 },
          { channel: 'Field', value: 30 },
          { channel: 'Web', value: 20 },
          { channel: 'Virtual', value: 10 }
        ],
        quality_targets: {
          mlr_score: 90,
          compliance_rate: 95,
          engagement_score: 85
        }
      },
      creative: {
        assets_generated: 47,
        content_types: [
          { type: 'Email Templates', count: 18 },
          { type: 'Field Materials', count: 14 },
          { type: 'Web Content', count: 10 },
          { type: 'Virtual Assets', count: 5 }
        ],
        brand_compliance: 94,
        clinical_accuracy: 98,
        creative_score: 8.5,
        tone_analysis: {
          professional: 85,
          engaging: 72,
          educational: 90,
          empathetic: 68
        },
        generation_timeline: [
          { day: 'Day 1', assets: 5 },
          { day: 'Day 2', assets: 12 },
          { day: 'Day 3', assets: 20 },
          { day: 'Day 4', assets: 35 },
          { day: 'Day 5', assets: 47 }
        ]
      },
      variants: {
        total_variants: 142,
        variants_by_channel: [
          { channel: 'Email', original: 18, variants: 54 },
          { channel: 'Field', original: 14, variants: 42 },
          { channel: 'Web', original: 10, variants: 30 },
          { channel: 'Virtual', original: 5, variants: 16 }
        ],
        segment_adaptation: [
          { segment: 'Champions', variants: 35 },
          { segment: 'Growers', variants: 42 },
          { segment: 'Converters', variants: 28 },
          { segment: 'Maintainers', variants: 23 },
          { segment: 'Defenders', variants: 14 }
        ],
        consistency_score: 91,
        optimization_metrics: {
          readability: 8.2,
          engagement_potential: 7.8,
          channel_fit: 8.9
        }
      },
      quality: {
        mlr_readiness: [
          { category: 'Auto-Approve', count: 89, percentage: 63 },
          { category: 'Minor Review', count: 38, percentage: 27 },
          { category: 'Major Review', count: 15, percentage: 10 }
        ],
        compliance_scores: {
          regulatory: 95,
          brand: 92,
          clinical: 98,
          legal: 94
        },
        quality_metrics: [
          { metric: 'Accuracy', score: 9.2 },
          { metric: 'Clarity', score: 8.7 },
          { metric: 'Engagement', score: 8.1 },
          { metric: 'Compliance', score: 9.4 }
        ],
        issue_detection: {
          critical: 0,
          major: 3,
          minor: 12,
          suggestions: 28
        }
      },
      finalization: {
        assets_packaged: 142,
        metadata_complete: 100,
        documentation_status: [
          { type: 'Asset Specs', status: 'Complete', count: 142 },
          { type: 'Usage Guidelines', status: 'Complete', count: 142 },
          { type: 'Compliance Docs', status: 'Complete', count: 142 },
          { type: 'Tracking Tags', status: 'Complete', count: 142 }
        ],
        distribution: [
          { destination: 'Content Approval', assets: 142 },
          { destination: 'Veeva PromoMats', assets: 89 },
          { destination: 'Archive', assets: 142 }
        ],
        readiness_score: 96
      }
    };

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const COLORS = ['#6366F1', '#8B5CF6', '#EC4899', '#10B981', '#F59E0B'];

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'blueprint':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Content Requirements by Segment
              </h4>
              <div className="space-y-2">
                {results.segment_coverage.map((item: any) => (
                  <div key={item.segment} className="flex items-center justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                      {item.segment}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium">{item.required} assets</span>
                      <span className={`px-2 py-1 rounded text-xs ${
                        item.priority === 'High' ? 'bg-red-100 text-red-700' :
                        item.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {item.priority}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Channel Distribution
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <RePieChart>
                  <Pie
                    data={results.channel_distribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {results.channel_distribution.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </RePieChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="text-center p-2 rounded" style={{ backgroundColor: `${moduleConfigs.blueprint.color.primary}10` }}>
                <p className="text-xl font-bold" style={{ color: moduleConfigs.blueprint.color.primary }}>
                  {results.quality_targets.mlr_score}%
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>MLR Target</p>
              </div>
              <div className="text-center p-2 rounded" style={{ backgroundColor: `${moduleConfigs.blueprint.color.primary}10` }}>
                <p className="text-xl font-bold" style={{ color: moduleConfigs.blueprint.color.primary }}>
                  {results.quality_targets.compliance_rate}%
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Compliance</p>
              </div>
              <div className="text-center p-2 rounded" style={{ backgroundColor: `${moduleConfigs.blueprint.color.primary}10` }}>
                <p className="text-xl font-bold" style={{ color: moduleConfigs.blueprint.color.primary }}>
                  {results.quality_targets.engagement_score}%
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Engagement</p>
              </div>
            </div>
          </div>
        );

      case 'creative':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Content Generation Progress
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <AreaChart data={results.generation_timeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="assets" stroke={moduleConfigs.creative.color.primary} 
                    fill={moduleConfigs.creative.color.light} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Content Types Generated
              </h4>
              <div className="space-y-2">
                {results.content_types.map((item: any) => (
                  <div key={item.type} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: zsColors.neutral.gray }}>{item.type}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 rounded-full">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${(item.count / results.assets_generated) * 100}%` }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: moduleConfigs.creative.color.primary }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Tone Analysis
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <RadarChart data={Object.entries(results.tone_analysis).map(([key, value]) => ({
                  subject: key.charAt(0).toUpperCase() + key.slice(1),
                  score: value
                }))}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar name="Tone" dataKey="score" stroke={moduleConfigs.creative.color.primary} 
                    fill={moduleConfigs.creative.color.primary} fillOpacity={0.6} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'variants':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Variant Generation by Channel
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={results.variants_by_channel}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="channel" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="original" fill={moduleConfigs.variants.color.light} />
                  <Bar dataKey="variants" fill={moduleConfigs.variants.color.primary} />
                  <Legend />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Segment-Specific Variants
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {results.segment_adaptation.map((item: any) => (
                  <div key={item.segment} className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs" style={{ color: zsColors.neutral.gray }}>{item.segment}</span>
                      <span className="text-sm font-bold" style={{ color: moduleConfigs.variants.color.primary }}>
                        {item.variants}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg" style={{ backgroundColor: `${moduleConfigs.variants.color.primary}10` }}>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.variants.color.primary }}>
                    {results.optimization_metrics.readability}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Readability</p>
                </div>
                <div>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.variants.color.primary }}>
                    {results.optimization_metrics.engagement_potential}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Engagement</p>
                </div>
                <div>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.variants.color.primary }}>
                    {results.optimization_metrics.channel_fit}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Channel Fit</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'quality':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                MLR Readiness Assessment
              </h4>
              <div className="space-y-2">
                {results.mlr_readiness.map((item: any) => (
                  <div key={item.category} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: zsColors.neutral.gray }}>{item.category}</span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 h-3 bg-gray-100 rounded-full">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.percentage}%` }}
                          className="h-full rounded-full"
                          style={{ 
                            backgroundColor: item.category === 'Auto-Approve' ? '#10B981' : 
                              item.category === 'Minor Review' ? '#F59E0B' : '#EF4444'
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">{item.count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Quality Metrics
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={results.quality_metrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="metric" />
                  <YAxis domain={[0, 10]} />
                  <Tooltip />
                  <Bar dataKey="score" fill={moduleConfigs.quality.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {Object.entries(results.compliance_scores).map(([key, value]: [string, any]) => (
                <div key={key} className="p-2 rounded text-center" 
                  style={{ backgroundColor: value >= 95 ? '#10B98120' : '#F59E0B20' }}>
                  <p className="text-lg font-bold" style={{ 
                    color: value >= 95 ? '#10B981' : '#F59E0B' 
                  }}>
                    {value}%
                  </p>
                  <p className="text-xs capitalize" style={{ color: zsColors.neutral.gray }}>
                    {key}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'finalization':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Asset Packaging Status
              </h4>
              <div className="space-y-2">
                {results.documentation_status.map((item: any) => (
                  <div key={item.type} className="flex items-center justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                      {item.type}
                    </span>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 size={16} style={{ color: zsColors.secondary.green }} />
                      <span className="text-sm font-medium">{item.count} files</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Distribution Channels
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={results.distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="destination" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="assets" fill={moduleConfigs.finalization.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-4 rounded-lg text-center" 
              style={{ background: `linear-gradient(135deg, ${moduleConfigs.finalization.color.primary}, ${moduleConfigs.finalization.color.light})` }}>
              <p className="text-3xl font-bold text-white">{results.readiness_score}%</p>
              <p className="text-sm text-white/90 mt-1">Ready for Approval</p>
              <p className="text-xs text-white/70 mt-2">
                {results.assets_packaged} assets packaged with complete metadata
              </p>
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
      agentName="Content Generation Agent"
      agentIcon={Sparkles}
      agentColor={{ primary: '#6366F1', light: '#818CF8' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
    />
  );
}