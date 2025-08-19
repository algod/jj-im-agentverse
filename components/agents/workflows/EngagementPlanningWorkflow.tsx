'use client';

import React, { useState } from 'react';
import { TrendingUp, DollarSign, BarChart3, PieChart, Calendar } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { engagementPlanningWorkflow } from '@/lib/workflows/engagement-planning-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, ScatterChart, Scatter
} from 'recharts';

const moduleConfigs: Record<string, ModuleConfig> = {
  attribution: {
    id: 'attribution',
    name: 'Impact Attribution',
    icon: BarChart3,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#2563EB' },
    description: 'Analyze historical channel performance by microsegment'
  },
  response: {
    id: 'response',
    name: 'Response Curves',
    icon: TrendingUp,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#7C3AED' },
    description: 'Generate response curves for channel × microsegment'
  },
  budgetOptimization: {
    id: 'budgetOptimization',
    name: 'Budget Optimization',
    icon: DollarSign,
    color: { primary: '#10B981', light: '#34D399', dark: '#059669' },
    description: 'Optimize budget allocation with ROI maximization and strategic guidance'
  },
  planning: {
    id: 'planning',
    name: 'Engagement Planning',
    icon: Calendar,
    color: { primary: '#EF4444', light: '#F87171', dark: '#DC2626' },
    description: 'Generate quarterly HCP-level engagement plans'
  }
};

interface EngagementPlanningWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    budget?: number;
  };
}

export function EngagementPlanningWorkflow({ workflow, onWorkflowUpdate, brandContext }: EngagementPlanningWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || engagementPlanningWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      attribution: {
        channelPerformance: [
          // Personal Channels
          { channel: 'Detailing', category: 'Personal', impact: 36, roi: 100 },
          { channel: 'Samples', category: 'Personal', impact: 15, roi: 340 },
          { channel: 'Speaker Programs', category: 'Personal', impact: 12, roi: 29 },
          // Digital Channels
          { channel: 'Display Ads', category: 'Digital', impact: 8, roi: 250 },
          { channel: 'Medscape Alerts', category: 'Digital', impact: 6, roi: 180 },
          { channel: 'Doximity Alerts', category: 'Digital', impact: 5, roi: 165 },
          { channel: 'Medscape eDetails', category: 'Digital', impact: 4, roi: 145 },
          { channel: 'Doximity eDetails', category: 'Digital', impact: 4, roi: 140 },
          { channel: 'HQ Emails', category: 'Digital', impact: 3, roi: 171 },
          { channel: '3rd Party Emails', category: 'Digital', impact: 2, roi: 155 }
        ],
        segmentImpactable: [
          { segment: 'Champions', total: 85, personal: 72, digital: 65 },
          { segment: 'Growers', total: 78, personal: 68, digital: 60 },
          { segment: 'Converters', total: 70, personal: 62, digital: 55 },
          { segment: 'Maintainers', total: 60, personal: 52, digital: 45 },
          { segment: 'Defenders', total: 45, personal: 38, digital: 32 }
        ]
      },
      response: {
        relativeResponsiveness: {
          marketPotential: [
            { segment: 'Champions', label: 'Q5', value: 131 },
            { segment: 'Champions', label: 'Q4', value: 135 },
            { segment: 'Champions', label: 'Q3', value: 98 },
            { segment: 'Champions', label: 'Q2', value: 80 },
            { segment: 'Champions', label: 'Q1', value: 56 },
            { segment: 'Growers', label: 'Q5', value: 125 },
            { segment: 'Growers', label: 'Q4', value: 128 },
            { segment: 'Growers', label: 'Q3', value: 95 },
            { segment: 'Growers', label: 'Q2', value: 78 },
            { segment: 'Growers', label: 'Q1', value: 54 },
            { segment: 'Converters', label: 'Q5', value: 118 },
            { segment: 'Converters', label: 'Q4', value: 120 },
            { segment: 'Converters', label: 'Q3', value: 92 },
            { segment: 'Converters', label: 'Q2', value: 75 },
            { segment: 'Converters', label: 'Q1', value: 52 },
            { segment: 'Maintainers', label: 'Q5', value: 110 },
            { segment: 'Maintainers', label: 'Q4', value: 112 },
            { segment: 'Maintainers', label: 'Q3', value: 88 },
            { segment: 'Maintainers', label: 'Q2', value: 72 },
            { segment: 'Maintainers', label: 'Q1', value: 50 },
            { segment: 'Defenders', label: 'Q5', value: 95 },
            { segment: 'Defenders', label: 'Q4', value: 98 },
            { segment: 'Defenders', label: 'Q3', value: 82 },
            { segment: 'Defenders', label: 'Q2', value: 68 },
            { segment: 'Defenders', label: 'Q1', value: 48 }
          ],
          specialty: [
            { segment: 'Champions', label: 'CARD', value: 139 },
            { segment: 'Champions', label: 'PCP', value: 90 },
            { segment: 'Champions', label: 'OTHER', value: 89 },
            { segment: 'Champions', label: 'MIDLEV', value: 83 },
            { segment: 'Growers', label: 'CARD', value: 132 },
            { segment: 'Growers', label: 'PCP', value: 88 },
            { segment: 'Growers', label: 'OTHER', value: 87 },
            { segment: 'Growers', label: 'MIDLEV', value: 81 },
            { segment: 'Converters', label: 'CARD', value: 125 },
            { segment: 'Converters', label: 'PCP', value: 85 },
            { segment: 'Converters', label: 'OTHER', value: 84 },
            { segment: 'Converters', label: 'MIDLEV', value: 78 },
            { segment: 'Maintainers', label: 'CARD', value: 115 },
            { segment: 'Maintainers', label: 'PCP', value: 82 },
            { segment: 'Maintainers', label: 'OTHER', value: 81 },
            { segment: 'Maintainers', label: 'MIDLEV', value: 75 },
            { segment: 'Defenders', label: 'CARD', value: 98 },
            { segment: 'Defenders', label: 'PCP', value: 75 },
            { segment: 'Defenders', label: 'OTHER', value: 74 },
            { segment: 'Defenders', label: 'MIDLEV', value: 70 }
          ]
        },
        segmentCurves: {
          'Champions': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 15 },
              { calls: 2, response: 28 },
              { calls: 3, response: 38 },
              { calls: 4, response: 46 },
              { calls: 5, response: 52 },
              { calls: 6, response: 56 },
              { calls: 7, response: 59 },
              { calls: 8, response: 61 },
              { calls: 9, response: 62 },
              { calls: 10, response: 62.5 }
            ],
            currentPoint: { calls: 4, response: 46 },
            optimalPoint: { calls: 6, response: 56 }
          },
          'Growers': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 12 },
              { calls: 2, response: 23 },
              { calls: 3, response: 32 },
              { calls: 4, response: 39 },
              { calls: 5, response: 45 },
              { calls: 6, response: 49 },
              { calls: 7, response: 52 },
              { calls: 8, response: 54 },
              { calls: 9, response: 55 },
              { calls: 10, response: 55.5 }
            ],
            currentPoint: { calls: 3, response: 32 },
            optimalPoint: { calls: 5, response: 45 }
          },
          'Converters': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 10 },
              { calls: 2, response: 19 },
              { calls: 3, response: 27 },
              { calls: 4, response: 33 },
              { calls: 5, response: 38 },
              { calls: 6, response: 42 },
              { calls: 7, response: 44 },
              { calls: 8, response: 46 },
              { calls: 9, response: 47 },
              { calls: 10, response: 47.5 }
            ],
            currentPoint: { calls: 3, response: 27 },
            optimalPoint: { calls: 5, response: 38 }
          },
          'Maintainers': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 8 },
              { calls: 2, response: 15 },
              { calls: 3, response: 21 },
              { calls: 4, response: 26 },
              { calls: 5, response: 30 },
              { calls: 6, response: 33 },
              { calls: 7, response: 35 },
              { calls: 8, response: 36 },
              { calls: 9, response: 37 },
              { calls: 10, response: 37.5 }
            ],
            currentPoint: { calls: 2, response: 15 },
            optimalPoint: { calls: 4, response: 26 }
          },
          'Defenders': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 5 },
              { calls: 2, response: 10 },
              { calls: 3, response: 14 },
              { calls: 4, response: 17 },
              { calls: 5, response: 20 },
              { calls: 6, response: 22 },
              { calls: 7, response: 23 },
              { calls: 8, response: 24 },
              { calls: 9, response: 24.5 },
              { calls: 10, response: 25 }
            ],
            currentPoint: { calls: 2, response: 10 },
            optimalPoint: { calls: 3, response: 14 }
          }
        }
      },
      budgetOptimization: {
        channelOptimization: [
          // Personal Channels
          { channel: 'Detailing', category: 'Personal', salesImpact: 30, roi: 150, optimalChange: 'no_change', guidance: 'Leverage response curves to adjust targeting tiers / call guidance' },
          { channel: 'Samples', category: 'Personal', salesImpact: 15, roi: 350, optimalChange: 'increase', optimalAmount: 3.6, guidance: 'Adjust territory allocations and HCP guidance to reflect 1 unit per expected patient' },
          { channel: 'Speaker Programs', category: 'Personal', salesImpact: 12, roi: 20, optimalChange: 'decrease', optimalAmount: -0.5, guidance: 'Focus on high volume non-writers who would benefit from hearing from thought leaders' },
          // Digital Channels
          { channel: 'Display Ads', category: 'Digital', salesImpact: 8, roi: 250, optimalChange: 'increase', optimalAmount: 0.5, guidance: 'Increase display advertising in EHR and professional platforms' },
          { channel: 'Medscape Alerts', category: 'Digital', salesImpact: 6, roi: 180, optimalChange: 'increase', optimalAmount: 0.3, guidance: 'Target specialty-specific alert campaigns' },
          { channel: 'Doximity Alerts', category: 'Digital', salesImpact: 5, roi: 165, optimalChange: 'no_change', guidance: 'Maintain current targeting strategy' },
          { channel: 'Medscape eDetails', category: 'Digital', salesImpact: 4, roi: 145, optimalChange: 'increase', optimalAmount: 0.2, guidance: 'Expand eDetail content library for key specialties' },
          { channel: 'Doximity eDetails', category: 'Digital', salesImpact: 4, roi: 140, optimalChange: 'no_change', guidance: 'Continue current program with existing content' },
          { channel: 'HQ Emails', category: 'Digital', salesImpact: 3, roi: 171, optimalChange: 'increase', optimalAmount: 0.4, guidance: 'Increase the number of predictive triggers and campaigns' },
          { channel: '3rd Party Emails', category: 'Digital', salesImpact: 2, roi: 155, optimalChange: 'no_change', guidance: 'Maintain partnerships with medical associations' }
        ],
        mROIByTactic: {
          'HCP Personal': [
            { tactic: 'Detailing (24 Calls)', category: 'HCP Personal', currentSpend: 6.32, current1Y: 2.4, currentYear: 1.72, recommended: 1.83, optimalSpend: 9.04 },
            { tactic: 'Samples', category: 'HCP Personal', currentSpend: 4.20, current1Y: 3.5, currentYear: 3.40, recommended: 3.60, optimalSpend: 7.80 },
            { tactic: 'Speaker Programs', category: 'HCP Personal', currentSpend: 6.12, current1Y: 0.1, currentYear: 0.09, recommended: -0.10, optimalSpend: 5.60 },
            { tactic: 'Conferences', category: 'HCP Personal', currentSpend: 0.1, current1Y: 10.1, currentYear: 8.75, recommended: 10.00, optimalSpend: 1.10 },
            { tactic: 'Product Theater', category: 'HCP Personal', currentSpend: 2.17, current1Y: 10.1, currentYear: 8.75, recommended: 10.00, optimalSpend: 2.60 }
          ],
          'HCP Digital': [
            { tactic: 'Display Ads', category: 'HCP Digital', currentSpend: 0.42, current1Y: 5.2, currentYear: 2.50, recommended: 2.80, optimalSpend: 0.92 },
            { tactic: 'Medscape Alerts', category: 'HCP Digital', currentSpend: 0.35, current1Y: 4.8, currentYear: 1.80, recommended: 2.10, optimalSpend: 0.65 },
            { tactic: 'Doximity Alerts', category: 'HCP Digital', currentSpend: 0.30, current1Y: 4.5, currentYear: 1.65, recommended: 1.65, optimalSpend: 0.30 },
            { tactic: 'Medscape eDetails', category: 'HCP Digital', currentSpend: 0.25, current1Y: 4.2, currentYear: 1.45, recommended: 1.65, optimalSpend: 0.45 },
            { tactic: 'Doximity eDetails', category: 'HCP Digital', currentSpend: 0.22, current1Y: 4.0, currentYear: 1.40, recommended: 1.40, optimalSpend: 0.22 },
            { tactic: 'HQ Emails', category: 'HCP Digital', currentSpend: 0.18, current1Y: 3.8, currentYear: 1.71, recommended: 2.11, optimalSpend: 0.58 },
            { tactic: '3rd Party Emails', category: 'HCP Digital', currentSpend: 0.15, current1Y: 3.5, currentYear: 1.55, recommended: 1.55, optimalSpend: 0.15 },
            { tactic: 'Paid Search', category: 'HCP Digital', currentSpend: 0.07, current1Y: 15.8, currentYear: 2.57, recommended: 1.93, optimalSpend: 0.10 },
            { tactic: 'Web Sessions', category: 'HCP Digital', currentSpend: 0.08, current1Y: 8.9, currentYear: 1.10, recommended: 1.81, optimalSpend: 0.12 }
          ]
        },
        totalMetrics: {
          currentSpend: 15.34,
          optimalSpend: 17.22,
          currentROI: 2.8,
          optimalROI: 3.5
        }
      },
      planning: {
        quarterlyPlan: [
          { quarter: 'Q1', personal: 3200, digital: 2000 },
          { quarter: 'Q2', personal: 3500, digital: 2200 },
          { quarter: 'Q3', personal: 3300, digital: 2100 },
          { quarter: 'Q4', personal: 3700, digital: 2300 }
        ],
        channelBreakdown: {
          personal: {
            'Detailing': 45,
            'Samples': 30,
            'Speaker Programs': 25
          },
          digital: {
            'Display Ads': 20,
            'Medscape Alerts': 15,
            'Doximity Alerts': 12,
            'Medscape eDetails': 10,
            'Doximity eDetails': 10,
            'HQ Emails': 18,
            '3rd Party Emails': 15
          }
        },
        engagementFrequency: {
          Champions: 3.2,
          Growers: 2.8,
          Converters: 2.3,
          Maintainers: 1.8,
          Defenders: 1.2
        },
        coverage: {
          total_hcps: 2847,
          covered: 2476,
          coverage_rate: 87
        }
      }
    };

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'attribution':
        return (
          <div className="space-y-6">
            {/* Marketing Mix Header */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <h4 className="text-sm font-semibold mb-1" style={{ color: '#ffffff' }}>
                What is Marketing Mix?
              </h4>
              <p className="text-xs" style={{ color: '#9CA3AF' }}>
                HCP channel impact assessment and budget optimization
              </p>
            </div>

            {/* Channel Performance Table */}
            <div>
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="text-xs font-medium" style={{ color: '#9CA3AF' }}>Channel</div>
                <div className="text-xs font-medium text-center" style={{ color: '#9CA3AF' }}>Sales & Marketing Impact</div>
                <div className="text-xs font-medium text-center" style={{ color: '#9CA3AF' }}>Return on Investment</div>
              </div>
              
              <div className="space-y-2">
                {results.channelPerformance.map((channel: any, idx: number) => (
                  <div key={idx} className="grid grid-cols-3 gap-4 items-center">
                    {/* Channel Name with Category */}
                    <div className="text-xs" style={{ color: '#ffffff' }}>
                      <span className="inline-block px-1.5 py-0.5 rounded text-xs mr-2" style={{
                        backgroundColor: channel.category === 'Personal' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                        color: channel.category === 'Personal' ? '#A78BFA' : '#34D399',
                        fontSize: '10px'
                      }}>
                        {channel.category}
                      </span>
                      {channel.channel}
                    </div>
                    
                    {/* Sales & Marketing Impact Bar */}
                    <div className="relative">
                      <div className="h-5 bg-gray-700 rounded overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.abs(channel.impact)}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.1 }}
                          className="h-full"
                          style={{ 
                            backgroundColor: channel.impact >= 0 ? '#3B82F6' : '#EF4444',
                            boxShadow: '0 0 10px rgba(59, 130, 246, 0.3)'
                          }}
                        />
                      </div>
                      <span className="absolute right-2 top-0 h-5 flex items-center text-xs font-medium" 
                        style={{ color: '#ffffff' }}>
                        {channel.impact}%
                      </span>
                    </div>
                    
                    {/* ROI Bar */}
                    <div className="relative">
                      <div className="h-5 bg-gray-700 rounded overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(Math.abs(channel.roi) / 5, 100)}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.1 + 0.05 }}
                          className="h-full"
                          style={{ 
                            backgroundColor: channel.roi >= 0 ? '#10B981' : '#EF4444',
                            boxShadow: '0 0 10px rgba(16, 185, 129, 0.3)'
                          }}
                        />
                      </div>
                      <span className="absolute right-2 top-0 h-5 flex items-center text-xs font-medium" 
                        style={{ color: '#ffffff' }}>
                        {channel.roi}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Segment Level Impactable */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                Segment Level Impactable
              </h4>
              <div className="grid grid-cols-4 gap-2 mb-2">
                <div className="text-xs font-medium" style={{ color: '#9CA3AF' }}>Segment</div>
                <div className="text-xs font-medium text-center" style={{ color: '#9CA3AF' }}>Total Impactable %</div>
                <div className="text-xs font-medium text-center" style={{ color: '#9CA3AF' }}>Personal Impactable %</div>
                <div className="text-xs font-medium text-center" style={{ color: '#9CA3AF' }}>Digital Impactable %</div>
              </div>
              <div className="space-y-2">
                {results.segmentImpactable.map((seg: any) => (
                  <div key={seg.segment} className="grid grid-cols-4 gap-2 p-2 rounded" 
                    style={{ backgroundColor: 'rgba(55, 65, 81, 0.2)' }}>
                    <span className="text-xs font-semibold" style={{ color: '#ffffff' }}>{seg.segment}</span>
                    <div className="text-center">
                      <div className="inline-block px-2 py-1 rounded" style={{ 
                        backgroundColor: 'rgba(59, 130, 246, 0.15)',
                        border: '1px solid rgba(59, 130, 246, 0.3)'
                      }}>
                        <span className="text-xs font-bold" style={{ color: '#60A5FA' }}>
                          {seg.total}%
                        </span>
                      </div>
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-medium" style={{ color: '#A78BFA' }}>
                        {seg.personal}%
                      </span>
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-medium" style={{ color: '#34D399' }}>
                        {seg.digital}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg text-center" 
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                <p className="text-lg font-bold" style={{ color: '#3B82F6' }}>
                  85%
                </p>
                <p className="text-xs" style={{ color: '#9CA3AF' }}>
                  Estimated incremental sales from Field + Marketing Tactics
                </p>
              </div>
              <div className="p-3 rounded-lg text-center" 
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                <p className="text-lg font-bold" style={{ color: '#10B981' }}>
                  70%
                </p>
                <p className="text-xs" style={{ color: '#9CA3AF' }}>
                  Sales in the absence of promotion
                </p>
              </div>
            </div>
          </div>
        );

      case 'response':
        // Prepare segment colors
        const segmentColors: Record<string, string> = {
          'Champions': '#2563EB',    // Darkest blue - highest decile
          'Growers': '#3B82F6',       // Dark blue - high decile
          'Converters': '#60A5FA',    // Medium blue - medium decile
          'Maintainers': '#93BBFC',   // Light blue - low decile
          'Defenders': '#BFDBFE'      // Lightest blue - very low decile
        };

        // Get unique segments
        const segments = ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'];

        // Prepare combined data for all curves with operating point flags
        const chartData = [];
        const operatingPointsMap: Record<string, { calls: number, response: number }> = {};
        
        // Store operating points for each segment
        Object.entries(results.segmentCurves).forEach(([segment, data]: [string, any]) => {
          operatingPointsMap[segment] = data.currentPoint;
        });
        
        // Build chart data
        for (let calls = 0; calls <= 10; calls++) {
          const dataPoint: any = { calls };
          Object.entries(results.segmentCurves).forEach(([segment, segData]: [string, any]) => {
            const curvePoint = segData.curve.find((p: any) => p.calls === calls);
            dataPoint[segment] = curvePoint ? curvePoint.response : 0;
            // Mark if this is an operating point
            dataPoint[`${segment}_isOperating`] = operatingPointsMap[segment].calls === calls;
          });
          chartData.push(dataPoint);
        }

        // Custom dot component for operating points
        const renderCustomDot = (segment: string) => {
          const CustomDot = (props: any) => {
          const { cx, cy, payload } = props;
          const isOperatingPoint = payload[`${segment}_isOperating`];
          
          if (!isOperatingPoint) return <></>;
          
          return (
            <g>
              {/* Outer ring for visibility */}
              <circle 
                cx={cx} 
                cy={cy} 
                r={8} 
                fill="#92400E" 
                fillOpacity={0.3}
                stroke="#92400E"
                strokeWidth={1}
              />
              {/* Inner dot */}
              <circle 
                cx={cx} 
                cy={cy} 
                r={5} 
                fill="#92400E"
                stroke="#ffffff"
                strokeWidth={1.5}
              />
            </g>
          );
        };
          CustomDot.displayName = `CustomDot-${segment}`;
          return CustomDot as any;
        };

        return (
          <div className="space-y-6">
            {/* Top Section - Full Width Sales Response Curves */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
              <div className="mb-4">
                <h4 className="text-sm font-semibold mb-1" style={{ color: '#ffffff' }}>
                  Segment-Level Response Curves
                </h4>
                <p className="text-xs" style={{ color: '#9CA3AF' }}>
                  Showing diminishing returns across customer segments • Brown dots indicate current operating points
                </p>
              </div>
              
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData} margin={{ top: 20, right: 50, left: 50, bottom: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis 
                    dataKey="calls"
                    label={{ 
                      value: 'Number of Touches (Calls/Emails/Digital)', 
                      position: 'insideBottom', 
                      offset: -10, 
                      style: { fill: '#9CA3AF', fontSize: 12 } 
                    }}
                    tick={{ fontSize: 11, fill: '#9CA3AF' }}
                    domain={[0, 10]}
                    ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
                  />
                  <YAxis 
                    label={{ 
                      value: 'Sales Response (%)', 
                      angle: -90, 
                      position: 'insideLeft', 
                      style: { fill: '#9CA3AF', fontSize: 12 } 
                    }}
                    tick={{ fontSize: 11, fill: '#9CA3AF' }}
                    domain={[0, 70]}
                    ticks={[0, 10, 20, 30, 40, 50, 60, 70]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a1a', 
                      border: '1px solid #374151', 
                      borderRadius: '6px',
                      padding: '8px 12px'
                    }}
                    labelStyle={{ color: '#9CA3AF', fontSize: 11, marginBottom: 4 }}
                    formatter={(value: any, name: string) => {
                      if (typeof value === 'number' && !name.includes('_isOperating')) {
                        return [`${value.toFixed(1)}%`, name];
                      }
                      return null;
                    }}
                    labelFormatter={(value: any) => `${value} touches`}
                  />
                  <Legend 
                    wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                    iconType="line"
                  />
                  
                  {/* Draw curves for each segment with operating points */}
                  {segments.map(segment => (
                    <Line
                      key={segment}
                      type="monotone"
                      dataKey={segment}
                      stroke={segmentColors[segment]}
                      strokeWidth={2.5}
                      dot={renderCustomDot(segment)}
                      name={segment}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>

              <div className="flex items-center justify-between mt-4 px-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#92400E' }} />
                  <span className="text-xs" style={{ color: '#9CA3AF' }}>Current Operating Points</span>
                </div>
                <div className="text-xs" style={{ color: '#9CA3AF' }}>
                  Curves show diminishing returns as engagement frequency increases
                </div>
              </div>
            </div>

            {/* Bottom Section - Segment Responsiveness by Channel */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
              <h4 className="text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                Relative Channel Responsiveness by Segment
              </h4>
              
              <p className="text-xs mb-4" style={{ color: '#9CA3AF' }}>
                Values show how each segment responds to different channels relative to the average (100% = average response)
              </p>

              {/* Channel Responsiveness Table - HCP vs Consumer */}
              <div className="space-y-4">
                <h5 className="text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                  Relative Channel Responsiveness by Segment
                </h5>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-700">
                        <th className="text-left py-2 px-3 text-xs font-medium" style={{ color: '#9CA3AF' }}>Segment</th>
                        <th className="text-center py-2 px-3" style={{ color: '#A78BFA' }}>
                          <div className="text-xs font-semibold">Personal Channels</div>
                          <div className="text-xs font-normal mt-1" style={{ color: '#6B7280' }}>
                            (Detailing, Samples, Speaker Programs)
                          </div>
                        </th>
                        <th className="text-center py-2 px-3" style={{ color: '#34D399' }}>
                          <div className="text-xs font-semibold">Digital Channels</div>
                          <div className="text-xs font-normal mt-1" style={{ color: '#6B7280' }}>
                            (Display Ads, Medscape/Doximity Alerts & eDetails,<br />HQ Emails, 3rd Party Emails)
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {segments.map(segment => (
                        <tr key={segment} className="border-b border-gray-800">
                          <td className="py-3 px-3 text-sm font-medium" style={{ color: '#ffffff' }}>
                            {segment}
                          </td>
                          <td className="text-center py-3 px-3">
                            <div className="inline-block px-4 py-2 rounded-lg" style={{ 
                              backgroundColor: 'rgba(139, 92, 246, 0.15)',
                              border: '1px solid rgba(139, 92, 246, 0.3)'
                            }}>
                              <div className="text-lg font-bold" style={{ color: '#A78BFA' }}>
                                {segment === 'Champions' ? '125%' : 
                                 segment === 'Growers' ? '118%' :
                                 segment === 'Converters' ? '110%' :
                                 segment === 'Maintainers' ? '95%' : '82%'}
                              </div>
                              <div className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
                                Personal Response Index
                              </div>
                            </div>
                          </td>
                          <td className="text-center py-3 px-3">
                            <div className="inline-block px-4 py-2 rounded-lg" style={{ 
                              backgroundColor: 'rgba(16, 185, 129, 0.15)',
                              border: '1px solid rgba(16, 185, 129, 0.3)'
                            }}>
                              <div className="text-lg font-bold" style={{ color: '#34D399' }}>
                                {segment === 'Champions' ? '85%' : 
                                 segment === 'Growers' ? '82%' :
                                 segment === 'Converters' ? '78%' :
                                 segment === 'Maintainers' ? '70%' : '62%'}
                              </div>
                              <div className="text-xs mt-1" style={{ color: '#9CA3AF' }}>
                                Digital Response Index
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-600">
                <p className="text-xs" style={{ color: '#9CA3AF' }}>
                  <strong>Interpretation:</strong> Champions and Growers show highest responsiveness to Personal channels (125% and 118% respectively). 
                  Digital channels show more uniform response across segments but with lower overall impact (62-85% range).
                </p>
              </div>
            </div>
          </div>
        );

      case 'budgetOptimization':
        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              <h3 className="text-lg font-semibold mb-2" style={{ color: '#ffffff' }}>
                Budget Optimization Results
              </h3>
              <p className="text-sm" style={{ color: '#9CA3AF' }}>
                The resulting impacts are used to inform the channel budgets, along with channel guidance, that will help the brand to achieve its objectives
              </p>
            </div>

            {/* Channel Optimization Table */}
            <div>
              <div className="grid grid-cols-4 gap-4 mb-2">
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#9CA3AF' }}>Sales Impact</h5>
                </div>
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#9CA3AF' }}>Return on Investment</h5>
                </div>
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#9CA3AF' }}>Optimal Mix</h5>
                </div>
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#9CA3AF' }}>Guidance</h5>
                </div>
              </div>
              
              {results.channelOptimization.map((channel: any, idx: number) => (
                <div key={idx} className="grid grid-cols-4 gap-4 py-2 border-b border-gray-700">
                  {/* Sales Impact */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="relative" style={{ width: `${channel.salesImpact}%`, height: '20px', backgroundColor: '#374151' }}>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs text-white font-medium">{channel.salesImpact}</span>
                          </div>
                        </div>
                        <span className="text-xs" style={{ color: '#9CA3AF' }}>– 
                          <span className="inline-block px-1 py-0.5 rounded text-xs mr-1" style={{
                            backgroundColor: channel.category === 'Personal' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                            color: channel.category === 'Personal' ? '#A78BFA' : '#34D399',
                            fontSize: '9px'
                          }}>
                            {channel.category}
                          </span>
                          {channel.channel}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* ROI */}
                  <div className="flex items-center gap-2">
                    <div className="relative" style={{ 
                      width: '60px', 
                      height: '20px', 
                      backgroundColor: channel.roi < 0 ? '#EF4444' : '#374151'
                    }}>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs text-white font-medium">{channel.roi}%</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Optimal Mix */}
                  <div className="flex items-center">
                    {channel.optimalChange === 'no_change' ? (
                      <div className="px-3 py-1 rounded" style={{ backgroundColor: '#FCD34D', color: '#92400E' }}>
                        <span className="text-xs font-medium">No Change</span>
                      </div>
                    ) : channel.optimalChange === 'increase' ? (
                      <div className="px-3 py-1 rounded" style={{ backgroundColor: '#10B981', color: '#ffffff' }}>
                        <span className="text-xs font-medium">+${channel.optimalAmount}M</span>
                      </div>
                    ) : (
                      <div className="px-3 py-1 rounded" style={{ backgroundColor: '#991B1B', color: '#ffffff' }}>
                        <span className="text-xs font-medium">${channel.optimalAmount}M</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Guidance */}
                  <div>
                    <p className="text-xs" style={{ color: '#D1D5DB' }}>• {channel.guidance}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* mROI by Tactic Table */}
            <div>
              <h4 className="text-sm font-semibold mb-3" style={{ color: '#ffffff' }}>
                Recommended mROI and optimal spend levels by tactic
              </h4>
              
              {Object.entries(results.mROIByTactic).map(([category, tactics]: [string, any]) => (
                <div key={category} className="mb-4">
                  <h5 className="text-xs font-semibold mb-2" style={{ color: '#10B981' }}>{category.toUpperCase()}</h5>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-gray-700">
                          <th className="text-left py-2" style={{ color: '#9CA3AF' }}>Category</th>
                          <th className="text-left py-2" style={{ color: '#9CA3AF' }}>Tactic</th>
                          <th className="text-right py-2" style={{ color: '#9CA3AF' }}>Current TV Spend<br />(Avg &apos;20-24: $M)</th>
                          <th className="text-right py-2" style={{ color: '#9CA3AF' }}>Current<br />1Y mROI</th>
                          <th className="text-right py-2" style={{ color: '#9CA3AF' }}>Current<br />Year mROI</th>
                          <th className="text-right py-2" style={{ color: '#9CA3AF' }}>Recommended<br />mROI</th>
                          <th className="text-right py-2" style={{ color: '#9CA3AF' }}>Optimal<br />Spend</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tactics.map((tactic: any, idx: number) => (
                          <tr key={idx} className="border-b border-gray-800">
                            <td className="py-2" style={{ color: '#D1D5DB' }}>{tactic.category}</td>
                            <td className="py-2" style={{ color: '#D1D5DB' }}>{tactic.tactic}</td>
                            <td className="text-right py-2" style={{ color: '#D1D5DB' }}>${tactic.currentSpend}M</td>
                            <td className="text-right py-2" style={{ color: '#D1D5DB' }}>{tactic.current1Y}</td>
                            <td className="text-right py-2" style={{ color: '#D1D5DB' }}>{tactic.currentYear}</td>
                            <td className="text-right py-2 font-medium" style={{ 
                              color: tactic.recommended > tactic.currentYear ? '#10B981' : tactic.recommended < 0 ? '#EF4444' : '#FCD34D'
                            }}>
                              {tactic.recommended}
                            </td>
                            <td className="text-right py-2 font-medium" style={{ 
                              color: tactic.optimalSpend > tactic.currentSpend ? '#10B981' : tactic.optimalSpend < tactic.currentSpend ? '#EF4444' : '#FCD34D'
                            }}>
                              ${tactic.optimalSpend}M {tactic.optimalSpend > tactic.currentSpend ? '▲' : tactic.optimalSpend < tactic.currentSpend ? '▼' : ''}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
              
              {/* Total Metrics */}
              <div className="mt-4 pt-4 border-t border-gray-700 grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-xs" style={{ color: '#9CA3AF' }}>Total Budget</p>
                  <p className="text-lg font-bold" style={{ color: '#10B981' }}>
                    ${results.totalMetrics.currentSpend}M → ${results.totalMetrics.optimalSpend}M
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs" style={{ color: '#9CA3AF' }}>Overall ROI</p>
                  <p className="text-lg font-bold" style={{ color: '#10B981' }}>
                    {results.totalMetrics.currentROI}x → {results.totalMetrics.optimalROI}x
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'planning':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Quarterly Engagement Plan
              </h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={results.quarterlyPlan}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="quarter" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="personal" fill="#A78BFA" name="Personal Channels" />
                  <Bar dataKey="digital" fill="#34D399" name="Digital Channels" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Channel Breakdown */}
            {results.channelBreakdown && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                    Personal Channel Mix
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(results.channelBreakdown.personal).map(([channel, percentage]: [string, any]) => (
                      <div key={channel} className="flex items-center justify-between">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>{channel}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full transition-all duration-500"
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: '#A78BFA'
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium" style={{ color: '#A78BFA' }}>
                            {percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                    Digital Channel Mix
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(results.channelBreakdown.digital).map(([channel, percentage]: [string, any]) => (
                      <div key={channel} className="flex items-center justify-between">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>{channel}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full transition-all duration-500"
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: '#34D399'
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium" style={{ color: '#34D399' }}>
                            {percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Engagement Frequency
                </h4>
                <div className="space-y-1">
                  {Object.entries(results.engagementFrequency).map(([segment, freq]: [string, any]) => (
                    <div key={segment} className="flex justify-between text-xs">
                      <span style={{ color: zsColors.neutral.gray }}>{segment}</span>
                      <span className="font-medium" style={{ color: moduleConfigs.planning.color.primary }}>
                        {freq} touches/month
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Coverage Metrics
                </h4>
                <div className="text-center p-4 rounded-lg" 
                  style={{ backgroundColor: `${moduleConfigs.planning.color.primary}10` }}>
                  <p className="text-2xl font-bold" style={{ color: moduleConfigs.planning.color.primary }}>
                    {results.coverage.coverage_rate}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                    {results.coverage.covered} of {results.coverage.total_hcps} HCPs
                  </p>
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
      agentName="Engagement Planning Agent"
      agentIcon={TrendingUp}
      agentColor={{ primary: '#34d399', light: '#6ee7b7', dark: '#10b981' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
    />
  );
}