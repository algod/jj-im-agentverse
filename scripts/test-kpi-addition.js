#!/usr/bin/env node

// Test script to verify KPI addition flow

async function testKPIAddition() {
  const baseUrl = 'http://localhost:3003';
  const sessionId = 'test-session-' + Date.now();
  
  console.log('Testing KPI addition flow...\n');
  
  // Test the gemini-contextual-chat API
  try {
    const response = await fetch(`${baseUrl}/api/agents/gemini-contextual-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: 'Add claims initiated to the analysis',
        agentId: 'customer',
        moduleId: 'performance',
        sessionId: sessionId,
        contextData: {
          moduleResults: {
            kpis: ['Historical Rx Volume', 'Market Sales', 'CEI Score'],
            segments: [
              { name: 'High Performers', count: 423 },
              { name: 'Growth Potential', count: 892 },
              { name: 'Maintain', count: 1532 }
            ],
            totalHCPs: 2847
          }
        }
      })
    });
    
    const data = await response.json();
    
    console.log('Response from Gemini API:');
    console.log('- Success:', data.success);
    console.log('- Has modifications:', !!data.modifications);
    console.log('- Modification intent:', data.modifications?.intent);
    console.log('- Has execution result:', !!data.executionResult);
    console.log('- Has analysis:', !!data.executionResult?.analysis);
    console.log('- Has segments:', !!data.executionResult?.analysis?.segments);
    console.log('- Segments count:', data.executionResult?.analysis?.segments?.length);
    
    if (data.executionResult?.analysis?.segments) {
      console.log('\nSegments returned:');
      data.executionResult.analysis.segments.forEach(seg => {
        console.log(`  - ${seg.name}: ${seg.count} HCPs`);
      });
    }
    
    if (data.executionResult?.analysis?.selectedKPIs) {
      console.log('\nKPIs in analysis:');
      data.executionResult.analysis.selectedKPIs
        .filter(kpi => kpi.enabled)
        .forEach(kpi => {
          console.log(`  - ${kpi.name}: ${Math.round(kpi.weight * 100)}%`);
        });
    }
    
  } catch (error) {
    console.error('Error:', error.message);
  }
}

testKPIAddition();