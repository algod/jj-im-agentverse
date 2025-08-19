import { Workflow, WorkflowStep } from './engagement-planning-workflow';

export const fieldSuggestionsWorkflow: Workflow = {
  id: 'field-suggestions',
  name: 'Field Suggestions Workflow',
  description: 'Design and monitor field suggestions aligned with brand objectives',
  trigger: 'Configure field suggestion triggers and monitoring',
  steps: [
    {
      agent: 'suggestions',
      action: 'Active Suggestions Overview',
      status: 'pending',
      module: 'suggestions',
      reasoning: [
        'Reviewing 7 configured trigger types',
        'Analyzing current performance metrics',
        'Evaluating completion rates',
        'Assessing trigger effectiveness',
        'Identifying top performers'
      ],
      data: {
        tools: ['Trigger Engine', 'Priority Matrix', 'Field CRM Integration'],
        metrics: ['Active Triggers', 'Completion Rate', 'Total Suggestions', 'Avg Action Time']
      }
    },
    {
      agent: 'suggestions',
      action: 'Field Feedback Analytics',
      status: 'pending',
      module: 'feedback',
      reasoning: [
        'Collecting field feedback data',
        'Analyzing dismissal reasons',
        'Processing sentiment analysis',
        'Tracking engagement metrics',
        'Identifying improvement areas'
      ],
      data: {
        tools: ['Feedback Analytics', 'Performance Tracker', 'Dismissal Analysis'],
        metrics: ['Completion Rate', 'Dismissal Breakdown', 'Sentiment Score', 'HCP Engagement']
      }
    },
    {
      agent: 'suggestions',
      action: 'Configuration & Optimization',
      status: 'pending',
      module: 'configuration',
      reasoning: [
        'Configuring trigger sensitivity',
        'Applying 40/40/20 prioritization',
        'Setting volume constraints',
        'Defining suppression rules',
        'Optimizing thresholds'
      ],
      data: {
        tools: ['Config Manager', 'Sensitivity Analyzer', 'Volume Controller'],
        metrics: ['Trigger Sensitivity', 'Priority Weights', 'Volume Limits', 'Suppression Rules']
      }
    }
  ],
  currentStep: 0
};