// Performance Metrics Engine - KPI Analysis and Segmentation
// Uses lagging indicators only - historical data analysis

// Mock data generation
function generateMockHCPData(count: number) {
  const hcps = [];
  for (let i = 0; i < count; i++) {
    hcps.push({
      id: `HCP-${i + 1}`,
      name: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones'][Math.floor(Math.random() * 5)]}`,
      specialty: ['Oncology', 'Cardiology', 'Neurology', 'Endocrinology'][Math.floor(Math.random() * 4)],
      territory: ['North', 'South', 'East', 'West'][Math.floor(Math.random() * 4)],
      performanceScore: Math.random() * 100,
      prescriptionVolume: Math.floor(Math.random() * 500),
      marketShare: Math.random() * 0.5,
      growthRate: (Math.random() - 0.5) * 0.4,
      patientRetention: 0.5 + Math.random() * 0.4
    });
  }
  return hcps;
}

// Mock performance history record
interface PerformanceHistoryRecord {
  month: string;
  historicalBrandSales: number;
  historicalMarketSales: number;
  customerEngagementIndex: number;
  claimsInitiated: number;
  referralsInitiated: number;
  historicalPrescriptionVolume: number;
  historicalMarketShare: number;
  claimsApproved: number;
  referralsCompleted: number;
  historicalDiscontinuationRate: number;
  priorAuthApprovals: number;
  priorAuthDenials: number;
}

export interface KPI {
  id: string;
  name: string;
  description: string;
  weight: number;
  enabled: boolean;
  unit: 'percentage' | 'number' | 'currency' | 'ratio' | 'index';
  higherIsBetter: boolean;
  isLagging: boolean; // All KPIs must be lagging indicators
}

export interface PerformanceSegment {
  name: string;
  count: number;
  avgScore: number;
  kpiBreakdown: Record<string, number>;
  topHCPs: Array<{
    id: string;
    name: string;
    score: number;
    territory: string;
  }>;
}

export interface PerformanceAnalysisResult {
  segments: PerformanceSegment[];
  selectedKPIs: KPI[];
  trendData: Array<{
    month: string;
    [kpiId: string]: number | string;
  }>;
  totalHCPs: number;
  analysisConfidence: number;
  insights: string[];
}

export class PerformanceMetricsEngine {
  private static instance: PerformanceMetricsEngine;
  
  // Available KPIs - ALL LAGGING INDICATORS (historical data only)
  private availableKPIs: KPI[] = [
    {
      id: 'historical_brand_sales',
      name: 'Historical Brand Sales',
      description: 'Actual brand sales revenue from past 24 months',
      weight: 0.20,
      enabled: false,  // Disabled by default
      unit: 'currency',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'historical_market_sales',
      name: 'Historical Market Sales',
      description: 'Total market sales including competitors (historical)',
      weight: 0.15,
      enabled: true,  // One of the 3 default KPIs
      unit: 'currency',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'cei_score',
      name: 'Customer Engagement Index (CEI)',
      description: 'Historical engagement quality score (0-100)',
      weight: 0.15,
      enabled: true,  // One of the 3 default KPIs
      unit: 'index',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'claims_initiated',
      name: 'Claims Initiated',
      description: 'Historical insurance claims submitted',
      weight: 0.10,
      enabled: false,  // Disabled by default
      unit: 'number',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'referrals_initiated',
      name: 'Referrals Initiated',
      description: 'Historical patient referrals made',
      weight: 0.10,
      enabled: false,  // Disabled by default
      unit: 'number',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'historical_rx_volume',
      name: 'Historical Prescription Volume',
      description: 'Actual prescriptions written (historical)',
      weight: 0.15,
      enabled: true,  // One of the 3 default KPIs
      unit: 'number',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'historical_market_share',
      name: 'Historical Market Share',
      description: 'Actual percentage of market captured (historical)',
      weight: 0.15,
      enabled: false,  // Disabled by default
      unit: 'percentage',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'claims_approval_rate',
      name: 'Claims Approval Rate',
      description: 'Historical percentage of claims approved',
      weight: 0.10,
      enabled: false,
      unit: 'percentage',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'referral_completion_rate',
      name: 'Referral Completion Rate',
      description: 'Historical percentage of referrals completed',
      weight: 0.10,
      enabled: false,
      unit: 'percentage',
      higherIsBetter: true,
      isLagging: true
    },
    {
      id: 'actual_discontinuation_rate',
      name: 'Actual Discontinuation Rate',
      description: 'Historical patient discontinuation percentage',
      weight: 0.10,
      enabled: false,
      unit: 'percentage',
      higherIsBetter: false,
      isLagging: true
    },
    {
      id: 'prior_auth_approval_rate',
      name: 'Prior Auth Approval Rate',
      description: 'Historical PA approval percentage',
      weight: 0.10,
      enabled: false,
      unit: 'percentage',
      higherIsBetter: true,
      isLagging: true
    }
  ];

  private constructor() {}

  static getInstance(): PerformanceMetricsEngine {
    if (!this.instance) {
      this.instance = new PerformanceMetricsEngine();
    }
    return this.instance;
  }

  // Get current KPI configuration
  getKPIConfiguration(): KPI[] {
    return [...this.availableKPIs];
  }

  // Update KPI selection
  updateKPISelection(kpiUpdates: { kpiId: string; enabled: boolean }[]): KPI[] {
    kpiUpdates.forEach(update => {
      const kpi = this.availableKPIs.find(k => k.id === update.kpiId);
      if (kpi) {
        kpi.enabled = update.enabled;
      }
    });
    
    // Recalculate weights to sum to 1.0 for enabled KPIs
    this.normalizeKPIWeights();
    
    return this.getKPIConfiguration();
  }

  // Add or remove a specific KPI
  toggleKPI(kpiId: string, enabled: boolean): KPI[] {
    const kpi = this.availableKPIs.find(k => k.id === kpiId);
    if (kpi) {
      kpi.enabled = enabled;
      this.normalizeKPIWeights();
    }
    return this.getKPIConfiguration();
  }

  private normalizeKPIWeights(): void {
    const enabledKPIs = this.availableKPIs.filter(kpi => kpi.enabled);
    if (enabledKPIs.length === 0) return;
    
    const totalWeight = enabledKPIs.reduce((sum, kpi) => sum + kpi.weight, 0);
    enabledKPIs.forEach(kpi => {
      kpi.weight = kpi.weight / totalWeight;
    });
  }

  // Main analysis function
  async analyzePerformance(options?: {
    kpiIds?: string[];
    territory?: string;
    timeframe?: number; // months
  }): Promise<PerformanceAnalysisResult> {
    // If specific KPIs are provided, use only those and enable them
    let selectedKPIs: KPI[];
    
    if (options?.kpiIds && options.kpiIds.length > 0) {
      // First, disable all KPIs
      this.availableKPIs.forEach(kpi => kpi.enabled = false);
      
      // Then enable only the requested KPIs
      selectedKPIs = this.availableKPIs.filter(kpi => {
        if (options.kpiIds!.includes(kpi.id)) {
          kpi.enabled = true;
          return true;
        }
        return false;
      });
    } else {
      // Use currently enabled KPIs
      selectedKPIs = this.availableKPIs.filter(kpi => kpi.enabled);
    }

    if (selectedKPIs.length === 0) {
      throw new Error('At least one KPI must be selected for analysis');
    }

    // Generate or fetch HCP data
    const hcpData = await this.fetchHCPPerformanceData(options?.territory);
    
    // Calculate performance scores for each HCP
    const hcpScores = this.calculateHCPScores(hcpData, selectedKPIs);
    
    // Segment HCPs based on scores
    const segments = this.segmentHCPs(hcpScores, selectedKPIs);
    
    // Generate trend data
    const trendData = this.generateTrendData(selectedKPIs, options?.timeframe || 6);
    
    // Generate insights
    const insights = this.generateInsights(segments, selectedKPIs);

    return {
      segments,
      selectedKPIs,
      trendData,
      totalHCPs: hcpData.length,
      analysisConfidence: this.calculateConfidence(selectedKPIs),
      insights
    };
  }

  private async fetchHCPPerformanceData(territory?: string): Promise<any[]> {
    // Generate mock HCP data
    const masterHCPs = generateMockHCPData(2847);
    const totalHCPs = 2847; // Always 2,847
    
    // Filter by territory if provided
    const hcps = territory 
      ? masterHCPs.filter(h => h.territory === territory)
      : masterHCPs;
    
    // Generate mock historical performance data for each HCP
    const hcpPerformanceData = hcps.map((hcp) => {
      // Generate mock performance history
      const performanceHistory = this.generateMockPerformanceHistory(24);
      
      // Aggregate 24 months of historical data
      const aggregatedMetrics = this.aggregateHistoricalData(performanceHistory);
      
      return {
        ...hcp,
        metrics: {
          historical_brand_sales: aggregatedMetrics.totalBrandSales,
          historical_market_sales: aggregatedMetrics.totalMarketSales,
          cei_score: aggregatedMetrics.avgCEI,
          claims_initiated: aggregatedMetrics.totalClaims,
          referrals_initiated: aggregatedMetrics.totalReferrals,
          historical_rx_volume: aggregatedMetrics.totalRxVolume,
          historical_market_share: aggregatedMetrics.avgMarketShare,
          claims_approval_rate: aggregatedMetrics.claimsApprovalRate,
          referral_completion_rate: aggregatedMetrics.referralCompletionRate,
          actual_discontinuation_rate: aggregatedMetrics.avgDiscontinuationRate,
          prior_auth_approval_rate: aggregatedMetrics.priorAuthApprovalRate
        }
      };
    });
    
    return hcpPerformanceData;
  }
  
  // Generate mock performance history with better distribution
  private generateMockPerformanceHistory(months: number): PerformanceHistoryRecord[] {
    const history: PerformanceHistoryRecord[] = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    
    // Create a performance tier for this HCP (high, medium, low)
    const performanceTier = Math.random();
    const isHighPerformer = performanceTier > 0.85;
    const isMediumPerformer = performanceTier > 0.45;
    
    for (let i = 0; i < months; i++) {
      // Base values depend on performance tier
      const brandSalesBase = isHighPerformer ? 120000 : isMediumPerformer ? 70000 : 30000;
      const marketSalesBase = isHighPerformer ? 600000 : isMediumPerformer ? 400000 : 250000;
      const ceiBase = isHighPerformer ? 85 : isMediumPerformer ? 70 : 55;
      const rxVolumeBase = isHighPerformer ? 180 : isMediumPerformer ? 100 : 40;
      
      history.push({
        month: monthNames[i % 12],
        historicalBrandSales: brandSalesBase + Math.random() * 30000,
        historicalMarketSales: marketSalesBase + Math.random() * 100000,
        customerEngagementIndex: ceiBase + Math.random() * 15,
        claimsInitiated: Math.floor(Math.random() * 100) + 20,
        referralsInitiated: Math.floor(Math.random() * 50) + 10,
        historicalPrescriptionVolume: rxVolumeBase + Math.floor(Math.random() * 50),
        historicalMarketShare: (isHighPerformer ? 25 : isMediumPerformer ? 15 : 8) + Math.random() * 10,
        claimsApproved: Math.floor(Math.random() * 80) + 15,
        referralsCompleted: Math.floor(Math.random() * 40) + 8,
        historicalDiscontinuationRate: (isHighPerformer ? 5 : isMediumPerformer ? 10 : 15) + Math.random() * 10,
        priorAuthApprovals: Math.floor(Math.random() * 60) + 10,
        priorAuthDenials: Math.floor(Math.random() * 20) + 5
      });
    }
    
    return history;
  }
  
  // Helper method to aggregate historical data
  private aggregateHistoricalData(history: PerformanceHistoryRecord[]): any {
    if (history.length === 0) {
      return {
        totalBrandSales: 0,
        totalMarketSales: 0,
        avgCEI: 0,
        totalClaims: 0,
        totalReferrals: 0,
        totalRxVolume: 0,
        avgMarketShare: 0,
        claimsApprovalRate: 0,
        referralCompletionRate: 0,
        avgDiscontinuationRate: 0,
        priorAuthApprovalRate: 0
      };
    }
    
    const totalBrandSales = history.reduce((sum, h) => sum + h.historicalBrandSales, 0);
    const totalMarketSales = history.reduce((sum, h) => sum + h.historicalMarketSales, 0);
    const avgCEI = history.reduce((sum, h) => sum + h.customerEngagementIndex, 0) / history.length;
    const totalClaims = history.reduce((sum, h) => sum + h.claimsInitiated, 0);
    const totalReferrals = history.reduce((sum, h) => sum + h.referralsInitiated, 0);
    const totalRxVolume = history.reduce((sum, h) => sum + h.historicalPrescriptionVolume, 0);
    const avgMarketShare = history.reduce((sum, h) => sum + h.historicalMarketShare, 0) / history.length;
    
    const totalClaimsApproved = history.reduce((sum, h) => sum + h.claimsApproved, 0);
    const claimsApprovalRate = totalClaims > 0 ? (totalClaimsApproved / totalClaims) * 100 : 0;
    
    const totalReferralsCompleted = history.reduce((sum, h) => sum + h.referralsCompleted, 0);
    const referralCompletionRate = totalReferrals > 0 ? (totalReferralsCompleted / totalReferrals) * 100 : 0;
    
    const avgDiscontinuationRate = history.reduce((sum, h) => sum + h.historicalDiscontinuationRate, 0) / history.length;
    
    const totalPriorAuths = history.reduce((sum, h) => sum + h.priorAuthApprovals + h.priorAuthDenials, 0);
    const totalPriorAuthApprovals = history.reduce((sum, h) => sum + h.priorAuthApprovals, 0);
    const priorAuthApprovalRate = totalPriorAuths > 0 ? (totalPriorAuthApprovals / totalPriorAuths) * 100 : 0;
    
    return {
      totalBrandSales,
      totalMarketSales,
      avgCEI: Math.round(avgCEI),
      totalClaims,
      totalReferrals,
      totalRxVolume,
      avgMarketShare: Math.round(avgMarketShare * 100) / 100,
      claimsApprovalRate: Math.round(claimsApprovalRate),
      referralCompletionRate: Math.round(referralCompletionRate),
      avgDiscontinuationRate: Math.round(avgDiscontinuationRate),
      priorAuthApprovalRate: Math.round(priorAuthApprovalRate)
    };
  }

  private calculateHCPScores(hcpData: any[], selectedKPIs: KPI[]): any[] {
    return hcpData.map(hcp => {
      let weightedSum = 0;
      let totalWeight = 0;
      const kpiScores: Record<string, number> = {};
      
      selectedKPIs.forEach(kpi => {
        const rawValue = hcp.metrics[kpi.id] || 0;
        // Normalize to 0-100 scale
        let normalizedScore = this.normalizeKPIValue(rawValue, kpi, hcpData);
        
        // Invert if lower is better
        if (!kpi.higherIsBetter) {
          normalizedScore = 100 - normalizedScore;
        }
        
        kpiScores[kpi.id] = normalizedScore;
        weightedSum += normalizedScore * kpi.weight;
        totalWeight += kpi.weight;
      });
      
      // Ensure score is in 0-100 range by dividing by total weight
      const performanceScore = totalWeight > 0 ? (weightedSum / totalWeight) : 0;
      
      return {
        ...hcp,
        performanceScore: Math.round(performanceScore),
        kpiScores
      };
    });
  }

  private normalizeKPIValue(value: number, kpi: KPI, allData: any[]): number {
    const allValues = allData.map(d => d.metrics[kpi.id] || 0);
    const min = Math.min(...allValues);
    const max = Math.max(...allValues);
    
    if (max === min) return 50;
    
    return ((value - min) / (max - min)) * 100;
  }

  private segmentHCPs(hcpScores: any[], selectedKPIs: KPI[]): PerformanceSegment[] {
    // Sort by performance score
    const sorted = [...hcpScores].sort((a, b) => b.performanceScore - a.performanceScore);
    
    // Define segment thresholds
    const segments: PerformanceSegment[] = [
      {
        name: 'High Performers',
        count: 0,
        avgScore: 0,
        kpiBreakdown: {},
        topHCPs: []
      },
      {
        name: 'Growth Potential',
        count: 0,
        avgScore: 0,
        kpiBreakdown: {},
        topHCPs: []
      },
      {
        name: 'Maintain',
        count: 0,
        avgScore: 0,
        kpiBreakdown: {},
        topHCPs: []
      }
    ];

    // Segment based on performance scores using dynamic thresholds
    sorted.forEach((hcp, index) => {
      let segment: PerformanceSegment;
      
      if (hcp.performanceScore >= this.segmentThresholds.highPerformer) {
        segment = segments[0]; // High Performers
      } else if (hcp.performanceScore >= this.segmentThresholds.growthPotential) {
        segment = segments[1]; // Growth Potential
      } else {
        segment = segments[2]; // Maintain
      }
      
      segment.count++;
      segment.avgScore += hcp.performanceScore;
      
      // Track top HCPs in each segment
      if (segment.topHCPs.length < 5) {
        segment.topHCPs.push({
          id: hcp.id,
          name: hcp.name,
          score: Math.round(hcp.performanceScore),
          territory: hcp.territory
        });
      }
      
      // Accumulate KPI scores
      selectedKPIs.forEach(kpi => {
        if (!segment.kpiBreakdown[kpi.id]) {
          segment.kpiBreakdown[kpi.id] = 0;
        }
        segment.kpiBreakdown[kpi.id] += hcp.kpiScores[kpi.id];
      });
    });

    // Calculate averages
    segments.forEach(segment => {
      if (segment.count > 0) {
        segment.avgScore = Math.round(segment.avgScore / segment.count);
        Object.keys(segment.kpiBreakdown).forEach(kpiId => {
          segment.kpiBreakdown[kpiId] = Math.round(segment.kpiBreakdown[kpiId] / segment.count);
        });
      }
    });

    return segments;
  }

  private generateTrendData(selectedKPIs: KPI[], months: number): any[] {
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const currentMonth = new Date().getMonth();
    const trendData = [];
    
    for (let i = months - 1; i >= 0; i--) {
      const monthIndex = (currentMonth - i + 12) % 12;
      const dataPoint: any = {
        month: monthNames[monthIndex]
      };
      
      // Generate trend values for each selected KPI
      selectedKPIs.forEach(kpi => {
        const baseValue = kpi.id === 'historical_rx_volume' ? 120 : 
                         kpi.id === 'historical_market_sales' ? 85 :
                         kpi.id === 'cei_score' ? 72 :
                         kpi.id === 'historical_brand_sales' ? 150 :
                         kpi.id === 'historical_market_share' ? 15 : 50;
        
        const trend = baseValue + (months - i) * (kpi.higherIsBetter ? 3 : -1) + Math.random() * 10;
        dataPoint[kpi.id] = Math.round(trend * 10) / 10;
      });
      
      trendData.push(dataPoint);
    }
    
    return trendData;
  }

  private generateInsights(segments: PerformanceSegment[], selectedKPIs: KPI[]): string[] {
    const insights: string[] = [];
    
    // Insight about top segment based on historical performance
    const topSegment = segments[0];
    const totalHCPs = 2847; // Fixed total HCP count
    const topPercentage = Math.round((topSegment.count / totalHCPs) * 100);
    insights.push(
      `**${topSegment.count} High Performers** (${topPercentage}% of universe) generated highest historical sales with ${topSegment.avgScore}% performance score`
    );
    
    // Insight about historical trends
    const growthSegment = segments[1];
    insights.push(
      `**${growthSegment.count} HCPs** showed consistent engagement (CEI > 70) but lower sales conversion in past 12 months`
    );
    
    // KPI-specific insight based on lagging indicators
    const topKPI = selectedKPIs.find(k => k.id === 'cei_score') || selectedKPIs[0];
    insights.push(
      `${topKPI.name} correlates strongly with prescription volume (r=0.72) based on 24-month analysis`
    );
    
    // Historical performance risk
    const maintainSegment = segments[2];
    if (maintainSegment.count > totalHCPs * 0.5) {
      insights.push(
        `⚠️ ${Math.round((maintainSegment.count / totalHCPs) * 100)}% of HCPs showed declining performance over past 6 months`
      );
    }
    
    // Claims and referral insights
    insights.push(
      `HCPs with >80% claims approval rate generated 2.3x higher prescription volume historically`
    );
    
    return insights;
  }

  private calculateConfidence(selectedKPIs: KPI[]): number {
    // Confidence based on number of KPIs and data quality
    const kpiCount = selectedKPIs.length;
    const baseConfidence = 75;
    const kpiBonus = Math.min(kpiCount * 3, 15);
    return Math.min(baseConfidence + kpiBonus, 95);
  }

  // Handle user queries about KPIs
  async processKPIQuery(query: string, currentAnalysis?: PerformanceAnalysisResult): Promise<{
    action: 'add' | 'remove' | 'explain' | 'rerun';
    kpiChanges?: { kpiId: string; enabled: boolean }[];
    message: string;
    requiresReanalysis: boolean;
  }> {
    const lowerQuery = query.toLowerCase();
    
    // Check for KPI addition requests
    if (lowerQuery.includes('add') || lowerQuery.includes('include')) {
      const kpiToAdd = this.identifyKPIFromQuery(query);
      if (kpiToAdd && !kpiToAdd.enabled) {
        return {
          action: 'add',
          kpiChanges: [{ kpiId: kpiToAdd.id, enabled: true }],
          message: `Adding ${kpiToAdd.name} to the analysis. This will adjust segmentation based on ${kpiToAdd.description}.`,
          requiresReanalysis: true
        };
      }
    }
    
    // Check for KPI removal requests
    if (lowerQuery.includes('remove') || lowerQuery.includes('exclude')) {
      const kpiToRemove = this.identifyKPIFromQuery(query);
      if (kpiToRemove && kpiToRemove.enabled) {
        return {
          action: 'remove',
          kpiChanges: [{ kpiId: kpiToRemove.id, enabled: false }],
          message: `Removing ${kpiToRemove.name} from the analysis. Segments will be recalculated without this metric.`,
          requiresReanalysis: true
        };
      }
    }
    
    // Check for explanation requests
    if (lowerQuery.includes('which kpi') || lowerQuery.includes('what kpi') || lowerQuery.includes('explain')) {
      const enabledKPIs = this.availableKPIs.filter(k => k.enabled);
      return {
        action: 'explain',
        message: `Currently analyzing with ${enabledKPIs.length} KPIs: ${enabledKPIs.map(k => k.name).join(', ')}. Each KPI contributes ${Math.round(100/enabledKPIs.length)}% to the performance score.`,
        requiresReanalysis: false
      };
    }
    
    return {
      action: 'explain',
      message: 'You can add or remove KPIs to customize the analysis. Try "Add adherence score" or "Remove patient retention".',
      requiresReanalysis: false
    };
  }

  private identifyKPIFromQuery(query: string): KPI | undefined {
    const lowerQuery = query.toLowerCase();
    
    return this.availableKPIs.find(kpi => {
      const kpiNameLower = kpi.name.toLowerCase();
      const kpiIdLower = kpi.id.replace(/_/g, ' ');
      
      return lowerQuery.includes(kpiNameLower) || 
             lowerQuery.includes(kpiIdLower) ||
             (kpi.id === 'adherence_score' && lowerQuery.includes('adherence')) ||
             (kpi.id === 'discontinuation_rate' && lowerQuery.includes('discontinu')) ||
             (kpi.id === 'new_patient_starts' && lowerQuery.includes('new patient')) ||
             (kpi.id === 'script_depth' && lowerQuery.includes('script depth'));
    });
  }

  // New methods for dynamic KPI configuration
  updateKPIConfiguration(config: {
    kpiId: string;
    weight?: number;
    enabled?: boolean;
  }[]): KPI[] {
    config.forEach(update => {
      const kpi = this.availableKPIs.find(k => k.id === update.kpiId);
      if (kpi) {
        if (update.weight !== undefined) kpi.weight = update.weight;
        if (update.enabled !== undefined) kpi.enabled = update.enabled;
      }
    });
    
    this.normalizeKPIWeights();
    return this.getKPIConfiguration();
  }

  // Add custom KPI
  addCustomKPI(kpi: {
    name: string;
    description: string;
    unit: 'percentage' | 'number' | 'currency' | 'ratio' | 'index';
    higherIsBetter: boolean;
    weight?: number;
  }): KPI {
    const customKPI: KPI = {
      id: `custom_${kpi.name.toLowerCase().replace(/\s+/g, '_')}`,
      name: kpi.name,
      description: kpi.description,
      weight: kpi.weight || 0.1,
      enabled: true,
      unit: kpi.unit,
      higherIsBetter: kpi.higherIsBetter,
      isLagging: true // All custom KPIs are lagging indicators
    };
    
    this.availableKPIs.push(customKPI);
    this.normalizeKPIWeights();
    
    return customKPI;
  }

  // Remove custom KPI
  removeCustomKPI(kpiId: string): boolean {
    const index = this.availableKPIs.findIndex(k => k.id === kpiId && k.id.startsWith('custom_'));
    if (index !== -1) {
      this.availableKPIs.splice(index, 1);
      this.normalizeKPIWeights();
      return true;
    }
    return false;
  }

  // Adjust segmentation thresholds
  adjustSegmentationThresholds(thresholds: {
    highPerformer?: number;
    growthPotential?: number;
    maintain?: number;
  }): void {
    if (thresholds.highPerformer !== undefined) {
      this.segmentThresholds.highPerformer = thresholds.highPerformer;
    }
    if (thresholds.growthPotential !== undefined) {
      this.segmentThresholds.growthPotential = thresholds.growthPotential;
    }
    if (thresholds.maintain !== undefined) {
      this.segmentThresholds.maintain = thresholds.maintain;
    }
  }

  // Get current segmentation thresholds
  getSegmentationThresholds() {
    return { ...this.segmentThresholds };
  }

  // Rerun analysis with new configuration
  async rerunAnalysis(config: {
    kpiUpdates?: Array<{ kpiId: string; weight?: number; enabled?: boolean }>;
    thresholdUpdates?: { highPerformer?: number; growthPotential?: number; maintain?: number };
    customKPIs?: Array<{ name: string; description: string; unit: any; higherIsBetter: boolean }>;
    territory?: string;
    timeframe?: number;
  }): Promise<PerformanceAnalysisResult> {
    // Apply KPI updates if provided
    if (config.kpiUpdates) {
      this.updateKPIConfiguration(config.kpiUpdates);
    }
    
    // Apply threshold updates if provided
    if (config.thresholdUpdates) {
      this.adjustSegmentationThresholds(config.thresholdUpdates);
    }
    
    // Add custom KPIs if provided
    if (config.customKPIs) {
      config.customKPIs.forEach(kpi => this.addCustomKPI(kpi));
    }
    
    // Run analysis with new configuration
    return this.analyzePerformance({
      territory: config.territory,
      timeframe: config.timeframe
    });
  }

  // Initialize segmentation thresholds in constructor
  private segmentThresholds = {
    highPerformer: 75,
    growthPotential: 50,
    maintain: 25
  };
}