#!/bin/bash

# Array of workflow files to update
workflows=(
  "ContentGenerationWorkflow"
  "FieldSuggestionsWorkflow"
  "ContentApprovalWorkflow"
  "ContentPlanningWorkflow"
  "OrchestrationWorkflow"
  "DigitalActivationWorkflow"
  "FieldCopilotWorkflow"
)

for workflow in "${workflows[@]}"; do
  file="components/agents/workflows/${workflow}.tsx"
  echo "Updating $file..."
  
  # Replace AgentWorkflowLayout import with AgentWorkflowLayoutDark
  sed -i '' "s/import { AgentWorkflowLayout, ModuleConfig } from '.\/AgentWorkflowLayout';/import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from '.\/AgentWorkflowLayoutDark';/g" "$file"
  
  # Add dark color to all color definitions (if not already present)
  # This is a simple pattern - may need manual adjustment for complex cases
  sed -i '' "s/color: { primary: '\([^']*\)', light: '\([^']*\)' }/color: { primary: '\1', light: '\2', dark: '\1' }/g" "$file"
  
  echo "✅ Updated $file"
done

echo "✨ All workflow components updated with dark theme!"