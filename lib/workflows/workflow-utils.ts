import { Workflow, WorkflowStep } from './engagement-planning-workflow';

export function executeWorkflowStep(workflow: Workflow, stepIndex: number): Workflow {
  const updatedWorkflow = { ...workflow };
  if (stepIndex >= 0 && stepIndex < updatedWorkflow.steps.length) {
    updatedWorkflow.steps[stepIndex].status = 'active';
    updatedWorkflow.currentStep = stepIndex;
  }
  return updatedWorkflow;
}

export function processModuleStep(workflow: Workflow, stepIndex: number): Workflow {
  const updatedWorkflow = { ...workflow };
  if (stepIndex >= 0 && stepIndex < updatedWorkflow.steps.length) {
    updatedWorkflow.steps[stepIndex].status = 'review';
  }
  return updatedWorkflow;
}

export function approveModuleStep(workflow: Workflow, stepIndex: number, adjustments?: any): Workflow {
  const updatedWorkflow = { ...workflow };
  if (stepIndex >= 0 && stepIndex < updatedWorkflow.steps.length) {
    updatedWorkflow.steps[stepIndex].status = 'approved';
    if (adjustments) {
      updatedWorkflow.steps[stepIndex].userInput = adjustments;
    }
    
    // Move to next step
    if (stepIndex + 1 < updatedWorkflow.steps.length) {
      updatedWorkflow.currentStep = stepIndex + 1;
      updatedWorkflow.steps[stepIndex + 1].status = 'active';
    }
  }
  return updatedWorkflow;
}

export function resetWorkflow(workflow: Workflow): Workflow {
  const updatedWorkflow = { ...workflow };
  updatedWorkflow.currentStep = 0;
  updatedWorkflow.steps.forEach(step => {
    step.status = 'pending';
    step.userInput = undefined;
    step.output = undefined;
  });
  return updatedWorkflow;
}

export function getActiveModule(workflow: Workflow): string | null {
  const activeStep = workflow.steps[workflow.currentStep];
  return activeStep?.module || null;
}

export function getWorkflowProgress(workflow: Workflow): number {
  const completedSteps = workflow.steps.filter(
    s => s.status === 'approved' || s.status === 'completed'
  ).length;
  return Math.round((completedSteps / workflow.steps.length) * 100);
}

// Rerun a workflow step from any state
export function rerunWorkflowStep(workflow: Workflow, stepIndex: number): Workflow {
  const updatedWorkflow = { ...workflow };
  
  // Reset the target step to active for re-run
  if (stepIndex >= 0 && stepIndex < updatedWorkflow.steps.length) {
    updatedWorkflow.steps[stepIndex].status = 'active';
    updatedWorkflow.steps[stepIndex].data = {
      ...updatedWorkflow.steps[stepIndex].data,
      rerunAt: new Date().toISOString(),
      wasRerun: true
    };
    updatedWorkflow.currentStep = stepIndex;
    
    // Auto-populate all previous steps if any are still pending
    for (let i = 0; i < stepIndex; i++) {
      if (updatedWorkflow.steps[i].status === 'pending') {
        updatedWorkflow.steps[i].status = 'approved';
        updatedWorkflow.steps[i].data = {
          ...updatedWorkflow.steps[i].data,
          autoPopulated: true,
          autoPopulatedAt: new Date().toISOString()
        };
        // Generate mock output for auto-populated steps
        updatedWorkflow.steps[i].output = generateMockOutput(updatedWorkflow.steps[i].module);
      }
    }
  }
  
  return updatedWorkflow;
}

// Jump directly to a specific module/step with optional auto-population
export function jumpToModule(
  workflow: Workflow, 
  targetStepIndex: number, 
  autoPopulate: boolean = false,
  showAsCompleted: boolean = false
): Workflow {
  const updatedWorkflow = { ...workflow };
  
  // Validate step index
  if (targetStepIndex < 0 || targetStepIndex >= updatedWorkflow.steps.length) {
    return updatedWorkflow;
  }
  
  if (autoPopulate) {
    // Mark all previous steps as approved with auto-populated data
    for (let i = 0; i < targetStepIndex; i++) {
      if (updatedWorkflow.steps[i]) {
        updatedWorkflow.steps[i].status = 'approved';
        updatedWorkflow.steps[i].data = { 
          ...updatedWorkflow.steps[i].data,
          autoPopulated: true,
          autoPopulatedAt: new Date().toISOString()
        };
        // Generate mock output for skipped steps
        updatedWorkflow.steps[i].output = generateMockOutput(updatedWorkflow.steps[i].module);
      }
    }
    
    // If showing as completed, also mark the target step as approved with output
    if (showAsCompleted && updatedWorkflow.steps[targetStepIndex]) {
      updatedWorkflow.steps[targetStepIndex].status = 'approved';
      updatedWorkflow.steps[targetStepIndex].data = { 
        ...updatedWorkflow.steps[targetStepIndex].data,
        autoPopulated: true,
        autoPopulatedAt: new Date().toISOString()
      };
      updatedWorkflow.steps[targetStepIndex].output = generateMockOutput(updatedWorkflow.steps[targetStepIndex].module);
    }
  }
  
  // Set the current step
  updatedWorkflow.currentStep = targetStepIndex;
  
  // Set status based on whether we're showing completed results
  if (!showAsCompleted) {
    updatedWorkflow.steps[targetStepIndex].status = autoPopulate ? 'review' : 'active';
  }
  
  return updatedWorkflow;
}

// Generate mock output data for auto-populated modules
export function generateMockOutput(module?: string): any {
  if (!module) return { message: 'Auto-populated step' };
  
  const mockOutputs: Record<string, any> = {
    'persona': {
      totalHCPs: 2847,
      barriersIdentified: 5,
      topBarrier: 'Referral Pathways',
      confidence: 89
    },
    'performance': {
      segments: 3,
      topSegment: 'High Performers',
      avgGrowthRate: '15%'
    },
    'potential': {
      totalOpportunity: '$45M',
      highOpportunityHCPs: 423,
      modelAccuracy: 94
    },
    'preference': {
      topChannel: 'Field',
      optimalFrequency: '2.3 touches/month'
    },
    'microsegmentation': {
      segmentsCreated: 5,
      recommendedStrategy: 'Growth Focus',
      priorityHCPs: 423
    }
  };
  
  return mockOutputs[module] || { message: `Auto-populated ${module} module` };
}

// Pre-compute results for a workflow up to a specific step
export function preComputeResults(workflow: Workflow, upToStep: number): Workflow {
  const updatedWorkflow = { ...workflow };
  
  for (let i = 0; i <= upToStep && i < updatedWorkflow.steps.length; i++) {
    if (updatedWorkflow.steps[i].status === 'pending') {
      updatedWorkflow.steps[i].status = 'approved';
      updatedWorkflow.steps[i].data = {
        ...updatedWorkflow.steps[i].data,
        preComputed: true,
        computedAt: new Date().toISOString()
      };
      updatedWorkflow.steps[i].output = generateMockOutput(updatedWorkflow.steps[i].module);
    }
  }
  
  return updatedWorkflow;
}

// Get the module name for a given step index
export function getModuleForStep(workflow: Workflow, stepIndex: number): string | null {
  if (stepIndex >= 0 && stepIndex < workflow.steps.length) {
    return workflow.steps[stepIndex].module || null;
  }
  return null;
}

// Check if workflow has auto-populated data
export function hasAutoPopulatedData(workflow: Workflow): boolean {
  return workflow.steps.some(step => 
    step.data?.autoPopulated || step.data?.preComputed
  );
}