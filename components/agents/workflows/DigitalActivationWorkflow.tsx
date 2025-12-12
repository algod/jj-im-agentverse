'use client';

import { useState } from 'react';
import { Zap, Download, CheckSquare, Send, Activity } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { digitalActivationWorkflow } from '@/lib/workflows/digital-activation-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  reception: {
    id: 'reception',
    name: 'Data Reception',
    icon: Download,
    color: { primary: '#10B981', light: '#34D399', dark: '#10B981' },
    description: 'Receive journey plans from orchestration'
  },
  translation: {
    id: 'translation',
    name: 'Format Translation',
    icon: Zap,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#3B82F6' },
    description: 'Convert to vendor-specific formats'
  },
  validation: {
    id: 'validation',
    name: 'Data Validation',
    icon: CheckSquare,
    color: { primary: '#F59E0B', light: '#FBBF24', dark: '#F59E0B' },
    description: 'Validate data integrity and compliance'
  },
  routing: {
    id: 'routing',
    name: 'Vendor Routing',
    icon: Send,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#8B5CF6' },
    description: 'Route to appropriate execution vendors'
  },
  monitoring: {
    id: 'monitoring',
    name: 'Execution Monitoring',
    icon: Activity,
    color: { primary: '#EF4444', light: '#F87171', dark: '#EF4444' },
    description: 'Monitor and report execution status'
  }
};

interface DigitalActivationWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
  };
}

export function DigitalActivationWorkflow({ workflow, onWorkflowUpdate, brandContext }: DigitalActivationWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || digitalActivationWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      reception: {
        data_received: {
          journeys: 250,
          nbas: 423,
          content_pieces: 147,
          hcps_targeted: 1847
        },
        source_breakdown: [
          { source: 'Orchestration Engine', count: 250, status: 'Complete' },
          { source: 'NBA Recommendations', count: 423, status: 'Complete' },
          { source: 'Content Mapping', count: 147, status: 'Complete' }
        ],
        data_quality: {
          complete: 412,
          partial: 11,
          invalid: 0
        },
        reception_timeline: [
          { minute: '0-5', received: 50 },
          { minute: '5-10', received: 125 },
          { minute: '10-15', received: 200 },
          { minute: '15-20', received: 350 },
          { minute: '20-25', received: 423 }
        ]
      },
      translation: {
        formats_created: 6,
        vendor_formats: [
          { vendor: 'Salesforce HQ Email', format: 'JSON API', records: 250, status: 'Ready' },
          { vendor: 'Medscape', format: 'XML Batch', records: 180, status: 'Ready' },
          { vendor: 'Doximity', format: 'CSV Import', records: 120, status: 'Ready' },
          { vendor: 'Haymarket', format: 'REST API', records: 95, status: 'Ready' },
          { vendor: 'Pulsepoint', format: 'SMTP', records: 75, status: 'Ready' },
          { vendor: 'Veeva', format: 'API', records: 65, status: 'Ready' }
        ],
        translation_metrics: {
          success_rate: 98.5,
          average_time: 0.3,
          errors_fixed: 7,
          data_transformed: '423 NBAs → 720 Actions'
        },
        payload_sizes: [
          { vendor: 'Salesforce HQ Email', size: 2.4, unit: 'MB' },
          { vendor: 'Medscape', size: 1.8, unit: 'MB' },
          { vendor: 'Doximity', size: 1.2, unit: 'MB' },
          { vendor: 'Haymarket', size: 0.9, unit: 'MB' },
          { vendor: 'Pulsepoint', size: 0.6, unit: 'MB' },
          { vendor: 'Veeva', size: 0.5, unit: 'MB' }
        ]
      },
      validation: {
        validation_results: [
          { check: 'Data Integrity', passed: 418, failed: 5, rate: 98.8 },
          { check: 'Vendor Specs', passed: 420, failed: 3, rate: 99.3 },
          { check: 'Required Fields', passed: 423, failed: 0, rate: 100 },
          { check: 'Format Compliance', passed: 421, failed: 2, rate: 99.5 },
          { check: 'Business Rules', passed: 419, failed: 4, rate: 99.1 }
        ],
        issues_detected: [
          { issue: 'Missing Email', count: 3, severity: 'Minor', action: 'Auto-fixed' },
          { issue: 'Invalid Phone', count: 2, severity: 'Minor', action: 'Flagged' },
          { issue: 'Duplicate Entry', count: 5, severity: 'Major', action: 'Merged' },
          { issue: 'Rate Limit Risk', count: 1, severity: 'Critical', action: 'Throttled' }
        ],
        compliance_score: 98.7,
        pre_flight_status: {
          api_connectivity: 'Pass',
          authentication: 'Pass',
          rate_limits: 'Pass',
          data_quality: 'Pass'
        }
      },
      routing: {
        vendor_distribution: [
          { vendor: 'Salesforce HQ Email', campaigns: 12, percentage: 22 },
          { vendor: 'Medscape', campaigns: 10, percentage: 20 },
          { vendor: 'Doximity', campaigns: 8, percentage: 18 },
          { vendor: 'Haymarket', campaigns: 7, percentage: 16 },
          { vendor: 'Pulsepoint', campaigns: 6, percentage: 12 },
          { vendor: 'Veeva', campaigns: 5, percentage: 12 }
        ],
        load_balancing: {
          strategy: 'Performance-Based',
          efficiency: 94,
          latency: 1.2,
          throughput: '850 req/min'
        },
        api_performance: [
          { vendor: 'Salesforce HQ Email', success: 98, latency: 0.8 },
          { vendor: 'Medscape', success: 97, latency: 1.1 },
          { vendor: 'Doximity', success: 99, latency: 0.6 },
          { vendor: 'Haymarket', success: 96, latency: 1.4 },
          { vendor: 'Pulsepoint', success: 95, latency: 1.8 },
          { vendor: 'Veeva', success: 94, latency: 1.2 }
        ],
        execution_timeline: [
          { hour: '1', executed: 85 },
          { hour: '2', executed: 170 },
          { hour: '3', executed: 280 },
          { hour: '4', executed: 380 },
          { hour: '5', executed: 423 }
        ]
      },
      monitoring: {
        execution_status: {
          successful: 401,
          pending: 15,
          failed: 7,
          retry_success: 5
        },
        performance_metrics: [
          { metric: 'Success Rate', value: 94.8, target: 95, unit: '%' },
          { metric: 'Avg Response Time', value: 1.2, target: 2, unit: 's' },
          { metric: 'Throughput', value: 850, target: 800, unit: 'req/min' },
          { metric: 'Error Rate', value: 1.7, target: 2, unit: '%' }
        ],
        vendor_health: [
          { vendor: 'Salesforce HQ Email', status: 'Healthy', uptime: 99.9 },
          { vendor: 'Medscape', status: 'Healthy', uptime: 99.5 },
          { vendor: 'Doximity', status: 'Healthy', uptime: 99.8 },
          { vendor: 'Haymarket', status: 'Warning', uptime: 98.2 },
          { vendor: 'Pulsepoint', status: 'Healthy', uptime: 99.1 },
          { vendor: 'Veeva', status: 'Healthy', uptime: 99.6 }
        ],
        notifications_sent: {
          success: 42,
          warnings: 7,
          errors: 3,
          reports: 5
        }
      }
    };

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#8B5CF6', '#EF4444'];

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'reception':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Data Reception Overview
              </h4>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(results.data_received).map(([key, value]: [string, any]) => (
                  <div key={key} className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <p className="text-2xl font-bold" style={{ color: moduleConfigs.reception.color.primary }}>
                      {value.toLocaleString()}
                    </p>
                    <p className="text-xs capitalize" style={{ color: '#6B7280' }}>
                      {key.replace('_', ' ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Reception Timeline
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <AreaChart data={results.reception_timeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="minute" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="received" stroke={moduleConfigs.reception.color.primary} 
                    fill={moduleConfigs.reception.color.light} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Data Quality Status
              </h4>
              <div className="flex justify-between">
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: '#10B981' }}>
                    {results.data_quality.complete}
                  </p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>Complete</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: '#F59E0B' }}>
                    {results.data_quality.partial}
                  </p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>Partial</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: '#EF4444' }}>
                    {results.data_quality.invalid}
                  </p>
                  <p className="text-xs" style={{ color: '#6B7280' }}>Invalid</p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'translation':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Vendor Format Translation
              </h4>
              <div className="space-y-2">
                {results.vendor_formats.map((item: any) => (
                  <div key={item.vendor} className="flex items-center justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div>
                      <span className="text-sm font-medium" style={{ color: zsColors.neutral.charcoal }}>
                        {item.vendor}
                      </span>
                      <span className="text-xs ml-2" style={{ color: '#6B7280' }}>
                        {item.format}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{item.records} records</span>
                      <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-700">
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Payload Sizes
              </h4>
              <ResponsiveContainer width="100%" height={120}>
                <BarChart data={results.payload_sizes}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="vendor" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="size" fill={moduleConfigs.translation.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 rounded" style={{ backgroundColor: `${moduleConfigs.translation.color.primary}10` }}>
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.translation.color.primary }}>
                    {results.translation_metrics.success_rate}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Success Rate</p>
                </div>
                <div className="text-center">
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.translation.color.primary }}>
                    {results.translation_metrics.average_time}s
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Avg Time</p>
                </div>
              </div>
              <p className="text-xs text-center mt-2" style={{ color: zsColors.neutral.darkGray }}>
                {results.translation_metrics.data_transformed}
              </p>
            </div>
          </div>
        );

      case 'validation':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Validation Results
              </h4>
              <div className="space-y-2">
                {results.validation_results.map((item: any) => (
                  <div key={item.check} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: zsColors.neutral.charcoal }}>
                      {item.check}
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-2 bg-gray-100 rounded-full">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.rate}%` }}
                          className="h-full rounded-full"
                          style={{ 
                            backgroundColor: item.rate >= 99 ? '#10B981' : '#F59E0B'
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-12 text-right">{item.rate}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Issues Detected & Actions
              </h4>
              <div className="space-y-1">
                {results.issues_detected.map((item: any) => (
                  <div key={item.issue} className="flex justify-between items-center p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <div>
                      <span className="text-xs" style={{ color: '#6B7280' }}>{item.issue}</span>
                      <span className={`ml-2 px-1.5 py-0.5 text-xs rounded ${
                        item.severity === 'Critical' ? 'bg-red-100 text-red-700' :
                        item.severity === 'Major' ? 'bg-orange-100 text-orange-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {item.severity}
                      </span>
                    </div>
                    <span className="text-xs font-medium">{item.action}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Pre-flight Check Status
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(results.pre_flight_status).map(([key, value]: [string, any]) => (
                  <div key={key} className="flex items-center justify-between p-2 rounded"
                    style={{ backgroundColor: '#10B98120' }}>
                    <span className="text-xs capitalize" style={{ color: '#6B7280' }}>
                      {key.replace('_', ' ')}
                    </span>
                    <span className="text-xs font-medium text-green-700">✓ {value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'routing':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Campaign Distribution by Vendor
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <RePieChart>
                  <Pie
                    data={results.vendor_distribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    fill="#8884d8"
                    dataKey="campaigns"
                  >
                    {results.vendor_distribution.map((entry: any, index: number) => (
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
                API Performance by Vendor
              </h4>
              <div className="space-y-2">
                {results.api_performance.map((item: any) => (
                  <div key={item.vendor} className="flex items-center justify-between">
                    <span className="text-sm w-20" style={{ color: zsColors.neutral.gray }}>
                      {item.vendor}
                    </span>
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-sm font-medium">{item.success}%</p>
                        <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Success</p>
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium">{item.latency}s</p>
                        <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Latency</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded" style={{ backgroundColor: `${moduleConfigs.routing.color.primary}10` }}>
              <h4 className="text-sm font-medium mb-2" style={{ color: zsColors.neutral.darkGray }}>
                Load Balancing Status
              </h4>
              <div className="grid grid-cols-2 gap-2 text-center">
                <div>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.routing.color.primary }}>
                    {results.load_balancing.efficiency}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Efficiency</p>
                </div>
                <div>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.routing.color.primary }}>
                    {results.load_balancing.throughput}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Throughput</p>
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
                Execution Status Overview
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div className="p-2 rounded text-center" style={{ backgroundColor: '#10B98120' }}>
                  <p className="text-2xl font-bold" style={{ color: '#10B981' }}>
                    {results.execution_status.successful}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Successful</p>
                </div>
                <div className="p-2 rounded text-center" style={{ backgroundColor: '#F59E0B20' }}>
                  <p className="text-2xl font-bold" style={{ color: '#F59E0B' }}>
                    {results.execution_status.pending}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Pending</p>
                </div>
                <div className="p-2 rounded text-center" style={{ backgroundColor: '#EF444420' }}>
                  <p className="text-2xl font-bold" style={{ color: '#EF4444' }}>
                    {results.execution_status.failed}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Failed</p>
                </div>
                <div className="p-2 rounded text-center" style={{ backgroundColor: '#8B5CF620' }}>
                  <p className="text-2xl font-bold" style={{ color: '#8B5CF6' }}>
                    {results.execution_status.retry_success}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Retry Success</p>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Performance Metrics
              </h4>
              <div className="space-y-2">
                {results.performance_metrics.map((item: any) => (
                  <div key={item.metric} className="flex items-center justify-between">
                    <span className="text-sm" style={{ color: zsColors.neutral.gray }}>
                      {item.metric}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium" style={{ 
                        color: item.value >= item.target ? '#10B981' : '#F59E0B' 
                      }}>
                        {item.value}{item.unit}
                      </span>
                      <span className="text-xs" style={{ color: zsColors.neutral.gray }}>
                        (Target: {item.target}{item.unit})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Vendor Health Status
              </h4>
              <div className="space-y-1">
                {results.vendor_health.map((item: any) => (
                  <div key={item.vendor} className="flex items-center justify-between p-2 rounded"
                    style={{ backgroundColor: zsColors.neutral.offWhite }}>
                    <span className="text-sm" style={{ color: '#1F2937' }}>
                      {item.vendor}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded ${
                        item.status === 'Healthy' ? 'bg-green-100 text-green-700' :
                        item.status === 'Warning' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {item.status}
                      </span>
                      <span className="text-xs">{item.uptime}% uptime</span>
                    </div>
                  </div>
                ))}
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
      agentName="Digital Activation"
      agentIcon={Zap}
      agentColor={{ primary: '#10B981', light: '#34D399' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
      hideHeader={true}
    />
  );
}