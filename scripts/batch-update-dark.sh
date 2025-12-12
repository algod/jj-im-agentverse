#!/bin/bash

# Array of agent pages to update
pages=(
  "content"
  "orchestration"
  "activation"
  "suggestions"
  "copilot"
)

for page in "${pages[@]}"; do
  file="app/agents/${page}/page.tsx"
  echo "Updating $file..."
  
  # Add DarkThemeWrapper import if not present
  if ! grep -q "DarkThemeWrapper" "$file"; then
    sed -i '' "/'use client';/a\\
\\
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';" "$file"
  fi
  
  # Replace the light background div with dark gradient
  sed -i '' "s|<div className=\"min-h-screen p-6\" style={{ backgroundColor: '#F5F5F5' }}>|<div className=\"min-h-screen relative overflow-hidden\"\\
      style={{ \\
        background: 'linear-gradient(180deg, #000000 0%, #0a0f1c 50%, #111827 100%)'\\
      }}>\\
      {/* Ambient background effect */}\\
      <div className=\"absolute inset-0 opacity-30 pointer-events-none\">\\
        <div className=\"absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse\" />\\
        <div className=\"absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse\" \\
          style={{ animationDelay: '1s' }} />\\
      </div>\\
      \\
      <div className=\"relative z-10 p-6\">|g" "$file"
  
  # Fix closing divs
  sed -i '' "s|      />\\
    </div>|      />\\
      </div>\\
    </div>|g" "$file"
  
  # Wrap with DarkThemeWrapper if not already wrapped
  if ! grep -q "<DarkThemeWrapper>" "$file"; then
    sed -i '' "s|<Suspense fallback={<div>Loading...</div>}>|<DarkThemeWrapper>\\
      <Suspense fallback={<div>Loading...</div>}>|g" "$file"
    sed -i '' "s|</Suspense>\\
  );|</Suspense>\\
    </DarkThemeWrapper>\\
  );|g" "$file"
  fi
  
  echo "✅ Updated $file"
done

echo "✨ All pages updated with dark theme!"