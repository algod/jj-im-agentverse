'use client';

import { useState } from 'react';
import { Shield, FileCheck, Award, Filter, Upload } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { contentApprovalWorkflow } from '@/lib/workflows/content-approval-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, Funnel, FunnelChart
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  standards: {
    id: 'standards',
    name: 'Standards Definition',
    icon: Shield,
    color: { primary: '#002B5C', light: '#0075BE', dark: '#002B5C' },
    description: 'Define MLR approval standards and criteria'
  },
  review: {
    id: 'review',
    name: 'MLR Review Engine',
    icon: FileCheck,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Run automated MLR compliance review'
  },
  scoring: {
    id: 'scoring',
    name: 'Approval Scoring',
    icon: Award,
    color: { primary: '#F59E0B', light: '#FBBF24', dark: '#F59E0B' },
    description: 'Calculate approval scores and confidence'
  },
  classification: {
    id: 'classification',
    name: 'Asset Classification',
    icon: Filter,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Classify assets by approval requirements'
  },
  integration: {
    id: 'integration',
    name: 'Veeva Integration',
    icon: Upload,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#3B82F6' },
    description: 'Push approved assets to Veeva PromoMats'
  }
};

interface ContentApprovalWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function ContentApprovalWorkflow({ workflow, onWorkflowUpdate, brandContext }: ContentApprovalWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || contentApprovalWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      standards: {
        criteria_defined: 15,
        regulatory_standards: [
          { category: 'Clinical Claims', weight: 30, required: true },
          { category: 'Safety Information', weight: 25, required: true },
          { category: 'Fair Balance', weight: 20, required: true },
          { category: 'References', weight: 15, required: true },
          { category: 'Brand Compliance', weight: 10, required: false }
        ],
        severity_levels: [
          { level: 'Critical', count: 5, action: 'Immediate Rejection' },
          { level: 'Major', count: 6, action: 'Requires Modification' },
          { level: 'Minor', count: 4, action: 'Suggestions Only' }
        ],
        approval_thresholds: {
          auto_approve: 95,
          manual_review: 85,
          reject: 70
        },
        validation_rules: 48
      },
      review: {
        assets_reviewed: 142,
        review_breakdown: [
          { status: 'Passed', count: 89, percentage: 63 },
          { status: 'Warnings', count: 38, percentage: 27 },
          { status: 'Failed', count: 15, percentage: 10 }
        ],
        issues_found: [
          { type: 'Missing ISI', count: 12 },
          { type: 'Unverified Claims', count: 8 },
          { type: 'Outdated References', count: 5 },
          { type: 'Fair Balance', count: 3 },
          { type: 'Brand Guidelines', count: 10 }
        ],
        compliance_by_type: [
          { type: 'Email', compliance: 94 },
          { type: 'Field', compliance: 91 },
          { type: 'Web', compliance: 89 },
          { type: 'Virtual', compliance: 87 }
        ],
        review_time: {
          average: 2.3,
          min: 0.8,
          max: 5.2
        }
      },
      scoring: {
        score_distribution: [
          { range: '95-100', count: 45, status: 'Excellent' },
          { range: '90-94', count: 44, status: 'Good' },
          { range: '85-89', count: 38, status: 'Fair' },
          { range: '70-84', count: 10, status: 'Poor' },
          { range: '<70', count: 5, status: 'Fail' }
        ],
        average_scores: {
          clinical: 92,
          safety: 94,
          regulatory: 91,
          brand: 88,
          overall: 91.25
        },
        confidence_levels: [
          { level: 'High', count: 89, color: '#10B981' },
          { level: 'Medium', count: 38, color: '#F59E0B' },
          { level: 'Low', count: 15, color: '#EF4444' }
        ],
        score_trends: [
          { week: 'W1', score: 87 },
          { week: 'W2', score: 89 },
          { week: 'W3', score: 90 },
          { week: 'W4', score: 91 },
          { week: 'W5', score: 91.25 }
        ]
      },
      classification: {
        approval_buckets: [
          { bucket: 'Auto-Approved', count: 89, percentage: 63, color: '#10B981' },
          { bucket: 'Manual Review', count: 38, percentage: 27, color: '#F59E0B' },
          { bucket: 'Rejected', count: 15, percentage: 10, color: '#EF4444' }
        ],
        review_priorities: [
          { priority: 'High', count: 15, reason: 'Critical issues found' },
          { priority: 'Medium', count: 38, reason: 'Minor modifications needed' },
          { priority: 'Low', count: 89, reason: 'Pre-approved, verification only' }
        ],
        modification_requirements: {
          none: 89,
          minor: 28,
          major: 20,
          complete_rework: 5
        },
        turnaround_time: {
          auto_approved: '< 1 hour',
          manual_review: '2-4 hours',
          rejected: 'Requires resubmission'
        }
      },
      integration: {
        assets_uploaded: 89,
        upload_status: [
          { status: 'Successful', count: 87, percentage: 98 },
          { status: 'Pending', count: 2, percentage: 2 },
          { status: 'Failed', count: 0, percentage: 0 }
        ],
        veeva_metadata: [
          { field: 'Product', complete: 100 },
          { field: 'Indication', complete: 100 },
          { field: 'Audience', complete: 100 },
          { field: 'Channel', complete: 100 },
          { field: 'Expiry Date', complete: 95 }
        ],
        integration_timeline: [
          { hour: '1', assets: 20 },
          { hour: '2', assets: 45 },
          { hour: '3', assets: 65 },
          { hour: '4', assets: 87 },
          { hour: '5', assets: 89 }
        ],
        downstream_notifications: {
          field_team: 'Sent',
          marketing: 'Sent',
          medical: 'Sent',
          compliance: 'Sent'
        }
      }
    };

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const COLORS = ['#10B981', '#F59E0B', '#EF4444'];

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'standards':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Regulatory Standards & Weights
              </h4>
              <div className="space-y-2">
                {results.regulatory_standards.map((item: any) => (
                  <div key={item.category} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                        {item.category}
                      </span>
                      {item.required && (
                        <span className="px-1.5 py-0.5 text-xs rounded bg-red-100 text-red-700">
                          Required
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-24 h-2 bg-gray-100 rounded-full">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.weight}%` }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: moduleConfigs.standards.color.primary }}
                        />
                      </div>
                      <span className="text-sm font-medium w-10 text-right">{item.weight}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Approval Thresholds
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div className="p-3 rounded text-center" style={{ backgroundColor: '#10B98120' }}>
                  <p className="text-xl font-bold" style={{ color: '#10B981' }}>
                    ≥{results.approval_thresholds.auto_approve}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Auto-Approve</p>
                </div>
                <div className="p-3 rounded text-center" style={{ backgroundColor: '#F59E0B20' }}>
                  <p className="text-xl font-bold" style={{ color: '#F59E0B' }}>
                    ≥{results.approval_thresholds.manual_review}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Manual Review</p>
                </div>
                <div className="p-3 rounded text-center" style={{ backgroundColor: '#EF444420' }}>
                  <p className="text-xl font-bold" style={{ color: '#EF4444' }}>
                    &lt;{results.approval_thresholds.reject}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Reject</p>
                </div>
              </div>
            </div>

            <div className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
              <div className="flex justify-between items-center">
                <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                  Validation Rules Configured
                </span>
                <span className="text-2xl font-bold" style={{ color: moduleConfigs.standards.color.primary }}>
                  {results.validation_rules}
                </span>
              </div>
            </div>
          </div>
        );

      case 'review':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Review Results Distribution
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <RePieChart>
                  <Pie
                    data={results.review_breakdown}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {results.review_breakdown.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </RePieChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Compliance by Content Type
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={results.compliance_by_type} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[80, 100]} />
                  <YAxis dataKey="type" type="category" />
                  <Tooltip />
                  <Bar dataKey="compliance" fill={moduleConfigs.review.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Issues Identified
              </h4>
              <div className="space-y-1">
                {results.issues_found.map((item: any) => (
                  <div key={item.type} className="flex justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <span className="text-xs" style={{ color: zsColors.neutral.gray }}>{item.type}</span>
                    <span className="text-sm font-medium">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'scoring':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Score Distribution
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={results.score_distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill={moduleConfigs.scoring.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Average Scores by Category
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(results.average_scores).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-2 rounded" style={{ 
                    backgroundColor: value >= 90 ? '#10B98120' : '#F59E0B20' 
                  }}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs capitalize" style={{ color: zsColors.neutral.gray }}>
                        {key}
                      </span>
                      <span className="text-sm font-bold" style={{ 
                        color: value >= 90 ? '#10B981' : '#F59E0B' 
                      }}>
                        {value}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Score Trend
              </h4>
              <ResponsiveContainer width="100%" height={100}>
                <LineChart data={results.score_trends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis domain={[85, 95]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke={moduleConfigs.scoring.color.primary} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'classification':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Approval Classification
              </h4>
              <div className="space-y-3">
                {results.approval_buckets.map((item: any) => (
                  <div key={item.bucket}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                        {item.bucket}
                      </span>
                      <span className="text-sm font-medium">{item.count} assets</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Review Priorities
              </h4>
              <div className="space-y-2">
                {results.review_priorities.map((item: any) => (
                  <div key={item.priority} className="p-2 rounded flex justify-between"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div>
                      <span className="text-sm font-medium" style={{ color: zsColors.neutral.charcoal }}>
                        {item.priority} Priority
                      </span>
                      <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                        {item.reason}
                      </p>
                    </div>
                    <span className="text-lg font-bold" style={{ 
                      color: item.priority === 'High' ? '#EF4444' : 
                        item.priority === 'Medium' ? '#F59E0B' : '#10B981' 
                    }}>
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded text-center" style={{ backgroundColor: `${moduleConfigs.classification.color.primary}10` }}>
                <p className="text-2xl font-bold" style={{ color: moduleConfigs.classification.color.primary }}>
                  {results.modification_requirements.none}
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>No Changes Needed</p>
              </div>
              <div className="p-3 rounded text-center" style={{ backgroundColor: '#F59E0B20' }}>
                <p className="text-2xl font-bold" style={{ color: '#F59E0B' }}>
                  {results.modification_requirements.minor + results.modification_requirements.major}
                </p>
                <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Need Modifications</p>
              </div>
            </div>
          </div>
        );

      case 'integration':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Upload Progress
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={results.integration_timeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="assets" stroke={moduleConfigs.integration.color.primary} 
                    fill={moduleConfigs.integration.color.light} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Veeva Metadata Completeness
              </h4>
              <div className="space-y-2">
                {results.veeva_metadata.map((item: any) => (
                  <div key={item.field} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: zsColors.neutral.gray }}>{item.field}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-100 rounded-full">
                        <div className="h-full rounded-full" 
                          style={{ 
                            width: `${item.complete}%`,
                            backgroundColor: item.complete === 100 ? '#10B981' : '#F59E0B'
                          }} 
                        />
                      </div>
                      <span className="text-xs font-medium w-10 text-right">{item.complete}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg" style={{ 
              background: `linear-gradient(135deg, ${moduleConfigs.integration.color.primary}, ${moduleConfigs.integration.color.light})` 
            }}>
              <div className="text-center text-white">
                <p className="text-3xl font-bold">{results.assets_uploaded}</p>
                <p className="text-sm mt-1">Assets Successfully Uploaded</p>
                <div className="grid grid-cols-4 gap-2 mt-3">
                  {Object.entries(results.downstream_notifications).map(([team, status]: [string, any]) => (
                    <div key={team} className="text-center">
                      <p className="text-xs opacity-80 capitalize">{team}</p>
                      <p className="text-xs font-medium">✓ {status}</p>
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
      agentName="Content Approval Agent"
      agentIcon={Shield}
      agentColor={{ primary: '#002B5C', light: '#0075BE' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
    />
  );
}