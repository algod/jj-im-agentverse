#!/bin/bash

# List of agent pages to update
pages=(
  "app/agents/activation/page.tsx"
  "app/agents/content-generation/page.tsx"
  "app/agents/content-planning/page.tsx"
  "app/agents/content/page.tsx"
  "app/agents/copilot/page.tsx"
  "app/agents/omni/page.tsx"
  "app/agents/orchestration/page.tsx"
  "app/agents/suggestions/page.tsx"
)

for page in "${pages[@]}"; do
  echo "Updating $page..."
  
  # Add DarkThemeWrapper import if not present
  if ! grep -q "DarkThemeWrapper" "$page"; then
    sed -i '' "/'use client';/a\\
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';" "$page"
  fi
  
  # Replace backgroundColor with glass-card class
  sed -i '' 's/style={{ backgroundColor: .* }}/className="glass-card"/g' "$page"
  
  # Wrap the default export with DarkThemeWrapper
  # This is more complex and would need per-file handling
done

echo "Dark theme updates complete!"