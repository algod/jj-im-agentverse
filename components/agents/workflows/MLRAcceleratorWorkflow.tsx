'use client';

import { useState } from 'react';
import { Shield, FileCheck, FileText, Library, Download, AlertCircle, Check, X } from 'lucide-react';
import { MLRGuidelinesModule } from './MLRGuidelinesModule';
import { AssetReviewModule } from './AssetReviewModule';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { mlrAcceleratorWorkflow } from '@/lib/workflows/mlr-accelerator-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, ScatterChart, Scatter
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  guidelines: {
    id: 'guidelines',
    name: 'Approval Guidelines',
    icon: Shield,
    color: { primary: '#002B5C', light: '#0075BE', dark: '#002B5C' },
    description: 'Configure MLR approval standards and similarity criteria'
  },
  engine: {
    id: 'engine',
    name: 'MLR Engine Recommendations',
    icon: FileCheck,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Bulk asset review and classification'
  },
  'asset-review': {
    id: 'asset-review',
    name: 'Asset Level Recommendations',
    icon: FileText,
    color: { primary: '#F59E0B', light: '#FBBF24', dark: '#F59E0B' },
    description: 'Detailed asset review with annotations'
  },
  deployment: {
    id: 'deployment',
    name: 'Asset Library for Deployment',
    icon: Library,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Manage approved assets and deployment'
  }
};

interface MLRAcceleratorWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function MLRAcceleratorWorkflow({ workflow, onWorkflowUpdate, brandContext }: MLRAcceleratorWorkflowProps) {
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || mlrAcceleratorWorkflow);
  const [selectedAsset, setSelectedAsset] = useState('email_001');
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;
  
  // State management for guideline selections
  const [selectedGuidelines, setSelectedGuidelines] = useState<Record<string, boolean>>({
    'Claim Superiority': true,
    'Claim Exaggeration': true,
    'Downplaying Safety Risks': true,
    'Prescribing Information': true,
    'Absolute Size Check': false,
    'Relative Size Check': true,
    'Claims And Reference Check': true,
    'Superlative Check': true,
    'Presence Of Disclaimer': true,
    'Presence Of Copyright': false,
    'Logo Dimension Checks': false,
    'Font Type Check': false,
    'Reference Format Check': true,
    'Grammar And Spell Check': true,
    'ISI Exact Match': true,
    'Preceding Following Text Check': true
  });
  
  // Track guideline weights
  const [guidelineWeights, setGuidelineWeights] = useState<Record<string, number>>({
    'Claim Superiority': 30,
    'Claim Exaggeration': 25,
    'Downplaying Safety Risks': 20,
    'Prescribing Information': 15,
    'Absolute Size Check': 10,
    'Relative Size Check': 15,
    'Claims And Reference Check': 20,
    'Superlative Check': 15,
    'Presence Of Disclaimer': 25,
    'Presence Of Copyright': 5,
    'Logo Dimension Checks': 5,
    'Font Type Check': 5,
    'Reference Format Check': 10,
    'Grammar And Spell Check': 10,
    'ISI Exact Match': 30,
    'Preceding Following Text Check': 15
  });
  
  // Track selected similarity criteria with comparison options
  const [selectedSimilarityCriteria, setSelectedSimilarityCriteria] = useState<Record<string, { selected: boolean; compareWith: string }>>({
    'Study Design': { selected: true, compareWith: 'approved_assets' },
    'ISI': { selected: true, compareWith: 'approved_assets' },
    'Body': { selected: true, compareWith: 'approved_assets' },
    'Indication': { selected: true, compareWith: 'approved_assets' },
    'Others': { selected: false, compareWith: 'approved_assets' },
    'Claim': { selected: true, compareWith: 'approved_assets' },
    'Reference': { selected: true, compareWith: 'approved_assets' }
  });
  
  // Track if configuration has been applied
  const [configurationApplied, setConfigurationApplied] = useState(false);

  // Handler functions for guideline selection
  const handleGuidelineToggle = (guideline: string) => {
    setSelectedGuidelines(prev => ({
      ...prev,
      [guideline]: !prev[guideline]
    }));
  };
  
  const handleWeightChange = (guideline: string, weight: number) => {
    setGuidelineWeights(prev => ({
      ...prev,
      [guideline]: weight
    }));
  };
  
  const handleSimilarityToggle = (criteria: string) => {
    setSelectedSimilarityCriteria(prev => ({
      ...prev,
      [criteria]: { ...prev[criteria], selected: !prev[criteria].selected }
    }));
  };
  
  const handleSimilarityComparisonChange = (criteria: string, comparison: string) => {
    setSelectedSimilarityCriteria(prev => ({
      ...prev,
      [criteria]: { ...prev[criteria], compareWith: comparison }
    }));
  };
  
  const handlePresetSelect = (presetId: string) => {
    // Apply preset configurations
    if (presetId === 'strict_fda') {
      // Enable all safety and compliance checks with high weights
      setSelectedGuidelines({
        'Claim Superiority': true,
        'Claim Exaggeration': true,
        'Downplaying Safety Risks': true,
        'Prescribing Information': true,
        'Absolute Size Check': true,
        'Relative Size Check': true,
        'Claims And Reference Check': true,
        'Superlative Check': true,
        'Presence Of Disclaimer': true,
        'Presence Of Copyright': true,
        'Logo Dimension Checks': true,
        'Font Type Check': true,
        'Reference Format Check': true,
        'Grammar And Spell Check': true,
        'ISI Exact Match': true,
        'Preceding Following Text Check': true
      });
      setGuidelineWeights(prev => ({
        ...prev,
        'Claim Superiority': 40,
        'Claim Exaggeration': 40,
        'Downplaying Safety Risks': 35,
        'ISI Exact Match': 40,
        'Presence Of Disclaimer': 35
      }));
    } else if (presetId === 'standard') {
      // Standard configuration
      handleResetConfiguration();
    } else if (presetId === 'fast_track') {
      // Minimal checks for fast processing
      setSelectedGuidelines({
        'Claim Superiority': true,
        'Claim Exaggeration': false,
        'Downplaying Safety Risks': true,
        'Prescribing Information': true,
        'Absolute Size Check': false,
        'Relative Size Check': false,
        'Claims And Reference Check': false,
        'Superlative Check': false,
        'Presence Of Disclaimer': true,
        'Presence Of Copyright': false,
        'Logo Dimension Checks': false,
        'Font Type Check': false,
        'Reference Format Check': false,
        'Grammar And Spell Check': false,
        'ISI Exact Match': true,
        'Preceding Following Text Check': false
      });
      setGuidelineWeights(prev => ({
        ...prev,
        'Claim Superiority': 25,
        'Downplaying Safety Risks': 30,
        'ISI Exact Match': 25,
        'Presence Of Disclaimer': 20
      }));
    }
  };
  
  const handleApplyConfiguration = () => {
    setConfigurationApplied(true);
    // This would trigger re-calculation in Module 2
  };
  
  const handleResetConfiguration = () => {
    // Reset to defaults
    setSelectedGuidelines({
      'Claim Superiority': true,
      'Claim Exaggeration': true,
      'Downplaying Safety Risks': true,
      'Prescribing Information': true,
      'Absolute Size Check': false,
      'Relative Size Check': true,
      'Claims And Reference Check': true,
      'Superlative Check': true,
      'Presence Of Disclaimer': true,
      'Presence Of Copyright': false,
      'Logo Dimension Checks': false,
      'Font Type Check': false,
      'Reference Format Check': true,
      'Grammar And Spell Check': true,
      'ISI Exact Match': true,
      'Preceding Following Text Check': true
    });
    setConfigurationApplied(false);
  };

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      guidelines: {
        content_guidelines: Object.keys(selectedGuidelines).map(category => ({
          category,
          selected: selectedGuidelines[category],
          weight: guidelineWeights[category]
        })),
        similarity_criteria: Object.keys(selectedSimilarityCriteria).map(element => ({
          element,
          compare_with: selectedSimilarityCriteria[element].compareWith,
          selected: selectedSimilarityCriteria[element].selected
        })),
        approved_assets: [
          { name: 'Email_Template_v1', category: 'Email', status: 'Approved' },
          { name: 'HCP_Brochure_v2', category: 'Brochure', status: 'Approved' },
          { name: 'Patient_Guide_v3', category: 'Guide', status: 'Approved' }
        ],
        configuration_applied: configurationApplied,
        handlers: {
          onGuidelineToggle: handleGuidelineToggle,
          onWeightChange: handleWeightChange,
          onSimilarityToggle: handleSimilarityToggle,
          onApplyConfiguration: handleApplyConfiguration,
          onResetConfiguration: handleResetConfiguration
        }
      },
      engine: {
        total_assets: 156,
        // Calculate classification based on selected guidelines
        classification: (() => {
          const activeGuidelines = Object.values(selectedGuidelines).filter(v => v).length;
          const totalGuidelines = Object.keys(selectedGuidelines).length;
          const strictnessRatio = activeGuidelines / totalGuidelines;
          const accelerated = Math.round(156 * (1 - strictnessRatio * 0.6));
          const manual = 156 - accelerated;
          return {
            accelerated,
            manual_review: manual,
            accelerated_percentage: Math.round((accelerated / 156) * 100),
            manual_percentage: Math.round((manual / 156) * 100)
          };
        })(),
        ml_enabled_check: {
          passed: 74,
          failed: 0
        },
        content_guidelines_check: {
          passed: 0,
          failed: 82
        },
        selected_guidelines_count: Object.values(selectedGuidelines).filter(v => v).length,
        total_guidelines_count: Object.keys(selectedGuidelines).length,
        similarity_scoring: [
          { range: '90-100%', count: 23, type: 'Exact Match' },
          { range: '80-90%', count: 28, type: 'Similar Match' },
          { range: '60-80%', count: 45, type: 'Dissimilar' },
          { range: '<60%', count: 60, type: 'No Match' }
        ],
        channel_distribution: [
          { channel: 'Email', accelerated: 32, manual: 18 },
          { channel: 'Web', accelerated: 15, manual: 25 },
          { channel: 'Print', accelerated: 12, manual: 28 },
          { channel: 'Digital', accelerated: 15, manual: 11 }
        ],
        improvement_themes: [
          { theme: 'Missing ISI Information', count: 35, severity: 'High' },
          { theme: 'Unverified Claims', count: 28, severity: 'High' },
          { theme: 'Inadequate Safety Warnings', count: 22, severity: 'Critical' },
          { theme: 'Formatting Issues', count: 15, severity: 'Low' },
          { theme: 'Reference Mismatches', count: 12, severity: 'Medium' }
        ]
      },
      'asset-review': {
        selected_asset: {
          name: selectedAsset,
          status: 'Manual Review Required',
          compliance_score: 78,
          similarity_score: 65,
          channel: 'Email',
          category: 'HCP Communication'
        },
        // Filter guideline checks based on selected guidelines
        guideline_checks: [
          selectedGuidelines['Superlative Check'] && { check: 'Superlative Check', status: 'Failed', detail: 'Contains unsubstantiated superlative claims' },
          selectedGuidelines['Presence Of Disclaimer'] && { check: 'Presence Of Disclaimer', status: 'Failed', detail: 'Missing required disclaimer text' },
          selectedGuidelines['ISI Exact Match'] && { check: 'ISI Exact Match', status: 'Passed', detail: 'ISI matches approved template' },
          selectedGuidelines['Reference Format Check'] && { check: 'Reference Format Check', status: 'Passed', detail: 'References properly formatted' },
          selectedGuidelines['Claim Superiority'] && { check: 'Claim Superiority', status: 'Passed', detail: 'No superiority claims detected' },
          selectedGuidelines['Grammar And Spell Check'] && { check: 'Grammar And Spell Check', status: 'Passed', detail: 'No grammatical errors found' }
        ].filter(Boolean),
        similarity_analysis: [
          { component: 'Study Design', score: 100, match: 'Email_Template_v1' },
          { component: 'ISI', score: 100, match: 'Email_Template_v1' },
          { component: 'Body', score: 45, match: 'HCP_Brochure_v2' },
          { component: 'Claim', score: 34, match: 'Patient_Guide_v3' }
        ],
        recommendations: [
          'Add required disclaimer text at the bottom',
          'Revise superlative claims to be substantiated',
          'Consider using approved body text from Email_Template_v1',
          'Verify all clinical claims with referenced studies'
        ],
        actions_available: [
          { action: 'Download Annotated PDF', icon: Download },
          { action: 'Override to Accelerated', icon: Check },
          { action: 'Resubmit After Changes', icon: FileText }
        ]
      },
      deployment: {
        total_assets: 423,
        newly_approved: 74,
        current_active: 349,
        expiring_soon: 28,
        asset_library: [
          { 
            name: 'Ledipasvir_HCP_Email_v3',
            status: 'Approved',
            aimd_date: '2025-01-15',
            expiry_date: '2026-01-15',
            channel: 'Email',
            tier: 'Tier 1',
            similarity: 100
          },
          {
            name: 'Ledipasvir_Patient_Brochure_v2',
            status: 'Approved',
            aimd_date: '2025-01-10',
            expiry_date: '2026-01-10',
            channel: 'Print',
            tier: 'Tier 2',
            similarity: 95
          },
          {
            name: 'Clinical_Study_Presentation_v4',
            status: 'Approved',
            aimd_date: '2025-01-20',
            expiry_date: '2026-01-20',
            channel: 'Digital',
            tier: 'Tier 1',
            similarity: 88
          },
          {
            name: 'Safety_Information_Sheet_v1',
            status: 'Expiring',
            aimd_date: '2024-02-01',
            expiry_date: '2025-02-01',
            channel: 'Print',
            tier: 'Tier 3',
            similarity: 92
          },
          {
            name: 'Web_Banner_Campaign_v5',
            status: 'Approved',
            aimd_date: '2025-01-18',
            expiry_date: '2026-01-18',
            channel: 'Web',
            tier: 'Tier 2',
            similarity: 76
          }
        ],
        deployment_status: {
          deployed_to_veeva: 312,
          pending_deployment: 37,
          deployment_failed: 0
        },
        tagging_summary: [
          { tag: 'HCP Communication', count: 156 },
          { tag: 'Patient Education', count: 98 },
          { tag: 'Clinical Data', count: 87 },
          { tag: 'Safety Information', count: 82 }
        ]
      }
    };

    return results[moduleId] || {};
  };

  const renderModuleVisualization = (moduleId: string, data: any) => {
    switch (moduleId) {
      case 'guidelines':
        // Use the new MLRGuidelinesModule component
        return (
          <MLRGuidelinesModule
            onGuidelineToggle={handleGuidelineToggle}
            onWeightChange={handleWeightChange}
            onSimilarityToggle={handleSimilarityToggle}
            onSimilarityComparisonChange={handleSimilarityComparisonChange}
            onApplyConfiguration={handleApplyConfiguration}
            onResetConfiguration={handleResetConfiguration}
            onPresetSelect={handlePresetSelect}
            guidelines={Object.keys(selectedGuidelines).map(category => ({
              category,
              selected: selectedGuidelines[category],
              weight: guidelineWeights[category]
            }))}
            similarityCriteria={Object.keys(selectedSimilarityCriteria).map(element => ({
              element,
              selected: selectedSimilarityCriteria[element].selected,
              compareWith: selectedSimilarityCriteria[element].compareWith
            }))}
            configurationApplied={configurationApplied}
          />
        );
        
        // Old implementation (keeping for reference but not executed)
        return (
          <div className="space-y-6">
            {/* Content Guidelines Checklist */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Configure Content Guidelines</h3>
              <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                {data.content_guidelines?.map((guideline: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-900/50 p-3 rounded hover:bg-gray-900/70 transition-colors">
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        checked={guideline.selected} 
                        onChange={() => data.handlers?.onGuidelineToggle(guideline.category)}
                        className="w-4 h-4 text-blue-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-300">{guideline.category}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <input 
                        type="number"
                        value={guideline.weight}
                        onChange={(e) => data.handlers?.onWeightChange(guideline.category, parseInt(e.target.value))}
                        className="w-12 bg-gray-700 text-xs text-gray-300 px-1 py-1 rounded"
                        min="0"
                        max="100"
                      />
                      <span className="text-xs text-gray-500">%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-3">
                <button 
                  onClick={data.handlers?.onApplyConfiguration}
                  className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                    data.configuration_applied 
                      ? 'bg-green-600 text-white' 
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {data.configuration_applied ? 'Configuration Applied' : 'Apply Configuration'}
                </button>
                <button 
                  onClick={data.handlers?.onResetConfiguration}
                  className="px-3 py-1.5 bg-gray-700 text-gray-300 rounded text-sm hover:bg-gray-600"
                >
                  Reset to Default
                </button>
              </div>
            </div>

            {/* Similarity Checks Configuration */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Configure Similarity Checks</h3>
              <div className="space-y-2">
                {data.similarity_criteria?.map((criteria: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-900/50 p-3 rounded hover:bg-gray-900/70 transition-colors">
                    <div className="flex items-center gap-3">
                      <input 
                        type="checkbox" 
                        checked={criteria.selected}
                        onChange={() => data.handlers?.onSimilarityToggle(criteria.element)}
                        className="w-4 h-4 text-green-500 cursor-pointer"
                      />
                      <span className="text-sm text-gray-300">{criteria.element}</span>
                    </div>
                    <select className="bg-gray-700 text-sm text-gray-300 px-3 py-1 rounded cursor-pointer">
                      <option>{criteria.compare_with}</option>
                    </select>
                  </div>
                ))}
              </div>
              {data.configuration_applied && (
                <div className="mt-4 p-3 bg-green-900/30 border border-green-700 rounded">
                  <p className="text-sm text-green-400">
                    ✓ Configuration applied. Subsequent modules will use these settings.
                  </p>
                </div>
              )}
            </div>

            {/* Approved Assets for Reference */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Approved Assets</h3>
              <div className="flex items-center gap-8">
                {data.approved_assets?.map((asset: any, idx: number) => (
                  <div key={idx} className="text-center">
                    <div className="w-24 h-32 bg-gray-700 rounded-lg mb-2 flex items-center justify-center">
                      <FileText className="w-12 h-12 text-gray-500" />
                    </div>
                    <p className="text-xs text-gray-400">{asset.name}</p>
                  </div>
                ))}
                <button className="w-24 h-32 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center hover:border-blue-500 transition-colors">
                  <span className="text-3xl text-gray-500">+</span>
                  <span className="text-xs text-gray-500 mt-1">Upload</span>
                </button>
              </div>
            </div>
          </div>
        );

      case 'engine':
        // Calculate executive metrics
        const timeSaved = Math.round((data.classification?.accelerated_percentage || 47) * 0.85); // 85% time reduction for accelerated assets
        const complianceRate = 99.7; // With AI assistance
        
        return (
          <div className="space-y-6">
            {/* Executive Summary Dashboard */}
            <div className="bg-gradient-to-r from-blue-900/30 to-green-900/30 rounded-lg p-6 border border-blue-700">
              <h3 className="text-lg font-semibold text-white mb-4">Executive Impact Summary</h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-400">{timeSaved}%</div>
                  <div className="text-xs text-gray-300">Time Saved</div>
                  <div className="text-xs text-gray-400 mt-1">14 days → 1.5 days</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-400">{complianceRate}%</div>
                  <div className="text-xs text-gray-300">Compliance Rate</div>
                  <div className="text-xs text-gray-400 mt-1">vs 94% manual</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-400">10x</div>
                  <div className="text-xs text-gray-300">Faster Processing</div>
                  <div className="text-xs text-gray-400 mt-1">End-to-end</div>
                </div>
              </div>
            </div>
            
            {/* Configuration Impact Summary */}
            {configurationApplied && (
              <div className="bg-blue-900/30 rounded-lg p-4 border border-blue-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-blue-400" />
                    <span className="text-sm text-blue-300">
                      Using {data.selected_guidelines_count} of {data.total_guidelines_count} guidelines
                    </span>
                  </div>
                  <span className="text-xs text-blue-400">
                    Configuration applied - Results updated in real-time
                  </span>
                </div>
              </div>
            )}
            
            {/* Main Results Summary */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-green-900/30 rounded-lg p-6 border border-green-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-green-400 text-sm">Accelerated</span>
                  <span className="text-green-400 text-sm">Approval Tier</span>
                </div>
                <div className="text-3xl font-bold text-white">{data.classification?.accelerated_percentage}%</div>
                <div className="text-sm text-gray-400 mt-1">{data.classification?.accelerated} assets</div>
              </div>
              
              <div className="bg-orange-900/30 rounded-lg p-6 border border-orange-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-orange-400 text-sm">Manual</span>
                  <span className="text-orange-400 text-sm">Review Tier</span>
                </div>
                <div className="text-3xl font-bold text-white">{data.classification?.manual_percentage}%</div>
                <div className="text-sm text-gray-400 mt-1">{data.classification?.manual_review} assets</div>
              </div>
            </div>

            {/* Channel Distribution */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Distribution by Channel</h3>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={data.channel_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="channel" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                    labelStyle={{ color: '#9CA3AF' }}
                  />
                  <Legend />
                  <Bar dataKey="accelerated" fill="#10B981" name="Accelerated" />
                  <Bar dataKey="manual" fill="#F59E0B" name="Manual Review" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Improvement Themes */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Common Improvement Themes</h3>
              <div className="space-y-3">
                {data.improvement_themes?.map((theme: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AlertCircle className={`w-5 h-5 ${
                        theme.severity === 'Critical' ? 'text-red-500' :
                        theme.severity === 'High' ? 'text-orange-500' :
                        theme.severity === 'Medium' ? 'text-yellow-500' : 'text-blue-500'
                      }`} />
                      <span className="text-sm text-gray-300">{theme.theme}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-500">{theme.count} assets</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        theme.severity === 'Critical' ? 'bg-red-900/50 text-red-400' :
                        theme.severity === 'High' ? 'bg-orange-900/50 text-orange-400' :
                        theme.severity === 'Medium' ? 'bg-yellow-900/50 text-yellow-400' : 
                        'bg-blue-900/50 text-blue-400'
                      }`}>
                        {theme.severity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'asset-review':
        return (
          <AssetReviewModule
            selectedAssetId={selectedAsset}
            onAssetSelect={(assetId) => setSelectedAsset(assetId)}
            onOverride={(assetId, newStatus, reason) => {
              console.log(`Asset ${assetId} overridden to ${newStatus}: ${reason}`);
              // Handle the override action here
            }}
            configurationApplied={configurationApplied}
          />
        );

      case 'deployment':
        return (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-gray-800/50 rounded-lg p-4">
                <p className="text-sm text-gray-400 mb-1">Total Assets</p>
                <p className="text-2xl font-bold text-white">{data.total_assets}</p>
              </div>
              <div className="bg-green-900/30 rounded-lg p-4 border border-green-700">
                <p className="text-sm text-green-400 mb-1">Newly Approved</p>
                <p className="text-2xl font-bold text-white">{data.newly_approved}</p>
              </div>
              <div className="bg-blue-900/30 rounded-lg p-4 border border-blue-700">
                <p className="text-sm text-blue-400 mb-1">Currently Active</p>
                <p className="text-2xl font-bold text-white">{data.current_active}</p>
              </div>
              <div className="bg-orange-900/30 rounded-lg p-4 border border-orange-700">
                <p className="text-sm text-orange-400 mb-1">Expiring Soon</p>
                <p className="text-2xl font-bold text-white">{data.expiring_soon}</p>
              </div>
            </div>

            {/* Asset Library Table */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Asset Library</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Asset Name</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">AIMD Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Expiry Date</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Channel</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Tier</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">Similarity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.asset_library?.map((asset: any, idx: number) => (
                      <tr key={idx} className="border-b border-gray-700/50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-white">{asset.name}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`text-xs px-2 py-1 rounded ${
                            asset.status === 'Approved' ? 'bg-green-900/50 text-green-400' :
                            asset.status === 'Expiring' ? 'bg-orange-900/50 text-orange-400' :
                            'bg-gray-700 text-gray-400'
                          }`}>
                            {asset.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-400">{asset.aimd_date}</td>
                        <td className="py-3 px-4 text-sm text-gray-400">{asset.expiry_date}</td>
                        <td className="py-3 px-4 text-sm text-gray-400">{asset.channel}</td>
                        <td className="py-3 px-4 text-sm text-gray-400">{asset.tier}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-12 bg-gray-700 rounded-full h-2">
                              <div 
                                className="bg-blue-500 h-2 rounded-full"
                                style={{ width: `${asset.similarity}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-400">{asset.similarity}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Deployment Status */}
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-gray-800/50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Veeva PromoMats Status</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Deployed</span>
                    <span className="text-sm text-green-400">{data.deployment_status?.deployed_to_veeva} assets</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Pending</span>
                    <span className="text-sm text-yellow-400">{data.deployment_status?.pending_deployment} assets</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-400">Failed</span>
                    <span className="text-sm text-red-400">{data.deployment_status?.deployment_failed} assets</span>
                  </div>
                </div>
              </div>

              <div className="bg-gray-800/50 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Content Tags</h3>
                <div className="space-y-2">
                  {data.tagging_summary?.map((tag: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center">
                      <span className="text-sm text-gray-300">{tag.tag}</span>
                      <span className="text-xs px-2 py-1 bg-gray-700 rounded text-gray-400">
                        {tag.count} assets
                      </span>
                    </div>
                  ))}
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
      agentName="Approval"
      agentIcon={Shield}
      agentColor={{ primary: '#10B981', light: '#34D399' }}
      moduleConfigs={moduleConfigs}
      generateModuleResults={generateModuleResults}
      renderModuleVisualization={renderModuleVisualization}
      brandContext={brandContext}
      hideHeader={true}
    />
  );
}