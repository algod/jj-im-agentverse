// Comprehensive pharma data types for DCE OmniVerse

// HCP (Healthcare Professional) Types
export interface HCP {
  id: string;
  name: string;
  specialty: string;
  npi: string;
  degree: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
  };
  practice: {
    name: string;
    type: 'Hospital' | 'Private Practice' | 'Clinic' | 'Academic Medical Center';
    size: 'Small' | 'Medium' | 'Large';
  };
  tier: 'A' | 'B' | 'C' | 'D';
  segment: string;
  decile: number;
  territory: string;
  region: string;
  lastCallDate?: Date;
  nextScheduledCall?: Date;
}

// Barrier Types
export interface Barrier {
  id: string;
  name: string;
  description: string;
  category: 'Access' | 'Efficacy' | 'Safety' | 'Awareness' | 'Workflow';
  severity: 'Low' | 'Medium' | 'High';
  kpiMapping: string[];
  recommendedActions: string[];
  contentThemes: string[];
}

// Custom barrier interface for dynamic barriers
export interface CustomBarrier extends Omit<Barrier, 'kpiMapping'> {
  isCustom: boolean;
  kpiMapping: string[] | {
    kpiName: string;
    weight: number;
    thresholds: {
      high: number;
      medium: number;
      low: number;
    };
  }[];
  inferenceLogic?: string; // Description of how to infer this barrier
}

// Module rerun request for dynamic modifications
export interface ModuleRerunRequest {
  moduleId: string;
  sessionId: string;
  modifications: {
    // Persona module modifications
    addBarriers?: CustomBarrier[];
    removeBarriers?: string[];
    adjustWeights?: Record<string, number>;
    filters?: {
      territory?: string;
      specialty?: string;
      tier?: string;
    };
    thresholds?: {
      minBarrierScore?: number;
      minConfidence?: number;
    };
    // Potential prediction module modifications
    depthWeight?: number; // 0-1, weight for depth vs breadth
    breadthWeight?: number; // 0-1, weight for breadth vs depth
    modelType?: 'random_forest' | 'xgboost' | 'ensemble';
    confidenceThreshold?: number; // Minimum confidence for predictions
    featureWeights?: {
      barrierImpact?: number;
      performanceHistory?: number;
      territoryFactors?: number;
    };
    features?: {
      useBarrierProfile?: boolean;
      usePerformanceHistory?: boolean;
      useEngagementData?: boolean;
      useTerritoryFactors?: boolean;
      useCompetitiveIntel?: boolean;
    };
  };
  preserveState: boolean;
  reasoning?: string; // Why the user wants this modification
}

export const PHARMA_BARRIERS: Barrier[] = [
  {
    id: 'B001',
    name: 'Challenges in Finding Specialty Referral Pathways',
    description: 'Difficulty establishing efficient referral pathways to appropriate specialists, leading to delayed or lost patient referrals',
    category: 'Access',
    severity: 'High',
    kpiMapping: ['referral_volume_trend', 'specialist_density', 'avg_referral_completion_time', 'patient_journey_dropout_rate', 'referral_network_size'],
    recommendedActions: ['Map referral network', 'Provide specialist search tool', 'Alert patient navigator', 'Establish referral partnerships'],
    contentThemes: ['Referral Guidelines', 'Disease State Education', 'Specialist Network', 'Patient Journey Optimization']
  },
  {
    id: 'B002',
    name: 'Complex Side Effect Management Requirements',
    description: 'Significant burden in managing and monitoring adverse events, requiring specialized training and additional clinical resources',
    category: 'Safety',
    severity: 'Medium',
    kpiMapping: ['discontinuation_rate', 'dose_modification_frequency', 'nurse_support_utilization', 'adverse_event_rate', 'patient_adherence_score'],
    recommendedActions: ['Share management protocols', 'Provide nurse support', 'Patient education materials', 'Side effect management training'],
    contentThemes: ['Side Effect Management', 'Patient Support Programs', 'Dosing Optimization', 'Clinical Management Protocols']
  },
  {
    id: 'B003',
    name: 'Prior Authorization & Coverage Challenges',
    description: 'High rates of insurance denials and complex prior authorization requirements causing treatment delays and administrative burden',
    category: 'Access',
    severity: 'High',
    kpiMapping: ['pa_denial_rate', 'avg_approval_time', 'appeal_required_rate', 'resubmission_count', 'payer_coverage_percentage'],
    recommendedActions: ['PA support team', 'Coding guides', 'Payer education', 'Appeals assistance', 'Benefits verification support'],
    contentThemes: ['Reimbursement Support', 'Prior Authorization', 'Payer Coverage', 'Access Programs']
  },
  {
    id: 'B004',
    name: 'Formulary Access Limitations',
    description: 'Product placement on restrictive formulary tiers or exclusion from institutional formularies limiting prescribing ability',
    category: 'Access',
    severity: 'High',
    kpiMapping: ['formulary_tier_placement', 'step_therapy_requirements', 'quantity_limits', 'institutional_coverage_rate', 'p&t_committee_status'],
    recommendedActions: ['P&T presentation', 'Value dossier', 'Peer advocacy', 'Formulary exception support', 'Health economics data sharing'],
    contentThemes: ['Clinical Value', 'Economic Benefits', 'Formulary Support', 'Comparative Effectiveness']
  },
  {
    id: 'B005',
    name: 'New Diagnostic Test Adoption Barriers',
    description: 'Requirements for unfamiliar diagnostic tests or biomarkers creating workflow disruption and delaying treatment initiation',
    category: 'Workflow',
    severity: 'Medium',
    kpiMapping: ['diagnostic_test_order_rate', 'lab_partnership_availability', 'test_turnaround_time', 'diagnostic_protocol_compliance', 'biomarker_testing_rate'],
    recommendedActions: ['Diagnostic education', 'Lab partnerships', 'Testing protocols', 'Sample collection training', 'Result interpretation support'],
    contentThemes: ['Diagnostic Guidelines', 'Testing Protocols', 'Lab Support', 'Biomarker Education']
  }
];

// Prescribing Data Types
export interface PrescribingData {
  hcpId: string;
  period: string;
  totalRx: number;
  newRx: number;
  refills: number;
  brandRx: number;
  competitorRx: number;
  marketShare: number;
  trend: 'Increasing' | 'Stable' | 'Declining';
  avgDaysSupply: number;
  discontinuationRate: number;
  switchRate: number;
}

// Patient Data Types
export interface PatientMix {
  hcpId: string;
  totalPatients: number;
  newPatients: number;
  demographics: {
    ageGroups: {
      '18-34': number;
      '35-54': number;
      '55-64': number;
      '65+': number;
    };
    gender: {
      male: number;
      female: number;
    };
    insurance: {
      commercial: number;
      medicare: number;
      medicaid: number;
      cash: number;
    };
  };
  diseaseStage: {
    early: number;
    moderate: number;
    severe: number;
  };
  comorbidities: string[];
}

// Enhanced Channel Types for Pharma - Aligned with Impact Attribution
export type PharmChannel = 'Detailing' | 'Samples' | 'Speaker Programs' | 'Display Ads' | 'Medscape Alerts' | 'Doximity Alerts' | 'Medscape eDetails' | 'Doximity eDetails' | 'HQ Emails' | '3rd Party Emails';

// Enhanced Content Categories for Pharma
export type ContentCategory = 'Efficacy' | 'Safety' | 'Guidelines & Recommendations' | 'Patient Profile Stories' | 'MOA' | 'Real-World Evidence' | 'Dosing & Administration' | 'Access & Reimbursement';

// Engagement Frequency Segments
export type FrequencySegment = 'High Touch' | 'Medium Touch' | 'Low Touch' | 'No Touch';

// Engagement Data Types
export interface Engagement {
  id: string;
  hcpId: string;
  date: Date;
  channel: 'Field' | 'Email' | 'Web' | 'Phone' | 'Virtual' | 'Conference' | 'Speaker Program';
  type: 'Detail' | 'Sample' | 'Education' | 'Service' | 'Event';
  duration?: number;
  content?: string[];
  response: 'Positive' | 'Neutral' | 'Negative' | 'No Response';
  nextAction?: string;
  cost?: number;
}

// Enhanced Engagement with Detailed Metrics
export interface DetailedEngagement {
  id: string;
  hcpId: string;
  timestamp: Date;
  channel: PharmChannel;
  contentCategory: ContentCategory;
  contentTitle?: string;
  engagementMetrics: {
    opened: boolean;
    clickThrough: boolean;
    timeSpent: number; // seconds
    scrollDepth?: number; // percentage for digital content
    actionsCompleted: string[];
    downloaded: boolean;
    shared: boolean;
    followUpRequested: boolean;
    feedbackProvided?: string;
  };
  contextualFactors: {
    dayOfWeek: number;
    timeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
    sequencePosition: number; // position in campaign sequence
    previousEngagementGap: number; // days since last touch
    campaignId?: string;
    triggerEvent?: string; // what triggered this engagement
  };
  outcome?: {
    prescriptionChange?: 'increased' | 'maintained' | 'decreased' | 'none';
    nextBestAction?: string;
    barrierAddressed?: string;
  };
}

// HCP Preference Profile with Enhanced Structure
export interface EnhancedPreferenceProfile {
  hcpId: string;
  hcpName: string;
  analysisDate: Date;
  
  // Channel Preferences with detailed metrics
  channelPreferences: {
    channel: PharmChannel;
    affinityScore: number; // 0-100
    responseRate: number; // 0-1
    engagementDepth: number; // average time/interaction
    preferredTime: string; // e.g., "Tuesday 10am-12pm"
    historicalVolume: number;
    predictedFromSimilar: boolean; // true if predicted via collaborative filtering
    confidence: number; // confidence in the preference score
  }[];
  
  // Content Preferences with category-specific metrics
  contentPreferences: {
    category: ContentCategory;
    affinityScore: number; // 0-100
    topicInterests: string[]; // specific topics within category
    formatPreference: 'visual' | 'text' | 'interactive' | 'mixed';
    consumptionRate: number; // % of content consumed
    shareRate: number; // % of content shared
    preferredLength: 'short' | 'medium' | 'long';
  }[];
  
  // Engagement Frequency Preference
  frequencyPreference: {
    segment: FrequencySegment;
    optimalTouchesPerMonth: number;
    currentTouchesPerMonth: number;
    gap: number; // over/under engaged
    tolerance: 'high' | 'medium' | 'low'; // tolerance for frequency changes
    preferredCadence: string; // e.g., "weekly", "bi-weekly"
  };
  
  // Similar HCPs (from collaborative filtering)
  similarHCPs: {
    hcpId: string;
    hcpName: string;
    similarityScore: number; // 0-1
    sharedPreferences: string[]; // what they have in common
    differentiators: string[]; // key differences
  }[];
  
  // Predicted Preferences (for sparse data HCPs)
  predictedPreferences?: {
    source: 'collaborative' | 'demographic' | 'barrier-based';
    confidence: number;
    basedOnHCPs: string[]; // HCP IDs used for prediction
    predictions: {
      channel?: PharmChannel;
      content?: ContentCategory;
      frequency?: number;
    }[];
  };
  
  // Actionable Recommendations
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    action: string;
    rationale: string;
    expectedImpact: string;
  }[];
}

// Budget and Channel Types
export interface Channel {
  id: string;
  name: string;
  vendor: string;
  type: 'Personal' | 'Non-Personal' | 'Digital' | 'Event';
  currentBudget: number;
  proposedBudget: number;
  actualSpend: number;
  roi: number;
  mroi: number;
  responseCurve: {
    points: { spend: number; response: number }[];
    saturationPoint: number;
  };
  constraints: {
    min: number;
    max: number;
    fixedCost?: number;
  };
}

// Content Asset Types
export interface ContentAsset {
  id: string;
  title: string;
  type: 'Email' | 'Web' | 'Print' | 'Video' | 'Interactive' | 'IVA';
  theme: string;
  barrier?: string;
  status: 'Draft' | 'In Review' | 'Approved' | 'Live' | 'Expired' | 'Retired';
  createdDate: Date;
  approvedDate?: Date;
  expiryDate?: Date;
  mlrScore?: number;
  complianceIssues?: string[];
  performanceMetrics?: {
    impressions: number;
    clicks: number;
    engagement: number;
    conversions: number;
  };
  tags: string[];
}

// Field Suggestion Types
export interface FieldSuggestion {
  id: string;
  triggerId: string;
  triggerName: string;
  hcpId: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Active' | 'Completed' | 'Dismissed' | 'Expired';
  createdDate: Date;
  expiryDate: Date;
  insight: string;
  recommendedAction: string;
  feedback?: {
    useful: boolean;
    reason?: string;
    completedDate?: Date;
  };
}

export interface FieldSuggestionTrigger {
  id: string;
  name: string;
  description: string;
  criteria: {
    metric: string;
    operator: '>' | '<' | '=' | '>=' | '<=' | 'between' | 'contains';
    value: any;
    lookbackDays?: number;
  }[];
  priority: number;
  isActive: boolean;
  maxWeeklyVolume: number;
  suppressionRules?: string[];
  sensitivity: {
    threshold: number;
    adjustment: number;
  };
}

// Customer Journey Types
export interface CustomerJourney {
  hcpId: string;
  stages: JourneyStage[];
  currentStage: string;
  predictedNextStage: string;
  completionProbability: number;
  recommendedSequence: TouchpointSequence[];
  barriers: string[];
}

export interface JourneyStage {
  name: 'Awareness' | 'Consideration' | 'Trial' | 'Adoption' | 'Advocacy';
  status: 'Not Started' | 'In Progress' | 'Completed';
  engagementLevel: 'Low' | 'Medium' | 'High';
  startDate?: Date;
  completionDate?: Date;
  touchpoints: number;
  keyActivities: string[];
}

export interface TouchpointSequence {
  step: number;
  channel: string;
  content: string;
  timing: string;
  expectedImpact: number;
  reasoning: string;
}

// Analytics and Metrics Types
export interface HCPOpportunity {
  hcpId: string;
  opportunityScore: number;
  depthOpportunity: number;
  breadthOpportunity: number;
  barriers: {
    barrierId: string;
    likelihood: number;
    impact: number;
    confidence: number;
    dataPoints: string[];
    fieldConfirmed?: boolean;
  }[];
  primaryBarrier?: string;
  barrierCount: number;
  priorityLevel: 'High' | 'Medium' | 'Low';
  recommendedChannels: string[];
  estimatedValue: number;
}

// HCP Barrier Profile for multi-barrier analysis
export interface HCPBarrierProfile {
  hcpId: string;
  hcpName: string;
  analysisDate: Date;
  barriers: Array<{
    barrierId: string;
    name: string;
    likelihood: number;  // 0-1 score indicating probability HCP faces this barrier
    confidence: number;  // confidence in the likelihood score
    dataPoints: string[]; // KPIs that contributed to this score
    fieldConfirmed: boolean;
    fieldFeedbackDate?: Date;
    impact: number; // estimated prescribing impact if barrier is resolved
    trend?: 'improving' | 'stable' | 'worsening';
  }>;
  primaryBarrier: string; // highest likelihood × impact barrier
  secondaryBarriers: string[]; // other significant barriers (likelihood > 0.5)
  barrierCount: number; // number of significant barriers
  totalOpportunityIfResolved: number; // sum of all barrier impacts
  recommendedInterventions: string[];
}

// Field Feedback Types
export interface FieldFeedback {
  id: string;
  hcpId: string;
  repId: string;
  date: Date;
  barrierConfirmations: Array<{
    barrierId: string;
    confirmed: boolean;
    severity: 'Low' | 'Medium' | 'High';
    notes?: string;
  }>;
  additionalBarriers?: string[];
  generalNotes?: string;
}

export interface PerformanceMetrics {
  period: string;
  kpi: string;
  actual: number;
  target: number;
  variance: number;
  trend: number[];
  forecast: number;
}

// AI Model Types
export interface ModelTrainingData {
  features: Record<string, any>;
  labels: any[];
  validationSplit: number;
  hyperparameters: {
    learningRate: number;
    batchSize: number;
    epochs: number;
    [key: string]: any;
  };
}

export interface ModelExplainability {
  featureImportance: { feature: string; importance: number }[];
  predictions: {
    input: Record<string, any>;
    output: any;
    confidence: number;
    reasoning: string;
  }[];
  performanceMetrics: {
    accuracy: number;
    precision: number;
    recall: number;
    f1Score: number;
    auc?: number;
  };
}

// Next Best Action Types
export interface NextBestAction {
  hcpId: string;
  actionId: string;
  action: string;
  channel: string;
  content?: string;
  timing: string;
  priority: number;
  expectedImpact: number;
  confidence: number;
  reasoning: string;
  alternativeActions?: {
    action: string;
    impact: number;
  }[];
}

// Territory and Region Types
export interface Territory {
  id: string;
  name: string;
  region: string;
  repId: string;
  repName: string;
  hcpCount: number;
  targetCalls: number;
  actualCalls: number;
  attainment: number;
  topOpportunities: string[];
  challenges: string[];
}

// Rep Performance Types
export interface RepPerformance {
  repId: string;
  period: string;
  callActivity: {
    target: number;
    actual: number;
    quality: number;
  };
  sales: {
    target: number;
    actual: number;
    growth: number;
  };
  engagement: {
    emailsSent: number;
    eventsHosted: number;
    samplesDistributed: number;
  };
  training: {
    modulesCompleted: number;
    certifications: string[];
    coachingSessions: number;
  };
}