'use client';

import React, { useState } from 'react';
import { User, TrendingUp, Target, Heart, Layers, Users, Info } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './workflows/AgentWorkflowLayoutDark';
import { customerPriorityWorkflow } from '@/lib/workflows/customer-priority-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  ScatterChart, Scatter
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  persona: {
    id: 'persona',
    name: 'Persona Analysis',
    icon: User,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#7C3AED' },
    description: 'Barrier inferencing and HCP classification'
  },
  performance: {
    id: 'performance', 
    name: 'Performance Metrics',
    icon: TrendingUp,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#2563EB' },
    description: 'KPI selection and historical analysis'
  },
  potential: {
    id: 'potential',
    name: 'Potential Prediction',
    icon: Target,
    color: { primary: '#10B981', light: '#34D399', dark: '#059669' },
    description: 'ML-based opportunity forecasting'
  },
  preference: {
    id: 'preference',
    name: 'Preference Mapping',
    icon: Heart,
    color: { primary: '#F59E0B', light: '#FBBf24', dark: '#D97706' },
    description: 'Channel and content affinity analysis'
  },
  microsegmentation: {
    id: 'microsegmentation',
    name: 'Microsegmentation',
    icon: Layers,
    color: { primary: '#EF4444', light: '#F87171', dark: '#DC2626' },
    description: 'Combine factors for final segments'
  }
};

interface CustomerPlanningWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    objectives?: string[];
  };
}

export function CustomerPlanningWorkflow({ workflow, onWorkflowUpdate, brandContext }: CustomerPlanningWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || customerPriorityWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;
  const [showAutoPopulateNotification, setShowAutoPopulateNotification] = useState(false);
  
  // Check if workflow was auto-populated
  React.useEffect(() => {
    if (currentWorkflow.steps.some((step: any) => step.data?.autoPopulated)) {
      setShowAutoPopulateNotification(true);
      setTimeout(() => setShowAutoPopulateNotification(false), 5000);
    }
  }, [currentWorkflow]);

  const generateModuleResults = (moduleId: string) => {
    const results: Record<string, any> = {
      persona: {
        total_hcps: 2847,
        barriers_identified: [
          { barrier: PHARMA_BARRIERS[0].name, count: 796, percentage: 28 }, // B001: Referral Pathways
          { barrier: PHARMA_BARRIERS[1].name, count: 626, percentage: 22 }, // B002: Side Effects
          { barrier: PHARMA_BARRIERS[2].name, count: 569, percentage: 20 }, // B003: Prior Auth
          { barrier: PHARMA_BARRIERS[3].name, count: 512, percentage: 18 }, // B004: Formulary
          { barrier: PHARMA_BARRIERS[4].name, count: 341, percentage: 12 }  // B005: Diagnostic
        ],
        confidence: 89
      },
      performance: {
        segments: [
          { segment: 'High Performers', count: 423 },
          { segment: 'Growth Potential', count: 892 },
          { segment: 'Maintain', count: 1532 }
        ],
        kpis: ['Market Share', 'Growth Rate', 'Prescription Volume', 'Patient Retention'],
        trend_data: [
          { month: 'Jan', value: 120 },
          { month: 'Feb', value: 135 },
          { month: 'Mar', value: 145 },
          { month: 'Apr', value: 162 },
          { month: 'May', value: 178 },
          { month: 'Jun', value: 195 }
        ]
      },
      potential: {
        opportunity_data: [
          { name: 'Depth', value: 285000, color: '#8B5CF6' },
          { name: 'Breadth', value: 142000, color: '#3B82F6' }
        ],
        total_opportunity: '$427K',
        model_accuracy: 94,
        high_opportunity_hcps: 423,
        scatter_data: generateScatterData()
      },
      preference: {
        channels: [
          { channel: 'Field', score: 85 },
          { channel: 'Email', score: 65 },
          { channel: 'Virtual', score: 55 },
          { channel: 'Web', score: 40 }
        ],
        content_types: ['Clinical Data', 'Case Studies', 'Guidelines', 'Patient Resources'],
        optimal_frequency: '2.3 touches/month'
      },
      microsegmentation: {
        segments_created: 5,
        options: [
          { name: 'Growth Focus', impact: '+45%', priority_hcps: 423, color: '#10B981' },
          { name: 'Efficiency Focus', impact: '+32%', priority_hcps: 500, color: '#3B82F6' },
          { name: 'Balanced Approach', impact: '+28%', priority_hcps: 650, color: '#F59E0B' }
        ],
        recommendation: 'Growth Focus strategy recommended based on brand objectives',
        segment_distribution: [
          { name: 'Champions', value: 423 },
          { name: 'Growers', value: 567 },
          { name: 'Converters', value: 445 },
          { name: 'Maintainers', value: 892 },
          { name: 'Defenders', value: 520 }
        ]
      }
    };

    return results[moduleId];
  };

  const generateScatterData = () => {
    const data = [];
    for (let i = 0; i < 100; i++) {
      data.push({
        x: Math.random() * 100,
        y: Math.random() * 100,
        z: Math.random() * 100
      });
    }
    return data;
  };

  const COLORS = ['#8B5CF6', '#3B82F6', '#10B981', '#F59E0B', '#EF4444'];

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'persona':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Barrier Distribution Analysis
              </h4>
              <div className="grid grid-cols-2 gap-4">
                {results.barriers_identified.map((item: any) => (
                  <div key={item.barrier} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span style={{ color: zsColors.neutral.gray }}>{item.barrier}</span>
                      <span style={{ color: moduleConfigs.persona.color.primary }}>
                        {item.percentage}%
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage * 3}%` }}
                        transition={{ duration: 1 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: moduleConfigs.persona.color.primary }}
                      />
                    </div>
                    <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                      {item.count} HCPs
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center p-4 rounded-lg" 
              style={{ backgroundColor: `${moduleConfigs.persona.color.primary}10` }}>
              <p className="text-3xl font-bold" style={{ color: moduleConfigs.persona.color.primary }}>
                {results.total_hcps}
              </p>
              <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                Total HCPs Analyzed
              </p>
              <p className="text-sm mt-2" style={{ color: zsColors.neutral.darkGray }}>
                Confidence: {results.confidence}%
              </p>
            </div>
          </div>
        );

      case 'performance':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Performance Segmentation
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={results.segments}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="segment" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill={moduleConfigs.performance.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Performance Trend
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={results.trend_data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" stroke={moduleConfigs.performance.color.primary} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {results.kpis.map((kpi: string) => (
                <div key={kpi} className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>{kpi}</p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'potential':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Opportunity Breakdown
              </h4>
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={150}>
                  <RePieChart>
                    <Pie
                      data={results.opportunity_data}
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {results.opportunity_data.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </RePieChart>
                </ResponsiveContainer>
                
                <div className="flex-1">
                  <div className="space-y-2">
                    {results.opportunity_data.map((item: any) => (
                      <div key={item.name} className="flex justify-between">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>{item.name}</span>
                        <span className="font-medium">${(item.value/1000).toFixed(0)}K</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-2xl font-bold" style={{ color: moduleConfigs.potential.color.primary }}>
                      {results.total_opportunity}
                    </p>
                    <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                      Total Opportunity
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                HCP Opportunity Distribution
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x" name="Depth" />
                  <YAxis dataKey="y" name="Breadth" />
                  <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                  <Scatter name="HCPs" data={results.scatter_data} fill={moduleConfigs.potential.color.primary} />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </div>
        );

      case 'preference':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Channel Preferences
              </h4>
              <div className="space-y-3">
                {results.channels.map((item: any) => (
                  <div key={item.channel} className="flex items-center gap-3">
                    <span className="text-xs w-16" style={{ color: zsColors.neutral.gray }}>
                      {item.channel}
                    </span>
                    <div className="flex-1 h-2 bg-gray-100 rounded-full">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.score}%` }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: moduleConfigs.preference.color.primary }}
                      />
                    </div>
                    <span className="text-xs font-medium" style={{ color: zsColors.neutral.darkGray }}>
                      {item.score}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg text-center" 
              style={{ backgroundColor: `${moduleConfigs.preference.color.primary}10` }}>
              <p className="text-lg font-bold" style={{ color: moduleConfigs.preference.color.primary }}>
                {results.optimal_frequency}
              </p>
              <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                Optimal Engagement Frequency
              </p>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Preferred Content Types
              </h4>
              <div className="flex flex-wrap gap-2">
                {results.content_types.map((type: string) => (
                  <span key={type} className="px-2 py-1 text-xs rounded"
                    style={{ 
                      backgroundColor: zsColors.neutral.offWhite,
                      color: zsColors.neutral.darkGray 
                    }}>
                    {type}
                  </span>
                ))}
              </div>
            </div>
          </div>
        );

      case 'microsegmentation':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Prioritization Options
              </h4>
              <div className="space-y-3">
                {results.options.map((option: any, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-3 rounded-lg border cursor-pointer hover:shadow-md transition-all"
                    style={{ 
                      borderColor: index === 0 ? moduleConfigs.microsegmentation.color.primary : zsColors.neutral.lightGray,
                      backgroundColor: index === 0 ? `${option.color}10` : 'white'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm" style={{ color: zsColors.neutral.charcoal }}>
                          {option.name}
                        </p>
                        <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                          {option.priority_hcps} priority HCPs
                        </p>
                      </div>
                      <p className="text-sm font-bold" style={{ color: option.color }}>
                        {option.impact}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Final Segment Distribution
              </h4>
              <ResponsiveContainer width="100%" height={150}>
                <BarChart data={results.segment_distribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill={moduleConfigs.microsegmentation.color.primary} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="p-3 rounded-lg" style={{ backgroundColor: zsColors.primary.lightBlue }}>
              <p className="text-xs font-medium" style={{ color: zsColors.neutral.charcoal }}>
                ✓ {results.recommendation}
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* Auto-populate notification */}
      {showAutoPopulateNotification && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="fixed top-4 right-4 z-50 max-w-md"
        >
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white p-4 rounded-lg shadow-lg flex items-start gap-3">
            <Info className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-semibold">Quick Results View</p>
              <p className="text-sm opacity-90">
                Showing pre-computed results for immediate review. Previous modules have been auto-populated with representative data.
              </p>
            </div>
          </div>
        </motion.div>
      )}
      
      <AgentWorkflowLayout
        workflow={currentWorkflow}
        onWorkflowUpdate={updateWorkflow}
        agentName="Customer Planning Agent"
        agentIcon={Users}
        agentColor={{ primary: '#60a5fa', light: '#93bbfc', dark: '#3b82f6' }}
        moduleConfigs={moduleConfigs}
        brandContext={brandContext}
        renderModuleVisualization={renderModuleVisualization}
        generateModuleResults={generateModuleResults}
      />
    </>
  );
}