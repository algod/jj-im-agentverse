#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// List of agent pages to update
const agentPages = [
  'content-generation',
  'content',
  'orchestration',
  'activation',
  'suggestions',
  'copilot'
];

const darkBackgroundStyle = `    <div className="min-h-screen relative overflow-hidden"
      style={{ 
        background: 'linear-gradient(180deg, #000000 0%, #0a0f1c 50%, #111827 100%)'
      }}>
      {/* Ambient background effect */}
      <div className="absolute inset-0 opacity-30 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>
      
      <div className="relative z-10 p-6">`;

const closingDivs = `      </div>
    </div>`;

agentPages.forEach(agent => {
  const filePath = path.join(__dirname, '..', 'app', 'agents', agent, 'page.tsx');
  
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check if DarkThemeWrapper import exists
    if (!content.includes("import { DarkThemeWrapper }")) {
      // Add import after 'use client';
      content = content.replace(
        "'use client';",
        "'use client';\n\nimport { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';"
      );
    }
    
    // Replace the old div with dark background
    content = content.replace(
      /    <div className="min-h-screen p-6" style=\{\{ backgroundColor: '#F5F5F5' \}\}>/,
      darkBackgroundStyle
    );
    
    // Fix closing div structure
    content = content.replace(
      /      \/>\n    <\/div>/,
      `      />
${closingDivs}`
    );
    
    // Wrap export with DarkThemeWrapper if not already wrapped
    if (!content.includes('<DarkThemeWrapper>')) {
      // Find the export default function
      const exportMatch = content.match(/export default function \w+\(\) \{[\s\S]*?\n\}/);
      if (exportMatch) {
        const exportFunc = exportMatch[0];
        // Check if it already has Suspense
        if (exportFunc.includes('<Suspense')) {
          // Wrap Suspense with DarkThemeWrapper
          const newExport = exportFunc.replace(
            /return \(\n    <Suspense/,
            'return (\n    <DarkThemeWrapper>\n      <Suspense'
          ).replace(
            /<\/Suspense>\n  \);/,
            '</Suspense>\n    </DarkThemeWrapper>\n  );'
          );
          content = content.replace(exportFunc, newExport);
        } else {
          // Wrap the component directly
          const newExport = exportFunc.replace(
            /return \(\n    </,
            'return (\n    <DarkThemeWrapper>\n      <'
          ).replace(
            /\/>\n  \);/,
            '/>\n    </DarkThemeWrapper>\n  );'
          );
          content = content.replace(exportFunc, newExport);
        }
      }
    }
    
    fs.writeFileSync(filePath, content);
    console.log(`✅ Updated ${agent}/page.tsx`);
  } catch (error) {
    console.error(`❌ Error updating ${agent}/page.tsx:`, error.message);
  }
});

console.log('\n✨ Dark theme updates complete!');