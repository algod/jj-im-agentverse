import { Workflow } from './customer-priority-workflow';

export const contentApprovalWorkflow: Workflow = {
  id: 'content-approval',
  name: 'Weekly Content Approval Operations',
  description: 'Automated MLR review and content approval workflow',
  trigger: 'Run weekly ops for content approval',
  steps: [
    {
      agent: 'omni',
      action: 'Parse request and activate Content Approval Agent',
      status: 'pending'
    },
    {
      agent: 'content',
      action: 'Define MLR standards and compliance rules',
      status: 'pending',
      module: 'standards',
      data: {
        details: 'Setting approval criteria and compliance guidelines'
      }
    },
    {
      agent: 'content',
      action: 'Run MLR Review Engine',
      status: 'pending',
      module: 'review',
      data: {
        details: 'Scoring 156 content assets for compliance',
        categories: {
          autoApprove: 42,
          humanReview: 78,
          decline: 36
        }
      }
    },
    {
      agent: 'content',
      action: 'Calculate Approval Scores',
      status: 'pending',
      module: 'scoring',
      data: {
        details: 'Calculate approval scores and confidence levels',
        interface: 'Interactive review dashboard'
      }
    },
    {
      agent: 'content',
      action: 'Classify Assets by Approval Requirements',
      status: 'pending',
      module: 'classification',
      data: {
        details: 'Classify assets into auto-approve, manual review, and reject buckets'
      }
    },
    {
      agent: 'content',
      action: 'Veeva PromoMats Integration',
      status: 'pending',
      module: 'integration',
      data: {
        details: 'Push approved content to Veeva PromoMats',
        integration: 'Veeva PromoMats API'
      }
    },
    {
      agent: 'orchestration',
      action: 'Update content in customer journeys',
      status: 'pending',
      data: {
        details: 'Refresh journey sequences with new content'
      }
    },
    {
      agent: 'omni',
      action: 'Generate approval report and metrics',
      status: 'pending'
    }
  ],
  currentStep: 0
};

export function detectContentWorkflow(query: string): Workflow | null {
  const lowerQuery = query.toLowerCase();
  
  if (
    (lowerQuery.includes('content') && lowerQuery.includes('approval')) ||
    (lowerQuery.includes('mlr') && lowerQuery.includes('review')) ||
    (lowerQuery.includes('weekly') && lowerQuery.includes('ops'))
  ) {
    return { ...contentApprovalWorkflow };
  }
  
  return null;
}