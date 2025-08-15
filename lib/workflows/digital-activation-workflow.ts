import { Workflow, WorkflowStep } from './engagement-planning-workflow';

export const digitalActivationWorkflow: Workflow = {
  id: 'digital-activation',
  name: 'Digital Activation Workflow',
  description: 'Activate orchestration recommendations through execution partners and vendors',
  trigger: 'Execute campaigns through digital channels',
  steps: [
    {
      agent: 'digital-activation',
      action: 'Data Reception',
      status: 'pending',
      module: 'reception',
      reasoning: [
        'Receiving journey plans from orchestration',
        'Parsing NBA recommendations',
        'Mapping content to campaigns',
        'Validating data completeness',
        'Preparing for translation'
      ],
      data: {
        tools: ['Data Parser', 'Journey Mapper', 'Content Validator'],
        metrics: ['Journeys Received', 'NBAs Parsed', 'Content Mapped', 'Data Quality']
      }
    },
    {
      agent: 'digital-activation',
      action: 'Format Translation',
      status: 'pending',
      module: 'translation',
      reasoning: [
        'Converting to vendor-specific formats',
        'Generating API payloads',
        'Creating batch files',
        'Applying vendor requirements',
        'Optimizing data structures'
      ],
      data: {
        tools: ['Format Converter', 'API Payload Generator', 'Batch Creator'],
        metrics: ['Formats Created', 'Payloads Generated', 'Vendor Coverage', 'Translation Accuracy']
      }
    },
    {
      agent: 'digital-activation',
      action: 'Data Validation',
      status: 'pending',
      module: 'validation',
      reasoning: [
        'Checking data integrity',
        'Validating against vendor specs',
        'Identifying potential issues',
        'Running pre-flight checks',
        'Ensuring compliance'
      ],
      data: {
        tools: ['Data Validator', 'Spec Checker', 'Issue Detector'],
        metrics: ['Validation Pass Rate', 'Issues Found', 'Spec Compliance', 'Pre-flight Status']
      }
    },
    {
      agent: 'digital-activation',
      action: 'Vendor Routing',
      status: 'pending',
      module: 'routing',
      reasoning: [
        'Selecting optimal vendors',
        'Load balancing requests',
        'Prioritizing by performance',
        'Managing rate limits',
        'Executing API calls'
      ],
      data: {
        tools: ['Vendor Router', 'Load Balancer', 'API Executor'],
        metrics: ['Vendors Activated', 'Load Distribution', 'API Success Rate', 'Response Time']
      }
    },
    {
      agent: 'digital-activation',
      action: 'Execution Monitoring',
      status: 'pending',
      module: 'monitoring',
      reasoning: [
        'Tracking execution status',
        'Monitoring performance metrics',
        'Handling errors and retries',
        'Sending notifications',
        'Compiling reports'
      ],
      data: {
        tools: ['Status Monitor', 'Performance Tracker', 'Error Handler', 'Notification Service'],
        metrics: ['Execution Rate', 'Error Rate', 'Retry Success', 'Notification Sent']
      }
    }
  ],
  currentStep: 0
};