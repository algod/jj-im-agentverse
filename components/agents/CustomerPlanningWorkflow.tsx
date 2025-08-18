'use client';

import React, { useState, useEffect } from 'react';
import { User, TrendingUp, Target, Heart, Layers, Users, Info } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './workflows/AgentWorkflowLayoutDark';
import { customerPriorityWorkflow } from '@/lib/workflows/customer-priority-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';
import { PerformanceMetricsEngine } from '@/lib/agents/customer-planning/performance-metrics-engine';
import { PotentialPredictionEngine } from '@/lib/agents/customer-planning/potential-prediction-engine';
import { PreferenceMappingEngine } from '@/lib/agents/customer-planning/preference-mapping-engine';
import { MicrosegmentationEngine } from '@/lib/agents/customer-planning/microsegmentation-engine';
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
    description: 'Lagging indicators analysis using historical data only'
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

  const [performanceAnalysis, setPerformanceAnalysis] = useState<any>(null);
  const [selectedKPIs, setSelectedKPIs] = useState<string[]>(['historical_rx_volume', 'historical_market_sales', 'cei_score']);
  const [performanceData, setPerformanceData] = useState<any>(null);
  const [potentialAnalysis, setPotentialAnalysis] = useState<any>(null);
  const [potentialData, setPotentialData] = useState<any>(null);

  // Load performance data when needed
  useEffect(() => {
    const loadPerformanceData = async () => {
      try {
        const engine = PerformanceMetricsEngine.getInstance();
        const analysis = await engine.analyzePerformance({
          kpiIds: selectedKPIs,
          timeframe: 6
        });
        
        setPerformanceAnalysis(analysis);
        setPerformanceData({
          segments: analysis.segments.map(s => ({
            name: s.name,
            count: s.count,
            avgScore: s.avgScore,
            topHCPs: s.topHCPs,
            kpiBreakdown: s.kpiBreakdown
          })),
          kpis: analysis.selectedKPIs.filter(k => k.enabled).map(k => k.name),
          selectedKPIs: analysis.selectedKPIs,
          trend_data: analysis.trendData,
          insights: analysis.insights,
          confidence: analysis.analysisConfidence,
          totalHCPs: analysis.totalHCPs
        });
      } catch (error) {
        console.error('Performance analysis error:', error);
      }
    };
    
    loadPerformanceData();
  }, [selectedKPIs]);

  // Load potential prediction data when needed
  useEffect(() => {
    const loadPotentialData = async () => {
      try {
        const engine = PotentialPredictionEngine.getInstance();
        const analysis = await engine.analyzePotential();
        
        setPotentialAnalysis(analysis);
        setPotentialData({
          opportunity_data: [
            { name: 'Depth', value: analysis.segments.reduce((sum, s) => sum + s.avgDepthScore, 0) * 1000, color: '#8B5CF6' },
            { name: 'Breadth', value: analysis.segments.reduce((sum, s) => sum + s.avgBreadthScore, 0) * 1000, color: '#3B82F6' }
          ],
          total_opportunity: `$${(analysis.totalOpportunity / 1000).toFixed(0)}K`,
          model_accuracy: Math.round(analysis.modelMetrics.accuracy * 100),
          high_opportunity_hcps: analysis.segments.reduce((sum, s) => sum + s.hcpCount, 0),
          scatter_data: analysis.scatterData,
          segments: analysis.segments,
          insights: analysis.insights,
          confidence: Math.round(analysis.avgConfidence * 100),
          predictions: analysis.predictions,
          modelMetrics: analysis.modelMetrics
        });
      } catch (error) {
        console.error('Potential prediction analysis error:', error);
        // Fallback to mock data
        setPotentialData({
          opportunity_data: [
            { name: 'Depth', value: 285000, color: '#8B5CF6' },
            { name: 'Breadth', value: 142000, color: '#3B82F6' }
          ],
          total_opportunity: '$427K',
          model_accuracy: 94,
          high_opportunity_hcps: 423,
          scatter_data: generateScatterData(),
          confidence: 91
        });
      }
    };
    
    loadPotentialData();
  }, []);

  const generateModuleResults = async (moduleId: string) => {
    // Load preference data
    if (moduleId === 'preference') {
      try {
        const engine = PreferenceMappingEngine.getInstance();
        const analysis = await engine.analyzePreferences();
        
        // Format for display
        return {
          channels: analysis.profiles[0]?.channelPreferences.map(cp => ({
            channel: cp.channel,
            score: cp.score
          })) || [],
          content_types: analysis.profiles[0]?.contentPreferences.map(cp => cp.contentType) || [],
          optimal_frequency: `${analysis.optimalMix.frequency} touches/month`,
          segments: analysis.segments,
          insights: analysis.insights,
          confidence: Math.round(analysis.analysisConfidence * 100)
        };
      } catch (error) {
        console.error('Error loading preference data:', error);
      }
    }
    
    // Load microsegmentation data
    if (moduleId === 'microsegmentation') {
      try {
        const engine = MicrosegmentationEngine.getInstance();
        const analysis = await engine.analyzeMicrosegmentation();
        
        // Format for display
        return {
          segments_created: analysis.strategicSegments.length,
          options: analysis.strategyOptions.map(opt => ({
            name: opt.name,
            impact: opt.expectedImpact.growth,
            priority_hcps: opt.totalHCPs,
            color: opt.name === 'Growth Focus' ? '#10B981' : 
                   opt.name === 'Efficiency Focus' ? '#3B82F6' : '#F59E0B'
          })),
          recommendation: `${analysis.recommendedStrategy.name} strategy recommended`,
          segment_distribution: analysis.segmentDistribution.map(s => ({
            name: s.name,
            value: s.value
          })),
          fourPAnalysis: analysis.fourPAnalysis,
          insights: analysis.insights,
          confidence: Math.round(analysis.analysisConfidence * 100)
        };
      } catch (error) {
        console.error('Error loading microsegmentation data:', error);
      }
    }
    
    const results: Record<string, any> = {
      persona: {
        total_hcps: 2847,
        total_barrier_instances: 6241, // Total HCP-barrier associations
        avg_barriers_per_hcp: 2.2,
        barriers_identified: [
          { barrier: PHARMA_BARRIERS[3].name, count: 1823, unique_hcps: 1823, percentage: 64 }, // B004: Formulary
          { barrier: PHARMA_BARRIERS[0].name, count: 1542, unique_hcps: 1542, percentage: 54 }, // B001: Referral
          { barrier: PHARMA_BARRIERS[2].name, count: 1289, unique_hcps: 1289, percentage: 45 }, // B003: Insurance
          { barrier: PHARMA_BARRIERS[1].name, count: 897, unique_hcps: 897, percentage: 31 },   // B002: Side Effects
          { barrier: PHARMA_BARRIERS[4].name, count: 690, unique_hcps: 690, percentage: 24 }    // B005: Diagnostic
        ],
        barrier_combinations: [
          { combination: 'Formulary + Referral', count: 892 },
          { combination: 'Formulary + Insurance', count: 756 },
          { combination: 'Referral + Side Effects', count: 423 }
        ],
        confidence: 89
      },
      performance: performanceData || {
        segments: [
          { 
            name: 'High Performers', 
            count: 423, 
            avgScore: 85,
            kpiBreakdown: {
              'historical_rx_volume': 85,
              'historical_market_sales': 78,
              'cei_score': 88
            },
            topHCPs: [
              { id: 'HCP-001', name: 'Dr. Johnson', score: 95, territory: 'North' },
              { id: 'HCP-002', name: 'Dr. Smith', score: 92, territory: 'North' },
              { id: 'HCP-003', name: 'Dr. Williams', score: 89, territory: 'East' }
            ]
          },
          { 
            name: 'Growth Potential', 
            count: 892, 
            avgScore: 65,
            kpiBreakdown: {
              'historical_rx_volume': 65,
              'historical_market_sales': 58,
              'cei_score': 72
            },
            topHCPs: [
              { id: 'HCP-101', name: 'Dr. Brown', score: 72, territory: 'South' },
              { id: 'HCP-102', name: 'Dr. Davis', score: 70, territory: 'West' },
              { id: 'HCP-103', name: 'Dr. Miller', score: 68, territory: 'South' }
            ]
          },
          { 
            name: 'Maintain', 
            count: 1532, 
            avgScore: 45,
            kpiBreakdown: {
              'historical_rx_volume': 45,
              'historical_market_sales': 38,
              'cei_score': 48
            },
            topHCPs: [
              { id: 'HCP-201', name: 'Dr. Wilson', score: 52, territory: 'East' },
              { id: 'HCP-202', name: 'Dr. Moore', score: 50, territory: 'North' },
              { id: 'HCP-203', name: 'Dr. Taylor', score: 48, territory: 'West' }
            ]
          }
        ],
        kpis: ['Product Prescription Volume', 'Market Prescription Volume', 'Customer Engagement Index'],
        selectedKPIs: [
          { id: 'historical_rx_volume', name: 'Historical Product Prescription Volume', enabled: true, weight: 0.34, unit: 'number', higherIsBetter: true, isLagging: true },
          { id: 'historical_market_sales', name: 'Market Prescription Volume', enabled: true, weight: 0.33, unit: 'number', higherIsBetter: true, isLagging: true },
          { id: 'cei_score', name: 'Customer Engagement Index', enabled: true, weight: 0.33, unit: 'index', higherIsBetter: true, isLagging: true }
        ],
        trend_data: [
          { month: 'Jan', product_rx_volume: 120, market_rx_volume: 85, cei_score: 72, market_share: 14.1 },
          { month: 'Feb', product_rx_volume: 135, market_rx_volume: 89, cei_score: 74, market_share: 15.2 },
          { month: 'Mar', product_rx_volume: 145, market_rx_volume: 92, cei_score: 76, market_share: 15.8 },
          { month: 'Apr', product_rx_volume: 162, market_rx_volume: 98, cei_score: 78, market_share: 16.6 },
          { month: 'May', product_rx_volume: 178, market_rx_volume: 102, cei_score: 80, market_share: 17.5 },
          { month: 'Jun', product_rx_volume: 195, market_rx_volume: 108, cei_score: 82, market_share: 18.1 }
        ],
        insights: [
          '**423 High Performers** (15% of universe) generated highest historical sales with 85% performance score',
          '**892 HCPs** showed consistent engagement (CEI > 70) but lower sales conversion in past 12 months',
          'Customer Engagement Index correlates strongly with prescription volume (r=0.72) based on 24-month analysis',
          'HCPs with >80% claims approval rate generated 2.3x higher prescription volume historically'
        ],
        confidence: 89,
        totalHCPs: 2847
      },
      potential: potentialData || {
        opportunity_data: [
          { name: 'Depth', value: 285000, color: '#8B5CF6' },
          { name: 'Breadth', value: 142000, color: '#3B82F6' }
        ],
        total_opportunity: '$427K',
        model_accuracy: 94,
        high_opportunity_hcps: 423,
        scatter_data: generateScatterData(),
        confidence: 91
      },
      preference: null, // Will be loaded from engine
      microsegmentation: null // Will be loaded from engine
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
                Multi-Barrier Distribution Analysis
              </h4>
              
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.persona.color.primary }}>
                    {results.total_hcps}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Unique HCPs</p>
                </div>
                <div className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.persona.color.primary }}>
                    {results.total_barrier_instances}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Barrier Instances</p>
                </div>
                <div className="p-2 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.persona.color.primary }}>
                    {results.avg_barriers_per_hcp}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Avg per HCP</p>
                </div>
              </div>
              
              {/* Barrier Distribution */}
              <div className="space-y-3">
                {results.barriers_identified.map((item: any) => (
                  <div key={item.barrier} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span style={{ color: zsColors.neutral.gray }}>{item.barrier}</span>
                      <span style={{ color: moduleConfigs.persona.color.primary }}>
                        {item.unique_hcps} HCPs ({item.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${item.percentage}%` }}
                        transition={{ duration: 1 }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: moduleConfigs.persona.color.primary }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Barrier Combinations */}
            {results.barrier_combinations && (
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Top Barrier Combinations
                </h4>
                <div className="space-y-2">
                  {results.barrier_combinations.map((combo: any) => (
                    <div key={combo.combination} className="flex justify-between p-2 rounded" 
                      style={{ backgroundColor: zsColors.neutral.offWhite }}>
                      <span className="text-xs" style={{ color: zsColors.neutral.gray }}>
                        {combo.combination}
                      </span>
                      <span className="text-xs font-medium" style={{ color: moduleConfigs.persona.color.primary }}>
                        {combo.count} HCPs
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="text-center p-4 rounded-lg" 
              style={{ backgroundColor: `${moduleConfigs.persona.color.primary}10` }}>
              <p className="text-sm" style={{ color: zsColors.neutral.darkGray }}>
                Analysis Confidence: {results.confidence}%
              </p>
            </div>
          </div>
        );

      case 'performance':
        // Get selected KPIs for visualizations
        const selectedKPIs = results.selectedKPIs || [];
        const enabledKPIs = selectedKPIs.filter((k: any) => k.enabled);
        
        return (
          <div className="space-y-4">
            {/* Active KPIs Display */}
            <div>
              <h4 className="text-sm font-medium mb-2" style={{ color: '#ffffff' }}>
                Active KPIs ({results.kpis?.length || 4})
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {results.kpis?.map((kpi: string) => (
                  <div key={kpi} className="p-2 rounded flex items-center gap-2" 
                    style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
                    <div className="w-2 h-2 rounded-full" 
                      style={{ backgroundColor: moduleConfigs.performance.color.primary }} />
                    <p className="text-xs" style={{ color: '#D1D5DB' }}>{kpi}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Performance Segmentation with Enhanced Visualization */}
            <div>
              <h4 className="text-sm font-medium mb-2" style={{ color: '#ffffff' }}>
                Historical Performance Distribution
              </h4>
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={results.segments.map((seg: any) => ({
                  ...seg,
                  segment: seg.name,
                  percentOfTotal: Math.round((seg.count / results.totalHCPs) * 100)
                }))}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="segment" tick={{ fontSize: 11, fill: '#D1D5DB' }} angle={-20} textAnchor="end" height={60} />
                  <YAxis tick={{ fontSize: 11, fill: '#D1D5DB' }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                    formatter={(value: any, name: any) => {
                      if (name === 'count') return [`${value} HCPs`, 'Count'];
                      if (name === 'avgScore') return [`${value}%`, 'Avg Score'];
                      if (name === 'percentOfTotal') return [`${value}%`, '% of Total'];
                      return [value, name];
                    }}
                  />
                  <Bar dataKey="count" fill={moduleConfigs.performance.color.primary}>
                    {results.segments.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={
                        index === 0 ? moduleConfigs.performance.color.dark :
                        index === results.segments.length - 1 ? moduleConfigs.performance.color.light :
                        moduleConfigs.performance.color.primary
                      } />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex justify-between mt-2">
                {results.segments.map((seg: any, idx: number) => (
                  <div key={idx} className="text-center">
                    <p className="text-xs font-medium" style={{ color: '#ffffff' }}>
                      {Math.round((seg.count / results.totalHCPs) * 100)}%
                    </p>
                    <p className="text-xs" style={{ color: '#D1D5DB' }}>
                      of HCPs
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* KPI Comparison Radar */}
            <div>
              <h4 className="text-sm font-medium mb-2" style={{ color: '#ffffff' }}>
                KPI Performance Comparison
              </h4>
              <ResponsiveContainer width="100%" height={180}>
                <RadarChart data={selectedKPIs.filter((k: any) => k.enabled).map((kpi: any) => {
                  // Calculate average scores for each KPI across segments
                  const avgScore = results.segments.reduce((acc: number, seg: any) => 
                    acc + (seg.kpiBreakdown?.[kpi.id] || 0), 0) / results.segments.length;
                  return {
                    kpi: kpi.name.length > 15 ? kpi.name.substring(0, 15) + '...' : kpi.name,
                    score: Math.round(avgScore),
                    fullName: kpi.name
                  };
                })}>
                  <PolarGrid stroke="#374151" />
                  <PolarAngleAxis dataKey="kpi" tick={{ fontSize: 10, fill: '#D1D5DB' }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#9CA3AF' }} />
                  <Radar 
                    name="Avg Performance" 
                    dataKey="score" 
                    stroke={moduleConfigs.performance.color.primary} 
                    fill={moduleConfigs.performance.color.primary} 
                    fillOpacity={0.3}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }}
                    labelStyle={{ color: '#fff' }}
                    formatter={(value: any, name: any, props: any) => [
                      `${value}%`,
                      props.payload.fullName || name
                    ]}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Performance Trend Line Chart */}
            {results.trend_data && (
              <div>
                <h4 className="text-sm font-medium mb-2" style={{ color: '#ffffff' }}>
                  KPI Performance Trends (3 Metrics)
                </h4>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={results.trend_data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#D1D5DB' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#D1D5DB' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                      formatter={(value: any, name: any) => {
                        const displayName = name === 'product_rx_volume' ? 'Product Rx Volume' :
                                          name === 'market_rx_volume' ? 'Market Rx Volume' :
                                          name === 'cei_score' ? 'CEI Score' :
                                          name === 'market_share' ? 'Market Share (%)' : name;
                        return [value, displayName];
                      }}
                    />
                    <Line type="monotone" dataKey="historical_rx_volume" stroke="#60A5FA" strokeWidth={2} dot={{ r: 3 }} name="Product Rx Volume" />
                    <Line type="monotone" dataKey="historical_market_sales" stroke="#34D399" strokeWidth={2} dot={{ r: 3 }} name="Market Rx Volume (×10)" />
                    <Line type="monotone" dataKey="cei_score" stroke="#FBBF24" strokeWidth={2} dot={{ r: 3 }} name="CEI Score" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Top/Bottom Performers */}
            <div>
              <h4 className="text-sm font-medium mb-2" style={{ color: '#ffffff' }}>
                Performance Leaders & Laggards
              </h4>
              <div className="space-y-2">
                {/* Top Performers */}
                <div className="p-2 rounded" style={{ backgroundColor: `${moduleConfigs.performance.color.primary}20` }}>
                  <p className="text-xs font-medium mb-1" style={{ color: moduleConfigs.performance.color.primary }}>
                    Top 3 Performers
                  </p>
                  {results.segments[0]?.topHCPs?.slice(0, 3).map((hcp: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center py-1">
                      <span className="text-xs" style={{ color: '#D1D5DB' }}>
                        {idx + 1}. {hcp.name}
                      </span>
                      <span className="text-xs font-medium" style={{ color: moduleConfigs.performance.color.primary }}>
                        {Math.round(hcp.score)}%
                      </span>
                    </div>
                  ))}
                </div>
                {/* Bottom Performers */}
                <div className="p-2 rounded" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
                  <p className="text-xs font-medium mb-1" style={{ color: '#9CA3AF' }}>
                    Bottom 3 Performers
                  </p>
                  {results.segments[results.segments.length - 1]?.topHCPs?.slice(0, 3).map((hcp: any, idx: number) => (
                    <div key={idx} className="flex justify-between items-center py-1">
                      <span className="text-xs" style={{ color: '#D1D5DB' }}>
                        {idx + 1}. {hcp.name}
                      </span>
                      <span className="text-xs font-medium" style={{ color: '#9CA3AF' }}>
                        {Math.round(hcp.score)}%
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Insights */}
            {results.insights && (
              <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(55, 65, 81, 0.3)' }}>
                <h4 className="text-xs font-medium mb-2" style={{ color: '#ffffff' }}>
                  Key Insights
                </h4>
                {results.insights.slice(0, 3).map((insight: string, idx: number) => (
                  <p key={idx} className="text-xs mb-1" style={{ color: '#D1D5DB' }}>
                    • {insight}
                  </p>
                ))}
              </div>
            )}

            {/* Confidence Score */}
            <div className="text-center p-2 rounded" 
              style={{ backgroundColor: `${moduleConfigs.performance.color.primary}20` }}>
              <p className="text-xs" style={{ color: '#ffffff' }}>
                Analysis Confidence: {results.confidence || 89}%
              </p>
            </div>
          </div>
        );

      case 'potential':
        return (
          <div className="space-y-6">
            {/* Opportunity Breakdown */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                ML-Based Opportunity Prediction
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
                    <Tooltip 
                      formatter={(value: any) => [`$${(value/1000).toFixed(0)}K`, 'Opportunity']}
                    />
                  </RePieChart>
                </ResponsiveContainer>
                
                <div className="flex-1">
                  <div className="space-y-2">
                    {results.opportunity_data.map((item: any) => (
                      <div key={item.name} className="flex justify-between">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>
                          {item.name} Opportunity
                        </span>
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

            {/* Model Performance Metrics */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Prediction Model Performance
              </h4>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.potential.color.primary }}>
                    {results.model_accuracy}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Model Accuracy</p>
                </div>
                <div className="text-center p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.potential.color.primary }}>
                    {results.confidence}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>Avg Confidence</p>
                </div>
                <div className="text-center p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                  <p className="text-lg font-bold" style={{ color: moduleConfigs.potential.color.primary }}>
                    {results.high_opportunity_hcps}
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>High Opportunity HCPs</p>
                </div>
              </div>
            </div>

            {/* Opportunity Segments */}
            {results.segments && (
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Opportunity Segments
                </h4>
                <div className="space-y-2">
                  {results.segments.map((segment: any, index: number) => (
                    <div key={index} className="flex justify-between items-center p-2 rounded" 
                      style={{ backgroundColor: zsColors.neutral.offWhite }}>
                      <div>
                        <span className="text-sm font-medium" style={{ color: zsColors.neutral.charcoal }}>
                          {segment.name}
                        </span>
                        <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                          {segment.hcpCount} HCPs • Avg: {segment.avgDepthScore}% depth, {segment.avgBreadthScore}% breadth
                        </p>
                      </div>
                      <span className="text-sm font-bold" style={{ color: moduleConfigs.potential.color.primary }}>
                        ${(segment.totalOpportunity / 1000).toFixed(0)}K
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Enhanced Scatter Plot */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Depth vs Breadth Opportunity Matrix
              </h4>
              <ResponsiveContainer width="100%" height={180}>
                <ScatterChart data={results.scatter_data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="x" 
                    name="Depth Score" 
                    type="number" 
                    domain={[0, 100]}
                    tick={{ fontSize: 10 }}
                  />
                  <YAxis 
                    dataKey="y" 
                    name="Breadth Score" 
                    type="number" 
                    domain={[0, 100]}
                    tick={{ fontSize: 10 }}
                  />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(value: any, name: any) => [
                      name === 'z' ? `$${(value/1000).toFixed(0)}K` : `${value}%`,
                      name === 'x' ? 'Depth Score' : name === 'y' ? 'Breadth Score' : 'Total Opportunity'
                    ]}
                    labelFormatter={(value: any, payload: any) => 
                      payload && payload[0] ? payload[0].payload.hcpName : 'HCP'
                    }
                  />
                  <Scatter 
                    name="HCPs" 
                    data={results.scatter_data} 
                    fill={moduleConfigs.potential.color.primary}
                    fillOpacity={0.6}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>

            {/* Key Insights */}
            {results.insights && (
              <div className="p-3 rounded-lg" style={{ backgroundColor: `${moduleConfigs.potential.color.primary}10` }}>
                <h4 className="text-xs font-medium mb-2" style={{ color: zsColors.neutral.darkGray }}>
                  Key Insights
                </h4>
                {results.insights.slice(0, 3).map((insight: string, idx: number) => (
                  <p key={idx} className="text-xs mb-1" style={{ color: zsColors.neutral.gray }}>
                    • {insight}
                  </p>
                ))}
              </div>
            )}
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