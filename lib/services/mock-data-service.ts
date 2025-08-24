// Comprehensive Mock Data Service for DCE OmniVerse
// Generates realistic pharmaceutical data for all 6 agents

import { 
  HCP, 
  PrescribingData, 
  PatientMix, 
  Barrier,
  HCPOpportunity,
  Territory,
  Channel,
  ContentAsset,
  CustomerJourney,
  JourneyStage,
  TouchpointSequence,
  FieldSuggestion,
  NextBestAction,
  PHARMA_BARRIERS,
  CustomBarrier
} from '@/lib/types/pharma';
import { kv } from '@vercel/kv';

// Additional interfaces for dynamic modifications
interface StoredCustomBarrier {
  id: string;
  sessionId: string;
  name: string;
  description: string;
  category: string;
  severity: 'High' | 'Medium' | 'Low';
  inferenceLogic: any;
  kpiMapping: string[];
  affectedHCPs?: number;
  createdAt: Date;
}

interface ChatInteraction {
  id: string;
  sessionId: string;
  agentId: string;
  userQuery: string;
  agentResponse: string;
  queryIntent: any;
  dataAccessed: any;
  toolsInvoked: string[];
  responseTimeMs: number;
  createdAt: Date;
}

interface WorkflowSession {
  id: string;
  workflowId: string;
  brandContext: any;
  state: any;
  createdAt: Date;
  updatedAt: Date;
}

interface ModuleExecution {
  id: string;
  sessionId: string;
  moduleId: string;
  status: string;
  inputData: any;
  outputData: any;
  createdAt: Date;
}

// Use global storage to persist data across API calls in Next.js
const globalStorage = global as any;
if (!globalStorage.mockDataPersistentStorage) {
  globalStorage.mockDataPersistentStorage = {
    customBarriers: new Map<string, StoredCustomBarrier>(),
    sessionBarriers: new Map<string, StoredCustomBarrier[]>(), // Session-specific barriers
    chatInteractions: new Map<string, ChatInteraction>(),
    workflowSessions: new Map<string, WorkflowSession>(),
    moduleExecutions: new Map<string, ModuleExecution>()
  };
}

export class MockDataService {
  private static instance: MockDataService;
  private hcpDatabase: Map<string, HCP> = new Map();
  private prescribingHistory: Map<string, PrescribingData[]> = new Map();
  private contentLibrary: Map<string, ContentAsset> = new Map();
  private journeyData: Map<string, CustomerJourney> = new Map();
  
  // Use global storage for dynamic modifications to persist across API calls
  private customBarriers = globalStorage.mockDataPersistentStorage.customBarriers;
  private sessionBarriers = globalStorage.mockDataPersistentStorage.sessionBarriers;
  private chatInteractions = globalStorage.mockDataPersistentStorage.chatInteractions;
  private workflowSessions = globalStorage.mockDataPersistentStorage.workflowSessions;
  private moduleExecutions = globalStorage.mockDataPersistentStorage.moduleExecutions;
  private hcpBarrierUpdates: Map<string, string[]> = new Map(); // HCP ID -> Barrier IDs
  
  // Key metrics for consistent data across agents
  private readonly TOTAL_HCPS = 2847;
  private readonly TOTAL_BUDGET = 47000000; // $47M
  private readonly TOTAL_CONTENT_ASSETS = 1247;
  private readonly TOTAL_REPS = 245;
  private readonly AVG_ROI = 3.2;
  
  private constructor() {
    this.initializeDatabase();
  }
  
  static getInstance(): MockDataService {
    if (!MockDataService.instance) {
      MockDataService.instance = new MockDataService();
    }
    return MockDataService.instance;
  }
  
  private initializeDatabase(): void {
    // Initialize HCP database with realistic profiles
    this.generateHCPDatabase();
    this.generatePrescribingHistory();
    this.generateContentLibrary();
    this.generateJourneyData();
  }
  
  // ==================== HCP & Customer Data ====================
  
  private generateHCPDatabase(): void {
    const specialties = ['Cardiology', 'Oncology', 'Immunology', 'Endocrinology', 'Neurology', 'Pulmonology'];
    const regions = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'];
    const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'Boston', 'Atlanta'];
    
    for (let i = 0; i < this.TOTAL_HCPS; i++) {
      const hcpId = `HCP-${String(i + 1).padStart(5, '0')}`;
      const specialty = specialties[i % specialties.length];
      const region = regions[i % regions.length];
      const city = cities[i % cities.length];
      
      const hcp: HCP = {
        id: hcpId,
        name: this.generateHCPName(i),
        npi: `${1000000000 + i}`,
        specialty,
        degree: ['MD', 'DO', 'MD, PhD'][i % 3],
        tier: this.calculateTier(i),
        segment: this.calculateSegment(i),
        decile: Math.floor(Math.random() * 10) + 1,
        territory: `T-${String((i % 20) + 1).padStart(2, '0')}`,
        region,
        address: {
          street: `${100 + i} Medical Plaza`,
          city,
          state: this.getStateForCity(city),
          zip: `${10000 + (i * 137) % 90000}`
        },
        practice: {
          name: `${city} ${['Medical Center', 'Health System', 'Clinic', 'Associates'][i % 4]}`,
          type: ['Hospital', 'Private Practice', 'Clinic', 'Academic Medical Center'][i % 4] as any,
          size: ['Small', 'Medium', 'Large'][Math.floor(Math.random() * 3)] as any
        },
        lastCallDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        nextScheduledCall: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000)
      };
      
      this.hcpDatabase.set(hcpId, hcp);
    }
  }
  
  private generateHCPName(index: number): string {
    const firstNames = ['James', 'Sarah', 'Michael', 'Emily', 'David', 'Jennifer', 'Robert', 'Lisa', 
                        'William', 'Maria', 'John', 'Patricia', 'Richard', 'Elizabeth', 'Thomas', 'Susan'];
    const lastNames = ['Johnson', 'Smith', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Chen',
                       'Anderson', 'Taylor', 'Martinez', 'Thompson', 'Garcia', 'Jones', 'Rodriguez', 'Lee'];
    
    return `Dr. ${firstNames[index % firstNames.length]} ${lastNames[Math.floor(index / 16) % lastNames.length]}`;
  }
  
  private calculateTier(index: number): 'A' | 'B' | 'C' | 'D' {
    const tierDistribution = index % 100;
    if (tierDistribution < 15) return 'A'; // 15% A tier
    if (tierDistribution < 40) return 'B'; // 25% B tier
    if (tierDistribution < 70) return 'C'; // 30% C tier
    return 'D'; // 30% D tier
  }
  
  private calculateSegment(index: number): string {
    const segments = ['High Prescriber', 'Growth Potential', 'Maintain', 'Monitor', 'New Opportunity'];
    const weights = [0.15, 0.25, 0.30, 0.20, 0.10]; // Distribution weights
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < segments.length; i++) {
      cumulative += weights[i];
      if (random < cumulative) {
        return segments[i];
      }
    }
    
    return segments[segments.length - 1];
  }
  
  private getStateForCity(city: string): string {
    const cityStateMap: Record<string, string> = {
      'New York': 'NY',
      'Los Angeles': 'CA',
      'Chicago': 'IL',
      'Houston': 'TX',
      'Phoenix': 'AZ',
      'Philadelphia': 'PA',
      'Boston': 'MA',
      'Atlanta': 'GA'
    };
    return cityStateMap[city] || 'NY';
  }
  
  // ==================== Prescribing & Clinical Data ====================
  
  private generatePrescribingHistory(): void {
    const months = ['2024-01', '2024-02', '2024-03', '2024-04', '2024-05', '2024-06',
                   '2024-07', '2024-08', '2024-09', '2024-10', '2024-11', '2024-12'];
    
    this.hcpDatabase.forEach((hcp, hcpId) => {
      const prescribingData: PrescribingData[] = [];
      let baseRx = Math.floor(Math.random() * 80) + 20; // Base prescriptions 20-100
      
      months.forEach((period, monthIndex) => {
        // Create realistic trends
        const trendFactor = 1 + (Math.random() - 0.5) * 0.2; // ±10% variation
        const seasonalFactor = 1 + Math.sin(monthIndex * Math.PI / 6) * 0.1; // Seasonal variation
        
        const totalRx = Math.floor(baseRx * trendFactor * seasonalFactor);
        const newRx = Math.floor(totalRx * (0.25 + Math.random() * 0.15)); // 25-40% new
        const brandRx = Math.floor(totalRx * (0.2 + Math.random() * 0.4)); // 20-60% brand
        
        prescribingData.push({
          hcpId,
          period,
          totalRx,
          newRx,
          refills: totalRx - newRx,
          brandRx,
          competitorRx: Math.floor(totalRx * 0.3),
          marketShare: brandRx / totalRx,
          trend: this.calculateTrend(monthIndex, prescribingData),
          avgDaysSupply: 30,
          discontinuationRate: Math.random() * 0.2,
          switchRate: Math.random() * 0.1
        });
        
        // Update base for next month
        baseRx = totalRx;
      });
      
      this.prescribingHistory.set(hcpId, prescribingData);
    });
  }
  
  private calculateTrend(currentMonth: number, history: PrescribingData[]): 'Increasing' | 'Stable' | 'Declining' {
    if (history.length < 3) return 'Stable';
    
    const recent = history.slice(-3);
    const avgRecent = recent.reduce((sum, d) => sum + d.totalRx, 0) / recent.length;
    const avgPrior = history.slice(-6, -3).reduce((sum, d) => sum + d.totalRx, 0) / 3;
    
    if (avgRecent > avgPrior * 1.1) return 'Increasing';
    if (avgRecent < avgPrior * 0.9) return 'Declining';
    return 'Stable';
  }
  
  // ==================== Barrier Analysis Data ====================
  
  getBarrierAnalysis(hcpId?: string): BarrierAnalysisResult {
    const barriers = [
      {
        code: 'B001',
        name: 'No/challenging referral pathways',
        prevalence: 0.32,
        avgImpact: 185000,
        affectedHCPs: Math.floor(this.TOTAL_HCPS * 0.32)
      },
      {
        code: 'B002',
        name: 'Managing side effects challenges',
        prevalence: 0.28,
        avgImpact: 142000,
        affectedHCPs: Math.floor(this.TOTAL_HCPS * 0.28)
      },
      {
        code: 'B003',
        name: 'Insurance denials or restrictions',
        prevalence: 0.24,
        avgImpact: 156000,
        affectedHCPs: Math.floor(this.TOTAL_HCPS * 0.24)
      },
      {
        code: 'B004',
        name: 'Product not in formulary',
        prevalence: 0.21,
        avgImpact: 198000,
        affectedHCPs: Math.floor(this.TOTAL_HCPS * 0.21)
      },
      {
        code: 'B005',
        name: 'Requires new diagnostic tool',
        prevalence: 0.18,
        avgImpact: 125000,
        affectedHCPs: Math.floor(this.TOTAL_HCPS * 0.18)
      }
    ];
    
    if (hcpId) {
      const hcp = this.hcpDatabase.get(hcpId);
      if (hcp) {
        // Generate HCP-specific barrier profile
        return {
          hcpId,
          hcpName: hcp.name,
          primaryBarriers: this.generateHCPBarriers(hcp),
          opportunityScore: this.calculateOpportunityScore(hcp),
          recommendations: this.generateBarrierRecommendations(hcp)
        };
      }
    }
    
    return {
      overallBarriers: barriers,
      topOpportunities: this.getTopOpportunityHCPs(10),
      totalBlockedRevenue: barriers.reduce((sum, b) => sum + (b.avgImpact * b.affectedHCPs), 0)
    };
  }
  
  private generateHCPBarriers(hcp: HCP): any[] {
    const barriers: any[] = [];
    const barrierTypes = ['B001', 'B002', 'B003', 'B004', 'B005'];
    
    // Each HCP has 1-3 primary barriers
    const numBarriers = Math.floor(Math.random() * 3) + 1;
    const selectedBarriers = barrierTypes.sort(() => Math.random() - 0.5).slice(0, numBarriers);
    
    selectedBarriers.forEach(code => {
      barriers.push({
        code,
        likelihood: 0.5 + Math.random() * 0.5, // 50-100% likelihood
        impact: Math.floor(100000 + Math.random() * 200000), // $100K-$300K impact
        addressable: Math.random() > 0.3 // 70% addressable
      });
    });
    
    return barriers;
  }
  
  private calculateOpportunityScore(hcp: HCP): number {
    // Complex scoring based on multiple factors
    const tierScore = { 'A': 1.0, 'B': 0.75, 'C': 0.5, 'D': 0.25 }[hcp.tier];
    const decileScore = (11 - hcp.decile) / 10;
    const segmentScore = {
      'High Prescriber': 0.9,
      'Growth Potential': 1.0,
      'Maintain': 0.6,
      'Monitor': 0.4,
      'New Opportunity': 0.8
    }[hcp.segment] || 0.5;
    
    return (tierScore * 0.4 + decileScore * 0.3 + segmentScore * 0.3);
  }
  
  private generateBarrierRecommendations(hcp: HCP): string[] {
    const recommendations = [
      'Schedule peer-to-peer discussion with KOL to address clinical concerns',
      'Provide patient assistance program information to overcome access barriers',
      'Share comparative effectiveness data for formulary committee review',
      'Offer side effect management toolkit and nurse educator support',
      'Facilitate diagnostic tool training and certification program'
    ];
    
    return recommendations.slice(0, 3);
  }
  
  // ==================== Budget & ROI Data ====================
  
  getBudgetData(): BudgetAnalysisResult {
    const channels = [
      { name: 'Field Force', budget: 28000000, roi: 3.5, saturation: 0.75 },
      { name: 'Digital', budget: 8000000, roi: 2.8, saturation: 0.45 },
      { name: 'Speaker Programs', budget: 6000000, roi: 4.2, saturation: 0.60 },
      { name: 'Medical Conferences', budget: 3000000, roi: 2.2, saturation: 0.80 },
      { name: 'Email Marketing', budget: 2000000, roi: 2.5, saturation: 0.35 }
    ];
    
    const totalBudget = channels.reduce((sum, c) => sum + c.budget, 0);
    const weightedROI = channels.reduce((sum, c) => sum + (c.roi * c.budget), 0) / totalBudget;
    
    return {
      totalBudget,
      channels,
      overallROI: weightedROI,
      optimizationPotential: this.calculateOptimizationPotential(channels),
      quarterlyBreakdown: this.generateQuarterlyBudget(channels),
      responseCurves: this.generateResponseCurves(channels)
    };
  }
  
  private calculateOptimizationPotential(channels: any[]): number {
    // Calculate potential ROI improvement through reallocation
    const undersaturated = channels.filter(c => c.saturation < 0.5);
    const oversaturated = channels.filter(c => c.saturation > 0.75);
    
    if (undersaturated.length > 0 && oversaturated.length > 0) {
      const reallocatable = oversaturated.reduce((sum, c) => sum + c.budget * 0.2, 0);
      const potentialGain = reallocatable * 0.15; // 15% improvement potential
      return potentialGain;
    }
    
    return 0;
  }
  
  private generateQuarterlyBudget(channels: any[]): any[] {
    const quarters = ['Q1 2025', 'Q2 2025', 'Q3 2025', 'Q4 2025'];
    return quarters.map(quarter => ({
      quarter,
      allocations: channels.map(c => ({
        channel: c.name,
        amount: c.budget / 4,
        plannedROI: c.roi + (Math.random() - 0.5) * 0.5
      }))
    }));
  }
  
  private generateResponseCurves(channels: any[]): any[] {
    return channels.map(channel => ({
      channel: channel.name,
      curve: this.generateLogCurve(channel.budget, channel.roi, channel.saturation)
    }));
  }
  
  private generateLogCurve(maxBudget: number, maxROI: number, saturation: number): any[] {
    const points: any[] = [];
    const steps = 20;
    
    for (let i = 0; i <= steps; i++) {
      const spend = (maxBudget / steps) * i;
      // Logarithmic curve with saturation
      const roi = maxROI * Math.log(1 + spend / (maxBudget * 0.2)) / Math.log(6) * (1 - saturation * 0.3);
      points.push({ spend, roi: Math.max(0, roi) });
    }
    
    return points;
  }
  
  // ==================== Content & MLR Data ====================
  
  private generateContentLibrary(): void {
    const contentTypes: Array<'Email' | 'Web' | 'Print' | 'Video' | 'Interactive' | 'IVA'> = ['Email', 'Web', 'Print', 'Video', 'Interactive', 'IVA'];
    const therapeuticAreas = ['Cardiology', 'Oncology', 'Immunology', 'Endocrinology'];
    const barriers = ['B001', 'B002', 'B003', 'B004', 'B005'];
    
    for (let i = 0; i < this.TOTAL_CONTENT_ASSETS; i++) {
      const contentId = `CONTENT-${String(i + 1).padStart(5, '0')}`;
      
      const content: ContentAsset = {
        id: contentId,
        title: this.generateContentTitle(i),
        type: contentTypes[i % contentTypes.length],
        theme: `Theme ${i % 5 + 1}`,
        barrier: barriers[Math.floor(Math.random() * barriers.length)],
        status: this.generateMLRStatus(),
        createdDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000),
        approvedDate: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000),
        expiryDate: new Date(Date.now() + Math.random() * 365 * 24 * 60 * 60 * 1000),
        mlrScore: Math.random() * 0.2 + 0.8, // 80-100% MLR score
        tags: [['Product', 'Education', 'Safety'][Math.floor(Math.random() * 3)]]
      };
      
      this.contentLibrary.set(contentId, content);
    }
  }
  
  private generateContentTitle(index: number): string {
    const prefixes = ['Clinical', 'Patient', 'Treatment', 'Efficacy', 'Safety', 'Access'];
    const topics = ['Overview', 'Guidelines', 'Outcomes', 'Benefits', 'Management', 'Support'];
    const suffixes = ['Guide', 'Resource', 'Toolkit', 'Summary', 'Update', 'Brief'];
    
    return `${prefixes[index % prefixes.length]} ${topics[Math.floor(index / 6) % topics.length]} ${suffixes[Math.floor(index / 36) % suffixes.length]}`;
  }
  
  private generateMLRStatus(): 'Draft' | 'In Review' | 'Approved' | 'Live' | 'Expired' | 'Retired' {
    const random = Math.random();
    if (random < 0.60) return 'Approved'; // 60% approved
    if (random < 0.75) return 'Live'; // 15% live
    if (random < 0.85) return 'In Review'; // 10% in review
    if (random < 0.92) return 'Draft'; // 7% draft
    if (random < 0.96) return 'Expired'; // 4% expired
    return 'Retired'; // 4% retired
  }
  
  getContentAnalysis(): ContentAnalysisResult {
    const contentArray = Array.from(this.contentLibrary.values());
    const approved = contentArray.filter(c => c.status === 'Approved');
    const pending = contentArray.filter(c => c.status === 'In Review');
    
    const barrierCoverage = this.analyzeBarrierCoverage(contentArray);
    const channelDistribution = this.analyzeChannelDistribution(contentArray);
    
    return {
      totalAssets: this.TOTAL_CONTENT_ASSETS,
      approvedAssets: approved.length,
      pendingReview: pending.length,
      approvalRate: (approved.length / this.TOTAL_CONTENT_ASSETS) * 100,
      avgReviewTime: 4.2, // days
      barrierCoverage,
      channelDistribution,
      contentGaps: this.identifyContentGaps(barrierCoverage),
      topPerformers: this.getTopPerformingContent(5)
    };
  }
  
  private analyzeBarrierCoverage(content: ContentAsset[]): any {
    const coverage: Record<string, number> = {};
    
    ['B001', 'B002', 'B003', 'B004', 'B005'].forEach(barrier => {
      coverage[barrier] = content.filter(c => c.barrier === barrier).length;
    });
    
    return coverage;
  }
  
  private analyzeChannelDistribution(content: ContentAsset[]): any {
    const distribution: Record<string, number> = {};
    
    content.forEach(c => {
      distribution[c.type] = (distribution[c.type] || 0) + 1;
    });
    
    return distribution;
  }
  
  private identifyContentGaps(coverage: Record<string, number>): string[] {
    const gaps: any[] = [];
    const avgCoverage = Object.values(coverage).reduce((sum, v) => sum + v, 0) / Object.keys(coverage).length;
    
    Object.entries(coverage).forEach(([barrier, count]) => {
      if (count < avgCoverage * 0.8) {
        gaps.push(`Low content coverage for barrier ${barrier} (only ${count} assets)`);
      }
    });
    
    return gaps;
  }
  
  private getTopPerformingContent(limit: number): ContentAsset[] {
    return Array.from(this.contentLibrary.values())
      .sort((a, b) => (b.mlrScore || 0.5) - (a.mlrScore || 0.5))
      .slice(0, limit);
  }
  
  // ==================== Journey & Orchestration Data ====================
  
  private generateJourneyData(): void {
    this.hcpDatabase.forEach((hcp, hcpId) => {
      const stages: JourneyStage[] = [
        { name: 'Awareness', status: 'Completed', engagementLevel: 'Low', touchpoints: 3, keyActivities: ['Email', 'Web'] },
        { name: 'Consideration', status: 'In Progress', engagementLevel: 'Medium', touchpoints: 5, keyActivities: ['Field Visit', 'Conference'] },
        { name: 'Trial', status: 'Not Started', engagementLevel: 'Low', touchpoints: 0, keyActivities: [] },
        { name: 'Adoption', status: 'Not Started', engagementLevel: 'Low', touchpoints: 0, keyActivities: [] },
        { name: 'Advocacy', status: 'Not Started', engagementLevel: 'Low', touchpoints: 0, keyActivities: [] }
      ];
      
      const journey: CustomerJourney = {
        hcpId,
        stages,
        currentStage: 'Consideration',
        predictedNextStage: 'Trial',
        completionProbability: Math.random() * 0.6 + 0.3,
        recommendedSequence: [],
        barriers: ['B001', 'B002'].slice(0, Math.floor(Math.random() * 2) + 1)
      };
      
      this.journeyData.set(hcpId, journey);
    });
  }
  
  private determineJourneyStage(hcp: HCP): string {
    const stages = ['Awareness', 'Consideration', 'Trial', 'Adoption', 'Advocacy'];
    const stageWeights = [0.25, 0.30, 0.20, 0.15, 0.10];
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < stages.length; i++) {
      cumulative += stageWeights[i];
      if (random < cumulative) {
        return stages[i];
      }
    }
    
    return stages[0];
  }
  
  private generateTouchpoints(hcp: HCP): any[] {
    const touchpointTypes = ['Email', 'Call', 'Meeting', 'Conference', 'Digital Ad', 'Webinar'];
    const numTouchpoints = Math.floor(Math.random() * 8) + 3; // 3-10 touchpoints
    const touchpoints: any[] = [];
    
    for (let i = 0; i < numTouchpoints; i++) {
      touchpoints.push({
        type: touchpointTypes[Math.floor(Math.random() * touchpointTypes.length)],
        date: new Date(Date.now() - Math.random() * 180 * 24 * 60 * 60 * 1000),
        engagement: ['Opened', 'Clicked', 'Attended', 'No Response'][Math.floor(Math.random() * 4)],
        duration: Math.floor(Math.random() * 30) + 1 // 1-30 minutes
      });
    }
    
    return touchpoints.sort((a, b) => a.date.getTime() - b.date.getTime());
  }
  
  private generateNBA(hcp: HCP): NextBestAction {
    const actions = [
      { action: 'Schedule F2F Meeting', reason: 'High engagement, ready for deeper discussion' },
      { action: 'Send Clinical Data Email', reason: 'Requested efficacy information' },
      { action: 'Invite to Speaker Program', reason: 'Influence network identified' },
      { action: 'Provide Patient Support Materials', reason: 'Access barriers identified' },
      { action: 'Digital Retargeting Campaign', reason: 'Low recent engagement' }
    ];
    
    const selected = actions[Math.floor(Math.random() * actions.length)];
    
    return {
      hcpId: hcp.id,
      actionId: `NBA-${Date.now()}`,
      action: selected.action,
      channel: ['Field', 'Email', 'Digital', 'Phone'][Math.floor(Math.random() * 4)],
      timing: `Within ${Math.floor(Math.random() * 14) + 1} days`,
      priority: Math.floor(Math.random() * 5) + 1,
      confidence: Math.random() * 0.3 + 0.7, // 70-100% confidence
      expectedImpact: Math.random() * 0.3 + 0.2, // 20-50% overall impact
      reasoning: selected.reason
    };
  }
  
  getJourneyAnalysis(): JourneyAnalysisResult {
    const journeys = Array.from(this.journeyData.values());
    
    const stageDistribution = this.analyzeStageDistribution(journeys);
    const channelEffectiveness = this.analyzeChannelEffectiveness(journeys);
    const conversionFunnel = this.buildConversionFunnel(journeys);
    
    return {
      totalJourneys: journeys.length,
      avgTouchpoints: journeys.reduce((sum, j) => sum + j.stages.reduce((s, stage) => s + stage.touchpoints, 0), 0) / journeys.length,
      avgEngagementScore: journeys.reduce((sum, j) => sum + j.completionProbability, 0) / journeys.length,
      stageDistribution,
      channelEffectiveness,
      conversionFunnel,
      nbaAccuracy: 0.87, // 87% NBA accuracy
      modelPerformance: {
        precision: 0.89,
        recall: 0.85,
        f1Score: 0.87
      }
    };
  }
  
  private analyzeStageDistribution(journeys: CustomerJourney[]): Record<string, number> {
    const distribution: Record<string, number> = {};
    
    journeys.forEach(j => {
      distribution[j.currentStage] = (distribution[j.currentStage] || 0) + 1;
    });
    
    return distribution;
  }
  
  private analyzeChannelEffectiveness(journeys: CustomerJourney[]): any {
    const effectiveness: Record<string, number> = {};
    const counts: Record<string, number> = {};
    
    journeys.forEach(j => {
      j.stages.forEach(stage => {
        stage.keyActivities.forEach(activity => {
          effectiveness[activity] = (effectiveness[activity] || 0) + (stage.engagementLevel === 'High' || stage.engagementLevel === 'Medium' ? 1 : 0);
          counts[activity] = (counts[activity] || 0) + 1;
        });
      });
    });
    
    Object.keys(effectiveness).forEach(channel => {
      effectiveness[channel] = effectiveness[channel] / counts[channel];
    });
    
    return effectiveness;
  }
  
  private buildConversionFunnel(journeys: CustomerJourney[]): any {
    const stages = ['Awareness', 'Consideration', 'Trial', 'Adoption', 'Advocacy'];
    const funnel: any[] = [];
    
    stages.forEach((stage, index) => {
      const count = journeys.filter(j => {
        const stageIndex = stages.indexOf(j.currentStage);
        return stageIndex >= index;
      }).length;
      
      funnel.push({
        stage,
        count,
        percentage: (count / journeys.length) * 100
      });
    });
    
    return funnel;
  }
  
  // ==================== Field & Rep Data ====================
  
  getFieldData(): FieldAnalysisResult {
    const territories = this.generateTerritoryData();
    const repPerformance = this.generateRepPerformance();
    const suggestions = this.generateFieldSuggestions();
    
    return {
      totalReps: this.TOTAL_REPS,
      territories: territories.length,
      avgCallsPerRep: 18.5,
      avgTerritoryCoverage: 0.73,
      repPerformance,
      suggestionMetrics: {
        totalGenerated: suggestions.length,
        adoptionRate: 0.73,
        completionRate: 0.89,
        avgPerRep: suggestions.length / this.TOTAL_REPS
      },
      topPerformers: this.getTopReps(repPerformance, 10),
      improvementAreas: this.identifyImprovementAreas(repPerformance)
    };
  }
  
  private generateTerritoryData(): Territory[] {
    const territories: Territory[] = [];
    
    for (let i = 0; i < 20; i++) {
      const repId = `REP-${String(i + 1).padStart(4, '0')}`;
      const targetCalls = Math.floor(Math.random() * 500) + 200;
      const actualCalls = Math.floor(Math.random() * 400) + 100;
      
      territories.push({
        id: `T-${String(i + 1).padStart(2, '0')}`,
        name: `Territory ${i + 1}`,
        region: ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'][i % 5],
        repId,
        repName: `Rep ${i + 1}`,
        hcpCount: Math.floor(this.TOTAL_HCPS / 20) + Math.floor(Math.random() * 50),
        targetCalls,
        actualCalls,
        attainment: (actualCalls / targetCalls) * 100,
        topOpportunities: [`HCP-${String(i * 10 + 1).padStart(5, '0')}`, `HCP-${String(i * 10 + 2).padStart(5, '0')}`],
        challenges: ['B001', 'B002'].slice(0, Math.floor(Math.random() * 2) + 1)
      });
    }
    
    return territories;
  }
  
  private generateRepPerformance(): any[] {
    const performance: any[] = [];
    
    for (let i = 0; i < this.TOTAL_REPS; i++) {
      performance.push({
        repId: `REP-${String(i + 1).padStart(4, '0')}`,
        name: this.generateRepName(i),
        territory: `T-${String((i % 20) + 1).padStart(2, '0')}`,
        metrics: {
          callsCompleted: Math.floor(Math.random() * 30) + 10,
          hcpsReached: Math.floor(Math.random() * 25) + 5,
          suggestionsAdopted: Math.floor(Math.random() * 20) + 5,
          conversionRate: Math.random() * 0.3 + 0.1,
          avgCallQuality: Math.random() * 0.3 + 0.7
        },
        ranking: 0 // Will be calculated
      });
    }
    
    // Calculate rankings
    performance.sort((a, b) => b.metrics.conversionRate - a.metrics.conversionRate);
    performance.forEach((rep, index) => {
      rep.ranking = index + 1;
    });
    
    return performance;
  }
  
  private generateRepName(index: number): string {
    const firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'Tom', 'Emily', 'Chris', 'Lisa'];
    const lastNames = ['Wilson', 'Davis', 'Garcia', 'Martinez', 'Anderson', 'Taylor', 'Thomas', 'Moore'];
    
    return `${firstNames[index % firstNames.length]} ${lastNames[Math.floor(index / 8) % lastNames.length]}`;
  }
  
  private generateFieldSuggestions(): FieldSuggestion[] {
    const suggestions: FieldSuggestion[] = [];
    const triggerTypes = [
      'Speaker Program Follow-up',
      'Low Prescription Fulfillment',
      'Positive Payer Coverage',
      'Slowed Prescribing Pace',
      'Single Prescription Pattern',
      'Email Engagement Signal',
      'High Potential Indicator'
    ];
    
    // Generate suggestions for each rep
    for (let i = 0; i < this.TOTAL_REPS * 18; i++) { // ~18 suggestions per rep
      const triggerName = triggerTypes[i % triggerTypes.length];
      suggestions.push({
        id: `SUGG-${String(i + 1).padStart(6, '0')}`,
        triggerId: `TRIGGER-${String((i % triggerTypes.length) + 1).padStart(2, '0')}`,
        triggerName,
        hcpId: `HCP-${String(Math.floor(Math.random() * this.TOTAL_HCPS) + 1).padStart(5, '0')}`,
        priority: ['High', 'Medium', 'Low'][Math.floor(Math.random() * 3)] as 'High' | 'Medium' | 'Low',
        status: ['Active', 'Completed', 'Dismissed'][Math.floor(Math.random() * 3)] as 'Active' | 'Completed' | 'Dismissed',
        createdDate: new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000),
        expiryDate: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000),
        insight: `HCP engagement pattern indicates ${triggerName.toLowerCase()} opportunity`,
        recommendedAction: `Follow up with personalized outreach based on ${triggerName.toLowerCase()}`
      });
    }
    
    return suggestions;
  }
  
  private getTopReps(performance: any[], limit: number): any[] {
    return performance.slice(0, limit);
  }
  
  private identifyImprovementAreas(performance: any[]): string[] {
    const areas: any[] = [];
    
    const avgCalls = performance.reduce((sum, r) => sum + r.metrics.callsCompleted, 0) / performance.length;
    const lowPerformers = performance.filter(r => r.metrics.callsCompleted < avgCalls * 0.7);
    
    if (lowPerformers.length > performance.length * 0.2) {
      areas.push(`${lowPerformers.length} reps below call volume targets`);
    }
    
    const avgAdoption = performance.reduce((sum, r) => sum + r.metrics.suggestionsAdopted, 0) / performance.length;
    const lowAdopters = performance.filter(r => r.metrics.suggestionsAdopted < avgAdoption * 0.6);
    
    if (lowAdopters.length > performance.length * 0.15) {
      areas.push(`${lowAdopters.length} reps with low suggestion adoption`);
    }
    
    return areas;
  }
  
  // ==================== Public API Methods ====================
  
  getHCPById(hcpId: string): HCP | undefined {
    return this.hcpDatabase.get(hcpId);
  }
  
  getHCPList(filters?: any): HCP[] {
    let hcps = Array.from(this.hcpDatabase.values());
    
    if (filters) {
      if (filters.specialty) {
        hcps = hcps.filter(h => h.specialty === filters.specialty);
      }
      if (filters.tier) {
        hcps = hcps.filter(h => h.tier === filters.tier);
      }
      if (filters.segment) {
        hcps = hcps.filter(h => h.segment === filters.segment);
      }
      if (filters.territory) {
        hcps = hcps.filter(h => h.territory === filters.territory);
      }
    }
    
    return hcps;
  }
  
  // Get HCPs with optional limit (alias for getHCPList with limit support)
  async getHCPs(options?: { limit?: number; filters?: any }): Promise<HCP[]> {
    let hcps = this.getHCPList(options?.filters);
    
    if (options?.limit && options.limit > 0) {
      hcps = hcps.slice(0, options.limit);
    }
    
    return hcps;
  }
  
  getPrescribingHistory(hcpId: string): PrescribingData[] {
    return this.prescribingHistory.get(hcpId) || [];
  }
  
  getContentById(contentId: string): ContentAsset | undefined {
    return this.contentLibrary.get(contentId);
  }
  
  getContentList(filters?: any): ContentAsset[] {
    let content = Array.from(this.contentLibrary.values());
    
    if (filters) {
      if (filters.type) {
        content = content.filter(c => c.type === filters.type);
      }
      if (filters.therapeuticArea) {
        content = content.filter(c => c.barrier === filters.therapeuticArea);
      }
      if (filters.mlrStatus) {
        content = content.filter(c => c.status === filters.mlrStatus);
      }
    }
    
    return content;
  }
  
  getJourneyByHCP(hcpId: string): CustomerJourney | undefined {
    return this.journeyData.get(hcpId);
  }
  
  getTopOpportunityHCPs(limit: number): any[] {
    const hcpsWithScores = Array.from(this.hcpDatabase.values()).map(hcp => ({
      hcp,
      score: this.calculateOpportunityScore(hcp),
      revenue: Math.floor(Math.random() * 300000) + 100000
    }));
    
    return hcpsWithScores
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => ({
        ...item.hcp,
        opportunityScore: item.score,
        potentialRevenue: item.revenue
      }));
  }
  
  simulateBudgetReallocation(changes: any): any {
    const current = this.getBudgetData();
    const simulation = { ...current };
    
    // Apply changes and calculate new ROI
    Object.entries(changes).forEach(([channel, newBudget]) => {
      const channelData = simulation.channels.find(c => c.name === channel);
      if (channelData) {
        const oldBudget = channelData.budget;
        channelData.budget = newBudget as number;
        
        // Adjust ROI based on saturation
        const budgetRatio = (newBudget as number) / oldBudget;
        if (budgetRatio > 1) {
          // Increasing budget - ROI decreases with saturation
          channelData.roi *= (1 - channelData.saturation * 0.1 * (budgetRatio - 1));
        } else {
          // Decreasing budget - ROI increases slightly
          channelData.roi *= (1 + (1 - budgetRatio) * 0.05);
        }
      }
    });
    
    // Recalculate overall ROI
    const totalBudget = simulation.channels.reduce((sum, c) => sum + c.budget, 0);
    simulation.overallROI = simulation.channels.reduce((sum, c) => sum + (c.roi * c.budget), 0) / totalBudget;
    
    return simulation;
  }
  
  // ==================== Dynamic Modification Support ====================
  
  // Custom Barrier Operations
  async createCustomBarrier(data: Omit<StoredCustomBarrier, 'id' | 'createdAt'>): Promise<StoredCustomBarrier> {
    // Get next barrier ID from KV or memory
    const existingCount = await this.getCustomBarrierCount(data.sessionId);
    const barrier: StoredCustomBarrier = {
      ...data,
      id: `B${String(existingCount + 6).padStart(3, '0')}`,
      createdAt: new Date()
    };
    
    // Store in memory for immediate access
    this.customBarriers.set(barrier.id, barrier);
    
    // Calculate affected HCPs
    const affectedCount = this.calculateAffectedHCPs(barrier);
    barrier.affectedHCPs = affectedCount;
    
    // Persist to storage
    await this.persistBarrier(barrier, data.sessionId);
    
    console.log(`[MockDataService] Created custom barrier: ${barrier.name} affecting ${affectedCount} HCPs for session: ${data.sessionId}`);
    
    return barrier;
  }
  
  private async persistBarrier(barrier: StoredCustomBarrier, sessionId: string): Promise<void> {
    try {
      // Try Vercel KV first if available
      if (process.env.KV_REST_API_URL) {
        await kv.set(
          `barrier:${sessionId}:${barrier.id}`,
          JSON.stringify(barrier),
          { ex: 86400 } // 24 hour TTL
        );
        
        const barrierListKey = `barrier-ids:${sessionId}`;
        const existingIds = await kv.get<string[]>(barrierListKey) || [];
        existingIds.push(barrier.id);
        await kv.set(barrierListKey, existingIds, { ex: 86400 });
        
        console.log(`[MockDataService] Persisted to KV: ${barrier.name}`);
        return;
      }
    } catch (error) {
      console.warn('[MockDataService] KV persistence failed:', error);
    }
    
    // Store session barriers in memory map for serverless consistency
    // This will work within the same serverless instance
    const sessionKey = `session-${sessionId}`;
    if (!this.sessionBarriers.has(sessionKey)) {
      this.sessionBarriers.set(sessionKey, []);
    }
    const sessionBarriers = this.sessionBarriers.get(sessionKey)!;
    sessionBarriers.push(barrier);
    
    console.log(`[MockDataService] Stored in session memory: ${barrier.name}`);
  }
  
  private async getCustomBarrierCount(sessionId: string): Promise<number> {
    const existingBarriers = await this.getCustomBarriers(sessionId);
    return existingBarriers.length + 1;
  }
  
  private calculateAffectedHCPs(barrier: StoredCustomBarrier): number {
    // Simulate logic-based HCP selection
    let affected = 0;
    
    // Simple simulation based on barrier type
    if (barrier.name.toLowerCase().includes('oral') || barrier.name.toLowerCase().includes('injectable')) {
      // For oral/injectable preference, affect ~24% of HCPs (678 out of 2847)
      affected = Math.floor(this.TOTAL_HCPS * 0.238); // 0.238 * 2847 = 678
    } else if (barrier.name.toLowerCase().includes('cost') || barrier.name.toLowerCase().includes('price')) {
      // For cost-related barriers, affect ~18% of HCPs
      affected = Math.floor(this.TOTAL_HCPS * 0.18);
    } else {
      // For other barriers, random percentage between 5-20%
      const percentage = 0.05 + Math.random() * 0.15;
      affected = Math.floor(this.TOTAL_HCPS * percentage);
    }
    
    // Update HCP barrier profiles
    const hcpArray = Array.from(this.hcpDatabase.values());
    const selectedHCPs = hcpArray
      .sort(() => Math.random() - 0.5)
      .slice(0, affected);
    
    selectedHCPs.forEach(hcp => {
      const currentBarriers = this.hcpBarrierUpdates.get(hcp.id) || [];
      if (!currentBarriers.includes(barrier.id)) {
        currentBarriers.push(barrier.id);
        this.hcpBarrierUpdates.set(hcp.id, currentBarriers);
      }
    });
    
    return affected;
  }
  
  async getCustomBarriers(sessionId?: string): Promise<StoredCustomBarrier[]> {
    console.log(`[MockDataService.getCustomBarriers] Called with sessionId: ${sessionId}`);
    
    if (!sessionId) {
      const barriers = Array.from(this.customBarriers.values()) as StoredCustomBarrier[];
      console.log(`[MockDataService.getCustomBarriers] No sessionId, returning all ${barriers.length} barriers from memory`);
      return barriers;
    }
    
    // Try to load from persistent storage
    const persistedBarriers = await this.loadPersistedBarriers(sessionId);
    if (persistedBarriers.length > 0) {
      console.log(`[MockDataService.getCustomBarriers] Found ${persistedBarriers.length} persisted barriers for session ${sessionId}`);
      // Store in memory for faster access
      persistedBarriers.forEach(barrier => {
        this.customBarriers.set(barrier.id, barrier);
      });
      return persistedBarriers;
    }
    
    // Fallback to memory
    const barriers = Array.from(this.customBarriers.values()) as StoredCustomBarrier[];
    const filteredBarriers = barriers.filter(b => b.sessionId === sessionId);
    
    // Log session ID mismatch for debugging
    if (barriers.length > 0 && filteredBarriers.length === 0) {
      console.warn(`[MockDataService.getCustomBarriers] WARNING: Found ${barriers.length} barriers in memory but none match sessionId ${sessionId}`);
      console.warn(`[MockDataService.getCustomBarriers] Existing barrier sessions:`, 
        barriers.map(b => b.sessionId).filter(Boolean).slice(0, 5));
    }
    
    console.log(`[MockDataService.getCustomBarriers] Returning ${filteredBarriers.length} barriers from memory for session ${sessionId}`);
    return filteredBarriers;
  }
  
  private async loadPersistedBarriers(sessionId: string): Promise<StoredCustomBarrier[]> {
    // Try KV first if available
    if (process.env.KV_REST_API_URL) {
      try {
        const barrierIds = await kv.get<string[]>(`barrier-ids:${sessionId}`) || [];
        const kvBarriers: StoredCustomBarrier[] = [];
        
        for (const id of barrierIds) {
          const barrierData = await kv.get<string>(`barrier:${sessionId}:${id}`);
          if (barrierData) {
            const barrier = JSON.parse(barrierData as any);
            kvBarriers.push(barrier);
          }
        }
        
        if (kvBarriers.length > 0) {
          console.log(`[MockDataService] Loaded ${kvBarriers.length} barriers from KV`);
          return kvBarriers;
        }
      } catch (error) {
        console.warn('[MockDataService] KV load failed:', error);
      }
    }
    
    // Check session memory
    const sessionKey = `session-${sessionId}`;
    const sessionBarriers = this.sessionBarriers.get(sessionKey) || [];
    if (sessionBarriers.length > 0) {
      console.log(`[MockDataService] Loaded ${sessionBarriers.length} barriers from session memory`);
      return sessionBarriers;
    }
    
    return [];
  }
  
  // Get all barriers (standard + custom)
  async getAllBarriers(sessionId?: string): Promise<any[]> {
    console.log(`[MockDataService] Getting all barriers for session: ${sessionId}`);
    
    // Start with standard PHARMA_BARRIERS
    const allBarriers = [...PHARMA_BARRIERS];
    
    // Get custom barriers (will load from KV if available)
    const customBarriers = await this.getCustomBarriers(sessionId);
    
    console.log(`[MockDataService] Found ${customBarriers.length} custom barriers for session: ${sessionId}`);
    
    customBarriers.forEach((barrier: any) => {
      allBarriers.push({
        id: barrier.id,
        name: barrier.name,
        description: barrier.description,
        category: barrier.category,
        severity: barrier.severity,
        kpiMapping: barrier.kpiMapping || [],
        recommendedActions: [],
        contentThemes: []
      });
    });
    
    return allBarriers;
  }
  
  // Chat Interaction Operations
  async createChatInteraction(data: Omit<ChatInteraction, 'id' | 'createdAt'>): Promise<ChatInteraction> {
    const interaction: ChatInteraction = {
      ...data,
      id: `chat-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    
    this.chatInteractions.set(interaction.id, interaction);
    return interaction;
  }
  
  // Workflow Session Operations
  async getWorkflowSession(id: string): Promise<WorkflowSession | null> {
    return this.workflowSessions.get(id) || null;
  }
  
  async createWorkflowSession(data: Omit<WorkflowSession, 'id' | 'createdAt' | 'updatedAt'>): Promise<WorkflowSession> {
    const session: WorkflowSession = {
      ...data,
      id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.workflowSessions.set(session.id, session);
    return session;
  }
  
  async findOrCreateWorkflowSession(id: string): Promise<WorkflowSession> {
    let session = this.workflowSessions.get(id);
    if (!session) {
      session = {
        id,
        workflowId: 'customer-planning',
        brandContext: {
          therapeutic_area: 'Oncology',
          brand_name: 'BrandX',
          objectives: ['Increase market share', 'Improve HCP engagement']
        },
        state: { status: 'active' },
        createdAt: new Date(),
        updatedAt: new Date()
      };
      this.workflowSessions.set(id, session);
    }
    return session;
  }
  
  // Module Execution Operations
  async createModuleExecution(data: Omit<ModuleExecution, 'id' | 'createdAt'>): Promise<ModuleExecution> {
    const execution: ModuleExecution = {
      ...data,
      id: `exec-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date()
    };
    
    this.moduleExecutions.set(execution.id, execution);
    return execution;
  }
  
  async getModuleExecutions(sessionId: string, moduleId?: string): Promise<ModuleExecution[]> {
    const executions = Array.from(this.moduleExecutions.values())
      .filter((e: any) => e.sessionId === sessionId) as ModuleExecution[];
    
    if (moduleId) {
      return executions.filter((e: any) => e.moduleId === moduleId) as ModuleExecution[];
    }
    
    return executions as ModuleExecution[];
  }
  
  async getLatestModuleExecution(sessionId: string, moduleId: string): Promise<ModuleExecution | null> {
    const executions = await this.getModuleExecutions(sessionId, moduleId);
    if (executions.length === 0) return null;
    
    return executions.sort((a, b) => 
      b.createdAt.getTime() - a.createdAt.getTime()
    )[0];
  }
  
  // Get barrier distribution including custom barriers
  async getBarrierDistributionWithCustom(sessionId?: string): Promise<any> {
    const distribution: Record<string, { count: number; percentage: number; name: string }> = {};
    
    // Standard barriers
    PHARMA_BARRIERS.forEach(barrier => {
      const hcpArray = Array.from(this.hcpDatabase.values());
      const affectedCount = Math.floor(Math.random() * 1000) + 100; // Simulate
      distribution[barrier.id] = {
        name: barrier.name,
        count: affectedCount,
        percentage: (affectedCount / this.TOTAL_HCPS) * 100
      };
    });
    
    // Add custom barriers
    const customBarriers = sessionId 
      ? Array.from(this.customBarriers.values()).filter((b: any) => b.sessionId === sessionId)
      : Array.from(this.customBarriers.values());
    
    customBarriers.forEach((barrier: any) => {
      distribution[barrier.id] = {
        name: barrier.name,
        count: barrier.affectedHCPs || 0,
        percentage: ((barrier.affectedHCPs || 0) / this.TOTAL_HCPS) * 100
      };
    });
    
    return distribution;
  }
  
  // Performance Metrics with modifications
  async getPerformanceMetrics(period?: string): Promise<any[]> {
    // Return mock performance metrics
    const metrics = [];
    const hcpArray = Array.from(this.hcpDatabase.values()).slice(0, 100);
    
    for (const hcp of hcpArray) {
      metrics.push({
        hcp_id: hcp.id,
        period: period || '2024-12',
        kpi_scores: {
          prescription_volume: Math.floor(Math.random() * 500),
          market_share: Math.random() * 0.3,
          cei_score: 30 + Math.random() * 70
        }
      });
    }
    
    return metrics;
  }
  
  // Potential Predictions with modifications
  async getPotentialPredictions(limit?: number): Promise<any[]> {
    const predictions = [];
    const hcpArray = Array.from(this.hcpDatabase.values()).slice(0, limit || 100);
    
    for (const hcp of hcpArray) {
      predictions.push({
        hcp_id: hcp.id,
        depth_opportunity: 50000 + Math.random() * 100000,
        breadth_opportunity: 30000 + Math.random() * 70000,
        total_opportunity: 80000 + Math.random() * 170000,
        confidence_score: 0.6 + Math.random() * 0.3
      });
    }
    
    return predictions;
  }
  
  // Get HCP count
  async getHCPCount(): Promise<number> {
    return this.TOTAL_HCPS;
  }
  
  // Clear session data
  clearSessionData(sessionId: string) {
    // Clear custom barriers for session
    Array.from(this.customBarriers.keys()).forEach(key => {
      const barrier = this.customBarriers.get(key);
      if (barrier?.sessionId === sessionId) {
        this.customBarriers.delete(key);
      }
    });
    
    // Clear other session-specific data
    Array.from(this.chatInteractions.keys()).forEach(key => {
      const interaction = this.chatInteractions.get(key);
      if (interaction?.sessionId === sessionId) {
        this.chatInteractions.delete(key);
      }
    });
  }
  
  // Get summary statistics
  getSummaryStats() {
    return {
      totalHCPs: this.TOTAL_HCPS,
      customBarriers: this.customBarriers.size,
      chatInteractions: this.chatInteractions.size,
      workflowSessions: this.workflowSessions.size,
      moduleExecutions: this.moduleExecutions.size,
      standardBarriers: PHARMA_BARRIERS.length
    };
  }
}

// Type definitions for return values
interface BarrierAnalysisResult {
  hcpId?: string;
  hcpName?: string;
  primaryBarriers?: any[];
  opportunityScore?: number;
  recommendations?: string[];
  overallBarriers?: any[];
  topOpportunities?: any[];
  totalBlockedRevenue?: number;
}

interface BudgetAnalysisResult {
  totalBudget: number;
  channels: any[];
  overallROI: number;
  optimizationPotential: number;
  quarterlyBreakdown: any[];
  responseCurves: any[];
}

interface ContentAnalysisResult {
  totalAssets: number;
  approvedAssets: number;
  pendingReview: number;
  approvalRate: number;
  avgReviewTime: number;
  barrierCoverage: any;
  channelDistribution: any;
  contentGaps: string[];
  topPerformers: ContentAsset[];
}

interface JourneyAnalysisResult {
  totalJourneys: number;
  avgTouchpoints: number;
  avgEngagementScore: number;
  stageDistribution: Record<string, number>;
  channelEffectiveness: any;
  conversionFunnel: any;
  nbaAccuracy: number;
  modelPerformance: any;
}

interface FieldAnalysisResult {
  totalReps: number;
  territories: number;
  avgCallsPerRep: number;
  avgTerritoryCoverage: number;
  repPerformance: any[];
  suggestionMetrics: any;
  topPerformers: any[];
  improvementAreas: string[];
}

// Export singleton instance
export const mockDataService = MockDataService.getInstance();