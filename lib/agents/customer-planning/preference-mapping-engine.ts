// Preference Mapping Engine - Channel and Content Affinity Analysis
// Module 4 of the Customer Planning Workflow

import { 
  HCP, 
  Engagement,
  HCPBarrierProfile,
  PHARMA_BARRIERS
} from '@/lib/types/pharma';
import { centralDataService } from '@/lib/services/central-data-service';

// Configuration interfaces
export interface PreferenceConfiguration {
  analysisMethod: 'collaborative_filtering' | 'content_based' | 'hybrid';
  channelWeights: {
    field: number;      // 0-1
    email: number;      // 0-1
    virtual: number;    // 0-1
    web: number;        // 0-1
    digital: number;    // 0-1
    conference: number; // 0-1
  };
  contentWeights: {
    clinicalData: number;      // 0-1
    caseStudies: number;       // 0-1
    guidelines: number;        // 0-1
    patientResources: number;  // 0-1
    peerInsights: number;      // 0-1
  };
  engagementFactors: {
    recencyWeight: number;       // How much recent engagements matter
    frequencyWeight: number;     // How much frequency matters
    responseRateWeight: number;  // How much response rates matter
    barrierAlignmentWeight: number; // How much barrier-channel alignment matters
  };
  minEngagementThreshold: number; // Minimum engagements to consider
  lookbackMonths: number;          // How many months of history to analyze
}

// Result interfaces
export interface ChannelPreference {
  channel: string;
  score: number;           // 0-100
  confidence: number;      // 0-1
  historicalEngagements: number;
  responseRate: number;    // 0-1
  avgTimeToResponse: number; // hours
  barrierAlignment: number; // 0-100, how well channel addresses HCP barriers
}

export interface ContentPreference {
  contentType: string;
  affinityScore: number;  // 0-100
  engagementRate: number;  // 0-1
  shareRate: number;       // 0-1
  completionRate: number;  // 0-1
  topTopics: string[];
}

export interface HCPPreferenceProfile {
  hcpId: string;
  hcpName: string;
  channelPreferences: ChannelPreference[];
  contentPreferences: ContentPreference[];
  optimalFrequency: {
    touchesPerMonth: number;
    channelMix: Record<string, number>; // channel -> percentage
    sequencing: string[]; // optimal sequence of channels
  };
  engagementScore: number; // 0-100, overall engagement quality
  predictedResponseRate: number; // 0-1
  similarHCPs: Array<{
    hcpId: string;
    similarity: number; // 0-1
  }>;
  recommendations: string[];
}

export interface PreferenceSegment {
  name: string;
  description: string;
  hcpCount: number;
  dominantChannels: string[];
  dominantContent: string[];
  avgEngagementScore: number;
  characteristics: string[];
}

export interface PreferenceAnalysisResult {
  profiles: HCPPreferenceProfile[];
  segments: PreferenceSegment[];
  channelEffectiveness: Array<{
    channel: string;
    avgScore: number;
    hcpCoverage: number; // percentage of HCPs preferring this channel
    barrierCoverage: Record<string, number>; // barrier -> effectiveness
  }>;
  contentEffectiveness: Array<{
    contentType: string;
    avgAffinity: number;
    engagementRate: number;
    bestForBarriers: string[];
  }>;
  optimalMix: {
    channels: Record<string, number>; // channel -> percentage
    frequency: number; // touches per month
    sequencing: string[]; // recommended sequence
  };
  configuration: PreferenceConfiguration;
  analysisConfidence: number;
  insights: string[];
}

export class PreferenceMappingEngine {
  private static instance: PreferenceMappingEngine;
  private readonly TOTAL_HCP_UNIVERSE = 2847;
  
  // Default configuration
  private defaultConfig: PreferenceConfiguration = {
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
    lookbackMonths: 12
  };

  private constructor() {}

  static getInstance(): PreferenceMappingEngine {
    if (!this.instance) {
      this.instance = new PreferenceMappingEngine();
    }
    return this.instance;
  }

  /**
   * Main preference analysis function
   */
  async analyzePreferences(
    config?: Partial<PreferenceConfiguration>,
    hcpIds?: string[]
  ): Promise<PreferenceAnalysisResult> {
    const analysisConfig = { ...this.defaultConfig, ...config };
    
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
      tier: (master.tier as 'A' | 'B' | 'C' | 'D') || 'B',
      segment: master.segment || '',
      degree: 'MD',
      address: {
        street: '123 Medical Center Dr',
        city: 'Healthcare City',
        state: 'HC',
        zip: '12345'
      },
      practice: {
        name: `${master.name} Practice`,
        type: 'Private Practice' as const,
        size: 'Medium' as const
      },
      decile: 5
    }));
    
    // Get barrier profiles from Module 1
    const barrierProfileRecords = await centralDataService.getBarrierProfiles(
      hcpList.map(h => h.id)
    );
    
    // Convert BarrierProfileRecord to HCPBarrierProfile
    const barrierProfiles: HCPBarrierProfile[] = barrierProfileRecords.map((record, index) => ({
      hcpId: record.hcpId,
      hcpName: hcpList[index]?.name || 'Unknown HCP',
      analysisDate: record.analysisDate,
      barriers: record.barriers.map(b => ({
        ...b,
        name: PHARMA_BARRIERS.find(pb => pb.id === b.barrierId)?.name || b.barrierId,
        dataPoints: [],
        fieldConfirmed: false
      })),
      primaryBarrier: record.primaryBarrier,
      secondaryBarriers: record.secondaryBarriers,
      barrierCount: record.barrierCount,
      totalOpportunityIfResolved: 0, // Default value
      recommendedInterventions: [] // Default value
    }));
    
    // Get engagement history for each HCP
    const engagementPromises = hcpList.map(hcp => 
      this.getEngagementHistory(hcp.id, analysisConfig.lookbackMonths)
    );
    const engagementHistories = await Promise.all(engagementPromises);
    
    // Analyze preferences for each HCP
    const profiles: HCPPreferenceProfile[] = [];
    
    for (let i = 0; i < hcpList.length; i++) {
      const hcp = hcpList[i];
      const barrierProfile = barrierProfiles.find(bp => bp.hcpId === hcp.id);
      const engagementHistory = engagementHistories[i];
      
      const profile = await this.analyzeHCPPreferences(
        hcp,
        barrierProfile,
        engagementHistory,
        analysisConfig
      );
      
      profiles.push(profile);
    }
    
    // Find similar HCPs using collaborative filtering
    if (analysisConfig.analysisMethod !== 'content_based') {
      this.applyCollaborativeFiltering(profiles);
    }
    
    // Create preference segments
    const segments = this.createPreferenceSegments(profiles);
    
    // Calculate channel and content effectiveness
    const channelEffectiveness = this.calculateChannelEffectiveness(profiles, barrierProfiles);
    const contentEffectiveness = this.calculateContentEffectiveness(profiles);
    
    // Determine optimal mix
    const optimalMix = this.calculateOptimalMix(profiles, channelEffectiveness);
    
    // Generate insights
    const insights = this.generateInsights(profiles, segments, channelEffectiveness);
    
    // Calculate confidence
    const analysisConfidence = this.calculateConfidence(profiles, analysisConfig);
    
    return {
      profiles,
      segments,
      channelEffectiveness,
      contentEffectiveness,
      optimalMix,
      configuration: analysisConfig,
      analysisConfidence,
      insights
    };
  }

  /**
   * Get engagement history for an HCP
   */
  private async getEngagementHistory(hcpId: string, months: number): Promise<any> {
    // Simulate getting engagement history
    const channels = ['Field', 'Email', 'Virtual', 'Web', 'Digital', 'Conference'];
    const contentTypes = ['Clinical Data', 'Case Studies', 'Guidelines', 'Patient Resources', 'Peer Insights'];
    
    const history = [];
    const now = new Date();
    
    for (let i = 0; i < months * 4; i++) { // ~4 engagements per month
      const daysAgo = Math.floor(Math.random() * months * 30);
      const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
      
      history.push({
        date,
        channel: channels[Math.floor(Math.random() * channels.length)],
        contentType: contentTypes[Math.floor(Math.random() * contentTypes.length)],
        responded: Math.random() > 0.3,
        responseTime: Math.random() * 72, // hours
        engagementDuration: Math.random() * 30, // minutes
        shared: Math.random() > 0.7,
        completed: Math.random() > 0.5
      });
    }
    
    return history;
  }

  /**
   * Analyze preferences for a single HCP
   */
  private async analyzeHCPPreferences(
    hcp: HCP,
    barrierProfile: HCPBarrierProfile | undefined,
    engagementHistory: any[],
    config: PreferenceConfiguration
  ): Promise<HCPPreferenceProfile> {
    // Analyze channel preferences
    const channelPreferences = this.analyzeChannelPreferences(
      engagementHistory, 
      barrierProfile,
      config
    );
    
    // Analyze content preferences
    const contentPreferences = this.analyzeContentPreferences(
      engagementHistory,
      config
    );
    
    // Calculate optimal frequency
    const optimalFrequency = this.calculateOptimalFrequency(
      channelPreferences,
      engagementHistory
    );
    
    // Calculate engagement score
    const engagementScore = this.calculateEngagementScore(engagementHistory);
    
    // Predict response rate
    const predictedResponseRate = this.predictResponseRate(
      channelPreferences,
      engagementHistory
    );
    
    // Generate recommendations
    const recommendations = this.generateHCPRecommendations(
      channelPreferences,
      contentPreferences,
      barrierProfile
    );
    
    return {
      hcpId: hcp.id,
      hcpName: hcp.name,
      channelPreferences,
      contentPreferences,
      optimalFrequency,
      engagementScore,
      predictedResponseRate,
      similarHCPs: [], // Will be filled by collaborative filtering
      recommendations
    };
  }

  /**
   * Analyze channel preferences from engagement history
   */
  private analyzeChannelPreferences(
    history: any[],
    barrierProfile: HCPBarrierProfile | undefined,
    config: PreferenceConfiguration
  ): ChannelPreference[] {
    const channels = ['Field', 'Email', 'Virtual', 'Web', 'Digital', 'Conference'];
    const preferences: ChannelPreference[] = [];
    
    for (const channel of channels) {
      const channelEngagements = history.filter(e => e.channel === channel);
      
      if (channelEngagements.length < config.minEngagementThreshold) {
        // Not enough data, use baseline
        preferences.push({
          channel,
          score: 50,
          confidence: 0.3,
          historicalEngagements: channelEngagements.length,
          responseRate: 0.3,
          avgTimeToResponse: 24,
          barrierAlignment: 50
        });
        continue;
      }
      
      // Calculate metrics
      const responseRate = channelEngagements.filter(e => e.responded).length / channelEngagements.length;
      const avgResponseTime = channelEngagements
        .filter(e => e.responded)
        .reduce((sum, e) => sum + e.responseTime, 0) / channelEngagements.filter(e => e.responded).length || 24;
      
      // Calculate recency score
      const now = new Date();
      const recencyScore = channelEngagements.reduce((score, eng) => {
        const daysAgo = (now.getTime() - eng.date.getTime()) / (1000 * 60 * 60 * 24);
        return score + Math.exp(-daysAgo / 30); // Exponential decay
      }, 0) / channelEngagements.length;
      
      // Calculate barrier alignment
      const barrierAlignment = this.calculateBarrierChannelAlignment(channel, barrierProfile);
      
      // Calculate overall score
      const score = (
        responseRate * config.engagementFactors.responseRateWeight * 100 +
        recencyScore * config.engagementFactors.recencyWeight * 100 +
        (channelEngagements.length / history.length) * config.engagementFactors.frequencyWeight * 100 +
        barrierAlignment * config.engagementFactors.barrierAlignmentWeight
      );
      
      preferences.push({
        channel,
        score: Math.min(100, Math.round(score)),
        confidence: Math.min(1, channelEngagements.length / 10),
        historicalEngagements: channelEngagements.length,
        responseRate,
        avgTimeToResponse: avgResponseTime,
        barrierAlignment
      });
    }
    
    // Sort by score
    return preferences.sort((a, b) => b.score - a.score);
  }

  /**
   * Analyze content preferences from engagement history
   */
  private analyzeContentPreferences(
    history: any[],
    config: PreferenceConfiguration
  ): ContentPreference[] {
    const contentTypes = ['Clinical Data', 'Case Studies', 'Guidelines', 'Patient Resources', 'Peer Insights'];
    const preferences: ContentPreference[] = [];
    
    for (const contentType of contentTypes) {
      const contentEngagements = history.filter(e => e.contentType === contentType);
      
      if (contentEngagements.length === 0) {
        preferences.push({
          contentType,
          affinityScore: 40,
          engagementRate: 0.3,
          shareRate: 0.1,
          completionRate: 0.5,
          topTopics: []
        });
        continue;
      }
      
      const engagementRate = contentEngagements.filter(e => e.responded).length / contentEngagements.length;
      const shareRate = contentEngagements.filter(e => e.shared).length / contentEngagements.length;
      const completionRate = contentEngagements.filter(e => e.completed).length / contentEngagements.length;
      
      const affinityScore = (
        engagementRate * 40 +
        shareRate * 30 +
        completionRate * 30
      );
      
      preferences.push({
        contentType,
        affinityScore: Math.round(affinityScore),
        engagementRate,
        shareRate,
        completionRate,
        topTopics: this.generateTopTopics(contentType)
      });
    }
    
    return preferences.sort((a, b) => b.affinityScore - a.affinityScore);
  }

  /**
   * Calculate barrier-channel alignment
   */
  private calculateBarrierChannelAlignment(
    channel: string,
    barrierProfile: HCPBarrierProfile | undefined
  ): number {
    if (!barrierProfile || barrierProfile.barriers.length === 0) {
      return 50; // Neutral alignment
    }
    
    // Define channel effectiveness for each barrier
    const channelBarrierMap: Record<string, Record<string, number>> = {
      'Field': {
        'B001': 85, // Referral pathways - high touch
        'B002': 90, // Side effects - in-person discussion
        'B003': 70, // Insurance - can help navigate
        'B004': 80, // Formulary - relationship building
        'B005': 75  // Diagnostic - education
      },
      'Email': {
        'B001': 40, // Referral - limited
        'B002': 50, // Side effects - documentation
        'B003': 60, // Insurance - forms/info
        'B004': 45, // Formulary - updates
        'B005': 65  // Diagnostic - resources
      },
      'Virtual': {
        'B001': 70, // Referral - screen share
        'B002': 75, // Side effects - visual aids
        'B003': 65, // Insurance - walkthrough
        'B004': 70, // Formulary - presentation
        'B005': 80  // Diagnostic - demos
      },
      'Web': {
        'B001': 50, // Referral - self-service
        'B002': 60, // Side effects - resources
        'B003': 70, // Insurance - tools
        'B004': 55, // Formulary - info
        'B005': 70  // Diagnostic - training
      },
      'Digital': {
        'B001': 45, // Referral - limited
        'B002': 55, // Side effects - apps
        'B003': 65, // Insurance - portals
        'B004': 50, // Formulary - updates
        'B005': 75  // Diagnostic - interactive
      },
      'Conference': {
        'B001': 60, // Referral - networking
        'B002': 70, // Side effects - expert sessions
        'B003': 50, // Insurance - limited
        'B004': 65, // Formulary - peer discussion
        'B005': 85  // Diagnostic - workshops
      }
    };
    
    // Calculate weighted alignment based on barrier profile
    let totalAlignment = 0;
    let totalWeight = 0;
    
    for (const barrier of barrierProfile.barriers) {
      const effectiveness = channelBarrierMap[channel]?.[barrier.barrierId] || 50;
      const weight = barrier.impact; // Use impact as weight (already 0-1)
      totalAlignment += effectiveness * weight;
      totalWeight += weight;
    }
    
    return totalWeight > 0 ? Math.round(totalAlignment / totalWeight) : 50;
  }

  /**
   * Calculate optimal engagement frequency
   */
  private calculateOptimalFrequency(
    channelPreferences: ChannelPreference[],
    history: any[]
  ): any {
    // Analyze historical frequency patterns
    const monthlyEngagements = history.length / 12; // Assuming 12 months of history
    
    // Optimal is typically 2-3x current if under-engaged, 0.8x if over-engaged
    let optimalTouches = monthlyEngagements < 2 ? monthlyEngagements * 2.5 : monthlyEngagements * 0.8;
    optimalTouches = Math.max(1, Math.min(4, optimalTouches)); // Between 1-4 touches
    
    // Calculate channel mix based on preferences
    const totalScore = channelPreferences.reduce((sum, cp) => sum + cp.score, 0);
    const channelMix: Record<string, number> = {};
    
    for (const pref of channelPreferences) {
      channelMix[pref.channel] = Math.round((pref.score / totalScore) * 100);
    }
    
    // Determine optimal sequencing
    const sequencing = this.determineOptimalSequence(channelPreferences);
    
    return {
      touchesPerMonth: Math.round(optimalTouches * 10) / 10,
      channelMix,
      sequencing
    };
  }

  /**
   * Determine optimal channel sequence
   */
  private determineOptimalSequence(channelPreferences: ChannelPreference[]): string[] {
    // Start with highest preference, alternate with supporting channels
    const sequence: string[] = [];
    const topChannels = channelPreferences.slice(0, 3);
    
    // Pattern: Primary -> Support -> Primary -> Different Support
    if (topChannels.length >= 1) sequence.push(topChannels[0].channel);
    if (topChannels.length >= 2) sequence.push(topChannels[1].channel);
    if (topChannels.length >= 1) sequence.push(topChannels[0].channel);
    if (topChannels.length >= 3) sequence.push(topChannels[2].channel);
    
    return sequence;
  }

  /**
   * Calculate engagement score
   */
  private calculateEngagementScore(history: any[]): number {
    if (history.length === 0) return 0;
    
    const responseRate = history.filter(e => e.responded).length / history.length;
    const completionRate = history.filter(e => e.completed).length / history.length;
    const shareRate = history.filter(e => e.shared).length / history.length;
    
    return Math.round((responseRate * 40 + completionRate * 35 + shareRate * 25));
  }

  /**
   * Predict response rate
   */
  private predictResponseRate(
    channelPreferences: ChannelPreference[],
    history: any[]
  ): number {
    // Weight by channel preference scores
    let weightedResponseRate = 0;
    let totalWeight = 0;
    
    for (const pref of channelPreferences) {
      weightedResponseRate += pref.responseRate * pref.score;
      totalWeight += pref.score;
    }
    
    return totalWeight > 0 ? weightedResponseRate / totalWeight : 0.3;
  }

  /**
   * Generate HCP-specific recommendations
   */
  private generateHCPRecommendations(
    channelPreferences: ChannelPreference[],
    contentPreferences: ContentPreference[],
    barrierProfile: HCPBarrierProfile | undefined
  ): string[] {
    const recommendations: string[] = [];
    
    // Channel recommendations
    const topChannel = channelPreferences[0];
    if (topChannel.score > 70) {
      recommendations.push(`Prioritize ${topChannel.channel} engagement (${topChannel.score}% preference)`);
    }
    
    // Content recommendations
    const topContent = contentPreferences[0];
    if (topContent.affinityScore > 60) {
      recommendations.push(`Focus on ${topContent.contentType} content (${topContent.affinityScore}% affinity)`);
    }
    
    // Barrier-specific recommendations
    if (barrierProfile && barrierProfile.primaryBarrier) {
      const barrier = PHARMA_BARRIERS.find(b => b.id === barrierProfile.primaryBarrier);
      if (barrier) {
        recommendations.push(`Address ${barrier.name} through targeted engagement`);
      }
    }
    
    // Frequency recommendations
    const avgEngagements = channelPreferences.reduce((sum, cp) => sum + cp.historicalEngagements, 0);
    if (avgEngagements < 10) {
      recommendations.push('Increase engagement frequency to build stronger relationship');
    }
    
    return recommendations;
  }

  /**
   * Apply collaborative filtering to find similar HCPs
   */
  private applyCollaborativeFiltering(profiles: HCPPreferenceProfile[]): void {
    for (let i = 0; i < profiles.length; i++) {
      const profile = profiles[i];
      const similarities: Array<{ hcpId: string; similarity: number }> = [];
      
      for (let j = 0; j < profiles.length; j++) {
        if (i === j) continue;
        
        const otherProfile = profiles[j];
        const similarity = this.calculateProfileSimilarity(profile, otherProfile);
        
        if (similarity > 0.5) {
          similarities.push({
            hcpId: otherProfile.hcpId,
            similarity
          });
        }
      }
      
      // Keep top 5 similar HCPs
      profile.similarHCPs = similarities
        .sort((a, b) => b.similarity - a.similarity)
        .slice(0, 5);
    }
  }

  /**
   * Calculate similarity between two preference profiles
   */
  private calculateProfileSimilarity(
    profile1: HCPPreferenceProfile,
    profile2: HCPPreferenceProfile
  ): number {
    // Channel preference similarity (cosine similarity)
    let dotProduct = 0;
    let norm1 = 0;
    let norm2 = 0;
    
    for (let i = 0; i < profile1.channelPreferences.length; i++) {
      const score1 = profile1.channelPreferences[i].score;
      const score2 = profile2.channelPreferences[i].score;
      
      dotProduct += score1 * score2;
      norm1 += score1 * score1;
      norm2 += score2 * score2;
    }
    
    const channelSimilarity = dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    
    // Content preference similarity
    dotProduct = 0;
    norm1 = 0;
    norm2 = 0;
    
    for (let i = 0; i < profile1.contentPreferences.length; i++) {
      const score1 = profile1.contentPreferences[i].affinityScore;
      const score2 = profile2.contentPreferences[i].affinityScore;
      
      dotProduct += score1 * score2;
      norm1 += score1 * score1;
      norm2 += score2 * score2;
    }
    
    const contentSimilarity = dotProduct / (Math.sqrt(norm1) * Math.sqrt(norm2));
    
    // Weighted average
    return channelSimilarity * 0.6 + contentSimilarity * 0.4;
  }

  /**
   * Create preference-based segments
   */
  private createPreferenceSegments(profiles: HCPPreferenceProfile[]): PreferenceSegment[] {
    const segments: PreferenceSegment[] = [
      {
        name: 'Digital Natives',
        description: 'Prefer digital and web-based engagement',
        hcpCount: 0,
        dominantChannels: [],
        dominantContent: [],
        avgEngagementScore: 0,
        characteristics: []
      },
      {
        name: 'Traditional Engagers',
        description: 'Prefer field and conference interactions',
        hcpCount: 0,
        dominantChannels: [],
        dominantContent: [],
        avgEngagementScore: 0,
        characteristics: []
      },
      {
        name: 'Hybrid Adopters',
        description: 'Balanced preference across channels',
        hcpCount: 0,
        dominantChannels: [],
        dominantContent: [],
        avgEngagementScore: 0,
        characteristics: []
      },
      {
        name: 'Low Touch',
        description: 'Minimal engagement preference',
        hcpCount: 0,
        dominantChannels: [],
        dominantContent: [],
        avgEngagementScore: 0,
        characteristics: []
      }
    ];
    
    // Classify each HCP into segments
    for (const profile of profiles) {
      const topChannel = profile.channelPreferences[0];
      const engagementScore = profile.engagementScore;
      
      let segment: PreferenceSegment;
      
      if (engagementScore < 30) {
        segment = segments[3]; // Low Touch
      } else if (['Digital', 'Web', 'Email'].includes(topChannel.channel)) {
        segment = segments[0]; // Digital Natives
      } else if (['Field', 'Conference'].includes(topChannel.channel)) {
        segment = segments[1]; // Traditional Engagers
      } else {
        segment = segments[2]; // Hybrid Adopters
      }
      
      segment.hcpCount++;
      segment.avgEngagementScore += engagementScore;
      
      // Track dominant preferences
      if (!segment.dominantChannels.includes(topChannel.channel)) {
        segment.dominantChannels.push(topChannel.channel);
      }
      
      const topContent = profile.contentPreferences[0];
      if (!segment.dominantContent.includes(topContent.contentType)) {
        segment.dominantContent.push(topContent.contentType);
      }
    }
    
    // Calculate averages and characteristics
    for (const segment of segments) {
      if (segment.hcpCount > 0) {
        segment.avgEngagementScore = Math.round(segment.avgEngagementScore / segment.hcpCount);
        
        // Add characteristics
        if (segment.name === 'Digital Natives') {
          segment.characteristics = [
            'High digital engagement',
            'Prefer self-service resources',
            'Respond quickly to emails'
          ];
        } else if (segment.name === 'Traditional Engagers') {
          segment.characteristics = [
            'Value face-to-face interactions',
            'High conference attendance',
            'Relationship-driven'
          ];
        } else if (segment.name === 'Hybrid Adopters') {
          segment.characteristics = [
            'Flexible channel preferences',
            'Adapt to different formats',
            'Consistent engagement'
          ];
        } else {
          segment.characteristics = [
            'Limited availability',
            'Prefer concise communications',
            'Quality over quantity'
          ];
        }
      }
    }
    
    return segments.filter(s => s.hcpCount > 0);
  }

  /**
   * Calculate channel effectiveness across all HCPs
   */
  private calculateChannelEffectiveness(
    profiles: HCPPreferenceProfile[],
    barrierProfiles: HCPBarrierProfile[]
  ): any[] {
    const channels = ['Field', 'Email', 'Virtual', 'Web', 'Digital', 'Conference'];
    const effectiveness = [];
    
    for (const channel of channels) {
      const channelProfiles = profiles.map(p => 
        p.channelPreferences.find(cp => cp.channel === channel)
      ).filter(cp => cp !== undefined);
      
      const avgScore = channelProfiles.reduce((sum, cp) => sum + cp!.score, 0) / channelProfiles.length;
      const hcpCoverage = (channelProfiles.filter(cp => cp!.score > 60).length / profiles.length) * 100;
      
      // Calculate barrier coverage
      const barrierCoverage: Record<string, number> = {};
      for (const barrierId of Object.keys(PHARMA_BARRIERS)) {
        const relevantProfiles = profiles.filter(p => {
          const bp = barrierProfiles.find(b => b.hcpId === p.hcpId);
          return bp?.barriers.some(b => b.barrierId === barrierId);
        });
        
        if (relevantProfiles.length > 0) {
          const avgAlignment = relevantProfiles.reduce((sum, p) => {
            const cp = p.channelPreferences.find(c => c.channel === channel);
            return sum + (cp?.barrierAlignment || 0);
          }, 0) / relevantProfiles.length;
          
          barrierCoverage[barrierId] = Math.round(avgAlignment);
        }
      }
      
      effectiveness.push({
        channel,
        avgScore: Math.round(avgScore),
        hcpCoverage: Math.round(hcpCoverage),
        barrierCoverage
      });
    }
    
    return effectiveness.sort((a, b) => b.avgScore - a.avgScore);
  }

  /**
   * Calculate content effectiveness
   */
  private calculateContentEffectiveness(profiles: HCPPreferenceProfile[]): any[] {
    const contentTypes = ['Clinical Data', 'Case Studies', 'Guidelines', 'Patient Resources', 'Peer Insights'];
    const effectiveness = [];
    
    for (const contentType of contentTypes) {
      const contentProfiles = profiles.map(p => 
        p.contentPreferences.find(cp => cp.contentType === contentType)
      ).filter(cp => cp !== undefined);
      
      const avgAffinity = contentProfiles.reduce((sum, cp) => sum + cp!.affinityScore, 0) / contentProfiles.length;
      const avgEngagement = contentProfiles.reduce((sum, cp) => sum + cp!.engagementRate, 0) / contentProfiles.length;
      
      // Determine which barriers this content type is best for
      const bestForBarriers: string[] = [];
      if (contentType === 'Clinical Data') {
        bestForBarriers.push('B002', 'B005'); // Side effects, Diagnostics
      } else if (contentType === 'Guidelines') {
        bestForBarriers.push('B001', 'B004'); // Referral, Formulary
      } else if (contentType === 'Patient Resources') {
        bestForBarriers.push('B003'); // Insurance
      }
      
      effectiveness.push({
        contentType,
        avgAffinity: Math.round(avgAffinity),
        engagementRate: Math.round(avgEngagement * 100) / 100,
        bestForBarriers
      });
    }
    
    return effectiveness.sort((a, b) => b.avgAffinity - a.avgAffinity);
  }

  /**
   * Calculate optimal channel mix
   */
  private calculateOptimalMix(
    profiles: HCPPreferenceProfile[],
    channelEffectiveness: any[]
  ): any {
    // Average the optimal frequencies across all HCPs
    const avgTouches = profiles.reduce((sum, p) => sum + p.optimalFrequency.touchesPerMonth, 0) / profiles.length;
    
    // Weight channel mix by effectiveness
    const totalScore = channelEffectiveness.reduce((sum, ce) => sum + ce.avgScore, 0);
    const channelMix: Record<string, number> = {};
    
    for (const ce of channelEffectiveness) {
      channelMix[ce.channel] = Math.round((ce.avgScore / totalScore) * 100);
    }
    
    // Determine sequencing based on effectiveness
    const sequencing = channelEffectiveness
      .slice(0, 4)
      .map(ce => ce.channel);
    
    return {
      channels: channelMix,
      frequency: Math.round(avgTouches * 10) / 10,
      sequencing
    };
  }

  /**
   * Generate insights from preference analysis
   */
  private generateInsights(
    profiles: HCPPreferenceProfile[],
    segments: PreferenceSegment[],
    channelEffectiveness: any[]
  ): string[] {
    const insights: string[] = [];
    
    // Top channel insight
    const topChannel = channelEffectiveness[0];
    insights.push(
      `**${topChannel.channel}** is the most preferred channel with ${topChannel.avgScore}% average preference and ${topChannel.hcpCoverage}% HCP coverage`
    );
    
    // Segment insights
    const largestSegment = segments.sort((a, b) => b.hcpCount - a.hcpCount)[0];
    if (largestSegment) {
      const percentage = Math.round((largestSegment.hcpCount / this.TOTAL_HCP_UNIVERSE) * 100);
      insights.push(
        `**${largestSegment.hcpCount} HCPs** (${percentage}%) are "${largestSegment.name}" preferring ${largestSegment.dominantChannels.join(', ')}`
      );
    }
    
    // Engagement insight
    const avgEngagement = profiles.reduce((sum, p) => sum + p.engagementScore, 0) / profiles.length;
    insights.push(
      `Average engagement score is **${Math.round(avgEngagement)}%** with optimal frequency of **${Math.round(profiles[0].optimalFrequency.touchesPerMonth * 10) / 10} touches/month**`
    );
    
    // Content insight
    const topContents = profiles
      .map(p => p.contentPreferences[0])
      .reduce((acc, cp) => {
        acc[cp.contentType] = (acc[cp.contentType] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
    
    const mostPreferredContent = Object.entries(topContents)
      .sort((a, b) => b[1] - a[1])[0];
    
    if (mostPreferredContent) {
      insights.push(
        `**${mostPreferredContent[0]}** is the most preferred content type for ${Math.round((mostPreferredContent[1] / profiles.length) * 100)}% of HCPs`
      );
    }
    
    // Low engagement warning
    const lowEngagementCount = profiles.filter(p => p.engagementScore < 30).length;
    if (lowEngagementCount > profiles.length * 0.2) {
      insights.push(
        `⚠️ **${lowEngagementCount} HCPs** show low engagement (<30%) and may require alternative strategies`
      );
    }
    
    return insights;
  }

  /**
   * Calculate analysis confidence
   */
  private calculateConfidence(
    profiles: HCPPreferenceProfile[],
    config: PreferenceConfiguration
  ): number {
    // Base confidence on data completeness and quality
    let confidence = 0.5;
    
    // Add confidence for sufficient data
    const avgEngagements = profiles.reduce((sum, p) => 
      sum + p.channelPreferences.reduce((s, cp) => s + cp.historicalEngagements, 0), 0
    ) / profiles.length;
    
    if (avgEngagements > 20) confidence += 0.2;
    else if (avgEngagements > 10) confidence += 0.1;
    
    // Add confidence for method
    if (config.analysisMethod === 'hybrid') confidence += 0.15;
    else if (config.analysisMethod === 'collaborative_filtering') confidence += 0.1;
    
    // Add confidence for profile similarity (indicates patterns)
    const avgSimilarity = profiles.reduce((sum, p) => 
      sum + (p.similarHCPs[0]?.similarity || 0), 0
    ) / profiles.length;
    
    if (avgSimilarity > 0.7) confidence += 0.15;
    else if (avgSimilarity > 0.5) confidence += 0.1;
    
    return Math.min(0.95, confidence);
  }

  /**
   * Generate top topics for content type
   */
  private generateTopTopics(contentType: string): string[] {
    const topicsMap: Record<string, string[]> = {
      'Clinical Data': ['Efficacy Results', 'Safety Profile', 'MOA Studies', 'Real-World Evidence'],
      'Case Studies': ['Treatment Success', 'Patient Journey', 'Best Practices', 'Outcome Analysis'],
      'Guidelines': ['Treatment Protocols', 'Dosing Recommendations', 'Monitoring Requirements', 'Compliance Standards'],
      'Patient Resources': ['Education Materials', 'Support Programs', 'Cost Assistance', 'Adherence Tools'],
      'Peer Insights': ['Expert Opinions', 'Conference Highlights', 'Published Research', 'Clinical Experience']
    };
    
    return topicsMap[contentType] || [];
  }

  /**
   * Process queries about preferences
   */
  async processQuery(
    query: string,
    currentAnalysis?: PreferenceAnalysisResult
  ): Promise<{
    response: string;
    requiresReanalysis: boolean;
    configChanges?: Partial<PreferenceConfiguration>;
    action?: 'filter' | 'adjust' | 'explain';
  }> {
    const lowerQuery = query.toLowerCase();
    
    // Channel-specific queries
    if (lowerQuery.includes('email') && (lowerQuery.includes('increase') || lowerQuery.includes('weight'))) {
      return {
        response: 'Adjusting email channel weight to 80% for re-analysis. This will prioritize HCPs with higher email engagement.',
        requiresReanalysis: true,
        configChanges: {
          channelWeights: { ...this.defaultConfig.channelWeights, email: 0.8 }
        },
        action: 'adjust'
      };
    }
    
    // Barrier-specific queries
    if (lowerQuery.includes('formulary') && lowerQuery.includes('channel')) {
      if (!currentAnalysis) {
        return {
          response: 'I need to run the analysis first to identify channels effective for formulary barriers.',
          requiresReanalysis: true,
          action: 'filter'
        };
      }
      
      const formularyChannels = currentAnalysis.channelEffectiveness
        .filter(ce => ce.barrierCoverage['B004'] > 70)
        .map(ce => `${ce.channel} (${ce.barrierCoverage['B004']}% effectiveness)`);
      
      return {
        response: `For formulary barriers, most effective channels are: ${formularyChannels.join(', ')}. Field engagement shows highest impact due to relationship building.`,
        requiresReanalysis: false,
        action: 'explain'
      };
    }
    
    // Digital preference queries
    if (lowerQuery.includes('digital') && lowerQuery.includes('prefer')) {
      if (!currentAnalysis) {
        return {
          response: 'Let me analyze the preference data to identify digital-preferring HCPs.',
          requiresReanalysis: true,
          action: 'filter'
        };
      }
      
      const digitalSegment = currentAnalysis.segments.find(s => s.name === 'Digital Natives');
      const digitalCount = digitalSegment?.hcpCount || 0;
      
      return {
        response: `**${digitalCount} HCPs** are classified as "Digital Natives" with strong preference for digital/web channels. Average engagement score: ${digitalSegment?.avgEngagementScore}%.`,
        requiresReanalysis: false,
        action: 'explain'
      };
    }
    
    // Frequency optimization queries
    if (lowerQuery.includes('frequency') || lowerQuery.includes('touches')) {
      if (!currentAnalysis) {
        return {
          response: 'Running analysis to determine optimal engagement frequency.',
          requiresReanalysis: true,
          action: 'explain'
        };
      }
      
      return {
        response: `Optimal engagement frequency is **${currentAnalysis.optimalMix.frequency} touches/month** with channel mix: ${Object.entries(currentAnalysis.optimalMix.channels).map(([ch, pct]) => `${ch} (${pct}%)`).join(', ')}`,
        requiresReanalysis: false,
        action: 'explain'
      };
    }
    
    // Content preference queries
    if (lowerQuery.includes('content') && lowerQuery.includes('type')) {
      if (!currentAnalysis) {
        return {
          response: 'Analyzing content preferences across HCP base.',
          requiresReanalysis: true,
          action: 'explain'
        };
      }
      
      const topContent = currentAnalysis.contentEffectiveness[0];
      return {
        response: `Most preferred content: **${topContent.contentType}** with ${topContent.avgAffinity}% affinity and ${topContent.engagementRate} engagement rate. Best for barriers: ${topContent.bestForBarriers.join(', ')}`,
        requiresReanalysis: false,
        action: 'explain'
      };
    }
    
    // Method change queries
    if (lowerQuery.includes('collaborative') || lowerQuery.includes('filtering')) {
      return {
        response: 'Switching to pure collaborative filtering method. This will identify HCP preferences based on similar HCP behaviors.',
        requiresReanalysis: true,
        configChanges: {
          analysisMethod: 'collaborative_filtering'
        },
        action: 'adjust'
      };
    }
    
    // Segment queries
    if (lowerQuery.includes('segment') || lowerQuery.includes('group')) {
      if (!currentAnalysis) {
        return {
          response: 'Running segmentation analysis based on preferences.',
          requiresReanalysis: true,
          action: 'explain'
        };
      }
      
      const segmentSummary = currentAnalysis.segments
        .map(s => `${s.name}: ${s.hcpCount} HCPs`)
        .join(', ');
      
      return {
        response: `Preference segments identified: ${segmentSummary}. Largest segment focuses on ${currentAnalysis.segments[0].dominantChannels.join(' and ')} channels.`,
        requiresReanalysis: false,
        action: 'explain'
      };
    }
    
    return {
      response: 'I can help you analyze channel preferences, content affinities, and optimal engagement strategies. Try asking about specific channels, content types, or engagement frequency.',
      requiresReanalysis: false,
      action: 'explain'
    };
  }
}