import { Workflow, WorkflowStep } from './engagement-planning-workflow';

export const aiOrchestrationWorkflow: Workflow = {
  id: 'ai-orchestration',
  name: 'AI Orchestration Workflow',
  description: 'Fully automated customer journey optimization using BERT model and genetic algorithms',
  trigger: 'Optimize customer journeys with AI',
  steps: [
    {
      agent: 'orchestration',
      action: 'Model Training',
      status: 'pending',
      module: 'training',
      reasoning: [
        'Auto-configuring BERT model for NBE prediction',
        'Performing automated data quality checks',
        'Selecting top 20 features by correlation analysis',
        'Training BERT with automatic hyperparameter tuning',
        'Validating model against performance thresholds',
        'Generating comprehensive training report',
        'Saving model for downstream modules'
      ],
      data: {
        tools: ['BERT Trainer', 'Auto Feature Selector', 'Data Quality Validator', 'Hyperparameter Optimizer', 'Model Checkpoint Manager'],
        metrics: ['R-Square > 0.75', 'MAPE < 15%', 'MAE < 5', 'Overfitting < 5%', 'Training Time', 'Feature Importance'],
        config: {
          targetVariable: 'CEI',
          timePeriod: 'Q1 2025 - Q3 2025',
          modelType: 'BERT',
          autoValidation: true,
          performanceGoals: {
            rSquare: 0.75,
            mape: 15,
            mae: 5,
            overfitting: 5
          }
        }
      }
    },
    {
      agent: 'orchestration',
      action: 'Model Explainability',
      status: 'pending',
      module: 'explainability',
      reasoning: [
        'Analyzing BERT attention weights across channels',
        'Identifying most effective sequences by microsegment',
        'Determining channel effectiveness hierarchy',
        'Discovering post-speaker program patterns',
        'Extracting content category performance insights',
        'Generating automated optimization recommendations',
        'Creating explainability dashboard'
      ],
      data: {
        tools: ['BERT Attention Analyzer', 'Pattern Recognition Engine', 'Channel Attribution Model', 'Sequence Pattern Detector', 'Content Effectiveness Scorer'],
        metrics: ['Channel Attention Weights', 'Sequence Effectiveness', 'Content Category Impact', 'Microsegment Patterns', 'NBA Recommendations'],
        insights: {
          channelHierarchy: ['Rep Visits: 74.2%', 'Email: High Efficiency', 'Conferences: 26.2% Conversion'],
          keyRecommendations: ['Increase webinar frequency', 'Combine email after rep visits', 'Reduce conference spend 20%']
        }
      }
    },
    {
      agent: 'orchestration',
      action: 'Sequence Optimization',
      status: 'pending',
      module: 'optimization',
      reasoning: [
        'Initializing genetic algorithm with auto-configured parameters',
        'Processing constraint priorities automatically',
        'Evaluating fitness using trained BERT model',
        'Performing crossover and mutation operations',
        'Monitoring convergence with adaptive stopping',
        'Selecting optimal sequences per microsegment',
        'Generating NBA output for each HCP'
      ],
      data: {
        tools: ['Genetic Algorithm Engine', 'Constraint Manager', 'Fitness Evaluator', 'Convergence Monitor', 'NBA Generator'],
        metrics: ['Generation Count', 'Fitness Score', 'Convergence Rate', 'Optimal Sequences', 'Constraint Satisfaction'],
        gaConfig: {
          populationSize: 'auto',
          maxGenerations: 50,
          convergenceThreshold: 0.01,
          constraints: ['Black-Out Events', 'Fixed Events', 'Flexi Events', 'TP/Gap Limits']
        }
      }
    },
    {
      agent: 'orchestration',
      action: 'Content Personalization',
      status: 'pending',
      module: 'personalization',
      reasoning: [
        'Retrieving content tags from Content Planning Agent',
        'Calculating micro-affinity scores per customer',
        'Mapping content features to microsegments',
        'Predicting engagement improvements (50-140%)',
        'Optimizing content distribution strategy',
        'Generating personalized recommendations matrix',
        'Creating actionable content deployment plan'
      ],
      data: {
        tools: ['Content Tag Retriever', 'Micro-Affinity Calculator', 'Engagement Predictor', 'Personalization Engine', 'Content Mapper'],
        metrics: ['Affinity Scores', 'Content Coverage', 'Predicted Engagement Lift', 'Personalization Rate', 'CTA Effectiveness'],
        personalizationConfig: {
          affinityThreshold: 0.7,
          maxRecommendations: 5,
          expectedImprovement: '50-140%',
          contentSources: ['Content Planning Agent', 'MLR Approved Library']
        }
      }
    }
  ],
  currentStep: 0
};