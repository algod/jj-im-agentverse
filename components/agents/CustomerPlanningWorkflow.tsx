'use client';

import React, { useState, useEffect } from 'react';
import { User, TrendingUp, Target, Heart, Layers, Users } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './workflows/AgentWorkflowLayoutDark';
import { customerPriorityWorkflow } from '@/lib/workflows/customer-priority-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';
import { PerformanceMetricsEngine } from '@/lib/agents/customer-planning/performance-metrics-engine';
import { PotentialPredictionEngine } from '@/lib/agents/customer-planning/potential-prediction-engine';
import { useAgenticState } from '@/lib/contexts/AgenticStateContext';
import { useCustomerPlanningSession } from '@/hooks/useSessionPersistence';
import { ThresholdSlider } from '@/components/agents/preference/ThresholdSlider';
import { PresetStrategies } from '@/components/agents/preference/PresetStrategies';
import { FourPHeatmap } from '@/components/agents/microsegmentation/FourPHeatmap';
import { SegmentDetailCard } from '@/components/agents/microsegmentation/SegmentDetailCard';
import { ExecutiveInsights } from '@/components/agents/microsegmentation/ExecutiveInsights';
import { AnalysisUpdateCard } from './AnalysisUpdateCard';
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
  // Use session persistence
  const session = useCustomerPlanningSession();
  
  // Clear stale session data on mount to prevent quota issues
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const keys = Object.keys(sessionStorage);
        let cleared = 0;
        
        keys.forEach(key => {
          if (key.includes('customer_planning_') || key.includes('_config')) {
            try {
              const data = sessionStorage.getItem(key);
              if (data) {
                const parsed = JSON.parse(data);
                // Remove if older than 30 minutes
                if (Date.now() - (parsed.timestamp || 0) > 30 * 60 * 1000) {
                  sessionStorage.removeItem(key);
                  cleared++;
                }
              }
            } catch (e) {
              // Remove corrupted data
              sessionStorage.removeItem(key);
              cleared++;
            }
          }
        });
        
        if (cleared > 0) {
          console.log(`Cleared ${cleared} stale session entries on mount`);
        }
      } catch (error) {
        console.error('Error during session cleanup:', error);
      }
    }
  }, []);
  
  // Use agentic state management - handle optional hook properly
  let agenticState = null;
  try {
    if (typeof useAgenticState !== 'undefined') {
      // eslint-disable-next-line react-hooks/rules-of-hooks
      agenticState = useAgenticState();
    }
  } catch (e) {
    // Hook not available
    agenticState = null;
  }
  
  // Generate a stable session ID that persists throughout the component lifecycle
  const [stableSessionId] = useState(() => 
    `customer-priority-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  );
  
  // Use props if provided, otherwise fall back to defaults with unique session ID
  const [workflowWithId] = useState(() => {
    const baseWorkflow = workflow || customerPriorityWorkflow;
    // Always use our stable session ID, even if workflow prop has a different ID
    return {
      ...baseWorkflow,
      id: stableSessionId
    };
  });
  
  const [internalWorkflow, setInternalWorkflow] = useState(workflowWithId);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  
  // Always use internal workflow with stable ID to ensure consistency
  // Even if workflow prop is provided, we override its ID with our stable one
  const currentWorkflow = workflow ? { ...workflow, id: stableSessionId } : internalWorkflow;
  // Removed auto-populate notification

  // Initialize states with session data if available
  const [performanceAnalysis, setPerformanceAnalysis] = useState<any>(() => 
    session.getModuleState('performance')?.analysis || null
  );
  const [selectedKPIs, setSelectedKPIs] = useState<string[]>(() => 
    session.getModuleState('performance')?.selectedKPIs || 
    ['historical_rx_volume', 'historical_market_sales', 'cei_score']
  );
  const [performanceData, setPerformanceData] = useState<any>(() => 
    session.getModuleState('performance')?.data || null
  );
  const [performanceConfig, setPerformanceConfig] = useState<any>(() => 
    session.getModuleState('performance')?.config || {
      kpiIds: ['historical_rx_volume', 'historical_market_sales', 'cei_score'],
      timeframe: 6,
      thresholds: {
        highPerformer: 75,
        growthPotential: 50,
        maintain: 25
      }
    }
  );
  const [potentialAnalysis, setPotentialAnalysis] = useState<any>(() => 
    session.getModuleState('potential')?.analysis || null
  );
  const [potentialData, setPotentialData] = useState<any>(() => 
    session.getModuleState('potential')?.data || null
  );
  
  // Store persona results from backend
  const [personaResults, setPersonaResults] = useState<any>(() => 
    session.getModuleState('persona') || null
  );
  
  // Function to handle backend modifications
  const applyBackendModification = async (params: any) => {
    // Backend has already executed the modification
    // We just need to trigger a refresh to get the updated data
    if (params.executionResult?.success && params.visualizationUpdates) {
      // The visualization updates are already in the params
      // We'll fetch fresh data from backend when generateModuleResults is called
      console.log('Backend modification applied:', params.executionResult);
    }
    
    // Handle potential module modifications
    if (currentWorkflow?.steps[currentWorkflow.currentStep]?.module === 'potential') {
      const intent = params.modifications?.intent || params.executionResult?.action;
      
      if (intent === 'analyze_drivers' || intent === 'explain_drivers') {
        // Check if we have an analysisUpdate from backend
        if (params.executionResult?.analysisUpdate) {
          console.log('Received potential analysis update from backend:', params.executionResult.analysisUpdate);
          setPotentialAnalysisUpdates(prev => {
            const newUpdates = [...prev, params.executionResult.analysisUpdate];
            // Keep only last 5 updates to prevent storage overflow
            return newUpdates.slice(-5);
          });
        } else {
          console.log('Driver analysis handled but no analysisUpdate received');
        }
      } else if (intent === 'adjust_model_weights' || intent === 'focus_analysis') {
        // Handle weight adjustments
        const result = await handlePotentialConfigUpdate(
          params.modifications?.focus ? 'focus_analysis' : 'adjust_weights',
          {
            depthWeight: params.modifications?.depthWeight,
            breadthWeight: params.modifications?.breadthWeight,
            focus: params.modifications?.focus,
            query: params.modifications?.query
          }
        );
        if (result) {
          console.log('Model weights updated successfully');
          // Check if we have an analysisUpdate from backend
          if (params.executionResult?.analysisUpdate) {
            setPotentialAnalysisUpdates(prev => {
              const newUpdates = [...prev, params.executionResult.analysisUpdate];
              // Keep only last 5 updates to prevent storage overflow
              return newUpdates.slice(-5);
            });
          }
        }
      } else if (intent === 'toggle_features' || intent === 'update_features') {
        // Handle feature toggles
        const result = await handlePotentialConfigUpdate('toggle_features', {
          features: params.modifications?.features,
          query: params.modifications?.query
        });
        if (result) {
          console.log('Features updated successfully');
          // Check if we have an analysisUpdate from backend
          if (params.executionResult?.analysisUpdate) {
            setPotentialAnalysisUpdates(prev => {
              const newUpdates = [...prev, params.executionResult.analysisUpdate];
              // Keep only last 5 updates to prevent storage overflow
              return newUpdates.slice(-5);
            });
          }
        }
      } else if (intent === 'modify_confidence') {
        // Handle confidence threshold
        const result = await handlePotentialConfigUpdate('set_confidence', {
          threshold: params.modifications?.threshold,
          query: params.modifications?.query
        });
        if (result) {
          console.log('Confidence threshold updated successfully');
          // Check if we have an analysisUpdate from backend
          if (params.executionResult?.analysisUpdate) {
            setPotentialAnalysisUpdates(prev => {
              const newUpdates = [...prev, params.executionResult.analysisUpdate];
              // Keep only last 5 updates to prevent storage overflow
              return newUpdates.slice(-5);
            });
          }
        }
      }
    }
    
    // Handle preference module modifications
    if (params.modifications?.intent === 'adjust_affinity_buckets' && currentWorkflow?.steps[currentWorkflow.currentStep]?.module === 'preference') {
      // Check if we have an analysisUpdate from backend
      if (params.executionResult?.analysisUpdate) {
        console.log('Received preference analysis update from backend:', params.executionResult.analysisUpdate);
        setPreferenceAnalysisUpdates(prev => {
          const newUpdates = [...prev, params.executionResult.analysisUpdate];
          // Keep only last 5 updates to prevent storage overflow
          return newUpdates.slice(-5);
        });
      }
      
      // Update thresholds and trigger reanalysis
      const result = await handlePreferenceConfigUpdate('update_thresholds', {
        channelThresholds: params.modifications.channelThresholds,
        contentThresholds: params.modifications.contentThresholds
      });
      
      // The result will be picked up by generateModuleResults
      if (result) {
        console.log('Preference thresholds updated successfully');
      }
    }
  };
  
  // Helper function to fetch persona results from backend
  const fetchPersonaResultsFromBackend = async (sessionId: string) => {
    try {
      // Fetch barriers from backend MockDataService
      const response = await fetch(`/api/analytics/barriers?sessionId=${sessionId}`);
      if (!response.ok) {
        throw new Error('Failed to fetch barriers');
      }
      const data = await response.json();
      return data.personaAnalysis;
    } catch (error) {
      console.error('Error fetching persona results:', error);
      // Fallback to default data
      return {
        total_hcps: 2847,
        total_barrier_instances: 6241,
        avg_barriers_per_hcp: '2.2',
        barriers_identified: PHARMA_BARRIERS.map((b, i) => ({
          barrier: b.name,
          count: [1542, 897, 1289, 1823, 690][i],
          unique_hcps: [1542, 897, 1289, 1823, 690][i],
          percentage: [54, 31, 45, 64, 24][i]
        })),
        barrier_combinations: [
          { combination: 'Formulary + Referral', count: 892 },
          { combination: 'Formulary + Insurance', count: 743 }
        ],
        confidence: 85
      };
    }
  };
  
  // Potential configuration state for rerun capability
  const [potentialConfig, setPotentialConfig] = useState<any>(() => 
    session.getModuleState('potential')?.config || {
      modelType: 'ensemble',
      depthWeight: 0.6,
      breadthWeight: 0.4,
      barrierImpactWeight: 0.3,
      performanceWeight: 0.4,
      minConfidenceThreshold: 0.7,
      features: {
        useBarrierProfile: true,
        usePerformanceHistory: true,
        useEngagementData: true,
        useTerritoryFactors: true,
        useCompetitiveIntel: false
      }
    }
  );
  const [potentialAnalysisUpdates, setPotentialAnalysisUpdates] = useState<any[]>([]);
  const [preferenceAnalysisUpdates, setPreferenceAnalysisUpdates] = useState<any[]>([]);
  
  // Preference configuration state for rerun capability
  const [preferenceConfig, setPreferenceConfig] = useState<any>(() => 
    session.getModuleState('preference')?.config || {
      analysisMethod: 'hybrid',
      channelWeights: {
        field: 0.25,
        email: 0.20,
        virtual: 0.15,
        web: 0.15,
        digital: 0.15,
        conference: 0.10
      },
      contentWeights: {
        clinicalData: 0.30,
        caseStudies: 0.25,
        guidelines: 0.20,
        patientResources: 0.15,
        peerInsights: 0.10
      },
      engagementFactors: {
        recencyWeight: 0.35,
        frequencyWeight: 0.25,
        responseRateWeight: 0.25,
        barrierAlignmentWeight: 0.15
      },
      minEngagementThreshold: 3,
      lookbackMonths: 12,
      channelThresholds: { low: 40, high: 70 },
      contentThresholds: { low: 40, high: 70 }
    }
  );
  const [preferenceResults, setPreferenceResults] = useState<any>(() => 
    session.getModuleState('preference')?.results || null
  );
  const [preferenceThresholds, setPreferenceThresholds] = useState<any>(() =>
    session.getModuleState('preference')?.thresholds || {
      channels: { low: 40, high: 70 },
      content: { low: 40, high: 70 }
    }
  );
  const [activePreset, setActivePreset] = useState<string | null>(() =>
    session.getModuleState('preference')?.activePreset || null
  );

  // Clean up old session data on mount to prevent accumulation
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    try {
      const keys = Object.keys(sessionStorage);
      let cleaned = 0;
      
      keys.forEach(key => {
        if (key.includes('customer_planning_session')) {
          try {
            const data = sessionStorage.getItem(key);
            if (data) {
              const parsed = JSON.parse(data);
              // Check if it contains large prediction arrays
              if (parsed.data?.analysis?.predictions?.length > 100) {
                sessionStorage.removeItem(key);
                cleaned++;
              }
            }
          } catch (e) {
            // Remove corrupted data
            if (key.includes('potential')) {
              sessionStorage.removeItem(key);
              cleaned++;
            }
          }
        }
      });
      
      if (cleaned > 0) {
        console.log(`Cleaned ${cleaned} old session entries with large data`);
      }
    } catch (error) {
      console.error('Error cleaning session storage:', error);
    }
  }, []); // Run only on mount

  // Save states to session storage when they change
  useEffect(() => {
    if (performanceAnalysis || performanceData || performanceConfig) {
      // Optimize performance data before saving
      const dataToSave = {
        analysis: performanceAnalysis ? {
          segments: performanceAnalysis.segments?.slice(0, 5),
          insights: performanceAnalysis.insights?.slice(0, 5),
          totalHCPs: performanceAnalysis.totalHCPs,
          selectedKPIs: performanceAnalysis.selectedKPIs
        } : performanceAnalysis,
        data: performanceData,
        config: performanceConfig,
        selectedKPIs: selectedKPIs?.slice(0, 10) // Limit KPIs saved
      };
      
      try {
        const dataSize = JSON.stringify(dataToSave).length;
        if (dataSize < 500000) { // Only save if under 500KB
          session.saveModuleState('performance', dataToSave);
        } else {
          console.warn(`Performance module data too large (${Math.round(dataSize/1024)}KB), skipping SessionStorage save`);
        }
      } catch (e) {
        console.error('Error saving performance module state:', e);
      }
    }
  }, [performanceAnalysis, performanceData, performanceConfig, selectedKPIs]);

  useEffect(() => {
    if (potentialAnalysis || potentialData || potentialConfig) {
      // Extract only essential summary data, not full predictions which can be very large
      const summaryAnalysis = potentialAnalysis ? {
        totalOpportunity: potentialAnalysis.totalOpportunity,
        avgConfidence: potentialAnalysis.avgConfidence,
        modelMetrics: potentialAnalysis.modelMetrics,
        insights: potentialAnalysis.insights?.slice(0, 5), // Keep only first 5 insights
        segments: potentialAnalysis.segments?.slice(0, 5), // Keep only first 5 segments
        // Exclude predictions array - it contains 2,847 HCP records which is too large
        // Exclude scatterData array - also too large
      } : null;
      
      // Check data size before saving (SessionStorage has 5-10MB limit)
      const dataToSave = {
        analysis: summaryAnalysis,
        data: potentialData,
        config: potentialConfig
      };
      
      try {
        const dataSize = JSON.stringify(dataToSave).length;
        if (dataSize < 500000) { // Only save if under 500KB
          session.saveModuleState('potential', dataToSave);
        } else {
          console.warn(`Potential module data too large (${Math.round(dataSize/1024)}KB), skipping SessionStorage save`);
        }
      } catch (e) {
        console.error('Error saving potential module state:', e);
      }
    }
  }, [potentialAnalysis, potentialData, potentialConfig]);

  useEffect(() => {
    if (preferenceConfig || preferenceResults || preferenceThresholds || activePreset) {
      session.saveModuleState('preference', {
        config: preferenceConfig,
        results: preferenceResults,
        thresholds: preferenceThresholds,
        activePreset: activePreset
      });
    }
  }, [preferenceConfig, preferenceResults, preferenceThresholds, activePreset]);


  useEffect(() => {
    if (personaResults) {
      session.saveModuleState('persona', personaResults);
    }
  }, [personaResults]);

  // Load performance data when needed
  useEffect(() => {
    const loadPerformanceData = async () => {
      // Skip if we already have data from session
      if (performanceData && performanceAnalysis) {
        return;
      }
      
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
      // Skip if we already have data from session
      if (potentialData && potentialAnalysis) {
        return;
      }
      
      try {
        const engine = PotentialPredictionEngine.getInstance();
        const analysis = await engine.analyzePotential();
        
        setPotentialAnalysis(analysis);
        // Calculate actual depth and breadth TRx from predictions
        const depthTRx = analysis.predictions.reduce((sum: number, p: any) => sum + (p.depthOpportunity.potentialTRx || 0), 0);
        const breadthTRx = analysis.predictions.reduce((sum: number, p: any) => sum + (p.breadthOpportunity.potentialTRx || 0), 0);
        
        setPotentialData({
          opportunity_data: [
            { name: 'Depth', value: depthTRx, color: '#8B5CF6' },
            { name: 'Breadth', value: breadthTRx, color: '#3B82F6' }
          ],
          total_opportunity: `${analysis.totalOpportunity.toLocaleString()} TRx`,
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
        // Fallback to mock data with TRx units
        setPotentialData({
          opportunity_data: [
            { name: 'Depth', value: 125000, color: '#8B5CF6' },
            { name: 'Breadth', value: 160000, color: '#3B82F6' }
          ],
          total_opportunity: '285,000 TRx',
          model_accuracy: 94,
          high_opportunity_hcps: 423,
          scatter_data: generateScatterData(),
          confidence: 91
        });
      }
    };
    
    loadPotentialData();
  }, []);

  const generateModuleResults = async (moduleId: string): Promise<any> => {
    // Load persona data from backend
    if (moduleId === 'persona') {
      // Fetch fresh results from backend with current session
      const sessionId = currentWorkflow?.id || 'demo-session';
      console.log('[generateModuleResults] Fetching persona with sessionId:', sessionId);
      const results = await fetchPersonaResultsFromBackend(sessionId);
      setPersonaResults(results);
      return results;
    }
    
    // Load preference data with comprehensive analysis
    if (moduleId === 'preference') {
      // If we have recently updated results from handlePreferenceConfigUpdate, return those
      if (preferenceResults && preferenceResults.channel_effectiveness) {
        return preferenceResults;
      }
      
      try {
        // Call API instead of using engine directly
        const response = await fetch('/api/agents/customer-planning/preference', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            config: preferenceConfig,
            hcpIds: undefined // Will analyze all HCPs
          }),
        });
        
        if (!response.ok) {
          throw new Error('Failed to analyze preferences');
        }
        
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error || 'Analysis failed');
        }
        
        const analysis = result.data;
        
        // Format for comprehensive display with new structure
        return {
          // Channel effectiveness with pharma-specific channels
          channel_effectiveness: analysis.channelEffectiveness,
          
          // Content effectiveness with consumption metrics
          content_effectiveness: analysis.contentEffectiveness,
          
          // Frequency distribution across segments
          frequency_distribution: analysis.frequencyDistribution,
          
          // Collaborative filtering insights
          collaborative_insights: analysis.collaborativeInsights,
          
          // Optimal mix strategy
          optimal_mix: analysis.optimalMix,
          
          // Preference-based segments
          segments: analysis.segments.map((seg: any) => ({
            name: seg.name,
            description: seg.description,
            hcpCount: seg.hcpCount,
            avgEngagementScore: seg.avgEngagementScore,
            dominantChannels: seg.dominantChannels,
            dominantContent: seg.dominantContent,
            characteristics: seg.characteristics,
            frequencyProfile: seg.frequencyProfile
          })),
          
          // Sample HCP profiles for detailed view
          sampleProfiles: (analysis.sampleProfiles || []).map((p: any) => ({
            hcpId: p.hcpId,
            hcpName: p.hcpName,
            topChannel: p.topChannel,
            topContent: p.topContent,
            frequency: p.frequency,
            similarHCPs: p.similarHCPs || []
          })),
          
          // Key insights
          insights: analysis.insights,
          
          // Analysis metadata
          confidence: analysis.confidence || 75,
          configuration: analysis.configuration,
          totalHCPs: analysis.totalHCPs || 2847
        };
      } catch (error) {
        console.error('Error loading preference data:', error);
        // Return fallback data if engine fails
        return {
          channels: [
            { channel: 'Field', score: 85, hcpCoverage: 45, barrierCoverage: {} },
            { channel: 'Email', score: 65, hcpCoverage: 68, barrierCoverage: {} },
            { channel: 'Virtual', score: 55, hcpCoverage: 42, barrierCoverage: {} },
            { channel: 'Web', score: 40, hcpCoverage: 35, barrierCoverage: {} }
          ],
          content_preferences: [
            { contentType: 'Clinical Data', affinityScore: 78, engagementRate: 0.68, bestForBarriers: ['B002', 'B005'] },
            { contentType: 'Case Studies', affinityScore: 72, engagementRate: 0.62, bestForBarriers: [] },
            { contentType: 'Guidelines', affinityScore: 65, engagementRate: 0.55, bestForBarriers: ['B001', 'B004'] },
            { contentType: 'Patient Resources', affinityScore: 58, engagementRate: 0.48, bestForBarriers: ['B003'] }
          ],
          optimal_frequency: 2.3,
          optimal_channel_mix: { Field: 40, Email: 25, Virtual: 15, Web: 10, Digital: 10 },
          optimal_sequencing: ['Field', 'Email', 'Field', 'Virtual'],
          segments: [],
          sampleProfiles: [],
          insights: ['Unable to load full analysis - showing sample data'],
          confidence: 50,
          totalHCPs: 2847
        };
      }
    }
    
    // Load microsegmentation data
    if (moduleId === 'microsegmentation') {
      try {
        // Call API instead of using engine directly
        const response = await fetch('/api/agents/customer-planning/microsegmentation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'analyze',
            sessionId: currentWorkflow?.id || 'demo-session'
          })
        });
        
        if (!response.ok) {
          throw new Error('Failed to analyze microsegmentation');
        }
        
        const result = await response.json();
        
        if (!result.success) {
          throw new Error(result.error || 'Analysis failed');
        }
        
        const analysis = result.data;
        
        // Ensure all 5 segments are represented in the distribution
        const allSegments = ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'];
        const segmentMap = new Map(analysis.segmentDistribution.map((s: any) => [s.name, s.value]));
        
        const completeDistribution = allSegments.map(name => ({
          name,
          value: segmentMap.get(name) || 0
        }));
        
        // Format for display with full segment details
        return {
          segments_created: analysis.strategicSegments.length,
          segments: analysis.strategicSegments, // Full segment data for detail cards
          options: analysis.strategyOptions.map((opt: any) => ({
            name: opt.name,
            impact: opt.expectedImpact.growth,
            priority_hcps: opt.totalHCPs,
            color: opt.name === 'Growth Focus' ? '#10B981' : 
                   opt.name === 'Efficiency Focus' ? '#3B82F6' : '#F59E0B',
            expectedImpact: opt.expectedImpact,
            resourceAllocation: opt.resourceAllocation
          })),
          recommendation: `${analysis.recommendedStrategy.name} strategy recommended`,
          recommendedStrategy: analysis.recommendedStrategy,
          segment_distribution: completeDistribution,
          fourPAnalysis: analysis.fourPAnalysis,
          insights: analysis.insights,
          confidence: Math.round(analysis.analysisConfidence * 100),
          totalOpportunity: analysis.strategicSegments.reduce((sum: number, s: any) => 
            sum + (s.expectedOutcomes?.revenueImpact || 0), 0
          )
        };
      } catch (error) {
        console.error('Error loading microsegmentation data:', error);
        // Return fallback data with full segment details
        return {
          segments_created: 5,
          segments: [
            {
              id: 'champions',
              name: 'Champions',
              hcpCount: 423,
              avgFourPScores: { persona: 85, performance: 90, potential: 88, preference: 82, composite: 86 },
              characteristics: ['High performers', 'Brand advocates', 'Early adopters'],
              targetedBarriers: ['B001', 'B004'],
              recommendedChannels: ['Field', 'Conference', 'Peer Programs'],
              expectedOutcomes: { revenueImpact: 25000000, rxGrowth: 45, marketShareGain: 12, timeToImpact: 6 },
              resourceRequirements: { budget: 5000000, fieldFTE: 15, digitalResources: 200 },
              topHCPs: []
            },
            {
              id: 'growers',
              name: 'Growers',
              hcpCount: 567,
              avgFourPScores: { persona: 72, performance: 55, potential: 85, preference: 68, composite: 70 },
              characteristics: ['High potential', 'Increasing adoption', 'Receptive to education'],
              targetedBarriers: ['B002', 'B005'],
              recommendedChannels: ['Field', 'Virtual', 'Email'],
              expectedOutcomes: { revenueImpact: 18000000, rxGrowth: 35, marketShareGain: 8, timeToImpact: 9 },
              resourceRequirements: { budget: 3500000, fieldFTE: 10, digitalResources: 150 },
              topHCPs: []
            }
          ],
          options: [
            { name: 'Growth Focus', impact: '+45%', priority_hcps: 423, color: '#10B981' },
            { name: 'Efficiency Focus', impact: '+32%', priority_hcps: 500, color: '#3B82F6' },
            { name: 'Balanced Approach', impact: '+28%', priority_hcps: 650, color: '#F59E0B' }
          ],
          recommendation: 'Growth Focus strategy recommended',
          recommendedStrategy: { name: 'Growth Focus', expectedImpact: { roi: 3.2 } },
          segment_distribution: [
            { name: 'Champions', value: 423 },
            { name: 'Growers', value: 567 },
            { name: 'Converters', value: 445 },
            { name: 'Maintainers', value: 892 },
            { name: 'Defenders', value: 520 }
          ],
          fourPAnalysis: { dominantFactor: 'Potential', balanceScore: 75, correlations: {} },
          insights: ['High growth opportunity identified', '45% of HCPs show strong potential'],
          confidence: 85,
          totalOpportunity: 43000000
        };
      }
    }
    
    // Always load fresh performance data from backend
    if (moduleId === 'performance') {
      try {
        console.log('[generateModuleResults] Fetching fresh performance data from backend...');
        const response = await fetch('/api/agents/customer-planning/performance', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'analyze',
            config: performanceConfig,
            sessionId: currentWorkflow?.id || 'demo-session'
          })
        });
        
        if (response.ok) {
          const result = await response.json();
          const analysis = result.data;
          
          console.log('[generateModuleResults] Performance API returned:', {
            segments: analysis.segments?.map((s: any) => ({ name: s.name, count: s.count })),
            totalHCPs: analysis.totalHCPs,
            kpiCount: analysis.selectedKPIs?.filter((k: any) => k.enabled).length
          });
          
          // Update state
          setPerformanceAnalysis(analysis);
          const formattedData = {
            segments: analysis.segments,
            kpis: analysis.selectedKPIs.filter((k: any) => k.enabled).map((k: any) => k.name),
            selectedKPIs: analysis.selectedKPIs,
            trend_data: analysis.trendData,
            insights: analysis.insights,
            confidence: analysis.analysisConfidence,
            totalHCPs: analysis.totalHCPs
          };
          setPerformanceData(formattedData);
          
          // Return the fresh data immediately
          return formattedData;
        } else {
          console.error('[generateModuleResults] Performance API failed:', response.status);
          // Return null to show loading state rather than stale data
          return null;
        }
      } catch (error) {
        console.error('Error loading performance data:', error);
        // Return null to show loading state rather than stale data
        return null;
      }
    }
    
    // Default results for other modules
    const results: Record<string, any> = {
      potential: potentialData || {
        opportunity_data: [
          { name: 'Depth', value: 125000, color: '#8B5CF6' },
          { name: 'Breadth', value: 160000, color: '#3B82F6' }
        ],
        total_opportunity: '285,000 TRx',
        model_accuracy: 94,
        high_opportunity_hcps: 423,
        scatter_data: generateScatterData(),
        confidence: 91
      },
      preference: null,
      microsegmentation: potentialData ? {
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
      } : null
    };

    return results[moduleId];
  };

  // Handle potential configuration updates from chat interface
  const handlePotentialConfigUpdate = async (configType: string, data?: any) => {
    let newConfig = { ...potentialConfig };
    
    switch (configType) {
      case 'adjust_weights':
        // Modify depth/breadth balance
        if (data?.depthWeight !== undefined && data?.breadthWeight !== undefined) {
          newConfig.depthWeight = data.depthWeight;
          newConfig.breadthWeight = data.breadthWeight;
        }
        break;
        
      case 'toggle_features':
        // Enable/disable feature sets
        if (data?.features) {
          newConfig.features = { ...newConfig.features, ...data.features };
        }
        break;
        
      case 'set_confidence':
        // Update confidence threshold
        if (data?.threshold !== undefined) {
          newConfig.minConfidenceThreshold = data.threshold;
        }
        break;
        
      case 'focus_analysis':
        // Quick presets for depth/breadth/balanced focus
        if (data?.focus === 'depth') {
          newConfig.depthWeight = 0.8;
          newConfig.breadthWeight = 0.2;
        } else if (data?.focus === 'breadth') {
          newConfig.depthWeight = 0.2;
          newConfig.breadthWeight = 0.8;
        } else {
          newConfig.depthWeight = 0.5;
          newConfig.breadthWeight = 0.5;
        }
        break;
        
      case 'analyze_drivers':
        // This is a read-only analysis, no config change needed
        // Just generate the driver analysis visualization
        try {
          const engine = PotentialPredictionEngine.getInstance();
          const depthDrivers = engine.getTopDriversAnalysis('depth', potentialConfig);
          const breadthDrivers = engine.getTopDriversAnalysis('breadth', potentialConfig);
          
          const analysisUpdate = {
            id: Date.now().toString(),
            timestamp: new Date().toISOString(),
            query: data?.query || "What are the top drivers of depth and breadth prediction?",
            summary: {
              title: "Prediction Driver Analysis",
              narrative: "Feature importance analysis reveals key factors driving opportunity predictions based on current model configuration",
              metrics: {
                before: {},
                after: {
                  topDepthDriver: depthDrivers[0]?.driver || 'Historical Rx Volume',
                  topBreadthDriver: breadthDrivers[0]?.driver || 'Territory Penetration',
                  depthWeight: Math.round(potentialConfig.depthWeight * 100) + '%',
                  breadthWeight: Math.round(potentialConfig.breadthWeight * 100) + '%'
                }
              }
            },
            visualizations: [
              {
                type: 'radar',
                title: 'Depth Prediction Drivers',
                data: depthDrivers.slice(0, 5).map(d => ({
                  kpi: d.driver.length > 15 ? d.driver.substring(0, 15) + '...' : d.driver,
                  weight: Math.round(d.impact),
                  fullName: d.driver
                }))
              },
              {
                type: 'radar',
                title: 'Breadth Prediction Drivers',
                data: breadthDrivers.slice(0, 5).map(d => ({
                  kpi: d.driver.length > 15 ? d.driver.substring(0, 15) + '...' : d.driver,
                  weight: Math.round(d.impact),
                  fullName: d.driver
                }))
              }
            ],
            insights: [
              `Depth predictions rely heavily on ${depthDrivers[0]?.driver} (${Math.round(depthDrivers[0]?.impact)}% weight)`,
              `Breadth predictions prioritize ${breadthDrivers[0]?.driver} (${Math.round(breadthDrivers[0]?.impact)}% weight)`,
              depthDrivers[0]?.description || 'Historical performance drives depth opportunities',
              breadthDrivers[0]?.description || 'Market dynamics drive breadth opportunities'
            ]
          };
          
          setPotentialAnalysisUpdates(prev => {
            const newUpdates = [...prev, analysisUpdate];
            // Keep only last 5 updates to prevent storage overflow
            return newUpdates.slice(-5);
          });
          return analysisUpdate;
        } catch (error) {
          console.error('Failed to analyze drivers:', error);
          return null;
        }
        
      case 'custom':
        // Custom configuration update
        if (data) {
          newConfig = { ...newConfig, ...data };
        }
        break;
        
      default:
        break;
    }
    
    // Only update config and rerun if there was an actual config change
    if (configType !== 'analyze_drivers') {
      // Update configuration
      setPotentialConfig(newConfig);
      
      // Rerun analysis with new configuration via API
      try {
        const response = await fetch('/api/agents/customer-planning/potential', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            action: 'rerun',
            config: newConfig,
            sessionId: currentWorkflow?.id || 'demo-session'
          })
        });
        
        if (!response.ok) {
          throw new Error('Failed to rerun potential analysis');
        }
        
        const result = await response.json();
        const analysis = result.data;
        
        // Update potential data with new analysis
        setPotentialAnalysis(analysis);
        
        // Calculate actual depth and breadth TRx from predictions
        const depthTRx = analysis.predictions.reduce((sum: number, p: any) => sum + (p.depthOpportunity.potentialTRx || 0), 0);
        const breadthTRx = analysis.predictions.reduce((sum: number, p: any) => sum + (p.breadthOpportunity.potentialTRx || 0), 0);
        
        setPotentialData({
          opportunity_data: [
            { name: 'Depth', value: depthTRx, color: '#8B5CF6' },
            { name: 'Breadth', value: breadthTRx, color: '#3B82F6' }
          ],
          total_opportunity: `${analysis.totalOpportunity.toLocaleString()} TRx`,
          model_accuracy: Math.round(analysis.modelMetrics.accuracy * 100),
          high_opportunity_hcps: analysis.segments.reduce((sum: number, s: any) => sum + s.hcpCount, 0),
          scatter_data: analysis.scatterData,
          segments: analysis.segments,
          insights: analysis.insights,
          confidence: Math.round(analysis.avgConfidence * 100),
          predictions: analysis.predictions,
          modelMetrics: analysis.modelMetrics
        });
        
        // Create an analysis update card for the configuration change
        const analysisUpdate = {
          id: Date.now().toString(),
          timestamp: new Date().toISOString(),
          query: data?.query || `Configuration updated: ${configType}`,
          summary: {
            title: configType === 'adjust_weights' ? "Model Weights Adjusted" :
                   configType === 'toggle_features' ? "Feature Configuration Updated" :
                   configType === 'set_confidence' ? "Confidence Threshold Updated" :
                   configType === 'focus_analysis' ? `Analysis Focused on ${data?.focus || 'balanced'} opportunities` :
                   "Configuration Updated",
            narrative: configType === 'adjust_weights' ? 
              `Depth weight adjusted to ${Math.round(newConfig.depthWeight * 100)}%, breadth weight to ${Math.round(newConfig.breadthWeight * 100)}%` :
              configType === 'focus_analysis' ?
              `Model refocused to prioritize ${data?.focus || 'balanced'} opportunity identification` :
              "Model configuration updated and analysis rerun with new parameters",
            metrics: {
              before: {
                depthWeight: Math.round(potentialConfig.depthWeight * 100),
                breadthWeight: Math.round(potentialConfig.breadthWeight * 100),
                totalOpportunity: potentialData?.total_opportunity || '0 TRx',
                highOpportunityHCPs: potentialData?.high_opportunity_hcps || 0
              },
              after: {
                depthWeight: Math.round(newConfig.depthWeight * 100),
                breadthWeight: Math.round(newConfig.breadthWeight * 100),
                totalOpportunity: `${analysis.totalOpportunity.toLocaleString()} TRx`,
                highOpportunityHCPs: analysis.segments.reduce((sum: number, s: any) => sum + s.hcpCount, 0)
              }
            }
          },
          visualizations: [
            {
              type: 'comparison',
              title: 'Configuration Impact',
              data: [
                {
                  label: 'Total Opportunity',
                  before: potentialData?.total_opportunity || '0 TRx',
                  after: `${analysis.totalOpportunity.toLocaleString()} TRx`,
                  change: Math.round(((analysis.totalOpportunity - parseInt(potentialData?.total_opportunity?.replace(/[^0-9]/g, '') || '0')) / 
                    Math.max(parseInt(potentialData?.total_opportunity?.replace(/[^0-9]/g, '') || '1'), 1)) * 100)
                },
                {
                  label: 'High Opportunity HCPs',
                  before: potentialData?.high_opportunity_hcps || 0,
                  after: analysis.segments.reduce((sum: number, s: any) => sum + s.hcpCount, 0),
                  change: Math.round(((analysis.segments.reduce((sum: number, s: any) => sum + s.hcpCount, 0) - 
                    (potentialData?.high_opportunity_hcps || 0)) / (potentialData?.high_opportunity_hcps || 1)) * 100)
                },
                {
                  label: 'Model Confidence',
                  before: potentialData?.confidence || 0,
                  after: Math.round(analysis.avgConfidence * 100),
                  change: Math.round((Math.round(analysis.avgConfidence * 100) - (potentialData?.confidence || 0)))
                },
                {
                  label: 'Depth Focus',
                  before: Math.round(potentialConfig.depthWeight * 100) + '%',
                  after: Math.round(newConfig.depthWeight * 100) + '%',
                  change: Math.round((newConfig.depthWeight - potentialConfig.depthWeight) * 100)
                }
              ]
            }
          ],
          insights: analysis.insights.slice(0, 4),
          impact: {
            positive: [
              configType === 'adjust_weights' && newConfig.depthWeight > 0.6 ? 
                "Model optimized for maximizing prescription depth per patient" :
                configType === 'adjust_weights' && newConfig.breadthWeight > 0.6 ?
                "Model optimized for new patient acquisition opportunities" :
                "Balanced approach to depth and breadth opportunities",
              `${analysis.segments[0].hcpCount} HCPs identified in highest opportunity segment`
            ].filter(Boolean),
            considerations: [
              configType === 'adjust_weights' && newConfig.depthWeight > 0.7 ?
                "Strong depth focus may miss breadth expansion opportunities" :
                configType === 'adjust_weights' && newConfig.breadthWeight > 0.7 ?
                "Strong breadth focus may overlook deepening existing relationships" :
                null
            ].filter(Boolean)
          }
        };
        
        setPotentialAnalysisUpdates(prev => {
          const newUpdates = [...prev, analysisUpdate];
          // Keep only last 5 updates to prevent storage overflow
          return newUpdates.slice(-5);
        });
        
        // Return updated results for display
        return {
          ...analysis,
          analysisUpdate
        };
      } catch (error) {
        console.error('Failed to update potential configuration:', error);
        return null;
      }
    }
  };
  
  // Handle preference configuration updates from chat interface
  const handlePreferenceConfigUpdate = async (configType: string, data?: any) => {
    let newConfig = { ...preferenceConfig };
    
    switch (configType) {
      case 'digital_focus':
        newConfig.channelWeights = {
          ...newConfig.channelWeights,
          digital: 0.25,
          web: 0.20,
          email: 0.25,
          field: 0.15,
          virtual: 0.10,
          conference: 0.05
        };
        newConfig.channelThresholds = { low: 30, high: 60 };
        newConfig.contentThresholds = { low: 35, high: 65 };
        setActivePreset('digital-first');
        break;
        
      case 'field_priority':
        newConfig.channelWeights = {
          ...newConfig.channelWeights,
          field: 0.40,
          email: 0.20,
          virtual: 0.15,
          web: 0.10,
          digital: 0.10,
          conference: 0.05
        };
        newConfig.channelThresholds = { low: 40, high: 75 };
        newConfig.contentThresholds = { low: 40, high: 70 };
        setActivePreset('field-priority');
        break;
        
      case 'barrier_optimized':
        newConfig.engagementFactors = {
          ...newConfig.engagementFactors,
          barrierAlignmentWeight: 0.40,
          recencyWeight: 0.25,
          frequencyWeight: 0.20,
          responseRateWeight: 0.15
        };
        setActivePreset('balanced');
        break;
        
      case 'update_thresholds':
        if (data?.channelThresholds) {
          newConfig.channelThresholds = data.channelThresholds;
          setPreferenceThresholds((prev: any) => ({ ...prev, channels: data.channelThresholds }));
        }
        if (data?.contentThresholds) {
          newConfig.contentThresholds = data.contentThresholds;
          setPreferenceThresholds((prev: any) => ({ ...prev, content: data.contentThresholds }));
        }
        break;
        
      case 'apply_preset':
        if (data?.preset) {
          newConfig = { 
            ...newConfig, 
            ...data.preset.config,
            channelThresholds: data.preset.channelThresholds,
            contentThresholds: data.preset.contentThresholds
          };
          setActivePreset(data.preset.id);
          setPreferenceThresholds({
            channels: data.preset.channelThresholds,
            content: data.preset.contentThresholds
          });
        }
        break;
        
      case 'custom':
        if (data) {
          newConfig = { ...newConfig, ...data };
          setActivePreset(null);
        }
        break;
        
      default:
        break;
    }
    
    // Update configuration
    setPreferenceConfig(newConfig);
    
    // Rerun analysis with new configuration via API
    try {
      const response = await fetch('/api/agents/customer-planning/preference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config: newConfig, hcpIds: undefined })
      });
      
      if (!response.ok) {
        throw new Error('Failed to analyze preferences');
      }
      
      const result = await response.json();
      const analysis = result.data;
      
      // Transform API response back to expected format
      const transformedAnalysis = {
        channelEffectiveness: analysis.channel_effectiveness,
        contentEffectiveness: analysis.content_effectiveness,
        frequencyDistribution: analysis.frequency_distribution,
        collaborativeInsights: analysis.collaborative_insights,
        optimalMix: analysis.optimal_mix,
        segments: analysis.segments,
        profiles: analysis.sampleProfiles?.map((p: any) => ({
          hcpId: p.hcpId,
          hcpName: p.hcpName,
          channelPreferences: [p.topChannel],
          contentPreferences: [p.topContent],
          frequencyPreference: p.frequency,
          similarHCPs: p.similarHCPs
        })) || [],
        insights: analysis.insights,
        analysisConfidence: (analysis.confidence || 0) / 100,
        configuration: analysis.configuration
      };
      
      // Store results
      setPreferenceResults(transformedAnalysis);
      
      // Format results for immediate visualization refresh
      const updatedResults = {
        channel_effectiveness: analysis.channel_effectiveness || analysis.channelEffectiveness,
        content_effectiveness: analysis.content_effectiveness || analysis.contentEffectiveness,
        frequency_distribution: analysis.frequency_distribution || analysis.frequencyDistribution,
        collaborative_insights: analysis.collaborative_insights || analysis.collaborativeInsights,
        optimal_mix: analysis.optimal_mix || analysis.optimalMix,
        segments: analysis.segments,
        sampleProfiles: analysis.sampleProfiles,
        insights: analysis.insights,
        confidence: analysis.confidence || 85,
        configuration: newConfig,
        totalHCPs: analysis.totalHCPs || 2847
      };
      
      // Store the updated results so they can be returned by generateModuleResults
      setPreferenceResults(updatedResults);
      
      // Return updated results for display
      return updatedResults;
    } catch (error) {
      console.error('Failed to update preference configuration:', error);
      // toast.error('Failed to update preference configuration');
      return null;
    }
  };

  // Handle performance configuration updates from chat interface
  const handlePerformanceConfigUpdate = async (configType: string, data?: any) => {
    let newConfig = { ...performanceConfig };
    
    switch (configType) {
      case 'add_kpi':
        // Add a new KPI to the configuration
        if (data?.kpiId && !newConfig.kpiIds.includes(data.kpiId)) {
          newConfig.kpiIds.push(data.kpiId);
        }
        break;
        
      case 'remove_kpi':
        // Remove a KPI from the configuration
        if (data?.kpiId) {
          newConfig.kpiIds = newConfig.kpiIds.filter((id: string) => id !== data.kpiId);
        }
        break;
        
      case 'adjust_thresholds':
        // Adjust segmentation thresholds
        if (data?.thresholds) {
          newConfig.thresholds = { ...newConfig.thresholds, ...data.thresholds };
        }
        break;
        
      case 'custom':
        // Custom configuration update
        if (data) {
          newConfig = { ...newConfig, ...data };
        }
        break;
        
      default:
        break;
    }
    
    // Update configuration
    setPerformanceConfig(newConfig);
    
    // Rerun analysis with new configuration via API
    try {
      const response = await fetch('/api/agents/customer-planning/performance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          action: 'rerun',
          config: newConfig,
          sessionId: 'demo-session'
        })
      });
      
      if (!response.ok) {
        throw new Error('Failed to rerun performance analysis');
      }
      
      const result = await response.json();
      const analysis = result.data;
      
      // Update performance data with new analysis
      setPerformanceAnalysis(analysis);
      setPerformanceData({
        segments: analysis.segments,
        kpis: analysis.selectedKPIs.filter((k: any) => k.enabled).map((k: any) => k.name),
        selectedKPIs: analysis.selectedKPIs,
        trend_data: analysis.trendData,
        insights: analysis.insights,
        confidence: analysis.analysisConfidence,
        totalHCPs: analysis.totalHCPs
      });
      
      // Return updated results for display
      return {
        segments: analysis.segments,
        kpis: analysis.selectedKPIs.filter((k: any) => k.enabled).map((k: any) => k.name),
        selectedKPIs: analysis.selectedKPIs,
        trend_data: analysis.trendData,
        insights: analysis.insights,
        confidence: analysis.analysisConfidence,
        totalHCPs: analysis.totalHCPs,
        configuration: newConfig
      };
    } catch (error) {
      console.error('Failed to update performance configuration:', error);
      return null;
    }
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

  const renderModuleVisualization = (moduleId: string, results: any, analysisUpdates?: any[]) => {
    // Show loading state for performance module if no data yet
    if (moduleId === 'performance' && !results) {
      return (
        <div className="flex flex-col items-center justify-center p-8">
          <div className="animate-pulse">
            <div className="w-12 h-12 rounded-full border-4 border-gray-600 border-t-blue-500 animate-spin"></div>
          </div>
          <p className="mt-4 text-sm text-gray-400">Loading performance data from backend...</p>
        </div>
      );
    }
    
    if (!results) return null;

    switch (moduleId) {
      case 'persona':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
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
                {results.barriers_identified && results.barriers_identified.map((item: any) => (
                  <div key={item.barrier} className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span style={{ color: zsColors.neutral.gray }}>
                        {item.barrier}
                        {item.source === 'gemini' && (
                          <span className="ml-2 px-2 py-0.5 bg-purple-600 text-white rounded-full text-xs">
                            AI Added
                          </span>
                        )}
                      </span>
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
                <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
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
              <p className="text-sm" style={{ color: '#E5E7EB' }}>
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
            {(() => {
              console.log('[renderModuleVisualization] Performance module data:', {
                hasResults: !!results,
                hasSegments: !!results.segments,
                segmentsLength: results.segments?.length,
                resultKeys: Object.keys(results || {})
              });
              return null;
            })()}
            {results.segments && results.segments.length > 0 ? (
              <div>
                <h4 className="text-sm font-medium mb-2" style={{ color: '#ffffff' }}>
                  Historical Performance Distribution
                </h4>
                <ResponsiveContainer width="100%" height={140}>
                  <BarChart data={results.segments.map((seg: any) => ({
                    ...seg,
                    segment: seg.name,
                    percentOfTotal: Math.round((seg.count / (results.totalHCPs || 2847)) * 100)
                  }))}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="segment" tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} angle={-20} textAnchor="end" height={60} />
                    <YAxis tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                      labelStyle={{ color: '#374151', fontWeight: '500' }}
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
                      {Math.round((seg.count / (results.totalHCPs || 2847)) * 100)}%
                    </p>
                    <p className="text-xs" style={{ color: '#D1D5DB' }}>
                      of HCPs
                    </p>
                  </div>
                ))}
              </div>
            </div>
            ) : (
              <div className="p-4 rounded-lg bg-gray-800 text-center">
                <p className="text-sm text-gray-400">Updating analysis with new KPI configuration...</p>
              </div>
            )}

            {/* KPI Comparison Radar - Hidden */}
            {/* {selectedKPIs.length > 0 && results.segments && results.segments.length > 0 && (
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
                  <PolarAngleAxis dataKey="kpi" tick={{ fontSize: 10, fill: '#374151', fontWeight: '500' }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#374151', fontWeight: '500' }} />
                  <Radar 
                    name="Avg Performance" 
                    dataKey="score" 
                    stroke={moduleConfigs.performance.color.primary} 
                    fill={moduleConfigs.performance.color.primary} 
                    fillOpacity={0.3}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                    labelStyle={{ color: '#374151', fontWeight: '500' }}
                    formatter={(value: any, name: any, props: any) => [
                      `${value}%`,
                      props.payload.fullName || name
                    ]}
                  />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            )} */}

            {/* Performance Trend Line Chart */}
            {results.trend_data && (
              <div>
                <h4 className="text-sm font-medium mb-2" style={{ color: '#ffffff' }}>
                  KPI Performance Trends (3 Metrics)
                </h4>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={results.trend_data}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
                    <YAxis tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #e5e7eb', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                      labelStyle={{ color: '#374151', fontWeight: '500' }}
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
            
            {/* Analysis Updates with Visualizations */}
            {analysisUpdates && analysisUpdates.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                  Analysis Updates
                </h4>
                {analysisUpdates.map((update, idx) => (
                  <AnalysisUpdateCard 
                    key={update.id || idx} 
                    update={update}
                      moduleColor={moduleConfigs.performance.color}
                    />
                ))}
              </div>
            )}
          </div>
        );

      case 'potential':
        return (
          <div className="space-y-6">
            {/* Opportunity Breakdown */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                ML-Based Opportunity Prediction
              </h4>
              <div className="flex items-center gap-6">
                <ResponsiveContainer width="50%" height={150}>
                  <RePieChart>
                    <Pie
                      data={results.opportunity_data || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={60}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {results.opportunity_data?.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      )) || null}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any) => [`${value.toLocaleString()} TRx`, 'Opportunity']}
                    />
                  </RePieChart>
                </ResponsiveContainer>
                
                <div className="flex-1">
                  <div className="space-y-2">
                    {results.opportunity_data?.map((item: any) => (
                      <div key={item.name} className="flex justify-between">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>
                          {item.name} Opportunity
                        </span>
                        <span className="font-medium">{item.value.toLocaleString()} TRx</span>
                      </div>
                    )) || (
                      <div className="text-sm text-gray-400">No opportunity data available</div>
                    )}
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
              <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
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
                <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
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
                        {segment.totalOpportunity.toLocaleString()} TRx
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Enhanced Scatter Plot */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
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
                    label={{ value: 'Depth Opportunity (Prescription Volume per Patient)', position: 'insideBottom', offset: -5, style: { textAnchor: 'middle', fill: '#9CA3AF', fontSize: 11 } }}
                  />
                  <YAxis 
                    dataKey="y" 
                    name="Breadth Score" 
                    type="number" 
                    domain={[0, 100]}
                    tick={{ fontSize: 10 }}
                    label={{ value: 'Breadth Opportunity (Patient Count)', angle: -90, position: 'insideLeft', style: { textAnchor: 'middle', fill: '#9CA3AF', fontSize: 11 } }}
                  />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(value: any, name: any) => [
                      name === 'z' ? `${value.toLocaleString()} TRx` : `${value}%`,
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
                <h4 className="text-xs font-medium mb-2" style={{ color: '#E5E7EB' }}>
                  Key Insights
                </h4>
                {results.insights.slice(0, 3).map((insight: string, idx: number) => (
                  <p key={idx} className="text-xs mb-1" style={{ color: zsColors.neutral.gray }}>
                    • {insight}
                  </p>
                ))}
              </div>
            )}
            
            {/* Analysis Updates Section - Appended at end */}
            {potentialAnalysisUpdates && potentialAnalysisUpdates.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                  Analysis Updates
                </h4>
                {potentialAnalysisUpdates.map((update, idx) => (
                  <AnalysisUpdateCard 
                    key={update.id || idx} 
                    update={update}
                    moduleColor={moduleConfigs.potential.color}
                  />
                ))}
              </div>
            )}
          </div>
        );

      case 'preference':
        if (!results) return null;
        
        return (
          <div className="space-y-6">
            {/* Note: Preset strategies and threshold controls are now available through chat interface */}
            {/* Users can ask to adjust thresholds or apply presets via natural language queries */}
            
            {/* Display any analysis updates from chat interactions */}
            {preferenceAnalysisUpdates.length > 0 && (
              <div className="space-y-4">
                {preferenceAnalysisUpdates.map((update: any) => {
                  console.log('Rendering preference analysis update:', update);
                  return (
                    <AnalysisUpdateCard
                      key={update.id}
                      update={update}
                      moduleColor={moduleConfigs.preference.color}
                    />
                  );
                })}
              </div>
            )}
            
            {/* Channel Preference Distribution Table */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                Channel Affinity Distribution Across HCP Base
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ backgroundColor: zsColors.neutral.offWhite }}>
                      <th className="text-left p-2 font-medium" style={{ color: '#212121' }}>
                        Channel
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        Low Affinity<br />
                        <span className="text-xs font-normal">(&lt;40%)</span>
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        Medium Affinity<br />
                        <span className="text-xs font-normal">(40-70%)</span>
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        High Affinity<br />
                        <span className="text-xs font-normal">(&gt;70%)</span>
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        Overall Score
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.channel_effectiveness?.map((item: any, index: number) => (
                      <tr key={item.channel} 
                        style={{ backgroundColor: index % 2 === 0 ? '#FFFFFF' : zsColors.neutral.offWhite }}>
                        <td className="p-2 font-medium" style={{ color: zsColors.neutral.charcoal }}>
                          {item.channel}
                        </td>
                        <td className="text-center p-2">
                          <div className="flex flex-col items-center">
                            <span className="font-bold" style={{ color: '#F44336' }}>
                              {item.distribution?.low?.count || 0}
                            </span>
                            <span className="text-xs" style={{ color: '#212121' }}>
                              ({item.distribution?.low?.percentage || 0}%)
                            </span>
                          </div>
                        </td>
                        <td className="text-center p-2">
                          <div className="flex flex-col items-center">
                            <span className="font-bold" style={{ color: '#FF9800' }}>
                              {item.distribution?.medium?.count || 0}
                            </span>
                            <span className="text-xs" style={{ color: '#212121' }}>
                              ({item.distribution?.medium?.percentage || 0}%)
                            </span>
                          </div>
                        </td>
                        <td className="text-center p-2">
                          <div className="flex flex-col items-center">
                            <span className="font-bold" style={{ color: '#4CAF50' }}>
                              {item.distribution?.high?.count || 0}
                            </span>
                            <span className="text-xs" style={{ color: '#212121' }}>
                              ({item.distribution?.high?.percentage || 0}%)
                            </span>
                          </div>
                        </td>
                        <td className="text-center p-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"
                                style={{ width: `${item.avgScore}%` }}
                              />
                            </div>
                            <span className="font-bold" style={{ color: moduleConfigs.preference.color.primary }}>
                              {item.avgScore}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Content Category Distribution Table */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                Content Affinity Distribution Across HCP Base
              </h4>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr style={{ backgroundColor: zsColors.neutral.offWhite }}>
                      <th className="text-left p-2 font-medium" style={{ color: '#212121' }}>
                        Content Type
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        Low Affinity<br />
                        <span className="text-xs font-normal">(&lt;40%)</span>
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        Medium Affinity<br />
                        <span className="text-xs font-normal">(40-70%)</span>
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        High Affinity<br />
                        <span className="text-xs font-normal">(&gt;70%)</span>
                      </th>
                      <th className="text-center p-2 font-medium" style={{ color: '#212121' }}>
                        Overall Score
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {results.content_effectiveness?.slice(0, 8).map((content: any, index: number) => (
                      <tr key={content.category} 
                        style={{ backgroundColor: index % 2 === 0 ? '#FFFFFF' : zsColors.neutral.offWhite }}>
                        <td className="p-2 font-medium" style={{ color: zsColors.neutral.charcoal }}>
                          {content.category}
                        </td>
                        <td className="text-center p-2">
                          <div className="flex flex-col items-center">
                            <span className="font-bold" style={{ color: '#F44336' }}>
                              {content.distribution?.low?.count || 0}
                            </span>
                            <span className="text-xs" style={{ color: '#212121' }}>
                              ({content.distribution?.low?.percentage || 0}%)
                            </span>
                          </div>
                        </td>
                        <td className="text-center p-2">
                          <div className="flex flex-col items-center">
                            <span className="font-bold" style={{ color: '#FF9800' }}>
                              {content.distribution?.medium?.count || 0}
                            </span>
                            <span className="text-xs" style={{ color: '#212121' }}>
                              ({content.distribution?.medium?.percentage || 0}%)
                            </span>
                          </div>
                        </td>
                        <td className="text-center p-2">
                          <div className="flex flex-col items-center">
                            <span className="font-bold" style={{ color: '#4CAF50' }}>
                              {content.distribution?.high?.count || 0}
                            </span>
                            <span className="text-xs" style={{ color: '#212121' }}>
                              ({content.distribution?.high?.percentage || 0}%)
                            </span>
                          </div>
                        </td>
                        <td className="text-center p-2">
                          <div className="flex items-center justify-center gap-1">
                            <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full bg-gradient-to-r from-green-500 to-green-600 rounded-full"
                                style={{ width: `${content.avgAffinity}%` }}
                              />
                            </div>
                            <span className="font-bold" style={{ color: moduleConfigs.preference.color.primary }}>
                              {content.avgAffinity}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Frequency Distribution */}
            {results.frequency_distribution && (
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                  Engagement Frequency Segments
                </h4>
                <ResponsiveContainer width="100%" height={120}>
                  <BarChart data={results.frequency_distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
                    <XAxis dataKey="segment" tick={{ fontSize: 10, fill: zsColors.neutral.gray }} />
                    <YAxis tick={{ fontSize: 10, fill: zsColors.neutral.gray }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #e0e0e0', borderRadius: '4px' }}
                      labelStyle={{ color: zsColors.neutral.darkGray, fontSize: 11 }}
                      formatter={(value: any, name: any) => {
                        if (name === 'hcpCount') return [`${value} HCPs`, 'Count'];
                        if (name === 'percentage') return [`${value}%`, 'Percentage'];
                        return [value, name];
                      }}
                    />
                    <Bar dataKey="hcpCount" fill={moduleConfigs.preference.color.primary}>
                      {results.frequency_distribution.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={
                          entry.segment === 'High Touch' ? '#0075BE' :
                          entry.segment === 'Medium Touch' ? '#00A3E0' :
                          entry.segment === 'Low Touch' ? '#FF9800' :
                          '#F44336'
                        } />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Collaborative Filtering Insights */}
            {results.collaborative_insights && (
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg text-center" 
                  style={{ backgroundColor: `${moduleConfigs.preference.color.primary}10` }}>
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.preference.color.primary }}>
                    {results.collaborative_insights.clustersIdentified}
                  </p>
                  <p className="text-xs" style={{ color: '#212121' }}>
                    HCP Clusters
                  </p>
                </div>
                <div className="p-3 rounded-lg text-center" 
                  style={{ backgroundColor: `${moduleConfigs.preference.color.light}10` }}>
                  <p className="text-xl font-bold" style={{ color: moduleConfigs.preference.color.dark }}>
                    {results.collaborative_insights.sparseDataHCPsEnriched}
                  </p>
                  <p className="text-xs" style={{ color: '#212121' }}>
                    HCPs Enriched
                  </p>
                </div>
              </div>
            )}

            {/* Optimal Mix Strategy */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: zsColors.neutral.offWhite }}>
              <h4 className="text-xs font-medium mb-2" style={{ color: '#E5E7EB' }}>
                Recommended Omnichannel Mix
              </h4>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-xs" style={{ color: '#212121' }}>Frequency:</p>
                  <p className="text-sm font-bold" style={{ color: moduleConfigs.preference.color.primary }}>
                    {results.optimal_mix?.frequency || 2.3} touches/month
                  </p>
                </div>
                <div>
                  <p className="text-xs" style={{ color: '#212121' }}>Top Sequence:</p>
                  <p className="text-xs" style={{ color: zsColors.neutral.charcoal }}>
                    {results.optimal_mix?.sequencing?.slice(0, 3).join(' → ') || 'Field Call → E-Detail → HQ Email'}
                  </p>
                </div>
              </div>
            </div>

            {/* Preference Segments */}
            {results.segments && results.segments.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                  Preference-Based Segments
                </h4>
                <div className="flex items-center gap-6">
                  <ResponsiveContainer width="50%" height={150}>
                    <RePieChart>
                      <Pie
                        data={results.segments.map((seg: any) => ({
                          name: seg.name,
                          value: seg.hcpCount,
                          score: seg.avgEngagementScore
                        }))}
                        cx="50%"
                        cy="50%"
                        outerRadius={60}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {results.segments.map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any, name: any, props: any) => 
                        [`${value} HCPs`, `Engagement: ${props.payload.score}%`]
                      } />
                    </RePieChart>
                  </ResponsiveContainer>
                  
                  {/* Legend */}
                  <div className="flex-1">
                    <div className="space-y-2">
                      {results.segments.map((seg: any, index: number) => (
                        <div key={seg.name} className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-3 h-3 rounded-full" 
                              style={{ backgroundColor: COLORS[index % COLORS.length] }}
                            />
                            <span className="text-xs" style={{ color: '#E5E7EB' }}>
                              {seg.name}
                            </span>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-medium" style={{ color: '#FFFFFF' }}>
                              {seg.hcpCount} HCPs
                            </span>
                            <span className="text-xs ml-2" style={{ color: zsColors.neutral.gray }}>
                              ({Math.round((seg.hcpCount / 2847) * 100)}%)
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t border-gray-700">
                      <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                        Total HCPs: {results.segments.reduce((sum: number, seg: any) => sum + seg.hcpCount, 0)}
                      </p>
                      <p className="text-xs mt-1" style={{ color: zsColors.neutral.gray }}>
                        Avg Engagement: {Math.round(results.segments.reduce((sum: number, seg: any) => sum + seg.avgEngagementScore, 0) / results.segments.length)}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}


            {/* Key Insights */}
            {results.insights && results.insights.length > 0 && (
              <div className="p-3 rounded" style={{ backgroundColor: zsColors.neutral.offWhite }}>
                <h5 className="text-xs font-medium mb-2" style={{ color: '#E5E7EB' }}>
                  Key Insights
                </h5>
                <div className="space-y-1">
                  {results.insights.slice(0, 3).map((insight: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2">
                      <div className="w-1 h-1 rounded-full mt-1" 
                        style={{ backgroundColor: moduleConfigs.preference.color.primary }} />
                      <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                        {insight}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Confidence Score */}
            <div className="text-center p-2 rounded" 
              style={{ backgroundColor: `${moduleConfigs.preference.color.primary}20` }}>
              <p className="text-xs" style={{ color: '#E5E7EB' }}>
                Analysis Confidence: {results.confidence || 75}% | {results.totalHCPs || 2847} HCPs Analyzed
              </p>
            </div>
          </div>
        );

      case 'microsegmentation':
        // Show loading state if no results yet
        if (!results) {
          return (
            <div className="flex flex-col items-center justify-center p-8">
              <div className="animate-pulse">
                <div className="w-12 h-12 rounded-full border-4 border-gray-600 border-t-red-500 animate-spin"></div>
              </div>
              <p className="mt-4 text-sm text-gray-400">Analyzing microsegmentation data...</p>
            </div>
          );
        }
        
        return (
          <div className="space-y-6">
            {/* Prioritization Options */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                Prioritization Options
              </h4>
              <div className="space-y-3">
                {results.options.map((option: any, index: number) => (
                  <motion.div
                    key={index}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-lg border cursor-pointer hover:shadow-md transition-all"
                    style={{ 
                      borderColor: index === 0 ? option.color : 'rgba(156, 163, 175, 0.3)',
                      backgroundColor: 'rgba(31, 41, 55, 0.5)',
                      backdropFilter: 'blur(10px)'
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-sm" style={{ color: '#F3F4F6' }}>
                          {option.name || 'Growth Focus'}
                        </p>
                        <p className="text-xs" style={{ color: '#9CA3AF' }}>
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

            {/* 4P Performance Matrix */}
            {results.segments && results.segments.length > 0 && (
              <FourPHeatmap 
                segments={results.segments.map((seg: any) => ({
                  name: seg.name,
                  count: seg.hcpCount,
                  scores: seg.avgFourPScores || {
                    persona: 50,
                    performance: 50,
                    potential: 50,
                    preference: 50,
                    composite: 50
                  },
                  dominantFactor: results.fourPAnalysis?.dominantFactor
                }))}
                balanceScore={results.fourPAnalysis?.balanceScore || 0}
              />
            )}

            {/* Segment Detail Cards */}
            {results.segments && results.segments.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                  Segment Deep Dive
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {results.segments.map((segment: any, index: number) => (
                    <SegmentDetailCard 
                      key={segment.id}
                      segment={segment}
                      index={index}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Executive Insights */}
            <ExecutiveInsights 
              data={{
                segments: results.segments || [],
                strategyOptions: results.options || [],
                fourPAnalysis: results.fourPAnalysis || {},
                totalOpportunity: results.totalOpportunity || 0,
                recommendedStrategy: results.recommendedStrategy || results.options?.[0]
              }}
            />

            {/* Simple Bar Chart as Backup */}
            {(!results.segments || results.segments.length === 0) && (
              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: '#E5E7EB' }}>
                  Segment Distribution
                </h4>
                <ResponsiveContainer width="100%" height={150}>
                  <BarChart data={results.segment_distribution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis 
                      dataKey="name" 
                      tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }}
                      angle={-20}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1a1a1a', border: 'none', borderRadius: '8px' }}
                      labelStyle={{ color: '#fff' }}
                      formatter={(value: any) => [`${value} HCPs`, 'Count']}
                    />
                    <Bar dataKey="value" fill={moduleConfigs.microsegmentation.color.primary}>
                      {results.segment_distribution?.map((entry: any, index: number) => (
                        <Cell key={`cell-${index}`} fill={
                          entry.name === 'Champions' ? '#10B981' :
                          entry.name === 'Growers' ? '#3B82F6' :
                          entry.name === 'Converters' ? '#F59E0B' :
                          entry.name === 'Maintainers' ? '#8B5CF6' :
                          '#EF4444'
                        } />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            {/* Analysis Updates Section */}
            {analysisUpdates && analysisUpdates.length > 0 && (
              <div className="mt-6">
                <h4 className="text-sm font-medium mb-3" style={{ color: '#ffffff' }}>
                  Analysis Updates
                </h4>
                {analysisUpdates.map((update, idx) => (
                  <AnalysisUpdateCard 
                    key={update.id || idx} 
                    update={update}
                      moduleColor={moduleConfigs.microsegmentation.color}
                    />
                ))}
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <AgentWorkflowLayout
        workflow={currentWorkflow}
        onWorkflowUpdate={updateWorkflow}
        agentName="Customer Planning"
        agentIcon={Users}
        agentColor={{ primary: '#60a5fa', light: '#93bbfc', dark: '#3b82f6' }}
        moduleConfigs={moduleConfigs}
        brandContext={brandContext}
        renderModuleVisualization={renderModuleVisualization}
        generateModuleResults={generateModuleResults}
        onGeminiModification={applyBackendModification}
        hideHeader={true}
      />
    </>
  );
}