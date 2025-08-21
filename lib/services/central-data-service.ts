// Central Data Service - Single source of truth for all DCE OmniVerse data
// This service ensures data consistency across all modules and agents
// Uses MockDataService to avoid PrismaClient in browser environments

import { MockDataService } from '@/lib/services/mock-data-service';
import { 
  HCP, 
  PrescribingData, 
  PatientMix, 
  Engagement,
  HCPBarrierProfile,
  PHARMA_BARRIERS,
  PharmChannel,
  ContentCategory,
  DetailedEngagement
} from '@/lib/types/pharma';

// Use mock data service to avoid PrismaClient in browser
const mockDataService = MockDataService.getInstance();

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
    
    try {
      // Load from mock data service
      const hcps = await mockDataService.getHCPs({
        limit: this.TOTAL_HCP_UNIVERSE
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
    } catch (error) {
      // If database is not available, fall back to mock data
      console.log('Database not available, using mock data generation');
      return this.generateMockHCPList();
    }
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
    
    // Fetch actual data from mock service (avoiding Prisma in browser)
    // For now, generate mock data as we're in demo mode
    const prescribingData: any[] = [];
    const engagements: any[] = [];
    
    // Generate mock prescribing data for each period
    for (const period of periods) {
      prescribingData.push({
        hcpId,
        period,
        rxCount: Math.floor(Math.random() * 100) + 20,
        rxValue: Math.random() * 50000 + 10000,
        marketShare: Math.random() * 0.3
      });
    }
    
    // Generate mock engagement data
    for (let i = 0; i < 10; i++) {
      engagements.push({
        hcpId,
        date: new Date(Date.now() - i * 30 * 24 * 60 * 60 * 1000),
        channel: ['Field', 'Email', 'Virtual'][Math.floor(Math.random() * 3)],
        engagementScore: Math.random() * 100
      });
    }
    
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
    
    try {
      // Database calls commented out - using mock data instead
      // const personaAnalyses = await prisma.personaAnalysis.findMany({
      //   where: { hcpId: { in: targetHcpIds } },
      //   orderBy: { analysisDate: 'desc' }
      // });
      
      // Fall through to mock data generation
      throw new Error('Using mock data');
    } catch (error) {
      // If database is not available, generate mock barrier profiles
      console.log('Database not available for barrier profiles, generating mock data');
      return this.generateMockBarrierProfiles(targetHcpIds);
    }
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
    // Database calls commented out - using mock data instead
    for (const result of results) {
      // await prisma.personaAnalysis.create({
      //   data: {
      //     hcpId: result.hcpId,
      //     barrierScores: result.barriers,
      //     primaryBarrierId: result.primaryBarrier,
      //     classification: 'barrier-based',
      //     confidence: result.confidence,
      //     analysisDate: new Date()
      //   }
      // });
      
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
    
    // Database calls commented out - using mock data instead
    // const predictions = await prisma.potentialPrediction.findMany({
    //   where: { hcpId: { in: targetHcpIds } },
    //   orderBy: { predictionDate: 'desc' }
    // });
    
    // Use mock data instead
    const predictions: any[] = [];
    const records = predictions.map((p: any) => this.toPotentialPredictionRecord(p));
    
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
      // await prisma.potentialPrediction.create({
      //   data: {
      //     hcpId: prediction.hcpId,
      //     depthOpportunity: prediction.depthOpportunity, // Store as JSON
      //     breadthOpportunity: prediction.breadthOpportunity, // Store as JSON
      //     totalOpportunity: prediction.totalOpportunity,
      //     modelConfidence: (prediction.depthOpportunity.confidence + prediction.breadthOpportunity.confidence) / 2,
      //     modelVersion: prediction.modelVersion,
      //     configuration: prediction.configuration,
      //     riskFactors: prediction.riskFactors,
      //     recommendedActions: prediction.recommendedActions,
      //     predictionDate: new Date()
      //   }
      // });
      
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

  /**
   * Generate mock HCP list when database is not available
   * Uses MockDataService to generate realistic HCP data
   */
  private async generateMockHCPList(): Promise<HCPMasterRecord[]> {
    const mockService = MockDataService.getInstance();
    const mockHCPs = mockService.getHCPList();
    
    console.log(`Mock HCPs retrieved: ${mockHCPs ? mockHCPs.length : 'undefined'}`);
    
    // If no mock HCPs, generate them
    if (!mockHCPs || mockHCPs.length === 0) {
      console.log('No mock HCPs found, generating fallback data');
      return this.generateFallbackHCPList();
    }
    
    // Generate master records for all HCPs
    const masterRecords: HCPMasterRecord[] = [];
    
    for (let i = 0; i < Math.min(mockHCPs.length, this.TOTAL_HCP_UNIVERSE); i++) {
      const hcp = mockHCPs[i];
      
      // Generate comprehensive data for each HCP
      const masterRecord: HCPMasterRecord = {
        id: hcp.id,
        name: hcp.name,
        npi: hcp.npi,
        specialty: hcp.specialty,
        territory: hcp.territory,
        region: hcp.region,
        tier: hcp.tier,
        performanceMetricsIds: [`perf_${hcp.id}_1`, `perf_${hcp.id}_2`],
        personaAnalysisId: `persona_${hcp.id}`,
        potentialPredictionId: `potential_${hcp.id}`,
        preferenceMappingId: `pref_${hcp.id}`,
        microsegmentId: `segment_${hcp.id}`
      };
      
      masterRecords.push(masterRecord);
      this.hcpCache.set(hcp.id, masterRecord);
    }
    
    return masterRecords;
  }

  private generateMockPersonaData(hcpId: string, index: number): any {
    const barriers = ['B001', 'B002', 'B003', 'B004', 'B005'];
    const primaryBarrier = barriers[index % barriers.length];
    const secondaryBarrier = barriers[(index + 1) % barriers.length];
    
    return {
      primaryBarrier,
      secondaryBarriers: [secondaryBarrier],
      barrierIntensity: {
        [primaryBarrier]: 0.7 + Math.random() * 0.3,
        [secondaryBarrier]: 0.4 + Math.random() * 0.3
      },
      personaType: ['Early Adopter', 'Conservative', 'Skeptic', 'Enthusiast'][index % 4],
      engagementReadiness: Math.random() * 0.8 + 0.2,
      lastAnalyzed: new Date()
    };
  }

  private generateMockPerformanceData(hcpId: string, index: number): any {
    const baseValue = 50000 + Math.random() * 450000;
    
    return {
      currentRx: Math.floor(baseValue / 1000),
      rxTrend: -0.2 + Math.random() * 0.4,
      marketShare: Math.random() * 0.3,
      shareOfVoice: Math.random() * 0.4,
      competitorAlignment: Math.random(),
      patientVolume: Math.floor(100 + Math.random() * 900),
      prescribingVelocity: Math.random() * 2,
      lastQuarterPerformance: {
        revenue: baseValue,
        units: Math.floor(baseValue / 500),
        growth: -0.1 + Math.random() * 0.3
      }
    };
  }

  private generateMockPotentialData(hcpId: string, index: number): any {
    const depth = 20000 + Math.random() * 80000;
    const breadth = 10000 + Math.random() * 40000;
    
    return {
      depthOpportunity: depth,
      breadthOpportunity: breadth,
      totalOpportunity: depth + breadth,
      conversionProbability: 0.3 + Math.random() * 0.5,
      timeToConversion: Math.floor(3 + Math.random() * 9),
      requiredInvestment: (depth + breadth) * 0.1,
      expectedROI: 2.5 + Math.random() * 2,
      riskScore: Math.random()
    };
  }

  private generateMockPreferenceData(hcpId: string, index: number): any {
    const channels = ['Detailing', '3rd Party Emails', 'HQ Emails', 'Medscape eDetails', 'Doximity eDetails'];
    const content = ['Efficacy', 'Safety', 'Guidelines', 'Patient Stories', 'Real-World Evidence'];
    
    // Create pattern-based preferences
    const patterns = ['digital-first', 'traditional', 'hybrid', 'minimal'];
    const pattern = patterns[index % patterns.length];
    
    let channelPrefs, contentPrefs, frequency;
    
    switch(pattern) {
      case 'digital-first':
        channelPrefs = ['Medscape eDetails', 'HQ Emails', 'Doximity eDetails'];
        contentPrefs = ['Efficacy', 'Real-World Evidence', 'Guidelines'];
        frequency = 'High Touch';
        break;
      case 'traditional':
        channelPrefs = ['Detailing', '3rd Party Emails', 'Speaker Programs'];
        contentPrefs = ['Safety', 'Patient Stories', 'Guidelines'];
        frequency = 'Medium Touch';
        break;
      case 'hybrid':
        channelPrefs = ['Detailing', 'Medscape eDetails', 'HQ Emails'];
        contentPrefs = ['Efficacy', 'Safety', 'Real-World Evidence'];
        frequency = 'High Touch';
        break;
      default:
        channelPrefs = ['HQ Emails', 'Medscape eDetails'];
        contentPrefs = ['Guidelines', 'Safety'];
        frequency = 'Low Touch';
    }
    
    return {
      preferredChannels: channelPrefs,
      preferredContent: contentPrefs,
      engagementFrequency: frequency,
      bestTimeToContact: ['Morning', 'Afternoon', 'Evening'][index % 3],
      responseRate: 0.2 + Math.random() * 0.6,
      digitalAffinity: pattern === 'digital-first' ? 0.8 + Math.random() * 0.2 : 0.3 + Math.random() * 0.4,
      lastEngagement: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000)
    };
  }

  private generateMockMicrosegmentData(hcpId: string, index: number): any {
    const segments = ['Champions', 'Growers', 'Converters', 'Defenders', 'Maintainers'];
    const segment = segments[index % segments.length];
    
    return {
      segment,
      priority: Math.floor(index % 5) + 1,
      strategicValue: ['High', 'Medium', 'Low'][index % 3],
      engagementStrategy: `${segment}-specific multi-channel approach`,
      expectedImpact: 10000 + Math.random() * 90000,
      confidenceScore: 0.7 + Math.random() * 0.3
    };
  }

  /**
   * Generate fallback HCP list when MockDataService is empty
   */
  private generateFallbackHCPList(): HCPMasterRecord[] {
    const masterRecords: HCPMasterRecord[] = [];
    const specialties = ['Cardiology', 'Oncology', 'Immunology', 'Endocrinology', 'Neurology'];
    const regions = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'];
    const territories = Array.from({ length: 20 }, (_, i) => `T-${String(i + 1).padStart(2, '0')}`);
    
    for (let i = 0; i < this.TOTAL_HCP_UNIVERSE; i++) {
      const hcpId = `HCP-${String(i + 1).padStart(5, '0')}`;
      
      const masterRecord: HCPMasterRecord = {
        id: hcpId,
        name: `Dr. ${['James', 'Sarah', 'Michael', 'Emily', 'David'][i % 5]} ${['Johnson', 'Smith', 'Williams', 'Brown'][i % 4]}`,
        npi: `${1000000000 + i}`,
        specialty: specialties[i % specialties.length],
        territory: territories[i % territories.length],
        region: regions[i % regions.length],
        tier: ['A', 'B', 'C', 'D'][i % 4],
        performanceMetricsIds: [`perf_${hcpId}_1`, `perf_${hcpId}_2`],
        personaAnalysisId: `persona_${hcpId}`,
        potentialPredictionId: `potential_${hcpId}`,
        preferenceMappingId: `pref_${hcpId}`,
        microsegmentId: `segment_${hcpId}`
      };
      
      masterRecords.push(masterRecord);
      this.hcpCache.set(hcpId, masterRecord);
    }
    
    return masterRecords;
  }

  /**
   * Generate mock barrier profiles when database is not available
   */
  private async generateMockBarrierProfiles(hcpIds: string[]): Promise<BarrierProfileRecord[]> {
    const profiles: BarrierProfileRecord[] = [];
    const masterList = await this.getMasterHCPList();
    
    for (const hcpId of hcpIds) {
      const hcp = masterList.find(h => h.id === hcpId);
      const index = masterList.findIndex(h => h.id === hcpId);
      
      if (hcp) {
        const barriers = ['B001', 'B002', 'B003', 'B004', 'B005'];
        const primaryBarrier = barriers[index % barriers.length];
        const secondaryBarrier = barriers[(index + 1) % barriers.length];
        
        const profile: BarrierProfileRecord = {
          hcpId,
          primaryBarrier,
          secondaryBarriers: [secondaryBarrier],
          barriers: [
            {
              barrierId: primaryBarrier,
              likelihood: 0.8 + Math.random() * 0.2,
              impact: 0.7 + Math.random() * 0.3,
              confidence: 0.75 + Math.random() * 0.2
            },
            {
              barrierId: secondaryBarrier,
              likelihood: 0.5 + Math.random() * 0.3,
              impact: 0.4 + Math.random() * 0.3,
              confidence: 0.65 + Math.random() * 0.2
            }
          ],
          analysisDate: new Date(),
          barrierCount: 2
        };
        
        profiles.push(profile);
        this.barrierCache.set(hcpId, profile);
      }
    }
    
    return profiles;
  }

  private async generateMissingHCPs(count: number): Promise<void> {
    // Generate missing HCPs to reach TOTAL_HCP_UNIVERSE
    const specialties = ['Cardiology', 'Endocrinology', 'Neurology', 'Oncology', 'Rheumatology'];
    const territories = Array.from({ length: 20 }, (_, i) => `T-${String(i + 1).padStart(2, '0')}`);
    const regions = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'];
    
    for (let i = 0; i < count; i++) {
      const hcpNumber = this.hcpCache.size + i + 1;
      // await prisma.hCP.create({
      //   data: {
      //     name: `Dr. Generated HCP ${hcpNumber}`,
      //     npi: `${2000000000 + hcpNumber}`,
      //     specialty: specialties[i % specialties.length],
      //     territory: territories[i % territories.length],
      //     region: regions[i % regions.length],
      //     tier: ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)],
      //     address: {
      //       street: `${100 + i} Medical Center`,
      //       city: 'City',
      //       state: 'ST',
      //       zip: '10001'
      //     },
      //     practiceInfo: {
      //       name: 'Medical Practice',
      //       type: 'Hospital',
      //       size: 'Medium'
      //     }
      //   }
      // });
    }
  }

  /**
   * Generate detailed engagement history for HCPs
   * This method creates realistic engagement patterns for preference analysis
   */
  async generateDetailedEngagementHistory(
    hcpId: string,
    months: number = 12
  ): Promise<DetailedEngagement[]> {
    const engagements: DetailedEngagement[] = [];
    const now = new Date();
    
    // Determine engagement pattern based on HCP characteristics
    const hcp = this.hcpCache.get(hcpId);
    const pattern = this.determineEngagementPattern(hcpId, hcp?.tier);
    
    // Generate engagements for each month
    for (let month = 0; month < months; month++) {
      const engagementsThisMonth = this.getMonthlyEngagementVolume(pattern);
      
      for (let i = 0; i < engagementsThisMonth; i++) {
        const daysAgo = month * 30 + Math.floor(Math.random() * 30);
        const timestamp = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        
        const engagement = this.createEngagementRecord(
          hcpId,
          timestamp,
          pattern,
          i,
          month
        );
        
        engagements.push(engagement);
      }
    }
    
    return engagements.sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  /**
   * Determine engagement pattern based on HCP characteristics
   */
  private determineEngagementPattern(
    hcpId: string,
    tier?: string
  ): 'digital_native' | 'traditional' | 'hybrid' | 'low_touch' {
    // Use tier and ID hash for consistent pattern assignment
    const hash = hcpId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    
    if (tier === 'A') {
      // Tier A HCPs are typically high-touch traditional or hybrid
      return hash % 2 === 0 ? 'traditional' : 'hybrid';
    } else if (tier === 'B') {
      // Tier B can be any pattern
      const patterns: Array<'digital_native' | 'traditional' | 'hybrid'> = 
        ['digital_native', 'traditional', 'hybrid'];
      return patterns[hash % 3];
    } else if (tier === 'C') {
      // Tier C tends to be hybrid or digital
      return hash % 2 === 0 ? 'hybrid' : 'digital_native';
    } else {
      // Tier D is typically low touch
      return 'low_touch';
    }
  }

  /**
   * Get monthly engagement volume by pattern
   */
  private getMonthlyEngagementVolume(pattern: string): number {
    switch (pattern) {
      case 'traditional':
        return 3 + Math.floor(Math.random() * 2); // 3-4 engagements
      case 'digital_native':
        return 5 + Math.floor(Math.random() * 3); // 5-7 engagements
      case 'hybrid':
        return 4 + Math.floor(Math.random() * 2); // 4-5 engagements
      case 'low_touch':
        return Math.floor(Math.random() * 2); // 0-1 engagements
      default:
        return 2;
    }
  }

  /**
   * Create a detailed engagement record
   */
  private createEngagementRecord(
    hcpId: string,
    timestamp: Date,
    pattern: string,
    sequenceInMonth: number,
    monthIndex: number
  ): DetailedEngagement {
    const channel = this.selectChannel(pattern, sequenceInMonth);
    const contentCategory = this.selectContent(channel, pattern);
    const metrics = this.generateEngagementMetrics(pattern, channel);
    
    return {
      id: `eng_${hcpId}_${timestamp.getTime()}`,
      hcpId,
      timestamp,
      channel,
      contentCategory,
      contentTitle: `${contentCategory} - ${this.generateContentTitle(contentCategory)}`,
      engagementMetrics: {
        opened: Math.random() < metrics.openRate,
        clickThrough: Math.random() < metrics.clickRate,
        timeSpent: Math.floor(metrics.avgTimeSeconds * (0.7 + Math.random() * 0.6)),
        scrollDepth: channel.includes('Email') || channel.includes('eDetail') 
          ? Math.floor(40 + Math.random() * 60) : undefined,
        actionsCompleted: this.generateActions(channel, metrics.clickRate),
        downloaded: Math.random() < metrics.downloadRate,
        shared: Math.random() < metrics.shareRate,
        followUpRequested: Math.random() < 0.08,
        feedbackProvided: Math.random() < 0.03 ? 'Helpful content' : undefined
      },
      contextualFactors: {
        dayOfWeek: timestamp.getDay(),
        timeOfDay: this.getTimeOfDay(timestamp.getHours()),
        sequencePosition: sequenceInMonth,
        previousEngagementGap: sequenceInMonth > 0 ? Math.floor(Math.random() * 10) + 3 : 0,
        campaignId: `camp_${monthIndex}_${Math.floor(sequenceInMonth / 2)}`,
        triggerEvent: sequenceInMonth === 0 ? 'New indication approved' : undefined
      },
      outcome: Math.random() < 0.25 ? {
        prescriptionChange: this.getPrescriptionChange(pattern),
        nextBestAction: this.getNextBestAction(contentCategory),
        barrierAddressed: `B00${Math.floor(Math.random() * 5) + 1}`
      } : undefined
    };
  }

  /**
   * Select channel based on pattern and sequence
   */
  private selectChannel(pattern: string, sequence: number): PharmChannel {
    const channelMaps: Record<string, PharmChannel[]> = {
      'traditional': ['Detailing', '3rd Party Emails', 'Display Ads', 'Speaker Programs', 'Detailing'],
      'digital_native': ['Medscape eDetails', 'HQ Emails', 'Medscape Alerts', 'Display Ads', 'Doximity eDetails'],
      'hybrid': ['3rd Party Emails', 'Medscape eDetails', 'Doximity eDetails', 'HQ Emails', 'Detailing'],
      'low_touch': ['HQ Emails', 'Medscape Alerts', 'Display Ads']
    };
    
    const channels = channelMaps[pattern] || channelMaps['hybrid'];
    return channels[sequence % channels.length];
  }

  /**
   * Select content category based on channel
   */
  private selectContent(channel: PharmChannel, pattern: string): ContentCategory {
    const contentMaps: Record<PharmChannel, ContentCategory[]> = {
      'Detailing': ['Efficacy', 'Safety', 'Patient Profile Stories', 'Real-World Evidence'],
      'Samples': ['Efficacy', 'Dosing & Administration'],
      'Speaker Programs': ['Efficacy', 'Patient Profile Stories', 'Real-World Evidence'],
      'Display Ads': ['Efficacy', 'Patient Profile Stories'],
      'Medscape Alerts': ['Safety', 'Guidelines & Recommendations', 'Access & Reimbursement'],
      'Doximity Alerts': ['Safety', 'Guidelines & Recommendations', 'Access & Reimbursement'],
      'Medscape eDetails': ['MOA', 'Efficacy', 'Real-World Evidence', 'Safety'],
      'Doximity eDetails': ['MOA', 'Efficacy', 'Real-World Evidence', 'Safety'],
      'HQ Emails': ['Guidelines & Recommendations', 'Access & Reimbursement', 'Efficacy'],
      '3rd Party Emails': ['Guidelines & Recommendations', 'Dosing & Administration', 'Safety']
    };
    
    const categories = contentMaps[channel] || ['Efficacy'];
    return categories[Math.floor(Math.random() * categories.length)];
  }

  /**
   * Generate engagement metrics based on pattern and channel
   */
  private generateEngagementMetrics(pattern: string, channel: PharmChannel) {
    const baseMetrics = {
      'traditional': { openRate: 0.7, clickRate: 0.3, avgTimeSeconds: 300, downloadRate: 0.15, shareRate: 0.08 },
      'digital_native': { openRate: 0.85, clickRate: 0.45, avgTimeSeconds: 180, downloadRate: 0.35, shareRate: 0.25 },
      'hybrid': { openRate: 0.75, clickRate: 0.35, avgTimeSeconds: 240, downloadRate: 0.25, shareRate: 0.15 },
      'low_touch': { openRate: 0.45, clickRate: 0.15, avgTimeSeconds: 90, downloadRate: 0.08, shareRate: 0.03 }
    };
    
    const metrics = { ...baseMetrics[pattern as keyof typeof baseMetrics] || baseMetrics['hybrid'] };
    
    // Adjust for channel type
    if (channel === 'Detailing') {
      metrics.openRate = 1.0;
      metrics.avgTimeSeconds *= 3;
    } else if (channel === 'Display Ads') {
      metrics.avgTimeSeconds *= 0.2;
      metrics.clickRate *= 0.5;
    } else if (channel === 'Speaker Programs') {
      metrics.avgTimeSeconds *= 5;
      metrics.shareRate *= 2;
    }
    
    return metrics;
  }

  /**
   * Generate actions based on channel
   */
  private generateActions(channel: PharmChannel, clickRate: number): string[] {
    const actions: string[] = [];
    
    if (Math.random() < clickRate) {
      if (channel.includes('eDetail')) {
        actions.push('Viewed efficacy data', 'Clicked safety tab');
      } else if (channel === 'Detailing') {
        actions.push('Discussed patient case', 'Requested samples');
      } else if (channel.includes('Email')) {
        actions.push('Clicked CTA', 'Downloaded resource');
      } else if (channel.includes('Doximity')) {
        actions.push('Asked question', 'Requested follow-up');
      }
    }
    
    return actions;
  }

  /**
   * Generate content title based on category
   */
  private generateContentTitle(category: ContentCategory): string {
    const titles: Record<ContentCategory, string[]> = {
      'Efficacy': ['Phase 3 Results', 'Superiority Data', 'Long-term Outcomes'],
      'Safety': ['Safety Profile Update', 'AE Management Guide', 'Drug Interaction Alert'],
      'Guidelines & Recommendations': ['Updated Treatment Algorithm', 'Clinical Guidelines 2025', 'Expert Consensus'],
      'Patient Profile Stories': ['Success Story: Type 2 Diabetes', 'Patient Journey', 'Quality of Life Improvement'],
      'MOA': ['Mechanism of Action Video', 'Pathway Inhibition', 'Pharmacokinetics Review'],
      'Real-World Evidence': ['Registry Analysis', 'Comparative Effectiveness', '5-Year Follow-up Data'],
      'Dosing & Administration': ['Dosing Calculator', 'Administration Guide', 'Titration Protocol'],
      'Access & Reimbursement': ['Coverage Update', 'PA Toolkit', 'Patient Assistance Program']
    };
    
    const categoryTitles = titles[category] || ['Clinical Update'];
    return categoryTitles[Math.floor(Math.random() * categoryTitles.length)];
  }

  /**
   * Get prescription change outcome
   */
  private getPrescriptionChange(pattern: string): 'increased' | 'maintained' | 'decreased' | 'none' {
    const changes: Array<'increased' | 'maintained' | 'decreased' | 'none'> = 
      pattern === 'traditional' || pattern === 'hybrid' 
        ? ['increased', 'increased', 'maintained', 'none']
        : ['maintained', 'none', 'none', 'decreased'];
    
    return changes[Math.floor(Math.random() * changes.length)];
  }

  /**
   * Get next best action based on content
   */
  private getNextBestAction(category: ContentCategory): string {
    const actions: Record<ContentCategory, string> = {
      'Efficacy': 'Schedule follow-up with updated data',
      'Safety': 'Provide AE management resources',
      'Guidelines & Recommendations': 'Discuss implementation strategy',
      'Patient Profile Stories': 'Share similar patient cases',
      'MOA': 'Offer deep-dive educational session',
      'Real-World Evidence': 'Review local outcomes data',
      'Dosing & Administration': 'Provide dosing support tools',
      'Access & Reimbursement': 'Connect with reimbursement specialist'
    };
    
    return actions[category] || 'Schedule follow-up';
  }

  /**
   * Get time of day category
   */
  private getTimeOfDay(hour: number): 'morning' | 'afternoon' | 'evening' | 'night' {
    if (hour < 6) return 'night';
    if (hour < 12) return 'morning';
    if (hour < 18) return 'afternoon';
    if (hour < 22) return 'evening';
    return 'night';
  }
  
  /**
   * Generate mock engagements for an HCP
   */
  private generateMockEngagements(hcpId: string, months: number): any[] {
    const engagements = [];
    const now = new Date();
    
    for (let month = 0; month < months; month++) {
      const engagementsPerMonth = 2 + Math.floor(Math.random() * 3);
      
      for (let i = 0; i < engagementsPerMonth; i++) {
        const daysAgo = month * 30 + Math.floor(Math.random() * 30);
        const date = new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000);
        
        engagements.push({
          hcpId,
          date,
          channel: ['Field', 'Email', 'Virtual', 'Web'][Math.floor(Math.random() * 4)],
          type: 'Promotional',
          responseScore: Math.random(),
          duration: 15 + Math.floor(Math.random() * 45)
        });
      }
    }
    
    return engagements;
  }
  
  /**
   * Generate persona analysis for an HCP
   */
  private generatePersonaAnalysis(hcpId: string): any {
    const barriers = PHARMA_BARRIERS.slice(0, 1 + Math.floor(Math.random() * 3));
    
    return {
      hcpId,
      analysisDate: new Date(),
      primaryBarriers: barriers.map(b => ({
        barrierId: b.id,
        name: b.name,
        likelihood: 0.3 + Math.random() * 0.6,
        severity: ['High', 'Medium', 'Low'][Math.floor(Math.random() * 3)]
      })),
      confidenceScore: 0.7 + Math.random() * 0.25
    };
  }
  
  /**
   * Generate potential prediction for an HCP
   */
  private generatePotentialPrediction(hcpId: string): any {
    const depth = 5000 + Math.random() * 20000;
    const breadth = 3000 + Math.random() * 15000;
    
    return {
      hcpId,
      predictionDate: new Date(),
      depth_opportunity: depth,
      breadth_opportunity: breadth,
      total_opportunity: depth + breadth,
      confidence_score: 0.7 + Math.random() * 0.2,
      model_version: 'ensemble_v2'
    };
  }
}

// Export singleton instance
export const centralDataService = CentralDataService.getInstance();