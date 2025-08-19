'use client';

import { useState } from 'react';
import { FileText, Tags, BarChart3, Target, Eye, Brain, Sparkles } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { contentPlanningWorkflow } from '@/lib/workflows/content-planning-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Treemap, Sankey
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  tagging: {
    id: 'tagging',
    name: 'Content Tagging & Extraction',
    icon: Tags,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Extract component-level metadata and tag creative assets'
  },
  analytics: {
    id: 'analytics',
    name: 'Content Analytics',
    icon: BarChart3,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#3B82F6' },
    description: 'Analyze inventory, preferences, and engagement drivers'
  },
  planning: {
    id: 'planning',
    name: 'Content Action Planning',
    icon: Target,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Strategic recommendations for content development and retirement'
  }
};

interface ContentPlanningWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function ContentPlanningWorkflow({ workflow, onWorkflowUpdate, brandContext }: ContentPlanningWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || contentPlanningWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      tagging: {
        // Content metadata extraction results
        assetSample: {
          id: 'CHP-2024-001',
          name: 'Clinical Efficacy Email Campaign',
          type: 'Email',
          dateCreated: '2024-03-15'
        },
        metadataExtracted: [
          { attribute: 'Content Purpose', value: 'Clinical Studies, Efficacy, Patient Profiles', type: 'Material' },
          { attribute: 'Product', value: 'Head + Neck, Melanoma, Lung', type: 'Material' },
          { attribute: 'Image Detected', value: 'True', type: 'Material' },
          { attribute: 'Person Detected', value: 'True', type: 'Material' },
          { attribute: 'Chart/Plot Detected', value: 'True', type: 'Material' },
          { attribute: 'Logo Detected', value: 'True', type: 'Material' },
          { attribute: 'Faces Count', value: '3', type: 'Component' },
          { attribute: 'Faces Gender', value: 'Male/Female (non-exclusive)', type: 'Component' },
          { attribute: 'Faces Emotion', value: 'HAPPY, CALM, CONFIDENT', type: 'Component' },
          { attribute: 'Faces Age', value: '45-65 years range', type: 'Component' },
          { attribute: 'Engagement Level', value: 'Deep', type: 'Material' },
          { attribute: 'CTA Detected', value: 'True', type: 'Material' },
          { attribute: 'CTA Count', value: '2', type: 'Material' },
          { attribute: 'CTA Placement', value: '1st quadrant, 2nd quadrant', type: 'Material' },
          { attribute: 'Brand Mention Count', value: '8', type: 'Material' },
          { attribute: 'Hyperlink Count', value: '5', type: 'Material' },
          { attribute: 'Material Word Count', value: '387', type: 'Material' },
          { attribute: 'Key Message', value: 'Product Efficacy, Patient Profiles, Treatment Options', type: 'Material' },
          { attribute: 'Subject Line Category', value: 'Clinical - Treatment option, Safety - Adverse Event', type: 'Material' }
        ],
        componentBreakdown: {
          visual: ['Images: 3', 'Charts: 2', 'Logo: 1', 'Icons: 5'],
          text: ['Headlines: 4', 'Body Text: 387 words', 'CTAs: 2', 'Captions: 3'],
          interactive: ['Links: 5', 'Buttons: 2', 'Forms: 0']
        },
        tagCloud: [
          { text: 'Clinical', value: 45 },
          { text: 'Efficacy', value: 38 },
          { text: 'Safety', value: 32 },
          { text: 'Patient', value: 28 },
          { text: 'Treatment', value: 25 },
          { text: 'Outcomes', value: 22 },
          { text: 'Studies', value: 20 }
        ],
        confidenceScores: {
          'Image Detection': 98,
          'Face Recognition': 95,
          'Text Analysis': 97,
          'CTA Detection': 99,
          'Brand Recognition': 100
        },
        // NEW: Component breakdown across all content assets
        aggregateComponentBreakdown: {
          totalAssets: 842,
          components: {
            visual: {
              images: { count: 2456, avgPerAsset: 2.9, percentage: 29 },
              charts: { count: 1234, avgPerAsset: 1.5, percentage: 15 },
              logos: { count: 842, avgPerAsset: 1.0, percentage: 10 },
              icons: { count: 3368, avgPerAsset: 4.0, percentage: 40 },
              infographics: { count: 421, avgPerAsset: 0.5, percentage: 5 }
            },
            text: {
              headlines: { count: 3368, avgPerAsset: 4.0, percentage: 28 },
              bodyText: { count: 842, avgWords: 387, percentage: 20 },
              ctas: { count: 1684, avgPerAsset: 2.0, percentage: 14 },
              captions: { count: 2526, avgPerAsset: 3.0, percentage: 21 },
              disclaimers: { count: 1263, avgPerAsset: 1.5, percentage: 11 },
              iSI: { count: 674, avgPerAsset: 0.8, percentage: 6 }
            },
            interactive: {
              links: { count: 4210, avgPerAsset: 5.0, percentage: 45 },
              buttons: { count: 1684, avgPerAsset: 2.0, percentage: 18 },
              forms: { count: 168, avgPerAsset: 0.2, percentage: 2 },
              videos: { count: 84, avgPerAsset: 0.1, percentage: 1 },
              animations: { count: 253, avgPerAsset: 0.3, percentage: 3 },
              calculators: { count: 42, avgPerAsset: 0.05, percentage: 0.5 }
            }
          }
        },
        // NEW: Overall detection confidence across all assets
        overallDetectionConfidence: {
          systemAverage: 96.2,
          byType: [
            { type: 'Image Detection', avg: 98, high: 756, medium: 74, low: 12 },
            { type: 'Face Recognition', avg: 95, high: 632, medium: 168, low: 42 },
            { type: 'Text Analysis', avg: 97, high: 800, medium: 42, low: 0 },
            { type: 'CTA Detection', avg: 99, high: 831, medium: 11, low: 0 },
            { type: 'Brand Recognition', avg: 100, high: 842, medium: 0, low: 0 },
            { type: 'Chart Detection', avg: 93, high: 589, medium: 210, low: 43 },
            { type: 'Logo Detection', avg: 96, high: 716, medium: 105, low: 21 }
          ],
          successRate: 98.5,
          totalProcessed: 842,
          processingErrors: 13,
          averageProcessingTime: '2.3s'
        },
        // NEW: Tag category summary with descriptions
        tagCategorySummary: [
          { 
            category: 'Clinical',
            description: 'Clinical trial data, study results, efficacy metrics',
            assetCount: 234,
            percentage: 27.8,
            subTags: ['Trial Results', 'Efficacy Data', 'Study Design', 'Endpoints', 'Patient Outcomes']
          },
          { 
            category: 'Safety',
            description: 'Safety information, adverse events, contraindications',
            assetCount: 189,
            percentage: 22.4,
            subTags: ['Adverse Events', 'Warnings', 'Contraindications', 'Drug Interactions', 'Monitoring']
          },
          { 
            category: 'Patient Support',
            description: 'Patient assistance programs, resources, educational materials',
            assetCount: 156,
            percentage: 18.5,
            subTags: ['Support Programs', 'Education', 'Adherence', 'Access', 'Financial Assistance']
          },
          { 
            category: 'Treatment',
            description: 'Treatment guidelines, dosing, administration information',
            assetCount: 98,
            percentage: 11.6,
            subTags: ['Dosing', 'Administration', 'Guidelines', 'Protocols', 'Best Practices']
          },
          { 
            category: 'Disease State',
            description: 'Disease education, pathophysiology, epidemiology',
            assetCount: 87,
            percentage: 10.3,
            subTags: ['Pathophysiology', 'Epidemiology', 'Diagnosis', 'Progression', 'Burden']
          },
          { 
            category: 'MOA/Science',
            description: 'Mechanism of action, scientific rationale, pharmacology',
            assetCount: 78,
            percentage: 9.3,
            subTags: ['MOA', 'Pharmacology', 'Drug Class', 'Target', 'Pathway']
          }
        ]
      },
      analytics: {
        // Content inventory analysis
        channelDistribution: [
          { channel: 'HCP Email', count: 234, percentage: 28 },
          { channel: 'HCP Web Portal', count: 189, percentage: 22 },
          { channel: 'Field Materials', count: 156, percentage: 18 },
          { channel: 'Speaker Programs', count: 98, percentage: 12 },
          { channel: 'Consumer Display', count: 89, percentage: 11 },
          { channel: 'Consumer Search', count: 76, percentage: 9 }
        ],
        categoryDistribution: [
          { category: 'Patient Support Program', count: 145, percentage: 17 },
          { category: 'Risk Awareness', count: 134, percentage: 16 },
          { category: 'Treatment Information', count: 156, percentage: 18 },
          { category: 'Virtual Patient Management', count: 98, percentage: 12 },
          { category: 'Webinar Information', count: 87, percentage: 10 },
          { category: 'Clinical Studies', count: 112, percentage: 13 },
          { category: 'Safety Information', count: 115, percentage: 14 }
        ],
        // Persona-based preferences matrix
        personaPreferences: [
          { 
            category: 'Patient Support Program',
            enthusiasts: 9.18,
            deepEngagers: 4.45,
            subjectLineEngagers: 8.43,
            lowEngagers: 3.57,
            national: 4.39
          },
          { 
            category: 'Risk Awareness',
            enthusiasts: 9.58,
            deepEngagers: 4.12,
            subjectLineEngagers: 9.19,
            lowEngagers: 2.12,
            national: 3.75
          },
          { 
            category: 'Treatment Information',
            enthusiasts: 8.97,
            deepEngagers: 2.89,
            subjectLineEngagers: 9.18,
            lowEngagers: 4.16,
            national: 4.51
          },
          { 
            category: 'Virtual Patient Management',
            enthusiasts: 9.15,
            deepEngagers: 3.80,
            subjectLineEngagers: 9.01,
            lowEngagers: 4.02,
            national: 4.40
          },
          { 
            category: 'Webinar Information',
            enthusiasts: 9.41,
            deepEngagers: 4.44,
            subjectLineEngagers: 9.18,
            lowEngagers: 4.76,
            national: 4.97
          }
        ],
        // Engagement driver analysis
        featureImportanceOpen: [
          { feature: 'Digital Push Affinity', impact: 45, type: 'positive' },
          { feature: 'Decile', impact: 38, type: 'positive' },
          { feature: 'Click Through (Historical)', impact: 32, type: 'positive' },
          { feature: 'Clinical Message', impact: 8, type: 'negative' },
          { feature: 'Efficacy Message', impact: 6, type: 'positive' },
          { feature: 'Support Message', impact: 5, type: 'negative' },
          { feature: 'Prescribing Information', impact: 4, type: 'negative' },
          { feature: 'Wednesday', impact: 3, type: 'negative' },
          { feature: 'Branded Subject Line', impact: 2, type: 'positive' },
          { feature: 'Words in Subject', impact: 2, type: 'positive' },
          { feature: 'Digital Pull Affinity', impact: 1, type: 'positive' },
          { feature: 'Safety Message', impact: 1, type: 'negative' },
          { feature: 'Interrogative Tone', impact: 0.5, type: 'negative' },
          { feature: 'Monday', impact: 0.3, type: 'positive' },
          { feature: 'Actionable Tone', impact: 0.2, type: 'negative' }
        ],
        featureImportanceClick: [
          { feature: 'Digital Push Affinity', impact: 28, type: 'positive' },
          { feature: 'Font Size', impact: 15, type: 'positive' },
          { feature: 'Decile', impact: 12, type: 'positive' },
          { feature: 'Study Design Message', impact: 8, type: 'negative' },
          { feature: 'Bold Text', impact: 6, type: 'negative' },
          { feature: 'Digital Pull Affinity', impact: 5, type: 'negative' },
          { feature: 'Safety Information', impact: 4, type: 'negative' },
          { feature: 'Qualitative Statement', impact: 3, type: 'negative' },
          { feature: 'Support Message', impact: 2, type: 'negative' },
          { feature: 'Friday', impact: 1.5, type: 'positive' },
          { feature: 'Tuesday', impact: 1, type: 'positive' },
          { feature: 'Fragments', impact: 0.8, type: 'positive' },
          { feature: 'URLs', impact: 0.5, type: 'positive' },
          { feature: 'Infographic', impact: 0.3, type: 'positive' },
          { feature: 'Clinical Message', impact: 0.2, type: 'negative' }
        ],
        diversityScore: 72,
        contentGaps: [
          { segment: 'Deep Engagers', category: 'Risk Awareness', gap: 'High' },
          { segment: 'Subject Line Engagers', category: 'Treatment Info', gap: 'Medium' },
          { segment: 'Low Engagers', category: 'Patient Support', gap: 'High' },
          { segment: 'National', category: 'Webinar Info', gap: 'Low' }
        ]
      },
      planning: {
        // Priority gaps and recommendations
        priorityGaps: [
          { 
            gap: 'Risk Awareness content for Deep Engagers',
            priority: 'Critical',
            assetsNeeded: 15,
            expectedImpact: 'High',
            timeframe: 'Q1 2025'
          },
          { 
            gap: 'Patient Support materials for Low Engagers',
            priority: 'High',
            assetsNeeded: 12,
            expectedImpact: 'High',
            timeframe: 'Q1 2025'
          },
          { 
            gap: 'Treatment Information for Subject Line Engagers',
            priority: 'Medium',
            assetsNeeded: 8,
            expectedImpact: 'Medium',
            timeframe: 'Q2 2025'
          },
          { 
            gap: 'Clinical Studies content refresh',
            priority: 'Medium',
            assetsNeeded: 10,
            expectedImpact: 'Medium',
            timeframe: 'Q2 2025'
          },
          { 
            gap: 'Webinar content for National segment',
            priority: 'Low',
            assetsNeeded: 5,
            expectedImpact: 'Low',
            timeframe: 'Q3 2025'
          }
        ],
        retirementCandidates: [
          { asset: 'Legacy Safety Brochure v2', reason: 'Low engagement', lastUsed: '6 months ago', savings: '$2,400/year' },
          { asset: 'Old Clinical Trial Results', reason: 'Outdated data', lastUsed: '8 months ago', savings: '$1,800/year' },
          { asset: 'Generic Patient Guide', reason: 'Redundant', lastUsed: '4 months ago', savings: '$1,200/year' },
          { asset: 'Print Conference Materials', reason: 'Digital migration', lastUsed: '3 months ago', savings: '$3,600/year' },
          { asset: 'Formulary Guide 2023', reason: 'Annual update needed', lastUsed: '2 months ago', savings: '$800/year' }
        ],
        developmentRoadmap: [
          { quarter: 'Q1 2025', newAssets: 27, refreshes: 15, retirements: 5, mlrReviews: 42 },
          { quarter: 'Q2 2025', newAssets: 18, refreshes: 12, retirements: 8, mlrReviews: 30 },
          { quarter: 'Q3 2025', newAssets: 10, refreshes: 8, retirements: 3, mlrReviews: 18 },
          { quarter: 'Q4 2025', newAssets: 5, refreshes: 5, retirements: 2, mlrReviews: 10 }
        ],
        actionItems: [
          { 
            action: 'Develop Risk Awareness campaign',
            owner: 'Content Team',
            deadline: '2025-03-15',
            status: 'Not Started',
            priority: 'Critical'
          },
          { 
            action: 'Retire legacy print materials',
            owner: 'Operations',
            deadline: '2025-02-28',
            status: 'In Progress',
            priority: 'Medium'
          },
          { 
            action: 'MLR review for new clinical content',
            owner: 'Medical Affairs',
            deadline: '2025-04-01',
            status: 'Not Started',
            priority: 'High'
          },
          { 
            action: 'Implement content tagging system',
            owner: 'IT Team',
            deadline: '2025-01-31',
            status: 'In Progress',
            priority: 'High'
          },
          { 
            action: 'Persona preference testing',
            owner: 'Analytics Team',
            deadline: '2025-02-15',
            status: 'Not Started',
            priority: 'Medium'
          }
        ],
        estimatedROI: {
          newContent: '$2.3M',
          retirement: '$9.8K',
          optimization: '$450K',
          total: '$2.76M'
        },
        resourceRequirements: {
          designers: 3,
          writers: 5,
          reviewers: 2,
          budget: '$450,000'
        }
      }
    };

    return Promise.resolve(results[moduleId]);
  };

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'tagging':
        return (
          <div className="space-y-6">
            {/* Asset Information */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-sm font-semibold" style={{ color: '#ffffff' }}>
                  Asset: {results.assetSample.name}
                </h4>
                <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: 'rgba(139, 92, 246, 0.2)', color: '#A78BFA' }}>
                  {results.assetSample.type}
                </span>
              </div>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>
                ID: {results.assetSample.id} | Created: {results.assetSample.dateCreated}
              </p>
            </div>

            {/* Metadata Table */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Extracted Metadata Attributes
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Attribute</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Value</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.metadataExtracted.map((meta: any, idx: number) => (
                      <tr key={idx} className="border-b border-gray-800">
                        <td className="py-2 px-2 font-medium" style={{ color: '#D1D5DB' }}>{meta.attribute}</td>
                        <td className="py-2 px-2" style={{ color: meta.value === 'True' ? '#10B981' : '#ffffff' }}>
                          {meta.value}
                        </td>
                        <td className="py-2 px-2">
                          <span className="px-2 py-0.5 rounded text-xs" 
                            style={{ 
                              backgroundColor: meta.type === 'Material' ? 'rgba(59, 130, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                              color: meta.type === 'Material' ? '#60A5FA' : '#34D399'
                            }}>
                            {meta.type}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* NEW SECTION 1: Component Breakdown Across All Assets */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(139, 92, 246, 0.05)', border: '1px solid rgba(139, 92, 246, 0.2)' }}>
              <h4 className="text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                1. Component Breakdown Across All Content Assets ({results.aggregateComponentBreakdown?.totalAssets} Total Assets)
              </h4>
              <div className="space-y-4">
                {Object.entries(results.aggregateComponentBreakdown?.components || {}).map(([category, components]: [string, any]) => (
                  <div key={category}>
                    <p className="text-xs font-medium mb-2" style={{ color: '#A78BFA' }}>
                      {category.charAt(0).toUpperCase() + category.slice(1)} Components
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(components).map(([name, data]: [string, any]) => (
                        <div key={name} className="flex items-center justify-between p-2 rounded" 
                          style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}>
                          <div>
                            <span className="text-xs capitalize" style={{ color: '#D1D5DB' }}>
                              {name === 'iSI' ? 'ISI' : name.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                            <div className="flex gap-2 mt-1">
                              <span className="text-xs" style={{ color: '#9CA3AF' }}>
                                {data.count.toLocaleString()} total
                              </span>
                              {data.avgPerAsset && (
                                <span className="text-xs" style={{ color: '#9CA3AF' }}>
                                  • {data.avgPerAsset} avg
                                </span>
                              )}
                              {data.avgWords && (
                                <span className="text-xs" style={{ color: '#9CA3AF' }}>
                                  • {data.avgWords} words avg
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-bold" style={{ color: '#A78BFA' }}>
                              {data.percentage}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* NEW SECTION 2: Overall Detection Confidence */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)', border: '1px solid rgba(59, 130, 246, 0.2)' }}>
              <h4 className="text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                2. Detection Confidence Summary
              </h4>
              
              {/* System Metrics */}
              <div className="grid grid-cols-4 gap-3 mb-4">
                <div className="text-center p-2 rounded" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                  <p className="text-xl font-bold" style={{ color: '#10B981' }}>
                    {results.overallDetectionConfidence?.systemAverage}%
                  </p>
                  <p className="text-xs" style={{ color: '#9CA3AF' }}>System Average</p>
                </div>
                <div className="text-center p-2 rounded" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
                  <p className="text-xl font-bold" style={{ color: '#3B82F6' }}>
                    {results.overallDetectionConfidence?.successRate}%
                  </p>
                  <p className="text-xs" style={{ color: '#9CA3AF' }}>Success Rate</p>
                </div>
                <div className="text-center p-2 rounded" style={{ backgroundColor: 'rgba(139, 92, 246, 0.1)' }}>
                  <p className="text-xl font-bold" style={{ color: '#A78BFA' }}>
                    {results.overallDetectionConfidence?.totalProcessed}
                  </p>
                  <p className="text-xs" style={{ color: '#9CA3AF' }}>Processed</p>
                </div>
                <div className="text-center p-2 rounded" style={{ backgroundColor: 'rgba(245, 158, 11, 0.1)' }}>
                  <p className="text-xl font-bold" style={{ color: '#F59E0B' }}>
                    {results.overallDetectionConfidence?.averageProcessingTime}
                  </p>
                  <p className="text-xs" style={{ color: '#9CA3AF' }}>Avg Time</p>
                </div>
              </div>

              {/* Confidence by Detection Type */}
              <div className="space-y-2">
                {results.overallDetectionConfidence?.byType.map((item: any) => (
                  <div key={item.type} className="flex items-center justify-between p-2 rounded"
                    style={{ backgroundColor: 'rgba(59, 130, 246, 0.05)' }}>
                    <div className="flex-1">
                      <span className="text-xs font-medium" style={{ color: '#D1D5DB' }}>{item.type}</span>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-32 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${item.avg}%` }}
                            className="h-full rounded-full"
                            style={{ backgroundColor: item.avg > 95 ? '#10B981' : item.avg > 90 ? '#3B82F6' : '#F59E0B' }}
                          />
                        </div>
                        <span className="text-xs font-bold" style={{ color: '#ffffff' }}>{item.avg}%</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: 'rgba(16, 185, 129, 0.2)', color: '#10B981' }}>
                        H: {item.high}
                      </span>
                      <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: 'rgba(245, 158, 11, 0.2)', color: '#F59E0B' }}>
                        M: {item.medium}
                      </span>
                      <span className="text-xs px-2 py-1 rounded" style={{ backgroundColor: 'rgba(239, 68, 68, 0.2)', color: '#EF4444' }}>
                        L: {item.low}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* NEW SECTION 3: Tag Category Summary */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(16, 185, 129, 0.05)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <h4 className="text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                3. Content Tag Categories Summary
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Category</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Description</th>
                      <th className="text-center py-2 px-2" style={{ color: '#9CA3AF' }}># Assets</th>
                      <th className="text-center py-2 px-2" style={{ color: '#9CA3AF' }}>%</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Sub-Tags</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.tagCategorySummary?.map((tag: any, idx: number) => (
                      <tr key={idx} className="border-b border-gray-800 hover:bg-gray-800/20 transition-colors">
                        <td className="py-2 px-2">
                          <span className="font-medium px-2 py-1 rounded text-xs"
                            style={{ 
                              backgroundColor: idx === 0 ? 'rgba(139, 92, 246, 0.2)' : 
                                             idx === 1 ? 'rgba(239, 68, 68, 0.2)' :
                                             idx === 2 ? 'rgba(16, 185, 129, 0.2)' :
                                             idx === 3 ? 'rgba(59, 130, 246, 0.2)' :
                                             idx === 4 ? 'rgba(245, 158, 11, 0.2)' :
                                             'rgba(107, 114, 128, 0.2)',
                              color: idx === 0 ? '#A78BFA' : 
                                     idx === 1 ? '#EF4444' :
                                     idx === 2 ? '#10B981' :
                                     idx === 3 ? '#3B82F6' :
                                     idx === 4 ? '#F59E0B' :
                                     '#9CA3AF'
                            }}>
                            {tag.category}
                          </span>
                        </td>
                        <td className="py-2 px-2" style={{ color: '#D1D5DB' }}>{tag.description}</td>
                        <td className="text-center py-2 px-2">
                          <span className="font-bold" style={{ color: '#ffffff' }}>{tag.assetCount}</span>
                        </td>
                        <td className="text-center py-2 px-2">
                          <span className="font-medium" style={{ color: '#10B981' }}>{tag.percentage}%</span>
                        </td>
                        <td className="py-2 px-2">
                          <div className="flex flex-wrap gap-1">
                            {tag.subTags?.slice(0, 3).map((subTag: string, subIdx: number) => (
                              <span key={subIdx} className="text-xs px-1.5 py-0.5 rounded"
                                style={{ backgroundColor: 'rgba(107, 114, 128, 0.2)', color: '#9CA3AF' }}>
                                {subTag}
                              </span>
                            ))}
                            {tag.subTags?.length > 3 && (
                              <span className="text-xs px-1.5 py-0.5 rounded"
                                style={{ backgroundColor: 'rgba(107, 114, 128, 0.2)', color: '#9CA3AF' }}>
                                +{tag.subTags.length - 3} more
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div className="space-y-6">
            {/* Channel and Category Distribution */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Channel Distribution
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={results.channelDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="channel" angle={-45} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="count" fill="#3B82F6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Content Categories
                </h4>
                <ResponsiveContainer width="100%" height={200}>
                  <RePieChart>
                    <Pie
                      data={results.categoryDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      fill="#8884d8"
                      dataKey="count"
                      label={false}
                    >
                      {results.categoryDistribution.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#EC4899', '#6B7280'][index]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RePieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Persona Preferences Heatmap */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Persona-Based Content Preferences
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Content Category</th>
                      <th className="text-center py-2 px-2" style={{ color: '#9CA3AF' }}>Enthusiasts</th>
                      <th className="text-center py-2 px-2" style={{ color: '#9CA3AF' }}>Deep Engagers</th>
                      <th className="text-center py-2 px-2" style={{ color: '#9CA3AF' }}>Subject Line Engagers</th>
                      <th className="text-center py-2 px-2" style={{ color: '#9CA3AF' }}>Low Engagers</th>
                      <th className="text-center py-2 px-2" style={{ color: '#9CA3AF' }}>National</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.personaPreferences.map((pref: any, idx: number) => (
                      <tr key={idx} className="border-b border-gray-800">
                        <td className="py-2 px-2 font-medium" style={{ color: '#D1D5DB' }}>{pref.category}</td>
                        <td className="text-center py-2 px-2">
                          <span className="px-2 py-1 rounded" style={{ 
                            backgroundColor: pref.enthusiasts > 8 ? 'rgba(16, 185, 129, 0.2)' : pref.enthusiasts > 5 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: pref.enthusiasts > 8 ? '#10B981' : pref.enthusiasts > 5 ? '#F59E0B' : '#EF4444'
                          }}>
                            {pref.enthusiasts.toFixed(2)}%
                          </span>
                        </td>
                        <td className="text-center py-2 px-2">
                          <span className="px-2 py-1 rounded" style={{ 
                            backgroundColor: pref.deepEngagers > 8 ? 'rgba(16, 185, 129, 0.2)' : pref.deepEngagers > 5 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: pref.deepEngagers > 8 ? '#10B981' : pref.deepEngagers > 5 ? '#F59E0B' : '#EF4444'
                          }}>
                            {pref.deepEngagers.toFixed(2)}%
                          </span>
                        </td>
                        <td className="text-center py-2 px-2">
                          <span className="px-2 py-1 rounded" style={{ 
                            backgroundColor: pref.subjectLineEngagers > 8 ? 'rgba(16, 185, 129, 0.2)' : pref.subjectLineEngagers > 5 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: pref.subjectLineEngagers > 8 ? '#10B981' : pref.subjectLineEngagers > 5 ? '#F59E0B' : '#EF4444'
                          }}>
                            {pref.subjectLineEngagers.toFixed(2)}%
                          </span>
                        </td>
                        <td className="text-center py-2 px-2">
                          <span className="px-2 py-1 rounded" style={{ 
                            backgroundColor: pref.lowEngagers > 8 ? 'rgba(16, 185, 129, 0.2)' : pref.lowEngagers > 5 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: pref.lowEngagers > 8 ? '#10B981' : pref.lowEngagers > 5 ? '#F59E0B' : '#EF4444'
                          }}>
                            {pref.lowEngagers.toFixed(2)}%
                          </span>
                        </td>
                        <td className="text-center py-2 px-2">
                          <span className="px-2 py-1 rounded" style={{ 
                            backgroundColor: pref.national > 8 ? 'rgba(16, 185, 129, 0.2)' : pref.national > 5 ? 'rgba(251, 191, 36, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                            color: pref.national > 8 ? '#10B981' : pref.national > 5 ? '#F59E0B' : '#EF4444'
                          }}>
                            {pref.national.toFixed(2)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Feature Importance Analysis */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Feature Importance - Open
                </h4>
                <div className="space-y-1">
                  {results.featureImportanceOpen.slice(0, 10).map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: '#D1D5DB' }}>{item.feature}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-3 bg-gray-700 rounded overflow-hidden">
                          <div 
                            className="h-full"
                            style={{ 
                              width: `${Math.min((item.impact / 45) * 100, 100)}%`,
                              backgroundColor: item.type === 'positive' ? '#10B981' : '#EF4444'
                            }}
                          />
                        </div>
                        <span className="text-xs font-medium w-8 text-right" 
                          style={{ color: item.type === 'positive' ? '#10B981' : '#EF4444' }}>
                          {item.impact}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Feature Importance - Click
                </h4>
                <div className="space-y-1">
                  {results.featureImportanceClick.slice(0, 10).map((item: any, idx: number) => (
                    <div key={idx} className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: '#D1D5DB' }}>{item.feature}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-3 bg-gray-700 rounded overflow-hidden">
                          <div 
                            className="h-full"
                            style={{ 
                              width: `${Math.min((item.impact / 28) * 100, 100)}%`,
                              backgroundColor: item.type === 'positive' ? '#10B981' : '#EF4444'
                            }}
                          />
                        </div>
                        <span className="text-xs font-medium w-8 text-right" 
                          style={{ color: item.type === 'positive' ? '#10B981' : '#EF4444' }}>
                          {item.impact}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Diversity Score */}
            <div className="text-center p-4 rounded-lg" style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}>
              <p className="text-xs mb-2" style={{ color: '#9CA3AF' }}>Content Diversity Score</p>
              <p className="text-3xl font-bold" style={{ color: '#3B82F6' }}>{results.diversityScore}%</p>
              <p className="text-xs mt-2" style={{ color: '#9CA3AF' }}>
                Higher diversity indicates better coverage across segments and categories
              </p>
            </div>
          </div>
        );

      case 'planning':
        return (
          <div className="space-y-6">
            {/* Priority Gaps */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Priority Content Gaps
              </h4>
              <div className="space-y-2">
                {results.priorityGaps.map((gap: any, idx: number) => (
                  <div key={idx} className="p-3 rounded-lg border" 
                    style={{ 
                      backgroundColor: 'rgba(16, 185, 129, 0.05)',
                      borderColor: gap.priority === 'Critical' ? '#EF4444' : gap.priority === 'High' ? '#F59E0B' : '#10B981'
                    }}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs px-2 py-0.5 rounded font-medium" 
                            style={{ 
                              backgroundColor: gap.priority === 'Critical' ? 'rgba(239, 68, 68, 0.2)' : gap.priority === 'High' ? 'rgba(251, 191, 36, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                              color: gap.priority === 'Critical' ? '#EF4444' : gap.priority === 'High' ? '#F59E0B' : '#10B981'
                            }}>
                            {gap.priority}
                          </span>
                          <span className="text-xs" style={{ color: '#9CA3AF' }}>{gap.timeframe}</span>
                        </div>
                        <p className="text-sm font-medium mb-1" style={{ color: '#ffffff' }}>{gap.gap}</p>
                        <div className="flex items-center gap-4 text-xs" style={{ color: '#9CA3AF' }}>
                          <span>Assets Needed: {gap.assetsNeeded}</span>
                          <span>Impact: {gap.expectedImpact}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Development Roadmap */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Content Development Roadmap
              </h4>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={results.developmentRoadmap}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="quarter" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="newAssets" stroke="#10B981" name="New Assets" strokeWidth={2} />
                  <Line type="monotone" dataKey="refreshes" stroke="#3B82F6" name="Refreshes" strokeWidth={2} />
                  <Line type="monotone" dataKey="retirements" stroke="#EF4444" name="Retirements" strokeWidth={2} />
                  <Line type="monotone" dataKey="mlrReviews" stroke="#F59E0B" name="MLR Reviews" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Retirement Candidates & ROI */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Retirement Candidates
                </h4>
                <div className="space-y-2">
                  {results.retirementCandidates.map((item: any, idx: number) => (
                    <div key={idx} className="p-2 rounded" style={{ backgroundColor: 'rgba(239, 68, 68, 0.05)' }}>
                      <p className="text-xs font-medium mb-1" style={{ color: '#ffffff' }}>{item.asset}</p>
                      <div className="flex items-center justify-between text-xs" style={{ color: '#9CA3AF' }}>
                        <span>{item.reason}</span>
                        <span style={{ color: '#10B981' }}>{item.savings}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Estimated ROI
                </h4>
                <div className="space-y-3">
                  {Object.entries(results.estimatedROI).map(([key, value]: [string, any]) => (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-xs capitalize" style={{ color: '#9CA3AF' }}>
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </span>
                      <span className="text-sm font-medium" style={{ 
                        color: key === 'total' ? '#10B981' : '#ffffff'
                      }}>
                        {value}
                      </span>
                    </div>
                  ))}
                </div>
                
                <div className="mt-4 p-3 rounded-lg" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)' }}>
                  <p className="text-xs mb-1" style={{ color: '#9CA3AF' }}>Resource Requirements</p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div><span style={{ color: '#9CA3AF' }}>Designers:</span> <span style={{ color: '#ffffff' }}>{results.resourceRequirements.designers}</span></div>
                    <div><span style={{ color: '#9CA3AF' }}>Writers:</span> <span style={{ color: '#ffffff' }}>{results.resourceRequirements.writers}</span></div>
                    <div><span style={{ color: '#9CA3AF' }}>Reviewers:</span> <span style={{ color: '#ffffff' }}>{results.resourceRequirements.reviewers}</span></div>
                    <div><span style={{ color: '#9CA3AF' }}>Budget:</span> <span style={{ color: '#10B981' }}>{results.resourceRequirements.budget}</span></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Items */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Action Items
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Action</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Owner</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Deadline</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Status</th>
                      <th className="text-left py-2 px-2" style={{ color: '#9CA3AF' }}>Priority</th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.actionItems.map((item: any, idx: number) => (
                      <tr key={idx} className="border-b border-gray-800">
                        <td className="py-2 px-2 font-medium" style={{ color: '#ffffff' }}>{item.action}</td>
                        <td className="py-2 px-2" style={{ color: '#D1D5DB' }}>{item.owner}</td>
                        <td className="py-2 px-2" style={{ color: '#D1D5DB' }}>{item.deadline}</td>
                        <td className="py-2 px-2">
                          <span className="px-2 py-0.5 rounded text-xs" style={{ 
                            backgroundColor: item.status === 'In Progress' ? 'rgba(251, 191, 36, 0.2)' : 'rgba(107, 114, 128, 0.2)',
                            color: item.status === 'In Progress' ? '#F59E0B' : '#9CA3AF'
                          }}>
                            {item.status}
                          </span>
                        </td>
                        <td className="py-2 px-2">
                          <span className="px-2 py-0.5 rounded text-xs font-medium" style={{ 
                            backgroundColor: item.priority === 'Critical' ? 'rgba(239, 68, 68, 0.2)' : item.priority === 'High' ? 'rgba(251, 191, 36, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                            color: item.priority === 'Critical' ? '#EF4444' : item.priority === 'High' ? '#F59E0B' : '#3B82F6'
                          }}>
                            {item.priority}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
      agentName="Content Planning Agent"
      agentIcon={FileText}
      agentColor={{ primary: '#8B5CF6', light: '#A78BFA' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
    />
  );
}