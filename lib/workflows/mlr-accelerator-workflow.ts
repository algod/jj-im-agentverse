import { Workflow, WorkflowStep } from './engagement-planning-workflow';

export const mlrAcceleratorWorkflow: Workflow = {
  id: 'mlr-accelerator',
  name: 'MLR Accelerator Workflow',
  description: 'Advanced MLR review engine with accelerated approval capabilities',
  trigger: 'Review and accelerate content approvals through MLR',
  steps: [
    {
      agent: 'mlr-accelerator',
      action: 'Approval Guidelines',
      status: 'pending',
      module: 'guidelines',
      reasoning: [
        'Loading comprehensive MLR approval guidelines',
        'Defining 15+ content review criteria',
        'Setting similarity scoring parameters',
        'Establishing compliance thresholds',
        'Configuring auto-approval rules',
        'Preparing regulatory standards checklist',
        'Setting up reference comparison framework'
      ],
      data: {
        tools: ['Guidelines Engine', 'Similarity Analyzer', 'Compliance Framework', 'Reference Matcher', 'Criteria Builder'],
        metrics: ['Guidelines Configured', 'Similarity Criteria', 'Compliance Rules', 'Approval Thresholds', 'Reference Assets']
      }
    },
    {
      agent: 'mlr-accelerator',
      action: 'MLR Engine Recommendations',
      status: 'pending',
      module: 'engine',
      reasoning: [
        'Analyzing 156 content assets for compliance',
        'Calculating compliance scores (0-100)',
        'Computing similarity scores with approved assets',
        'Classifying assets: accelerated vs manual review',
        'Identifying common improvement themes',
        'Analyzing distribution by channel and category',
        'Generating bulk recommendations'
      ],
      data: {
        tools: ['MLR Review Engine', 'Compliance Scorer', 'Similarity Calculator', 'Asset Classifier', 'Theme Analyzer'],
        metrics: ['Compliance Scores', 'Similarity Matches', 'Accelerated Count', 'Manual Review Count', 'Improvement Themes']
      }
    },
    {
      agent: 'mlr-accelerator',
      action: 'Asset Level Recommendations',
      status: 'pending',
      module: 'asset-review',
      reasoning: [
        'Providing detailed asset-by-asset review interface',
        'Generating expandable summaries for each asset',
        'Creating detailed compliance annotations',
        'Producing downloadable PDF reports',
        'Enabling recommendation overrides',
        'Supporting resubmission workflows',
        'Tracking human review decisions'
      ],
      data: {
        tools: ['Asset Reviewer', 'Annotation Engine', 'PDF Generator', 'Override Manager', 'Resubmission Handler'],
        metrics: ['Assets Reviewed', 'PDFs Generated', 'Overrides Applied', 'Resubmissions', 'Human Decisions']
      }
    },
    {
      agent: 'mlr-accelerator',
      action: 'Asset Library for Deployment',
      status: 'pending',
      module: 'deployment',
      reasoning: [
        'Organizing approved asset library',
        'Tracking AIMD and expiry dates',
        'Managing content tagging metadata',
        'Monitoring deployment status',
        'Integrating with Veeva PromoMats',
        'Tracking version control',
        'Managing asset lifecycle'
      ],
      data: {
        tools: ['Asset Library Manager', 'Metadata Tracker', 'Deployment Monitor', 'Veeva Integration', 'Version Controller'],
        metrics: ['Total Assets', 'Newly Approved', 'Expiring Soon', 'Deployed Count', 'Active Assets']
      }
    }
  ],
  currentStep: 0
};

export function executeMLRAcceleratorStep(workflow: Workflow, stepIndex: number): Workflow {
  const updatedWorkflow = { ...workflow };
  if (stepIndex >= 0 && stepIndex < updatedWorkflow.steps.length) {
    updatedWorkflow.steps[stepIndex].status = 'active';
    updatedWorkflow.currentStep = stepIndex;
  }
  return updatedWorkflow;
}

export function detectMLRWorkflow(query: string): Workflow | null {
  const lowerQuery = query.toLowerCase();
  
  if (
    (lowerQuery.includes('mlr') && (lowerQuery.includes('review') || lowerQuery.includes('accelerator'))) ||
    (lowerQuery.includes('content') && lowerQuery.includes('approval')) ||
    (lowerQuery.includes('compliance') && lowerQuery.includes('review')) ||
    lowerQuery.includes('asset') && lowerQuery.includes('library')
  ) {
    return { ...mlrAcceleratorWorkflow };
  }
  
  return null;
}