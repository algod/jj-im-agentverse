// Microsegmentation Engine - Strategic HCP Prioritization using 4P Framework
// Module 5 of the Customer Planning Workflow

import { 
  HCP,
  HCPBarrierProfile,
  PHARMA_BARRIERS
} from '@/lib/types/pharma';
import { centralDataService } from '@/lib/services/central-data-service';
import { BarrierInferenceEngine } from './barrier-inference-engine';
import { PerformanceMetricsEngine, PerformanceSegment } from './performance-metrics-engine';
import { PotentialPredictionEngine, HCPOpportunityPrediction } from './potential-prediction-engine';
import { PreferenceMappingEngine, EnhancedPreferenceProfile } from './preference-mapping-engine';

// Configuration interfaces
export interface MicrosegmentationConfiguration {
  strategy: 'growth_focus' | 'efficiency_focus' | 'balanced' | 'custom';
  fourPWeights: {
    persona: number;      // 0-1, weight for barrier profile
    performance: number;  // 0-1, weight for historical performance
    potential: number;    // 0-1, weight for opportunity prediction
    preference: number;   // 0-1, weight for engagement preferences
  };
  segmentationMethod: 'kmeans' | 'hierarchical' | 'dbscan' | 'rule_based';
  numberOfSegments: number; // Target number of segments (3-7)
  prioritizationFactors: {
    opportunitySize: number;    // 0-1
    barrierResolvability: number; // 0-1
    engagementReadiness: number;  // 0-1
    resourceEfficiency: number;   // 0-1
  };
  constraints: {
    maxPriorityHCPs: number;      // Maximum HCPs to prioritize
    minSegmentSize: number;       // Minimum HCPs per segment
    budgetAllocation: number;     // Total budget in USD
    fieldCapacity: number;        // Field force capacity
  };
}

// Result interfaces
export interface HCPMicrosegment {
  hcpId: string;
  hcpName: string;
  segmentId: string;
  segmentName: string;
  fourPScores: {
    persona: number;      // 0-100
    performance: number;  // 0-100
    potential: number;    // 0-100
    preference: number;   // 0-100
    composite: number;    // 0-100, weighted average
  };
  priorityTier: 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Non-Priority';
  expectedROI: number;      // Expected return in USD
  resourceAllocation: {
    budget: number;         // USD allocated
    fieldTouches: number;   // Number of field visits
    digitalTouches: number; // Number of digital engagements
  };
  keyActions: string[];
  barriers: string[];       // Top barriers to address
}

export interface StrategicSegment {
  id: string;
  name: string;
  description: string;
  hcpCount: number;
  avgFourPScores: {
    persona: number;
    performance: number;
    potential: number;
    preference: number;
    composite: number;
  };
  characteristics: string[];
  targetedBarriers: string[];
  recommendedChannels: string[];
  expectedOutcomes: {
    revenueImpact: number;    // USD
    rxGrowth: number;         // Percentage
    marketShareGain: number;  // Percentage points
    timeToImpact: number;     // Months
  };
  resourceRequirements: {
    budget: number;
    fieldFTE: number;
    digitalResources: number;
  };
  hcpList: Array<{
    id: string;
    name: string;
    compositeScore: number;
    territory: string;
  }>;
}

export interface StrategyOption {
  name: string;
  description: string;
  prioritySegments: string[];
  totalHCPs: number;
  expectedImpact: {
    revenue: number;
    growth: string;
    roi: number;
    timeframe: number; // months
  };
  resourceAllocation: {
    budget: number;
    fieldPercentage: number;
    digitalPercentage: number;
  };
  pros: string[];
  cons: string[];
  recommendationScore: number; // 0-100
}

export interface MicrosegmentationResult {
  hcpSegments: HCPMicrosegment[];
  strategicSegments: StrategicSegment[];
  strategyOptions: StrategyOption[];
  recommendedStrategy: StrategyOption;
  fourPAnalysis: {
    correlations: Record<string, number>; // Correlation between P's
    dominantFactor: string;
    balanceScore: number; // 0-100, how balanced the 4Ps are
  };
  segmentDistribution: Array<{
    name: string;
    value: number;
    percentage: number;
  }>;
  configuration: MicrosegmentationConfiguration;
  analysisConfidence: number;
  insights: string[];
}

export class MicrosegmentationEngine {
  private static instance: MicrosegmentationEngine;
  private readonly TOTAL_HCP_UNIVERSE = 2847;
  
  // Default configuration
  private defaultConfig: MicrosegmentationConfiguration = {
    strategy: 'balanced',
    fourPWeights: {
      persona: 0.25,
      performance: 0.25,
      potential: 0.25,
      preference: 0.25
    },
    segmentationMethod: 'kmeans',
    numberOfSegments: 5,
    prioritizationFactors: {
      opportunitySize: 0.35,
      barrierResolvability: 0.25,
      engagementReadiness: 0.25,
      resourceEfficiency: 0.15
    },
    constraints: {
      maxPriorityHCPs: 650,
      minSegmentSize: 50,
      budgetAllocation: 15000000, // $15M
      fieldCapacity: 100 // 100 reps
    }
  };

  // Strategy presets
  private strategyPresets: Record<string, Partial<MicrosegmentationConfiguration>> = {
    growth_focus: {
      fourPWeights: {
        persona: 0.20,
        performance: 0.15,
        potential: 0.45,
        preference: 0.20
      },
      prioritizationFactors: {
        opportunitySize: 0.50,
        barrierResolvability: 0.20,
        engagementReadiness: 0.20,
        resourceEfficiency: 0.10
      }
    },
    efficiency_focus: {
      fourPWeights: {
        persona: 0.20,
        performance: 0.35,
        potential: 0.20,
        preference: 0.25
      },
      prioritizationFactors: {
        opportunitySize: 0.20,
        barrierResolvability: 0.25,
        engagementReadiness: 0.30,
        resourceEfficiency: 0.25
      }
    },
    balanced: {
      fourPWeights: {
        persona: 0.25,
        performance: 0.25,
        potential: 0.25,
        preference: 0.25
      },
      prioritizationFactors: {
        opportunitySize: 0.35,
        barrierResolvability: 0.25,
        engagementReadiness: 0.25,
        resourceEfficiency: 0.15
      }
    }
  };

  private constructor() {}

  static getInstance(): MicrosegmentationEngine {
    if (!this.instance) {
      this.instance = new MicrosegmentationEngine();
    }
    return this.instance;
  }

  /**
   * Main microsegmentation analysis function
   */
  async analyzeMicrosegmentation(
    config?: Partial<MicrosegmentationConfiguration>,
    hcpIds?: string[]
  ): Promise<MicrosegmentationResult> {
    // Apply strategy preset if specified
    let analysisConfig = { ...this.defaultConfig };
    if (config?.strategy && this.strategyPresets[config.strategy]) {
      analysisConfig = { ...analysisConfig, ...this.strategyPresets[config.strategy] };
    }
    analysisConfig = { ...analysisConfig, ...config };
    
    // Get HCP data
    const masterHcpList = hcpIds 
      ? await centralDataService.getHCPsByIds(hcpIds)
      : await centralDataService.getMasterHCPList();
    
    // Convert HCPMasterRecord to HCP format for compatibility
    const hcpList: HCP[] = masterHcpList.map(master => ({
      id: master.id,
      name: master.name,
      npi: master.npi,
      specialty: master.specialty,
      territory: master.territory,
      region: master.region,
      tier: (master.tier as 'A' | 'B' | 'C' | 'D') || 'B', // Cast to proper type with fallback
      segment: master.segment || '',
      degree: 'MD', // Default value
      address: {
        street: '123 Medical Center Dr',
        city: 'Healthcare City',
        state: 'HC',
        zip: '12345'
      },
      practice: {
        name: `${master.name} Practice`,
        type: 'Private Practice' as const, // Use as const for literal type
        size: 'Medium' as const // Use as const for literal type
      },
      decile: 5 // Default middle decile
    }));
    
    // Get 4P data from all modules
    const fourPData = await this.collectFourPData(hcpList);
    
    // Calculate composite scores for each HCP
    const hcpSegments = this.calculateHCPSegments(
      hcpList,
      fourPData,
      analysisConfig
    );
    
    // Create strategic segments
    const strategicSegments = this.createStrategicSegments(
      hcpSegments,
      analysisConfig
    );
    
    // Generate strategy options
    const strategyOptions = this.generateStrategyOptions(
      strategicSegments,
      analysisConfig
    );
    
    // Select recommended strategy
    const recommendedStrategy = this.selectRecommendedStrategy(
      strategyOptions,
      analysisConfig
    );
    
    // Analyze 4P balance and correlations
    const fourPAnalysis = this.analyzeFourPBalance(hcpSegments);
    
    // Calculate segment distribution
    const segmentDistribution = this.calculateSegmentDistribution(strategicSegments);
    
    // Generate insights
    const insights = this.generateInsights(
      strategicSegments,
      strategyOptions,
      fourPAnalysis,
      analysisConfig
    );
    
    // Calculate confidence
    const analysisConfidence = this.calculateConfidence(
      hcpSegments,
      strategicSegments,
      analysisConfig
    );
    
    return {
      hcpSegments,
      strategicSegments,
      strategyOptions,
      recommendedStrategy,
      fourPAnalysis,
      segmentDistribution,
      configuration: analysisConfig,
      analysisConfidence,
      insights
    };
  }

  /**
   * Collect 4P data from all modules
   */
  private async collectFourPData(hcpList: HCP[]): Promise<any> {
    // Get Persona data (Module 1) - Collect barrier data for all HCPs
    const barrierEngine = new BarrierInferenceEngine();
    
    // Create mock data for barrier analysis (in real implementation, this would come from data service)
    const mockPrescribingData: any[] = [];
    const mockPatientMix: any = {
      hcpId: '',
      totalPatients: 100,
      newPatients: 20,
      continuingPatients: 80,
      switchedPatients: 5,
      lostPatients: 3
    };
    const mockEngagements: any[] = [];
    
    const barrierAnalysis = await Promise.all(
      hcpList.map(hcp => barrierEngine.inferBarriers(
        hcp, 
        mockPrescribingData, 
        { ...mockPatientMix, hcpId: hcp.id },
        mockEngagements
      ))
    );
    
    // Get Performance data (Module 2)
    const performanceEngine = PerformanceMetricsEngine.getInstance();
    const performanceAnalysis = await performanceEngine.analyzePerformance();
    
    // Get Potential data (Module 3)
    const potentialEngine = PotentialPredictionEngine.getInstance();
    const potentialAnalysis = await potentialEngine.analyzePotential();
    
    // Get Preference data (Module 4)
    const preferenceEngine = PreferenceMappingEngine.getInstance();
    const preferenceAnalysis = await preferenceEngine.analyzePreferences();
    
    return {
      barriers: barrierAnalysis, // barrierAnalysis is already an array of HCPBarrierProfile
      performance: performanceAnalysis,
      potential: potentialAnalysis.predictions,
      preferences: preferenceAnalysis.profiles
    };
  }

  /**
   * Calculate HCP segments with 4P scores
   */
  private calculateHCPSegments(
    hcpList: HCP[],
    fourPData: any,
    config: MicrosegmentationConfiguration
  ): HCPMicrosegment[] {
    const segments: HCPMicrosegment[] = [];
    
    for (const hcp of hcpList) {
      // Get 4P scores for this HCP
      const personaScore = this.calculatePersonaScore(hcp.id, fourPData.barriers);
      const performanceScore = this.calculatePerformanceScore(hcp.id, fourPData.performance);
      const potentialScore = this.calculatePotentialScore(hcp.id, fourPData.potential);
      const preferenceScore = this.calculatePreferenceScore(hcp.id, fourPData.preferences);
      
      // Calculate composite score
      const compositeScore = 
        personaScore * config.fourPWeights.persona +
        performanceScore * config.fourPWeights.performance +
        potentialScore * config.fourPWeights.potential +
        preferenceScore * config.fourPWeights.preference;
      
      // Determine segment and priority tier
      const segmentInfo = this.determineSegment(compositeScore, personaScore, performanceScore, potentialScore, preferenceScore);
      const priorityTier = this.determinePriorityTier(compositeScore);
      
      // Calculate expected ROI
      const expectedROI = this.calculateExpectedROI(
        compositeScore,
        potentialScore,
        performanceScore
      );
      
      // Determine resource allocation
      const resourceAllocation = this.calculateResourceAllocation(
        priorityTier,
        compositeScore,
        config
      );
      
      // Generate key actions
      const keyActions = this.generateKeyActions(
        segmentInfo.name,
        fourPData.barriers.find((b: any) => b.hcpId === hcp.id),
        fourPData.preferences.find((p: any) => p.hcpId === hcp.id)
      );
      
      // Get top barriers
      const barrierProfile = fourPData.barriers.find((b: any) => b.hcpId === hcp.id);
      const barriers = barrierProfile?.barriers.slice(0, 2).map((b: any) => b.barrierId) || [];
      
      segments.push({
        hcpId: hcp.id,
        hcpName: hcp.name,
        segmentId: segmentInfo.id,
        segmentName: segmentInfo.name,
        fourPScores: {
          persona: personaScore,
          performance: performanceScore,
          potential: potentialScore,
          preference: preferenceScore,
          composite: Math.round(compositeScore)
        },
        priorityTier,
        expectedROI,
        resourceAllocation,
        keyActions,
        barriers
      });
    }
    
    return segments;
  }

  /**
   * Calculate Persona score from barrier data
   */
  private calculatePersonaScore(hcpId: string, barrierProfiles: any[]): number {
    const profile = barrierProfiles.find((p: any) => p.hcpId === hcpId);
    if (!profile) return 50;
    
    // Score based on barrier resolvability and severity
    const resolvableBarriers = ['B001', 'B002', 'B004']; // More resolvable barriers
    const totalSeverity = profile.barriers.reduce((sum: number, b: any) => sum + b.severity, 0);
    const resolvableSeverity = profile.barriers
      .filter((b: any) => resolvableBarriers.includes(b.barrierId))
      .reduce((sum: number, b: any) => sum + b.severity, 0);
    
    // Higher score for more resolvable barriers
    const resolvabilityScore = totalSeverity > 0 ? (resolvableSeverity / totalSeverity) * 100 : 50;
    
    // Adjust for barrier count (fewer barriers = higher score)
    const barrierCountPenalty = Math.max(0, 100 - (profile.barriers.length * 10));
    
    return Math.round((resolvabilityScore * 0.7 + barrierCountPenalty * 0.3));
  }

  /**
   * Calculate Performance score
   */
  private calculatePerformanceScore(hcpId: string, performanceData: any): number {
    // Find HCP in performance segments
    for (const segment of performanceData.segments) {
      const hcp = segment.topHCPs?.find((h: any) => h.id === hcpId);
      if (hcp) {
        return hcp.score;
      }
    }
    
    // Estimate based on segment averages
    if (performanceData.segments[0]?.avgScore) {
      return performanceData.segments[1]?.avgScore || 65; // Growth Potential average
    }
    
    return 60;
  }

  /**
   * Calculate Potential score
   */
  private calculatePotentialScore(hcpId: string, potentialPredictions: any[]): number {
    const prediction = potentialPredictions.find((p: any) => p.hcpId === hcpId);
    if (!prediction) return 50;
    
    // Average of depth and breadth scores
    return Math.round((prediction.depthOpportunity.score + prediction.breadthOpportunity.score) / 2);
  }

  /**
   * Calculate Preference score
   */
  private calculatePreferenceScore(hcpId: string, preferenceProfiles: any[]): number {
    const profile = preferenceProfiles.find((p: any) => p.hcpId === hcpId);
    if (!profile) return 50;
    
    // Use engagement score as preference score
    return profile.engagementScore;
  }

  /**
   * Determine segment based on 4P scores
   */
  private determineSegment(
    compositeScore: number,
    persona: number,
    performance: number,
    potential: number,
    preference: number
  ): { id: string; name: string } {
    // Rule-based segmentation
    if (compositeScore >= 80) {
      return { id: 'champions', name: 'Champions' };
    } else if (potential > 75 && performance < 60) {
      return { id: 'growers', name: 'Growers' };
    } else if (performance > 70 && potential < 60) {
      return { id: 'maintainers', name: 'Maintainers' };
    } else if (persona > 70 && preference > 60) {
      return { id: 'converters', name: 'Converters' };
    } else if (compositeScore < 40) {
      return { id: 'defenders', name: 'Defenders' };
    } else {
      return { id: 'developers', name: 'Developers' };
    }
  }

  /**
   * Determine priority tier
   */
  private determinePriorityTier(compositeScore: number): 'Tier 1' | 'Tier 2' | 'Tier 3' | 'Non-Priority' {
    if (compositeScore >= 75) return 'Tier 1';
    if (compositeScore >= 60) return 'Tier 2';
    if (compositeScore >= 45) return 'Tier 3';
    return 'Non-Priority';
  }

  /**
   * Calculate expected ROI
   */
  private calculateExpectedROI(
    compositeScore: number,
    potentialScore: number,
    performanceScore: number
  ): number {
    // Base ROI on composite score
    const baseROI = compositeScore * 1000; // $1000 per point
    
    // Adjust for potential
    const potentialMultiplier = 1 + (potentialScore / 100) * 0.5;
    
    // Adjust for current performance (higher performance = easier to maintain)
    const performanceMultiplier = 1 + (performanceScore / 100) * 0.3;
    
    return Math.round(baseROI * potentialMultiplier * performanceMultiplier);
  }

  /**
   * Calculate resource allocation
   */
  private calculateResourceAllocation(
    tier: string,
    compositeScore: number,
    config: MicrosegmentationConfiguration
  ): any {
    const tierAllocations = {
      'Tier 1': { budget: 50000, field: 12, digital: 24 },
      'Tier 2': { budget: 25000, field: 6, digital: 18 },
      'Tier 3': { budget: 10000, field: 3, digital: 12 },
      'Non-Priority': { budget: 2000, field: 1, digital: 6 }
    };
    
    const base = tierAllocations[tier as keyof typeof tierAllocations];
    
    // Adjust based on composite score
    const scoreMultiplier = compositeScore / 100;
    
    return {
      budget: Math.round(base.budget * scoreMultiplier),
      fieldTouches: Math.round(base.field * scoreMultiplier),
      digitalTouches: Math.round(base.digital * scoreMultiplier)
    };
  }

  /**
   * Generate key actions for HCP
   */
  private generateKeyActions(
    segmentName: string,
    barrierProfile: any,
    preferenceProfile: any
  ): string[] {
    const actions: string[] = [];
    
    // Segment-specific actions
    const segmentActions: Record<string, string[]> = {
      'Champions': [
        'Maintain high-touch engagement',
        'Leverage as peer influencers',
        'Provide exclusive access to new data'
      ],
      'Growers': [
        'Increase engagement frequency',
        'Focus on barrier resolution',
        'Provide targeted education'
      ],
      'Converters': [
        'Address specific barriers',
        'Customize engagement approach',
        'Build trust through consistency'
      ],
      'Maintainers': [
        'Sustain current engagement level',
        'Prevent competitive erosion',
        'Recognize loyalty'
      ],
      'Defenders': [
        'Protect current position',
        'Minimal resource allocation',
        'Monitor for changes'
      ],
      'Developers': [
        'Assess potential for growth',
        'Test engagement strategies',
        'Build relationships'
      ]
    };
    
    actions.push(...(segmentActions[segmentName] || []));
    
    // Barrier-specific actions
    if (barrierProfile?.primaryBarrier) {
      const barrierActionMap: Record<string, string> = {
        'B001': 'Facilitate referral pathway connections',
        'B002': 'Provide side effect management resources',
        'B003': 'Support with insurance navigation',
        'B004': 'Build case for formulary inclusion',
        'B005': 'Offer diagnostic tool training'
      };
      
      const barrierAction = barrierActionMap[barrierProfile.primaryBarrier];
      if (barrierAction) actions.push(barrierAction);
    }
    
    // Preference-specific actions
    if (preferenceProfile?.channelPreferences?.[0]) {
      const topChannel = preferenceProfile.channelPreferences[0];
      actions.push(`Prioritize ${topChannel.channel} engagement`);
    }
    
    return actions.slice(0, 4); // Return top 4 actions
  }

  /**
   * Create strategic segments
   */
  private createStrategicSegments(
    hcpSegments: HCPMicrosegment[],
    config: MicrosegmentationConfiguration
  ): StrategicSegment[] {
    const segmentGroups: Record<string, HCPMicrosegment[]> = {};
    
    // Group HCPs by segment
    for (const hcp of hcpSegments) {
      if (!segmentGroups[hcp.segmentName]) {
        segmentGroups[hcp.segmentName] = [];
      }
      segmentGroups[hcp.segmentName].push(hcp);
    }
    
    // Create strategic segments
    const strategicSegments: StrategicSegment[] = [];
    
    for (const [segmentName, hcps] of Object.entries(segmentGroups)) {
      if (hcps.length < config.constraints.minSegmentSize) continue;
      
      // Calculate averages
      const avgScores = {
        persona: hcps.reduce((sum, h) => sum + h.fourPScores.persona, 0) / hcps.length,
        performance: hcps.reduce((sum, h) => sum + h.fourPScores.performance, 0) / hcps.length,
        potential: hcps.reduce((sum, h) => sum + h.fourPScores.potential, 0) / hcps.length,
        preference: hcps.reduce((sum, h) => sum + h.fourPScores.preference, 0) / hcps.length,
        composite: hcps.reduce((sum, h) => sum + h.fourPScores.composite, 0) / hcps.length
      };
      
      // Determine characteristics
      const characteristics = this.determineSegmentCharacteristics(segmentName, avgScores);
      
      // Identify targeted barriers
      const barrierCounts: Record<string, number> = {};
      hcps.forEach(h => {
        h.barriers.forEach(b => {
          barrierCounts[b] = (barrierCounts[b] || 0) + 1;
        });
      });
      const targetedBarriers = Object.entries(barrierCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([barrier]) => barrier);
      
      // Recommended channels (simplified)
      const recommendedChannels = this.determineRecommendedChannels(segmentName, avgScores);
      
      // Calculate expected outcomes
      const expectedOutcomes = this.calculateExpectedOutcomes(hcps, avgScores);
      
      // Calculate resource requirements
      const resourceRequirements = {
        budget: hcps.reduce((sum, h) => sum + h.resourceAllocation.budget, 0),
        fieldFTE: Math.round(hcps.reduce((sum, h) => sum + h.resourceAllocation.fieldTouches, 0) / 240), // 240 touches per FTE
        digitalResources: hcps.reduce((sum, h) => sum + h.resourceAllocation.digitalTouches, 0)
      };
      
      // Get top HCPs
      const topHCPs = hcps
        .sort((a, b) => b.fourPScores.composite - a.fourPScores.composite)
        .slice(0, 10)
        .map(h => ({
          id: h.hcpId,
          name: h.hcpName,
          compositeScore: h.fourPScores.composite,
          territory: 'North' // Simplified
        }));
      
      strategicSegments.push({
        id: segmentName.toLowerCase().replace(' ', '_'),
        name: segmentName,
        description: this.getSegmentDescription(segmentName),
        hcpCount: hcps.length,
        avgFourPScores: avgScores,
        characteristics,
        targetedBarriers,
        recommendedChannels,
        expectedOutcomes,
        resourceRequirements,
        hcpList: topHCPs
      });
    }
    
    return strategicSegments.sort((a, b) => b.avgFourPScores.composite - a.avgFourPScores.composite);
  }

  /**
   * Get segment description
   */
  private getSegmentDescription(segmentName: string): string {
    const descriptions: Record<string, string> = {
      'Champions': 'High-performing HCPs with strong potential and engagement',
      'Growers': 'High potential HCPs requiring increased investment',
      'Converters': 'HCPs with resolvable barriers ready for behavior change',
      'Maintainers': 'Established prescribers requiring retention focus',
      'Defenders': 'At-risk HCPs requiring protective strategies',
      'Developers': 'Emerging HCPs with development potential'
    };
    
    return descriptions[segmentName] || 'Strategic segment for targeted engagement';
  }

  /**
   * Determine segment characteristics
   */
  private determineSegmentCharacteristics(segmentName: string, avgScores: any): string[] {
    const characteristics: string[] = [];
    
    // Score-based characteristics
    if (avgScores.persona > 70) characteristics.push('Low barrier complexity');
    if (avgScores.performance > 70) characteristics.push('Strong historical performance');
    if (avgScores.potential > 70) characteristics.push('High growth opportunity');
    if (avgScores.preference > 70) characteristics.push('High engagement readiness');
    
    // Segment-specific characteristics
    const segmentChars: Record<string, string[]> = {
      'Champions': ['Market leaders', 'Brand advocates', 'Influence peers'],
      'Growers': ['Untapped potential', 'Increasing adoption', 'Responsive to engagement'],
      'Converters': ['Ready for change', 'Barrier resolution needed', 'Quick wins possible'],
      'Maintainers': ['Stable prescribers', 'Risk of erosion', 'Efficiency focus'],
      'Defenders': ['Competitive threat', 'Resource constraints', 'Selective engagement'],
      'Developers': ['Early stage', 'Relationship building', 'Long-term investment']
    };
    
    characteristics.push(...(segmentChars[segmentName] || []));
    
    return characteristics.slice(0, 5);
  }

  /**
   * Determine recommended channels for segment
   */
  private determineRecommendedChannels(segmentName: string, avgScores: any): string[] {
    const channels: string[] = [];
    
    // Score-based recommendations
    if (avgScores.preference > 70) {
      channels.push('Field', 'Virtual'); // High engagement = high-touch
    } else if (avgScores.preference > 50) {
      channels.push('Email', 'Digital'); // Medium engagement = efficient channels
    } else {
      channels.push('Web', 'Email'); // Low engagement = self-service
    }
    
    // Segment-specific channels
    if (segmentName === 'Champions') {
      channels.push('Conference', 'Peer Programs');
    } else if (segmentName === 'Growers') {
      channels.push('Field', 'Virtual Education');
    }
    
    return [...new Set(channels)].slice(0, 3);
  }

  /**
   * Calculate expected outcomes for segment
   */
  private calculateExpectedOutcomes(hcps: HCPMicrosegment[], avgScores: any): any {
    const totalROI = hcps.reduce((sum, h) => sum + h.expectedROI, 0);
    
    return {
      revenueImpact: totalROI,
      rxGrowth: Math.round(avgScores.potential * 0.5), // Potential drives growth
      marketShareGain: Math.round(avgScores.composite * 0.1), // Overall strength drives share
      timeToImpact: Math.round(12 - avgScores.preference * 0.1) // Engagement readiness reduces time
    };
  }

  /**
   * Generate strategy options
   */
  private generateStrategyOptions(
    segments: StrategicSegment[],
    config: MicrosegmentationConfiguration
  ): StrategyOption[] {
    const options: StrategyOption[] = [];
    
    // Growth Focus Strategy
    const growthSegments = segments.filter(s => 
      s.name === 'Champions' || s.name === 'Growers' || s.name === 'Converters'
    );
    
    if (growthSegments.length > 0) {
      const growthHCPs = growthSegments.reduce((sum, s) => sum + s.hcpCount, 0);
      const growthRevenue = growthSegments.reduce((sum, s) => sum + s.expectedOutcomes.revenueImpact, 0);
      
      options.push({
        name: 'Growth Focus',
        description: 'Prioritize high-potential HCPs for maximum growth',
        prioritySegments: growthSegments.map(s => s.name),
        totalHCPs: growthHCPs,
        expectedImpact: {
          revenue: growthRevenue,
          growth: '+45%',
          roi: 3.2,
          timeframe: 9
        },
        resourceAllocation: {
          budget: config.constraints.budgetAllocation * 0.7,
          fieldPercentage: 60,
          digitalPercentage: 40
        },
        pros: [
          'Maximum revenue potential',
          'Faster market share gains',
          'Clear success metrics'
        ],
        cons: [
          'Higher resource requirements',
          'Risk concentration',
          'May neglect loyal base'
        ],
        recommendationScore: 85
      });
    }
    
    // Efficiency Focus Strategy
    const efficiencySegments = segments.filter(s => 
      s.name === 'Champions' || s.name === 'Maintainers' || s.name === 'Defenders'
    );
    
    if (efficiencySegments.length > 0) {
      const efficiencyHCPs = efficiencySegments.reduce((sum, s) => sum + s.hcpCount, 0);
      const efficiencyRevenue = efficiencySegments.reduce((sum, s) => sum + s.expectedOutcomes.revenueImpact, 0);
      
      options.push({
        name: 'Efficiency Focus',
        description: 'Optimize ROI with established prescribers',
        prioritySegments: efficiencySegments.map(s => s.name),
        totalHCPs: efficiencyHCPs,
        expectedImpact: {
          revenue: efficiencyRevenue,
          growth: '+32%',
          roi: 4.1,
          timeframe: 6
        },
        resourceAllocation: {
          budget: config.constraints.budgetAllocation * 0.5,
          fieldPercentage: 40,
          digitalPercentage: 60
        },
        pros: [
          'Higher ROI',
          'Lower risk',
          'Faster results'
        ],
        cons: [
          'Limited growth potential',
          'May miss opportunities',
          'Competitive vulnerability'
        ],
        recommendationScore: 75
      });
    }
    
    // Balanced Approach
    const balancedHCPs = segments.reduce((sum, s) => sum + s.hcpCount, 0);
    const balancedRevenue = segments.reduce((sum, s) => sum + s.expectedOutcomes.revenueImpact, 0);
    
    options.push({
      name: 'Balanced Approach',
      description: 'Diversified strategy across all segments',
      prioritySegments: segments.map(s => s.name),
      totalHCPs: Math.min(balancedHCPs, config.constraints.maxPriorityHCPs),
      expectedImpact: {
        revenue: balancedRevenue * 0.8, // Adjust for resource constraints
        growth: '+28%',
        roi: 3.5,
        timeframe: 12
      },
      resourceAllocation: {
        budget: config.constraints.budgetAllocation,
        fieldPercentage: 50,
        digitalPercentage: 50
      },
      pros: [
        'Risk diversification',
        'Comprehensive coverage',
        'Sustainable growth'
      ],
      cons: [
        'Resource dilution',
        'Complex execution',
        'Slower results'
      ],
      recommendationScore: 80
    });
    
    return options;
  }

  /**
   * Select recommended strategy
   */
  private selectRecommendedStrategy(
    options: StrategyOption[],
    config: MicrosegmentationConfiguration
  ): StrategyOption {
    // If custom strategy, return the matching option
    if (config.strategy === 'custom') {
      return options[0]; // Return first option for custom
    }
    
    // Find matching strategy
    const strategyMap: Record<string, string> = {
      'growth_focus': 'Growth Focus',
      'efficiency_focus': 'Efficiency Focus',
      'balanced': 'Balanced Approach'
    };
    
    const targetStrategy = strategyMap[config.strategy];
    const recommended = options.find(o => o.name === targetStrategy);
    
    // Return best scoring option if no match
    return recommended || options.sort((a, b) => b.recommendationScore - a.recommendationScore)[0];
  }

  /**
   * Analyze 4P balance and correlations
   */
  private analyzeFourPBalance(hcpSegments: HCPMicrosegment[]): any {
    // Calculate correlations between P's
    const correlations: Record<string, number> = {};
    
    // Simplified correlation calculation
    const personas = hcpSegments.map(h => h.fourPScores.persona);
    const performances = hcpSegments.map(h => h.fourPScores.performance);
    const potentials = hcpSegments.map(h => h.fourPScores.potential);
    const preferences = hcpSegments.map(h => h.fourPScores.preference);
    
    correlations['persona_performance'] = this.calculateCorrelation(personas, performances);
    correlations['persona_potential'] = this.calculateCorrelation(personas, potentials);
    correlations['performance_potential'] = this.calculateCorrelation(performances, potentials);
    correlations['preference_potential'] = this.calculateCorrelation(preferences, potentials);
    
    // Determine dominant factor
    const avgScores = {
      persona: personas.reduce((a, b) => a + b, 0) / personas.length,
      performance: performances.reduce((a, b) => a + b, 0) / performances.length,
      potential: potentials.reduce((a, b) => a + b, 0) / potentials.length,
      preference: preferences.reduce((a, b) => a + b, 0) / preferences.length
    };
    
    const dominantFactor = Object.entries(avgScores)
      .sort((a, b) => b[1] - a[1])[0][0];
    
    // Calculate balance score (lower variance = higher balance)
    const scores = Object.values(avgScores);
    const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
    const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
    const balanceScore = Math.max(0, 100 - variance);
    
    return {
      correlations,
      dominantFactor,
      balanceScore: Math.round(balanceScore)
    };
  }

  /**
   * Calculate correlation between two arrays
   */
  private calculateCorrelation(x: number[], y: number[]): number {
    const n = x.length;
    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
    const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);
    
    const correlation = (n * sumXY - sumX * sumY) / 
      Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));
    
    return Math.round(correlation * 100) / 100;
  }

  /**
   * Calculate segment distribution
   */
  private calculateSegmentDistribution(segments: StrategicSegment[]): any[] {
    const total = segments.reduce((sum, s) => sum + s.hcpCount, 0);
    
    return segments.map(s => ({
      name: s.name,
      value: s.hcpCount,
      percentage: Math.round((s.hcpCount / total) * 100)
    }));
  }

  /**
   * Generate insights
   */
  private generateInsights(
    segments: StrategicSegment[],
    strategyOptions: StrategyOption[],
    fourPAnalysis: any,
    config: MicrosegmentationConfiguration
  ): string[] {
    const insights: string[] = [];
    
    // Top segment insight
    const topSegment = segments[0];
    if (topSegment) {
      insights.push(
        `**${topSegment.hcpCount} ${topSegment.name}** represent highest value with ${Math.round(topSegment.avgFourPScores.composite)}% composite score`
      );
    }
    
    // Strategy recommendation
    const recommended = strategyOptions.sort((a, b) => b.recommendationScore - a.recommendationScore)[0];
    if (recommended) {
      insights.push(
        `**${recommended.name}** strategy recommended: ${recommended.totalHCPs} priority HCPs, ${recommended.expectedImpact.growth} growth potential`
      );
    }
    
    // 4P balance insight
    insights.push(
      `${fourPAnalysis.dominantFactor.charAt(0).toUpperCase() + fourPAnalysis.dominantFactor.slice(1)} is the dominant factor with ${fourPAnalysis.balanceScore}% 4P balance`
      );
    
    // Resource allocation insight
    const totalBudget = segments.reduce((sum, s) => sum + s.resourceRequirements.budget, 0);
    const budgetUtilization = (totalBudget / config.constraints.budgetAllocation) * 100;
    insights.push(
      `Resource allocation: $${(totalBudget / 1000000).toFixed(1)}M budget (${Math.round(budgetUtilization)}% utilization)`
    );
    
    // Barrier coverage insight
    const allBarriers = segments.flatMap(s => s.targetedBarriers);
    const uniqueBarriers = [...new Set(allBarriers)];
    insights.push(
      `Strategy addresses ${uniqueBarriers.length} of 5 primary barriers across segments`
    );
    
    return insights;
  }

  /**
   * Calculate analysis confidence
   */
  private calculateConfidence(
    hcpSegments: HCPMicrosegment[],
    segments: StrategicSegment[],
    config: MicrosegmentationConfiguration
  ): number {
    let confidence = 0.6; // Base confidence
    
    // Data completeness
    const avgComposite = hcpSegments.reduce((sum, h) => sum + h.fourPScores.composite, 0) / hcpSegments.length;
    if (avgComposite > 60) confidence += 0.1;
    
    // Segment quality
    const minSegmentSize = Math.min(...segments.map(s => s.hcpCount));
    if (minSegmentSize >= config.constraints.minSegmentSize) confidence += 0.1;
    
    // Strategy alignment
    if (config.strategy !== 'custom') confidence += 0.1;
    
    // 4P balance
    const balanceScore = this.analyzeFourPBalance(hcpSegments).balanceScore;
    if (balanceScore > 70) confidence += 0.1;
    
    return Math.min(0.95, confidence);
  }

  /**
   * Process queries about microsegmentation
   */
  async processQuery(
    query: string,
    currentAnalysis?: MicrosegmentationResult
  ): Promise<{
    response: string;
    requiresReanalysis: boolean;
    configChanges?: Partial<MicrosegmentationConfiguration>;
    action?: 'adjust_weights' | 'change_strategy' | 'filter' | 'explain';
  }> {
    const lowerQuery = query.toLowerCase();
    
    // Weight adjustment queries
    if (lowerQuery.includes('weight') && lowerQuery.includes('performance')) {
      return {
        response: 'Adjusting performance weight to 40% to prioritize historical performers. This will favor established prescribers.',
        requiresReanalysis: true,
        configChanges: {
          fourPWeights: {
            persona: 0.20,
            performance: 0.40,
            potential: 0.20,
            preference: 0.20
          }
        },
        action: 'adjust_weights'
      };
    }
    
    // Strategy change queries
    if (lowerQuery.includes('growth') && (lowerQuery.includes('focus') || lowerQuery.includes('strategy'))) {
      return {
        response: 'Switching to Growth Focus strategy. This will prioritize Champions, Growers, and Converters for maximum revenue growth (+45% expected).',
        requiresReanalysis: true,
        configChanges: {
          strategy: 'growth_focus'
        },
        action: 'change_strategy'
      };
    }
    
    if (lowerQuery.includes('efficiency') || lowerQuery.includes('roi')) {
      return {
        response: 'Switching to Efficiency Focus strategy. This optimizes ROI by focusing on established prescribers with lower resource requirements.',
        requiresReanalysis: true,
        configChanges: {
          strategy: 'efficiency_focus'
        },
        action: 'change_strategy'
      };
    }
    
    // Segment-specific queries
    if (lowerQuery.includes('champions') || lowerQuery.includes('top performer')) {
      if (!currentAnalysis) {
        return {
          response: 'Let me analyze the data to identify Champions segment.',
          requiresReanalysis: true,
          action: 'filter'
        };
      }
      
      const champions = currentAnalysis.strategicSegments.find(s => s.name === 'Champions');
      if (champions) {
        return {
          response: `**${champions.hcpCount} Champions** identified with ${Math.round(champions.avgFourPScores.composite)}% composite score. Expected revenue impact: $${(champions.expectedOutcomes.revenueImpact / 1000000).toFixed(1)}M`,
          requiresReanalysis: false,
          action: 'explain'
        };
      }
    }
    
    // Barrier resolution queries
    if (lowerQuery.includes('barrier') && lowerQuery.includes('focus')) {
      return {
        response: 'Adjusting weights to prioritize barrier resolvability (Persona factor). This will focus on HCPs with addressable barriers.',
        requiresReanalysis: true,
        configChanges: {
          fourPWeights: {
            persona: 0.40,
            performance: 0.20,
            potential: 0.20,
            preference: 0.20
          }
        },
        action: 'adjust_weights'
      };
    }
    
    // Resource constraint queries
    if (lowerQuery.includes('budget') || lowerQuery.includes('resource')) {
      if (!currentAnalysis) {
        return {
          response: 'Running analysis with current budget constraints.',
          requiresReanalysis: true,
          action: 'explain'
        };
      }
      
      const totalBudget = currentAnalysis.strategicSegments.reduce(
        (sum, s) => sum + s.resourceRequirements.budget, 0
      );
      
      return {
        response: `Current strategy requires $${(totalBudget / 1000000).toFixed(1)}M budget for ${currentAnalysis.recommendedStrategy.totalHCPs} priority HCPs. ROI: ${currentAnalysis.recommendedStrategy.expectedImpact.roi}x`,
        requiresReanalysis: false,
        action: 'explain'
      };
    }
    
    // 4P balance queries
    if (lowerQuery.includes('balance') || lowerQuery.includes('4p')) {
      if (!currentAnalysis) {
        return {
          response: 'Analyzing 4P factor balance and correlations.',
          requiresReanalysis: true,
          action: 'explain'
        };
      }
      
      const balance = currentAnalysis.fourPAnalysis;
      return {
        response: `4P Balance Score: ${balance.balanceScore}%. ${balance.dominantFactor} is dominant. Strongest correlation: Performance-Potential (${balance.correlations.performance_potential})`,
        requiresReanalysis: false,
        action: 'explain'
      };
    }
    
    // Number of segments query
    if (lowerQuery.includes('segments') && (lowerQuery.includes('more') || lowerQuery.includes('fewer'))) {
      const newCount = lowerQuery.includes('more') ? 7 : 3;
      return {
        response: `Adjusting to ${newCount} segments for ${newCount === 7 ? 'more granular' : 'simplified'} targeting.`,
        requiresReanalysis: true,
        configChanges: {
          numberOfSegments: newCount
        },
        action: 'adjust_weights'
      };
    }
    
    return {
      response: 'I can help you adjust 4P weights, change strategies (Growth/Efficiency/Balanced), analyze segments, or optimize resource allocation. What would you like to explore?',
      requiresReanalysis: false,
      action: 'explain'
    };
  }
}