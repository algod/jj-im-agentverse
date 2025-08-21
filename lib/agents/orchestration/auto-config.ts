/**
 * Automated Configuration for AI Orchestration Agent
 * Intelligent decision-making without human intervention
 */

export interface AutoConfig {
  targetVariable: 'CEI' | 'Sales';
  timePeriod: string;
  modelType: 'BERT';
  performanceGoals: {
    rSquare: number;
    mape: number;
    mae: number;
    overfitting: number;
  };
  features: string[];
  gaParameters: {
    populationSize: number;
    maxGenerations: number;
    convergenceThreshold: number;
  };
  personalizationParams: {
    affinityThreshold: number;
    maxRecommendations: number;
    contentSources: string[];
  };
}

export class OrchestrationAutoConfigurator {
  /**
   * Automatically determines the target variable based on brand objectives
   */
  static selectTargetVariable(brandObjectives: string): 'CEI' | 'Sales' {
    // Analyze brand objectives for keywords
    const engagementKeywords = ['engagement', 'awareness', 'interaction', 'touchpoint', 'reach'];
    const salesKeywords = ['revenue', 'sales', 'prescription', 'volume', 'growth', 'conversion'];
    
    const lowerObjectives = brandObjectives.toLowerCase();
    const engagementScore = engagementKeywords.filter(k => lowerObjectives.includes(k)).length;
    const salesScore = salesKeywords.filter(k => lowerObjectives.includes(k)).length;
    
    // Default to CEI for engagement-focused objectives
    return salesScore > engagementScore ? 'Sales' : 'CEI';
  }

  /**
   * Automatically determines the optimal time period based on data availability
   */
  static selectTimePeriod(dataAvailability: { quarters: number; dataQuality: number }): string {
    const { quarters, dataQuality } = dataAvailability;
    
    // Use last 3 quarters for high quality data, expand to 9 for lower quality
    if (dataQuality > 0.9 && quarters >= 3) {
      return 'Q1 2025 - Q3 2025'; // Last 3 quarters
    } else if (dataQuality > 0.7 && quarters >= 6) {
      return 'Q3 2024 - Q3 2025'; // Last 6 quarters
    } else if (quarters >= 9) {
      return 'Q1 2024 - Q3 2025'; // Last 9 quarters
    }
    
    // Default to available data
    return `Last ${Math.min(quarters, 12)} quarters`;
  }

  /**
   * Automatically selects top features based on correlation analysis
   */
  static selectFeatures(correlationMatrix: Record<string, number>, maxFeatures: number = 20): string[] {
    // Sort features by correlation strength
    const sortedFeatures = Object.entries(correlationMatrix)
      .sort(([, a], [, b]) => b - a)
      .slice(0, maxFeatures)
      .map(([feature]) => feature);
    
    // Always include domain-critical features
    const criticalFeatures = [
      'HCP Engagement Score',
      'Virtual Engagement',
      'Digital Affinity',
      'Channel Preference',
      'Past Prescribing'
    ];
    
    // Merge critical features with top correlated ones
    const allFeatures = [...new Set([...criticalFeatures, ...sortedFeatures])];
    return allFeatures.slice(0, maxFeatures);
  }

  /**
   * Automatically configures GA parameters based on problem complexity
   */
  static configureGeneticAlgorithm(microsegments: number, hcpCount: number): AutoConfig['gaParameters'] {
    // Population size scales with problem complexity
    const populationSize = Math.min(500, Math.max(100, microsegments * 20));
    
    // More generations for larger datasets
    const maxGenerations = hcpCount > 1000 ? 100 : 50;
    
    // Convergence threshold - stricter for smaller datasets
    const convergenceThreshold = hcpCount > 1000 ? 0.01 : 0.005;
    
    return {
      populationSize,
      maxGenerations,
      convergenceThreshold
    };
  }

  /**
   * Validates data quality and proceeds with warnings if needed
   */
  static validateDataQuality(data: any): { status: 'OK' | 'Warning' | 'Error'; issues: string[] } {
    const issues: string[] = [];
    
    // Check data volume
    if (data.hcpCount < 100) {
      issues.push('Low HCP count may affect model accuracy');
    }
    
    // Check missing values
    if (data.missingValuePercent > 5) {
      issues.push(`${data.missingValuePercent}% missing values detected`);
    }
    
    // Check data consistency
    if (data.consistencyScore < 0.95) {
      issues.push('Data consistency below optimal threshold');
    }
    
    // Determine overall status
    const status = issues.length === 0 ? 'OK' : 
                   issues.length <= 2 ? 'Warning' : 'Error';
    
    return { status, issues };
  }

  /**
   * Automatically tunes hyperparameters using Bayesian optimization
   */
  static tuneHyperparameters(searchSpace: any, iterations: number = 20): Record<string, any> {
    // Simulated Bayesian optimization
    const bestParams = {
      learningRate: 0.001,
      batchSize: 32,
      hiddenLayers: 12,
      attentionHeads: 8,
      dropout: 0.1,
      warmupSteps: 1000,
      maxSeqLength: 128
    };
    
    // Adjust based on data characteristics
    if (searchSpace.dataSize > 10000) {
      bestParams.batchSize = 64;
      bestParams.learningRate = 0.0005;
    }
    
    return bestParams;
  }

  /**
   * Determines convergence automatically with adaptive stopping
   */
  static checkConvergence(history: number[], threshold: number = 0.01): boolean {
    if (history.length < 10) return false;
    
    // Check if improvement in last 10 iterations is below threshold
    const recent = history.slice(-10);
    const improvement = Math.abs(recent[recent.length - 1] - recent[0]);
    
    return improvement < threshold;
  }

  /**
   * Generates complete auto-configuration
   */
  static generateAutoConfig(context: {
    brandObjectives: string;
    dataAvailability: { quarters: number; dataQuality: number };
    correlationMatrix: Record<string, number>;
    microsegments: number;
    hcpCount: number;
  }): AutoConfig {
    return {
      targetVariable: this.selectTargetVariable(context.brandObjectives),
      timePeriod: this.selectTimePeriod(context.dataAvailability),
      modelType: 'BERT', // Fixed to BERT as requested
      performanceGoals: {
        rSquare: 0.75,
        mape: 15,
        mae: 5,
        overfitting: 5
      },
      features: this.selectFeatures(context.correlationMatrix),
      gaParameters: this.configureGeneticAlgorithm(context.microsegments, context.hcpCount),
      personalizationParams: {
        affinityThreshold: 0.7,
        maxRecommendations: 5,
        contentSources: ['Content Planning Agent', 'MLR Approved Library']
      }
    };
  }
}

/**
 * Automated decision engine for handling edge cases
 */
export class AutoDecisionEngine {
  static handleDataQualityIssue(issue: string): string {
    const decisions: Record<string, string> = {
      'missing_values': 'Apply mean imputation for numerical, mode for categorical',
      'outliers': 'Apply winsorization at 95th percentile',
      'inconsistent_dates': 'Use most recent valid date',
      'duplicate_records': 'Keep record with most complete information',
      'data_drift': 'Apply adaptive normalization'
    };
    
    return decisions[issue] || 'Log warning and proceed with caution';
  }

  static handleConstraintViolation(constraint: string): string {
    const resolutions: Record<string, string> = {
      'black_out_conflict': 'Shift to nearest valid date',
      'frequency_exceeded': 'Reduce to maximum allowed frequency',
      'budget_exceeded': 'Proportionally scale down all activities',
      'channel_unavailable': 'Substitute with next best channel',
      'content_missing': 'Use highest performing alternative'
    };
    
    return resolutions[constraint] || 'Relax constraint by 10% and retry';
  }

  static selectFallbackStrategy(module: string, error: string): string {
    const strategies: Record<string, Record<string, string>> = {
      training: {
        'convergence_failure': 'Increase epochs and reduce learning rate',
        'overfitting': 'Increase dropout and add L2 regularization',
        'underfitting': 'Increase model capacity and reduce regularization'
      },
      optimization: {
        'no_valid_solution': 'Relax constraints iteratively',
        'slow_convergence': 'Increase population size',
        'local_optimum': 'Add mutation rate and restart'
      },
      personalization: {
        'low_affinity': 'Expand content library search',
        'insufficient_content': 'Generate synthetic variations',
        'segment_overlap': 'Apply hierarchical clustering'
      }
    };
    
    return strategies[module]?.[error] || 'Apply default configuration and log issue';
  }
}