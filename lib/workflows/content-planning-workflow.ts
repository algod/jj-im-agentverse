import { Workflow, WorkflowStep } from './engagement-planning-workflow';

export const contentPlanningWorkflow: Workflow = {
  id: 'content-planning',
  name: 'Content Planning Workflow',
  description: 'Advanced content intelligence with tagging, analytics, and strategic planning',
  trigger: 'Analyze our content library and provide strategic recommendations',
  steps: [
    {
      agent: 'content-planning',
      action: 'Content Tagging & Extraction',
      status: 'pending',
      module: 'tagging',
      reasoning: [
        'Scanning content library for all creative assets',
        'Extracting component-level metadata from each asset',
        'Detecting visual elements (images, charts, logos, faces)',
        'Analyzing text components (CTAs, key messages, subject lines)',
        'Tagging content purpose and engagement level',
        'Categorizing assets by therapeutic indication and audience',
        'Building comprehensive metadata repository'
      ],
      data: {
        tools: ['AI Vision Analyzer', 'NLP Content Extractor', 'Component Detection Engine', 'Metadata Tagger', 'Face & Emotion Detector'],
        metrics: ['Components Detected', 'Tag Accuracy', 'Content Categories', 'Engagement Levels', 'CTA Placement']
      }
    },
    {
      agent: 'content-planning',
      action: 'Content Analytics',
      status: 'pending',
      module: 'analytics',
      reasoning: [
        'Analyzing content distribution by channel and category',
        'Evaluating content diversity and coverage',
        'Mapping persona-based content preferences',
        'Identifying engagement drivers through feature analysis',
        'Calculating preference scores for each microsegment',
        'Analyzing historical engagement patterns',
        'Determining content effectiveness by component'
      ],
      data: {
        tools: ['Inventory Analyzer', 'Persona Preference Engine', 'Engagement Driver Analysis', 'Feature Importance Calculator', 'Diversity Scorer'],
        metrics: ['Channel Distribution', 'Category Coverage', 'Persona Preferences', 'Feature Importance', 'Engagement Drivers']
      }
    },
    {
      agent: 'content-planning',
      action: 'Content Action Planning',
      status: 'pending',
      module: 'planning',
      reasoning: [
        'Identifying critical content gaps by persona and category',
        'Prioritizing new content development needs',
        'Recommending assets for retirement or refresh',
        'Creating quarterly content development roadmap',
        'Planning MLR review and approval timeline',
        'Optimizing content mix for maximum engagement',
        'Generating actionable recommendations with ROI estimates'
      ],
      data: {
        tools: ['Gap Priority Engine', 'Content Roadmap Builder', 'Retirement Analyzer', 'ROI Calculator', 'Timeline Optimizer'],
        metrics: ['Priority Gaps', 'Development Timeline', 'Retirement Candidates', 'Expected ROI', 'Resource Requirements']
      }
    }
  ],
  currentStep: 0
};

export function executeContentPlanningStep(workflow: Workflow, stepIndex: number): Workflow {
  const updatedWorkflow = { ...workflow };
  if (stepIndex >= 0 && stepIndex < updatedWorkflow.steps.length) {
    updatedWorkflow.steps[stepIndex].status = 'active';
    updatedWorkflow.currentStep = stepIndex;
  }
  return updatedWorkflow;
}