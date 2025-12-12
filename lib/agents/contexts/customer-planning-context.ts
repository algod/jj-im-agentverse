// Customer Planning Agent - Module-Specific Context Provider
// Provides detailed context for each module in the 5-module workflow

import { PHARMA_BARRIERS } from '@/lib/types/pharma';
import { mockDataService } from '@/lib/services/mock-data-service';

export class CustomerPlanningContext {
  static async buildModuleContext(moduleId: string, sessionId: string) {
    // Get dynamic barriers from backend
    const allBarriers = await mockDataService.getAllBarriers(sessionId);
    
    const contexts = {
      'persona': {
        objective: 'Barrier inferencing and HCP classification through multi-barrier analysis',
        description: 'Analyze 2,847 HCPs to identify and quantify barriers affecting prescribing behavior',
        currentCapabilities: {
          totalHCPs: 2847,
          barriers: allBarriers.map(b => ({
            id: b.id,
            name: b.name,
            description: b.description,
            currentPrevalence: this.getBarrierPrevalence(b.id)
          })),
          averageBarriersPerHCP: 2.2,
          confidenceThreshold: 0.3
        },
        kpiMappings: {
          'B001_Referral_Pathways': {
            kpis: ['referral_volume_trend', 'specialist_density', 'avg_referral_completion_time'],
            thresholds: { high: 0.7, medium: 0.4, low: 0.2 },
            weight: 0.28,
            affectedHCPs: 1542, // Actual data from visualization
            description: 'Challenges in establishing referral pathways to specialists'
          },
          'B002_Side_Effects': {
            kpis: ['discontinuation_rate', 'dose_modification_frequency', 'nurse_support_utilization'],
            thresholds: { high: 0.6, medium: 0.35, low: 0.15 },
            weight: 0.22,
            affectedHCPs: 897, // Actual data from visualization
            description: 'Complex side effect management requiring additional resources'
          },
          'B003_Prior_Authorization': {
            kpis: ['pa_denial_rate', 'avg_approval_time', 'appeal_required_rate'],
            thresholds: { high: 0.65, medium: 0.4, low: 0.2 },
            weight: 0.20,
            affectedHCPs: 1289, // Actual data from visualization
            description: 'Insurance denials and complex prior auth requirements'
          },
          'B004_Formulary': {
            kpis: ['formulary_tier_placement', 'institutional_coverage_rate', 'p_and_t_committee_status'],
            thresholds: { high: 0.7, medium: 0.45, low: 0.25 },
            weight: 0.38,
            affectedHCPs: 1823, // Actual data from visualization
            description: 'Restrictive formulary placement limiting prescribing'
          },
          'B005_Diagnostic': {
            kpis: ['diagnostic_test_order_rate', 'biomarker_testing_rate', 'test_turnaround_time'],
            thresholds: { high: 0.5, medium: 0.3, low: 0.15 },
            weight: 0.12,
            affectedHCPs: 690, // Actual data from visualization - THIS WAS THE MISMATCH!
            description: 'New diagnostic test requirements creating workflow disruption'
          }
        },
        algorithms: {
          barrierInference: {
            name: 'Multi-Signal Probabilistic Inference',
            steps: [
              'Extract KPI values from HCP data',
              'Normalize KPIs to 0-1 scale',
              'Apply barrier-specific threshold functions',
              'Calculate likelihood scores using logistic regression',
              'Apply field feedback multiplier (2x weight)',
              'Identify multi-barrier patterns using association rules',
              'Generate confidence scores based on data completeness'
            ],
            formula: 'barrier_score = Σ(kpi_value * kpi_weight) * field_feedback_multiplier * data_quality_factor'
          },
          multiBarrierDetection: {
            name: 'Association Rule Mining',
            description: 'Identifies common barrier combinations',
            commonPatterns: [
              { barriers: ['B004', 'B003'], frequency: 0.38, lift: 2.1 },
              { barriers: ['B001', 'B002'], frequency: 0.27, lift: 1.8 },
              { barriers: ['B003', 'B001'], frequency: 0.20, lift: 1.5 }
            ]
          }
        },
        expectedOutputs: {
          barrierDistribution: {
            type: 'percentage_breakdown',
            description: 'Percentage of HCPs affected by each barrier',
            format: '{ barrier_id: { percentage: number, count: number, severity: string } }'
          },
          multiBarrierAnalysis: {
            type: 'statistical_analysis',
            description: 'Analysis of HCPs with multiple barriers',
            metrics: ['average_barriers', 'max_barriers', 'correlation_matrix']
          },
          hcpBarrierProfiles: {
            type: 'individual_profiles',
            description: 'Barrier profile for each HCP with confidence scores',
            fields: ['hcp_id', 'barriers[]', 'likelihood_scores[]', 'primary_barrier']
          }
        },
        interactionCapabilities: {
          modifications: [
            'Add custom barriers with KPI mappings',
            'Adjust barrier weights and thresholds',
            'Filter by territory or specialty',
            'Modify inference confidence thresholds'
          ],
          queries: [
            'What percentage of oncology HCPs face formulary barriers?',
            'Show correlation between referral barriers and prescription volume',
            'Which territories have highest side effect management issues?',
            'Predict barrier changes for next quarter'
          ]
        }
      },
      
      'performance': {
        objective: 'Historical performance analysis using lagging indicators only',
        description: 'Analyze 24 months of historical data to segment HCPs by performance',
        currentCapabilities: {
          timeframe: '2023-01 to 2024-12',
          dataPoints: 68328, // 2847 HCPs × 24 months
          kpisAvailable: 12,
          segmentationLevels: 5
        },
        kpis: [
          {
            id: 'historical_rx_volume',
            name: 'Historical Prescription Volume',
            description: 'Total prescriptions written in period',
            unit: 'number',
            weight: 0.25,
            isLagging: true,
            averageValue: 127
          },
          {
            id: 'historical_market_sales',
            name: 'Historical Market Sales',
            description: 'Dollar value of prescriptions',
            unit: 'currency',
            weight: 0.25,
            isLagging: true,
            averageValue: 85000
          },
          {
            id: 'cei_score',
            name: 'Customer Engagement Index',
            description: 'Composite engagement score 0-100',
            unit: 'index',
            weight: 0.20,
            isLagging: true,
            averageValue: 62
          },
          {
            id: 'claims_initiated',
            name: 'Claims Initiated',
            description: 'Insurance claims started',
            unit: 'number',
            weight: 0.15,
            isLagging: true,
            averageValue: 43
          },
          {
            id: 'referrals_initiated',
            name: 'Referrals Initiated',
            description: 'Specialist referrals made',
            unit: 'number',
            weight: 0.15,
            isLagging: true,
            averageValue: 18
          }
        ],
        algorithms: {
          segmentation: {
            name: 'Quintile-Based Performance Segmentation',
            steps: [
              'Calculate composite performance score for each HCP',
              'Weight KPIs according to business priorities',
              'Normalize scores to 0-100 scale',
              'Apply quintile breaks (20th, 40th, 60th, 80th percentiles)',
              'Assign HCPs to segments: Top, Growth, Stable, Declining, At-Risk',
              'Calculate trend scores using linear regression',
              'Flag at-risk HCPs with >20% decline'
            ],
            formula: 'performance_score = Σ(kpi_value * kpi_weight) * trend_adjustment'
          },
          trendAnalysis: {
            name: 'Time-Series Trend Detection',
            method: 'Linear regression with seasonal decomposition',
            outputs: ['growth_rate', 'volatility', 'seasonality_index']
          }
        },
        segments: {
          'Top Performers': { count: 569, avgScore: 85, trend: '+12%' },
          'Growth': { count: 712, avgScore: 68, trend: '+8%' },
          'Stable': { count: 854, avgScore: 52, trend: '+2%' },
          'Declining': { count: 427, avgScore: 38, trend: '-5%' },
          'At Risk': { count: 285, avgScore: 22, trend: '-15%' }
        },
        expectedOutputs: {
          segmentDistribution: 'HCP count and characteristics by segment',
          trendAnalysis: 'Growth/decline patterns over 24 months',
          atRiskIdentification: 'List of HCPs requiring intervention',
          territoryComparison: 'Performance by geography'
        }
      },
      
      'potential': {
        objective: 'ML-based opportunity forecasting using ensemble models',
        description: 'Predict future prescription potential using Random Forest and XGBoost',
        currentCapabilities: {
          totalOpportunity: '$45M',
          avgOpportunityPerHCP: '$15.8K',
          modelAccuracy: 0.82,
          confidenceInterval: '±12%'
        },
        modelConfiguration: {
          ensemble: {
            method: 'Weighted Average',
            weights: { randomForest: 0.6, xgboost: 0.4 },
            crossValidation: '5-fold time series split'
          },
          randomForest: {
            nEstimators: 100,
            maxDepth: 10,
            minSamplesSplit: 5,
            features: 42,
            importance: {
              'barrier_score': 0.18,
              'historical_rx': 0.15,
              'cei_score': 0.12,
              'territory_opportunity': 0.10,
              'competitive_share': 0.08
            }
          },
          xgboost: {
            learningRate: 0.1,
            maxDepth: 6,
            nEstimators: 200,
            subsample: 0.8,
            colsampleBytree: 0.8
          }
        },
        opportunityTypes: {
          depth: {
            description: 'Increase prescriptions per existing patient',
            calculation: 'current_rx * growth_factor * price_per_rx',
            avgValue: '$8.5K',
            topFactors: ['formulary_coverage', 'side_effect_management']
          },
          breadth: {
            description: 'New patient acquisition potential',
            calculation: 'new_patient_potential * avg_rx_per_patient * price',
            avgValue: '$7.3K',
            topFactors: ['referral_network', 'market_share_gap']
          }
        },
        algorithms: {
          featureEngineering: {
            steps: [
              'Extract 42 features from historical data',
              'Create barrier interaction features',
              'Calculate rolling averages and trends',
              'Encode categorical variables',
              'Normalize numerical features',
              'Generate polynomial features for top predictors'
            ]
          },
          prediction: {
            steps: [
              'Train Random Forest on 80% data',
              'Train XGBoost on same training set',
              'Calculate ensemble predictions',
              'Apply business constraints',
              'Generate confidence intervals',
              'Validate on 20% holdout set'
            ]
          }
        },
        expectedOutputs: {
          opportunityMatrix: 'Depth vs Breadth opportunities by HCP',
          topOpportunities: 'Top 100 HCPs by total opportunity',
          confidenceScores: 'Model confidence for each prediction',
          featureImportance: 'Which factors drive opportunity'
        }
      },
      
      'preference': {
        objective: 'Channel and content affinity analysis',
        description: 'Determine optimal engagement channels and content types per HCP',
        currentCapabilities: {
          channels: 6,
          contentTypes: 5,
          optimalFrequency: '2.3 touches/month',
          personalizationLevel: 'microsegment'
        },
        channelData: {
          'Field': { 
            preference: 0.35, 
            responseRate: 0.42, 
            cost: '$450/visit',
            saturationPoint: '4 visits/quarter'
          },
          'Email': { 
            preference: 0.20, 
            responseRate: 0.18, 
            cost: '$5/send',
            saturationPoint: '8 emails/month'
          },
          'Virtual': { 
            preference: 0.15, 
            responseRate: 0.28, 
            cost: '$150/meeting',
            saturationPoint: '2 meetings/month'
          },
          'Web': { 
            preference: 0.15, 
            responseRate: 0.12, 
            cost: '$2/impression',
            saturationPoint: '50 impressions/month'
          },
          'Digital': { 
            preference: 0.10, 
            responseRate: 0.15, 
            cost: '$10/engagement',
            saturationPoint: '20 engagements/month'
          },
          'Conference': { 
            preference: 0.05, 
            responseRate: 0.65, 
            cost: '$2000/attendance',
            saturationPoint: '2 conferences/year'
          }
        },
        contentPreferences: {
          'Clinical Data': { affinity: 0.30, engagementRate: 0.45 },
          'Case Studies': { affinity: 0.25, engagementRate: 0.38 },
          'Guidelines': { affinity: 0.20, engagementRate: 0.32 },
          'Patient Resources': { affinity: 0.15, engagementRate: 0.28 },
          'Peer Insights': { affinity: 0.10, engagementRate: 0.52 }
        },
        algorithms: {
          collaborativeFiltering: {
            method: 'User-based CF with cosine similarity',
            steps: [
              'Build HCP-channel interaction matrix',
              'Calculate similarity between HCPs',
              'Predict preferences for unseen channels',
              'Apply recency weighting',
              'Normalize scores 0-1'
            ]
          },
          cadenceOptimization: {
            method: 'Diminishing returns curve fitting',
            formula: 'response = a * log(frequency + 1) / (1 + b * frequency)',
            optimalPoint: '2.3 touches/month yields 78% max response'
          }
        },
        expectedOutputs: {
          channelMix: 'Optimal channel allocation per HCP',
          contentRecommendations: 'Preferred content types by segment',
          engagementCalendar: 'Timing and frequency optimization',
          saturationAnalysis: 'Channel fatigue indicators'
        }
      },
      
      'microsegmentation': {
        objective: 'Strategic prioritization using 4P framework',
        description: 'Combine all factors to create actionable microsegments',
        currentCapabilities: {
          segments: 5,
          coverage: '94% of HCPs',
          strategies: 3,
          expectedImpact: '+28-45% growth'
        },
        fourPFramework: {
          Persona: { weight: 0.25, source: 'Barrier profiles' },
          Performance: { weight: 0.25, source: 'Historical metrics' },
          Potential: { weight: 0.30, source: 'ML predictions' },
          Preference: { weight: 0.20, source: 'Channel affinity' }
        },
        segments: {
          'Champions': {
            count: 427,
            characteristics: 'Low barriers, high performance, high potential',
            strategy: 'Maintain and expand',
            expectedGrowth: '+15%',
            investment: '$2.8M'
          },
          'Growers': {
            count: 569,
            characteristics: 'Moderate barriers, growing performance, high potential',
            strategy: 'Accelerate growth',
            expectedGrowth: '+35%',
            investment: '$4.2M'
          },
          'Converters': {
            count: 712,
            characteristics: 'High barriers, low performance, high potential',
            strategy: 'Remove barriers',
            expectedGrowth: '+45%',
            investment: '$5.1M'
          },
          'Maintainers': {
            count: 854,
            characteristics: 'Low barriers, stable performance, moderate potential',
            strategy: 'Efficient engagement',
            expectedGrowth: '+8%',
            investment: '$2.3M'
          },
          'Defenders': {
            count: 285,
            characteristics: 'High barriers, declining performance, low potential',
            strategy: 'Prevent losses',
            expectedGrowth: '-5%',
            investment: '$0.6M'
          }
        },
        strategies: {
          'Growth Focus': {
            segments: ['Champions', 'Growers', 'Converters'],
            allocation: '75% of resources',
            expectedImpact: '+45% growth',
            risk: 'May neglect stable base'
          },
          'Efficiency Focus': {
            segments: ['Champions', 'Maintainers', 'Defenders'],
            allocation: '70% to top 2 segments',
            expectedImpact: '+32% ROI improvement',
            risk: 'May miss growth opportunities'
          },
          'Balanced Approach': {
            segments: 'All with weighted priority',
            allocation: 'Proportional to opportunity',
            expectedImpact: '+28% overall performance',
            risk: 'Resource dilution'
          }
        },
        algorithms: {
          clustering: {
            method: 'K-means with silhouette optimization',
            features: ['barrier_score', 'performance_score', 'opportunity_score', 'preference_score'],
            optimalK: 5,
            silhouetteScore: 0.68
          },
          prioritization: {
            method: 'Value-Effort Matrix',
            formula: 'priority = (opportunity * probability) / (effort * risk)',
            thresholds: { high: 0.7, medium: 0.4, low: 0.2 }
          }
        },
        expectedOutputs: {
          segmentAssignment: 'HCP to segment mapping',
          strategyRecommendation: 'Optimal strategy selection',
          resourceAllocation: 'Budget and effort by segment',
          impactProjection: 'Expected outcomes by quarter'
        }
      }
    };
    
    return (contexts as any)[moduleId] || contexts['persona'];
  }
  
  private static getBarrierPrevalence(barrierId: string): string {
    const prevalence = {
      'B001': '28%',
      'B002': '22%',
      'B003': '20%',
      'B004': '38%',
      'B005': '12%'
    };
    return (prevalence as any)[barrierId] || '0%';
  }
  
  static async getUpstreamData(sessionId: string) {
    try {
      // const moduleExecutions = await prisma.moduleExecution.findMany({
      //   where: { sessionId },
      //   orderBy: { createdAt: 'desc' }
      // });
      
      const moduleExecutions: any[] = [];
      return moduleExecutions.reduce((acc: any, exec: any) => {
        acc[exec.moduleId] = exec.outputData;
        return acc;
      }, {} as Record<string, any>);
    } catch {
      return {};
    }
  }
}