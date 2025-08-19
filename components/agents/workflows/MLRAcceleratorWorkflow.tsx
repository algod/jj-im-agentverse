'use client';

import { useState } from 'react';
import { Shield, FileCheck, FileText, Library, Download, AlertCircle, Check, X } from 'lucide-react';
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
  const [selectedAsset, setSelectedAsset] = useState('Email_Template_v1');
  const [showDetailedView, setShowDetailedView] = useState(false);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      guidelines: {
        content_guidelines: [
          { category: 'Claim Superiority', selected: true, weight: 30 },
          { category: 'Claim Exaggeration', selected: true, weight: 25 },
          { category: 'Downplaying Safety Risks', selected: true, weight: 20 },
          { category: 'Prescribing Information', selected: true, weight: 15 },
          { category: 'Absolute Size Check', selected: false, weight: 10 },
          { category: 'Relative Size Check', selected: true, weight: 15 },
          { category: 'Claims And Reference Check', selected: true, weight: 20 },
          { category: 'Superlative Check', selected: true, weight: 15 },
          { category: 'Presence Of Disclaimer', selected: true, weight: 25 },
          { category: 'Presence Of Copyright', selected: false, weight: 5 },
          { category: 'Logo Dimension Checks', selected: false, weight: 5 },
          { category: 'Font Type Check', selected: false, weight: 5 },
          { category: 'Reference Format Check', selected: true, weight: 10 },
          { category: 'Grammar And Spell Check', selected: true, weight: 10 },
          { category: 'ISI Exact Match', selected: true, weight: 30 },
          { category: 'Preceding Following Text Check', selected: true, weight: 15 }
        ],
        similarity_criteria: [
          { element: 'Study Design', compare_with: 'Approved Assets', selected: true },
          { element: 'ISI', compare_with: 'Approved Assets', selected: true },
          { element: 'Body', compare_with: 'Approved Assets', selected: true },
          { element: 'Indication', compare_with: 'Approved Assets', selected: true },
          { element: 'Others', compare_with: 'Approved Assets', selected: false },
          { element: 'Claim', compare_with: 'Approved Assets', selected: true },
          { element: 'Reference', compare_with: 'Approved Assets', selected: true }
        ],
        approved_assets: [
          { name: 'Email_Template_v1', category: 'Email', status: 'Approved' },
          { name: 'HCP_Brochure_v2', category: 'Brochure', status: 'Approved' },
          { name: 'Patient_Guide_v3', category: 'Guide', status: 'Approved' }
        ]
      },
      engine: {
        total_assets: 156,
        classification: {
          accelerated: 74,
          manual_review: 82,
          accelerated_percentage: 47,
          manual_percentage: 53
        },
        ml_enabled_check: {
          passed: 74,
          failed: 0
        },
        content_guidelines_check: {
          passed: 0,
          failed: 82
        },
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
        guideline_checks: [
          { check: 'Superlative Check', status: 'Failed', detail: 'Contains unsubstantiated superlative claims' },
          { check: 'Presence Of Disclaimer', status: 'Failed', detail: 'Missing required disclaimer text' },
          { check: 'ISI Exact Match', status: 'Passed', detail: 'ISI matches approved template' },
          { check: 'Reference Format Check', status: 'Passed', detail: 'References properly formatted' }
        ],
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
        return (
          <div className="space-y-6">
            {/* Content Guidelines Checklist */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Configure Content Guidelines</h3>
              <div className="grid grid-cols-2 gap-3">
                {data.content_guidelines?.slice(0, 8).map((guideline: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-900/50 p-3 rounded">
                    <div className="flex items-center gap-3">
                      <input type="checkbox" 
                        checked={guideline.selected} 
                        className="w-4 h-4 text-blue-500"
                        readOnly />
                      <span className="text-sm text-gray-300">{guideline.category}</span>
                    </div>
                    <span className="text-xs text-gray-500">Weight: {guideline.weight}%</span>
                  </div>
                ))}
              </div>
              <button className="mt-3 text-sm text-blue-400 hover:text-blue-300">
                + Add Custom Guideline
              </button>
            </div>

            {/* Similarity Checks Configuration */}
            <div className="bg-gray-800/50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-white mb-4">Configure Similarity Checks</h3>
              <div className="space-y-2">
                {data.similarity_criteria?.map((criteria: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between bg-gray-900/50 p-3 rounded">
                    <div className="flex items-center gap-3">
                      <input type="checkbox" 
                        checked={criteria.selected}
                        className="w-4 h-4 text-green-500"
                        readOnly />
                      <span className="text-sm text-gray-300">{criteria.element}</span>
                    </div>
                    <select className="bg-gray-700 text-sm text-gray-300 px-3 py-1 rounded">
                      <option>{criteria.compare_with}</option>
                    </select>
                  </div>
                ))}
              </div>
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
        return (
          <div className="space-y-6">
            {/* Main Results Summary */}
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-green-900/30 rounded-lg p-6 border border-green-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-green-400 text-sm">Accelerated</span>
                  <span className="text-green-400 text-sm">Approval Tier</span>
                </div>
                <div className="text-3xl font-bold text-white">{data.classification?.accelerated_percentage}%</div>
                <div className="text-sm text-gray-400 mt-1">{data.classification?.accelerated} assets</div>
              </div>
              
              <div className="bg-blue-900/30 rounded-lg p-6 border border-blue-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-blue-400 text-sm">{data.ml_enabled_check?.passed}%</span>
                  <span className="text-blue-400 text-sm">ML Enabled Similarity Check</span>
                </div>
                <div className="text-2xl font-bold text-white">{data.ml_enabled_check?.passed} assets</div>
              </div>

              <div className="bg-orange-900/30 rounded-lg p-6 border border-orange-700">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-orange-400 text-sm">{data.content_guidelines_check?.failed}%</span>
                  <span className="text-orange-400 text-sm">Content Guidelines Check</span>
                </div>
                <div className="text-2xl font-bold text-white">{data.content_guidelines_check?.failed} assets</div>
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
          <div className="space-y-6">
            {/* Asset Selector */}
            <div className="bg-gray-800/50 rounded-lg p-4">
              <div className="flex items-center gap-4">
                <label className="text-sm text-gray-400">Select Asset:</label>
                <select 
                  value={selectedAsset}
                  onChange={(e) => setSelectedAsset(e.target.value)}
                  className="bg-gray-700 text-white px-4 py-2 rounded flex-1"
                >
                  <option value="Email_Template_v1">Email_Template_v1</option>
                  <option value="HCP_Brochure_v2">HCP_Brochure_v2</option>
                  <option value="Patient_Guide_v3">Patient_Guide_v3</option>
                </select>
                <button 
                  onClick={() => setShowDetailedView(!showDetailedView)}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  {showDetailedView ? 'Summary View' : 'Detailed View'}
                </button>
              </div>
            </div>

            {!showDetailedView ? (
              /* Summary View */
              <div className="grid grid-cols-2 gap-6">
                {/* Compliance Summary */}
                <div className="bg-gray-800/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Compliance Summary</h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-400">Compliance Score</span>
                        <span className="text-sm text-white">{data.selected_asset?.compliance_score}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-red-500 via-yellow-500 to-green-500 h-2 rounded-full"
                          style={{ width: `${data.selected_asset?.compliance_score}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm text-gray-400">Similarity Score</span>
                        <span className="text-sm text-white">{data.selected_asset?.similarity_score}%</span>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${data.selected_asset?.similarity_score}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-orange-900/30 rounded border border-orange-700">
                    <p className="text-sm text-orange-400">Status: {data.selected_asset?.status}</p>
                  </div>
                </div>

                {/* Guideline Checks */}
                <div className="bg-gray-800/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Guideline Checks</h3>
                  <div className="space-y-2">
                    {data.guideline_checks?.map((check: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between p-2 bg-gray-900/50 rounded">
                        <span className="text-sm text-gray-300">{check.check}</span>
                        {check.status === 'Passed' ? (
                          <Check className="w-5 h-5 text-green-500" />
                        ) : (
                          <X className="w-5 h-5 text-red-500" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Detailed View */
              <div className="space-y-6">
                {/* Detailed Analysis */}
                <div className="bg-gray-800/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Detailed Compliance Analysis</h3>
                  <div className="space-y-3">
                    {data.guideline_checks?.map((check: any, idx: number) => (
                      <div key={idx} className="border-l-4 border-gray-600 pl-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {check.status === 'Passed' ? (
                              <Check className="w-5 h-5 text-green-500" />
                            ) : (
                              <X className="w-5 h-5 text-red-500" />
                            )}
                            <span className="font-medium text-white">{check.check}</span>
                          </div>
                          <span className={`text-xs px-2 py-1 rounded ${
                            check.status === 'Passed' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
                          }`}>
                            {check.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mt-1 ml-8">{check.detail}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Similarity Breakdown */}
                <div className="bg-gray-800/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Similarity Analysis</h3>
                  <ResponsiveContainer width="100%" height={200}>
                    <BarChart data={data.similarity_analysis} layout="horizontal">
                      <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                      <XAxis type="number" stroke="#9CA3AF" />
                      <YAxis dataKey="component" type="category" stroke="#9CA3AF" />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                        labelStyle={{ color: '#9CA3AF' }}
                      />
                      <Bar dataKey="score" fill="#3B82F6" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Recommendations */}
                <div className="bg-gray-800/50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-white mb-4">Recommendations</h3>
                  <ul className="space-y-2">
                    {data.recommendations?.map((rec: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-blue-400 mt-1">•</span>
                        <span className="text-sm text-gray-300">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button className="flex-1 px-4 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center justify-center gap-2">
                <Download className="w-4 h-4" />
                Annotate PDF
              </button>
              <button className="px-8 py-3 bg-gray-700 text-white rounded hover:bg-gray-600">
                Override to Accelerated
              </button>
              <button className="px-8 py-3 bg-purple-600 text-white rounded hover:bg-purple-700">
                Publish
              </button>
            </div>
          </div>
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
      agentName="MLR Accelerator"
      agentIcon={Shield}
      agentColor={{ primary: '#10B981', light: '#34D399' }}
      moduleConfigs={moduleConfigs}
      generateModuleResults={generateModuleResults}
      renderModuleVisualization={renderModuleVisualization}
      brandContext={brandContext}
    />
  );
}