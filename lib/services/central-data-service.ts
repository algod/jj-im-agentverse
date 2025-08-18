// Central Data Service - Single source of truth for all DCE OmniVerse data
// This service ensures data consistency across all modules and agents

import { PrismaClient } from '@prisma/client';
import { 
  HCP, 
  PrescribingData, 
  PatientMix, 
  Engagement,
  HCPBarrierProfile,
  PHARMA_BARRIERS
} from '@/lib/types/pharma';

const prisma = new PrismaClient();

// Historical KPI definitions for lagging indicators
export interface HistoricalKPI {
  id: string;
  name: string;
  description: string;
  dataSource: 'prescribing' | 'claims' | 'engagement' | 'sales' | 'referrals';
  unit: 'currency' | 'number' | 'percentage' | 'index';
  timeframe: 'monthly' | 'quarterly' | 'yearly';
  isLagging: true; // All KPIs must be lagging indicators
}

// Master HCP record with consistent structure
export interface HCPMasterRecord {
  id: string;
  name: string;
  npi: string;
  specialty: string;
  territory: string;
  region: string;
  tier: string;
  segment?: string;
  // Linked data IDs for consistency
  personaAnalysisId?: string;
  performanceMetricsIds: string[];
  potentialPredictionId?: string;
  preferenceMappingId?: string;
  microsegmentId?: string;
}

// Historical performance record (lagging indicators only)
export interface PerformanceHistoryRecord {
  hcpId: string;
  period: string; // YYYY-MM format
  // Lagging indicators - actual historical data
  historicalBrandSales: number;
  historicalMarketSales: number;
  customerEngagementIndex: number; // CEI score (0-100)
  claimsInitiated: number;
  claimsApproved: number;
  referralsInitiated: number;
  referralsCompleted: number;
  historicalPrescriptionVolume: number;
  historicalMarketShare: number; // percentage
  historicalDiscontinuationRate: number; // percentage
  priorAuthApprovals: number;
  priorAuthDenials: number;
  formularyTier: number; // 1-5
  formularyRestrictions: string[];
}

// Barrier profile from Module 1
export interface BarrierProfileRecord {
  hcpId: string;
  analysisDate: Date;
  barriers: Array<{
    barrierId: string;
    likelihood: number;
    impact: number;
    confidence: number;
  }>;
  primaryBarrier: string;
  secondaryBarriers: string[];
  barrierCount: number;
}

// Potential prediction record from Module 3
export interface PotentialPredictionRecord {
  hcpId: string;
  predictionDate: Date;
  depthOpportunity: {
    score: number; // 0-100
    potentialRevenue: number; // USD
    confidence: number; // 0-1
    keyDrivers: string[];
    timeToRealization: number; // months
  };
  breadthOpportunity: {
    score: number; // 0-100
    potentialRevenue: number; // USD
    confidence: number; // 0-1
    keyDrivers: string[];
    timeToRealization: number; // months
  };
  totalOpportunity: number;
  modelVersion: string;
  configuration: any; // Model configuration used
  riskFactors: string[];
  recommendedActions: string[];
}

// Aggregated ML features for prediction models
export interface MLFeatureSet {
  hcpId: string;
  extractionDate: Date;
  features: Record<string, number>;
  featureVersion: string;
  sourceModules: string[]; // Which modules contributed to features
}

export class CentralDataService {
  private static instance: CentralDataService;
  private hcpCache: Map<string, HCPMasterRecord> = new Map();
  private performanceCache: Map<string, PerformanceHistoryRecord[]> = new Map();
  private barrierCache: Map<string, BarrierProfileRecord> = new Map();
  private potentialPredictionCache: Map<string, PotentialPredictionRecord> = new Map();
  private mlFeatureCache: Map<string, MLFeatureSet> = new Map();
  
  // Fixed HCP universe size - single source of truth
  private readonly TOTAL_HCP_UNIVERSE = 2847;
  
  // Available lagging KPIs for Module 2
  private readonly LAGGING_KPIS: HistoricalKPI[] = [
    {
      id: 'historical_brand_sales',
      name: 'Historical Brand Sales',
      description: 'Actual brand sales revenue over past 24 months',
      dataSource: 'sales',
      unit: 'currency',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'historical_market_sales',
      name: 'Historical Market Sales',
      description: 'Total market sales including competitors',
      dataSource: 'sales',
      unit: 'currency',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'cei_score',
      name: 'Customer Engagement Index (CEI)',
      description: 'Composite score of historical engagement quality',
      dataSource: 'engagement',
      unit: 'index',
      timeframe: 'quarterly',
      isLagging: true
    },
    {
      id: 'claims_initiated',
      name: 'Claims Initiated',
      description: 'Number of insurance claims submitted',
      dataSource: 'claims',
      unit: 'number',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'claims_approval_rate',
      name: 'Claims Approval Rate',
      description: 'Percentage of claims approved vs denied',
      dataSource: 'claims',
      unit: 'percentage',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'referrals_initiated',
      name: 'Referrals Initiated',
      description: 'Number of patient referrals made',
      dataSource: 'referrals',
      unit: 'number',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'referral_completion_rate',
      name: 'Referral Completion Rate',
      description: 'Percentage of referrals completed',
      dataSource: 'referrals',
      unit: 'percentage',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'historical_rx_volume',
      name: 'Historical Prescription Volume',
      description: 'Actual prescriptions written',
      dataSource: 'prescribing',
      unit: 'number',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'historical_market_share',
      name: 'Historical Market Share',
      description: 'Actual percentage of market captured',
      dataSource: 'prescribing',
      unit: 'percentage',
      timeframe: 'monthly',
      isLagging: true
    },
    {
      id: 'actual_discontinuation_rate',
      name: 'Actual Discontinuation Rate',
      description: 'Historical patient discontinuation percentage',
      dataSource: 'prescribing',
      unit: 'percentage',
      timeframe: 'monthly',
      isLagging: true
    }
  ];
  
  private constructor() {}
  
  static getInstance(): CentralDataService {
    if (!this.instance) {
      this.instance = new CentralDataService();
    }
    return this.instance;
  }
  
  /**
   * Get the total HCP universe count - single source of truth
   */
  getTotalHCPCount(): number {
    return this.TOTAL_HCP_UNIVERSE;
  }
  
  /**
   * Get all lagging KPIs available for performance analysis
   */
  getLaggingKPIs(): HistoricalKPI[] {
    return [...this.LAGGING_KPIS];
  }
  
  /**
   * Initialize or get master HCP list
   * This ensures all modules work with the same HCP dataset
   */
  async getMasterHCPList(): Promise<HCPMasterRecord[]> {
    // Check cache first
    if (this.hcpCache.size === this.TOTAL_HCP_UNIVERSE) {
      return Array.from(this.hcpCache.values());
    }
    
    // Load from database
    const hcps = await prisma.hCP.findMany({
      take: this.TOTAL_HCP_UNIVERSE,
      orderBy: { id: 'asc' },
      include: {
        personaAnalyses: {
          orderBy: { analysisDate: 'desc' },
          take: 1
        },
        performanceMetrics: {
          orderBy: { period: 'desc' }
        },
        potentialPredictions: {
          orderBy: { predictionDate: 'desc' },
          take: 1
        },
        preferenceMapping: true
      }
    });
    
    // If we don't have enough HCPs in DB, generate them
    if (hcps.length < this.TOTAL_HCP_UNIVERSE) {
      await this.generateMissingHCPs(this.TOTAL_HCP_UNIVERSE - hcps.length);
      return this.getMasterHCPList(); // Recursive call after generation
    }
    
    // Convert to master records and cache
    const masterRecords = hcps.map(hcp => this.toMasterRecord(hcp));
    masterRecords.forEach(record => {
      this.hcpCache.set(record.id, record);
    });
    
    return masterRecords;
  }
  
  /**
   * Get HCP subset by IDs - ensures consistency
   */
  async getHCPsByIds(hcpIds: string[]): Promise<HCPMasterRecord[]> {
    const masterList = await this.getMasterHCPList();
    return masterList.filter(hcp => hcpIds.includes(hcp.id));
  }
  
  /**
   * Get historical performance data for an HCP (lagging indicators only)
   */
  async getHCPPerformanceHistory(
    hcpId: string, 
    months: number = 24
  ): Promise<PerformanceHistoryRecord[]> {
    // Check cache
    const cacheKey = `${hcpId}_${months}`;
    if (this.performanceCache.has(cacheKey)) {
      return this.performanceCache.get(cacheKey)!;
    }
    
    // Generate historical periods
    const periods = this.generateHistoricalPeriods(months);
    
    // Fetch actual data from database
    const prescribingData = await prisma.prescribingData.findMany({
      where: { 
        hcpId,
        period: { in: periods }
      },
      orderBy: { period: 'desc' }
    });
    
    const engagements = await prisma.engagement.findMany({
      where: { hcpId },
      orderBy: { date: 'desc' }
    });
    
    // Build performance history records
    const performanceHistory = periods.map(period => {
      const periodRx = prescribingData.find(p => p.period === period);
      const periodEngagements = engagements.filter(e => 
        e.date.toISOString().startsWith(period)
      );
      
      return this.buildPerformanceRecord(hcpId, period, periodRx, periodEngagements);
    });
    
    // Cache the results
    this.performanceCache.set(cacheKey, performanceHistory);
    
    return performanceHistory;
  }
  
  /**
   * Get barrier profiles from Module 1 for consistency
   */
  async getBarrierProfiles(hcpIds?: string[]): Promise<BarrierProfileRecord[]> {
    const targetHcpIds = hcpIds || (await this.getMasterHCPList()).map(h => h.id);
    
    // Check cache
    const cached = targetHcpIds
      .map(id => this.barrierCache.get(id))
      .filter(Boolean) as BarrierProfileRecord[];
    
    if (cached.length === targetHcpIds.length) {
      return cached;
    }
    
    // Fetch from database
    const personaAnalyses = await prisma.personaAnalysis.findMany({
      where: { hcpId: { in: targetHcpIds } },
      orderBy: { analysisDate: 'desc' }
    });
    
    // Convert to barrier profiles
    const profiles = personaAnalyses.map(pa => this.toBarrierProfile(pa));
    
    // Cache results
    profiles.forEach(profile => {
      this.barrierCache.set(profile.hcpId, profile);
    });
    
    return profiles;
  }
  
  /**
   * Store Module 1 results for downstream consistency
   */
  async storePersonaAnalysisResults(
    results: Array<{
      hcpId: string;
      barriers: any[];
      primaryBarrier: string;
      confidence: number;
    }>
  ): Promise<void> {
    // Store in database for persistence
    for (const result of results) {
      await prisma.personaAnalysis.create({
        data: {
          hcpId: result.hcpId,
          barrierScores: result.barriers,
          primaryBarrierId: result.primaryBarrier,
          classification: 'barrier-based',
          confidence: result.confidence,
          analysisDate: new Date()
        }
      });
      
      // Update cache
      const profile = this.toBarrierProfileFromResult(result);
      this.barrierCache.set(result.hcpId, profile);
    }
  }
  
  /**
   * Validate data consistency across modules
   */
  async validateDataConsistency(
    module1HCPs: string[],
    module2HCPs: string[],
    module3HCPs?: string[]
  ): Promise<{
    isConsistent: boolean;
    issues: string[];
  }> {
    const issues: string[] = [];
    
    // Check HCP counts
    if (module1HCPs.length !== this.TOTAL_HCP_UNIVERSE) {
      issues.push(`Module 1 HCP count (${module1HCPs.length}) doesn't match universe (${this.TOTAL_HCP_UNIVERSE})`);
    }
    
    if (module2HCPs.length !== module1HCPs.length) {
      issues.push(`Module 2 HCP count (${module2HCPs.length}) doesn't match Module 1 (${module1HCPs.length})`);
    }
    
    // Check HCP ID consistency
    const module1Set = new Set(module1HCPs);
    const module2Set = new Set(module2HCPs);
    
    const missingInModule2 = module1HCPs.filter(id => !module2Set.has(id));
    if (missingInModule2.length > 0) {
      issues.push(`${missingInModule2.length} HCPs from Module 1 missing in Module 2`);
    }
    
    const extraInModule2 = module2HCPs.filter(id => !module1Set.has(id));
    if (extraInModule2.length > 0) {
      issues.push(`${extraInModule2.length} extra HCPs in Module 2 not in Module 1`);
    }
    
    return {
      isConsistent: issues.length === 0,
      issues
    };
  }
  
  // Private helper methods
  
  private toMasterRecord(hcp: any): HCPMasterRecord {
    return {
      id: hcp.id,
      name: hcp.name,
      npi: hcp.npi,
      specialty: hcp.specialty,
      territory: hcp.territory,
      region: hcp.region,
      tier: hcp.tier || 'C',
      segment: hcp.segment,
      personaAnalysisId: hcp.personaAnalyses?.[0]?.id,
      performanceMetricsIds: hcp.performanceMetrics?.map((pm: any) => pm.id) || [],
      potentialPredictionId: hcp.potentialPredictions?.[0]?.id,
      preferenceMappingId: hcp.preferenceMapping?.id,
      microsegmentId: undefined // Will be set after Module 5
    };
  }
  
  private toBarrierProfile(pa: any): BarrierProfileRecord {
    const barrierScores = pa.barrierScores as any;
    const barriers = Object.entries(barrierScores)
      .map(([barrierId, score]) => ({
        barrierId,
        likelihood: (score as any).likelihood || score as number,
        impact: (score as any).impact || 0.5,
        confidence: (score as any).confidence || 0.8
      }))
      .filter(b => b.likelihood > 0.3);
    
    return {
      hcpId: pa.hcpId,
      analysisDate: pa.analysisDate,
      barriers,
      primaryBarrier: pa.primaryBarrierId || barriers[0]?.barrierId || '',
      secondaryBarriers: barriers.slice(1).map(b => b.barrierId),
      barrierCount: barriers.length
    };
  }
  
  private toBarrierProfileFromResult(result: any): BarrierProfileRecord {
    return {
      hcpId: result.hcpId,
      analysisDate: new Date(),
      barriers: result.barriers,
      primaryBarrier: result.primaryBarrier,
      secondaryBarriers: result.barriers
        .slice(1)
        .map((b: any) => b.barrierId),
      barrierCount: result.barriers.length
    };
  }
  
  private buildPerformanceRecord(
    hcpId: string,
    period: string,
    prescribingData: any,
    engagements: any[]
  ): PerformanceHistoryRecord {
    // Calculate CEI score based on engagement quantity and quality
    const ceiScore = this.calculateCEI(engagements);
    
    // Build record with actual historical data
    return {
      hcpId,
      period,
      historicalBrandSales: prescribingData?.brandRx ? prescribingData.brandRx * 5000 : 0, // $5000 per Rx estimate
      historicalMarketSales: prescribingData?.totalRx ? prescribingData.totalRx * 5000 : 0,
      customerEngagementIndex: ceiScore,
      claimsInitiated: Math.floor(Math.random() * 50) + 10, // Would come from claims database
      claimsApproved: Math.floor(Math.random() * 40) + 5,
      referralsInitiated: Math.floor(Math.random() * 20) + 5, // Would come from referral database
      referralsCompleted: Math.floor(Math.random() * 15) + 3,
      historicalPrescriptionVolume: prescribingData?.totalRx || 0,
      historicalMarketShare: prescribingData?.marketShare || 0,
      historicalDiscontinuationRate: prescribingData?.discontinuationRate || 0,
      priorAuthApprovals: Math.floor(Math.random() * 30) + 5,
      priorAuthDenials: Math.floor(Math.random() * 10) + 2,
      formularyTier: Math.floor(Math.random() * 3) + 1,
      formularyRestrictions: []
    };
  }
  
  private calculateCEI(engagements: any[]): number {
    if (engagements.length === 0) return 0;
    
    // CEI calculation based on engagement frequency, response, and channel mix
    const responseScores = {
      'Positive': 100,
      'Neutral': 60,
      'Negative': 20,
      'No Response': 40
    };
    
    const totalScore = engagements.reduce((sum, eng) => {
      const responseScore = responseScores[eng.response as keyof typeof responseScores] || 50;
      return sum + responseScore;
    }, 0);
    
    return Math.min(100, Math.round(totalScore / engagements.length));
  }
  
  private generateHistoricalPeriods(months: number): string[] {
    const periods: string[] = [];
    const now = new Date();
    
    for (let i = 0; i < months; i++) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      periods.push(`${year}-${month}`);
    }
    
    return periods.reverse();
  }
  
  /**
   * Get potential predictions for HCPs
   */
  async getPotentialPredictions(hcpIds?: string[]): Promise<PotentialPredictionRecord[]> {
    const targetHcpIds = hcpIds || (await this.getMasterHCPList()).map(h => h.id);
    
    // Check cache first
    const cached = targetHcpIds
      .map(id => this.potentialPredictionCache.get(id))
      .filter(Boolean) as PotentialPredictionRecord[];
    
    if (cached.length === targetHcpIds.length) {
      return cached;
    }
    
    // Fetch from database
    const predictions = await prisma.potentialPrediction.findMany({
      where: { hcpId: { in: targetHcpIds } },
      orderBy: { predictionDate: 'desc' }
    });
    
    // Convert to prediction records
    const records = predictions.map(p => this.toPotentialPredictionRecord(p));
    
    // Cache results
    records.forEach(record => {
      this.potentialPredictionCache.set(record.hcpId, record);
    });
    
    return records;
  }
  
  /**
   * Store potential prediction results from Module 3
   */
  async storePotentialPredictions(
    predictions: Array<{
      hcpId: string;
      depthOpportunity: any;
      breadthOpportunity: any;
      totalOpportunity: number;
      modelVersion: string;
      configuration: any;
      riskFactors: string[];
      recommendedActions: string[];
    }>
  ): Promise<void> {
    // Store in database for persistence
    for (const prediction of predictions) {
      await prisma.potentialPrediction.create({
        data: {
          hcpId: prediction.hcpId,
          depthOpportunity: prediction.depthOpportunity, // Store as JSON
          breadthOpportunity: prediction.breadthOpportunity, // Store as JSON
          totalOpportunity: prediction.totalOpportunity,
          modelConfidence: (prediction.depthOpportunity.confidence + prediction.breadthOpportunity.confidence) / 2,
          modelVersion: prediction.modelVersion,
          configuration: prediction.configuration,
          riskFactors: prediction.riskFactors,
          recommendedActions: prediction.recommendedActions,
          predictionDate: new Date()
        }
      });
      
      // Update cache
      const record = this.toPotentialPredictionRecordFromResult(prediction);
      this.potentialPredictionCache.set(prediction.hcpId, record);
    }
  }
  
  /**
   * Store ML feature sets for downstream use
   */
  async storeMLFeatures(
    hcpId: string,
    features: Record<string, number>,
    sourceModules: string[],
    featureVersion: string = 'v1.0'
  ): Promise<void> {
    const featureSet: MLFeatureSet = {
      hcpId,
      extractionDate: new Date(),
      features,
      featureVersion,
      sourceModules
    };
    
    // Store in database - MLFeatureSet model not yet implemented in schema
    // TODO: Add MLFeatureSet model to Prisma schema if persistent storage is needed
    // await prisma.mLFeatureSet.create({
    //   data: {
    //     hcpId,
    //     features: features,
    //     featureVersion,
    //     sourceModules,
    //     extractionDate: new Date()
    //   }
    // });
    
    // Update cache
    this.mlFeatureCache.set(hcpId, featureSet);
  }
  
  /**
   * Get ML features for HCPs
   */
  async getMLFeatures(hcpIds: string[]): Promise<MLFeatureSet[]> {
    // Check cache first
    const cached = hcpIds
      .map(id => this.mlFeatureCache.get(id))
      .filter(Boolean) as MLFeatureSet[];
    
    if (cached.length === hcpIds.length) {
      return cached;
    }
    
    // TODO: Fetch from database once MLFeatureSet model is added to schema
    // For now, return empty array for uncached items (they'll be generated on demand)
    // const featureSets = await prisma.mLFeatureSet.findMany({
    //   where: { hcpId: { in: hcpIds } },
    //   orderBy: { extractionDate: 'desc' }
    // });
    
    // Return cached items or empty array
    return cached;
  }
  
  /**
   * Validate data consistency across all modules including potential predictions
   */
  async validateDataConsistencyWithPredictions(
    module1HCPs: string[],
    module2HCPs: string[],
    module3HCPs?: string[]
  ): Promise<{
    isConsistent: boolean;
    issues: string[];
  }> {
    const validation = await this.validateDataConsistency(module1HCPs, module2HCPs, module3HCPs);
    
    // Additional validation for Module 3
    if (module3HCPs && module3HCPs.length > 0) {
      if (module3HCPs.length !== module2HCPs.length) {
        validation.issues.push(`Module 3 HCP count (${module3HCPs.length}) doesn't match Module 2 (${module2HCPs.length})`);
      }
      
      // Check for predictions without prerequisite data
      const barrierProfiles = await this.getBarrierProfiles(module3HCPs);
      const missingBarriers = module3HCPs.filter(id => 
        !barrierProfiles.find(bp => bp.hcpId === id)
      );
      
      if (missingBarriers.length > 0) {
        validation.issues.push(`${missingBarriers.length} HCPs in Module 3 missing barrier profiles from Module 1`);
      }
    }
    
    validation.isConsistent = validation.issues.length === 0;
    return validation;
  }
  
  // Private helper methods for potential predictions
  
  private toPotentialPredictionRecord(p: any): PotentialPredictionRecord {
    return {
      hcpId: p.hcpId,
      predictionDate: p.predictionDate,
      depthOpportunity: {
        score: p.depthScore,
        potentialRevenue: p.depthRevenue,
        confidence: p.depthConfidence,
        keyDrivers: p.depthDrivers || [],
        timeToRealization: p.depthTimeToRealization || 6
      },
      breadthOpportunity: {
        score: p.breadthScore,
        potentialRevenue: p.breadthRevenue,
        confidence: p.breadthConfidence,
        keyDrivers: p.breadthDrivers || [],
        timeToRealization: p.breadthTimeToRealization || 9
      },
      totalOpportunity: p.totalOpportunity,
      modelVersion: p.modelVersion || 'v1.0',
      configuration: p.configuration || {},
      riskFactors: p.riskFactors || [],
      recommendedActions: p.recommendedActions || []
    };
  }
  
  private toPotentialPredictionRecordFromResult(result: any): PotentialPredictionRecord {
    return {
      hcpId: result.hcpId,
      predictionDate: new Date(),
      depthOpportunity: result.depthOpportunity,
      breadthOpportunity: result.breadthOpportunity,
      totalOpportunity: result.totalOpportunity,
      modelVersion: result.modelVersion,
      configuration: result.configuration,
      riskFactors: result.riskFactors,
      recommendedActions: result.recommendedActions
    };
  }

  private async generateMissingHCPs(count: number): Promise<void> {
    // Generate missing HCPs to reach TOTAL_HCP_UNIVERSE
    const specialties = ['Cardiology', 'Endocrinology', 'Neurology', 'Oncology', 'Rheumatology'];
    const territories = Array.from({ length: 20 }, (_, i) => `T-${String(i + 1).padStart(2, '0')}`);
    const regions = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'];
    
    for (let i = 0; i < count; i++) {
      const hcpNumber = this.hcpCache.size + i + 1;
      await prisma.hCP.create({
        data: {
          name: `Dr. Generated HCP ${hcpNumber}`,
          npi: `${2000000000 + hcpNumber}`,
          specialty: specialties[i % specialties.length],
          territory: territories[i % territories.length],
          region: regions[i % regions.length],
          tier: ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)],
          address: {
            street: `${100 + i} Medical Center`,
            city: 'City',
            state: 'ST',
            zip: '10001'
          },
          practiceInfo: {
            name: 'Medical Practice',
            type: 'Hospital',
            size: 'Medium'
          }
        }
      });
    }
  }
}

// Export singleton instance
export const centralDataService = CentralDataService.getInstance();