#!/usr/bin/env node

// Test script to verify potential module focus analysis flow

async function testPotentialFocusAnalysis() {
  const baseUrl = 'http://localhost:3009';
  const sessionId = 'test-focus-' + Date.now();
  
  console.log('Testing Potential Module Focus Analysis (Focus on Depth)...\n');
  
  // Test the gemini-contextual-chat API for focus analysis
  try {
    const response = await fetch(`${baseUrl}/api/agents/gemini-contextual-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: 'Focus the analysis on depth opportunities - I want to maximize prescriptions per patient',
        agentId: 'customer',
        moduleId: 'potential',
        sessionId: sessionId,
        contextData: {
          moduleResults: {
            total_opportunity: '903,980 TRx',
            model_accuracy: 94,
            confidence: 91,
            high_opportunity_hcps: 423,
            opportunity_data: [
              { name: 'Depth', value: 285000, color: '#3B82F6' },
              { name: 'Breadth', value: 142000, color: '#10B981' }
            ],
            configuration: {
              depthWeight: 0.5,
              breadthWeight: 0.5,
              minConfidenceThreshold: 0.7
            }
          }
        }
      })
    });
    
    const data = await response.json();
    
    console.log('Response from Gemini API:');
    console.log('- Success:', data.success);
    console.log('- Modification intent:', data.modifications?.intent);
    console.log('- Focus type:', data.modifications?.focus);
    console.log('- New depth weight:', data.modifications?.depthWeight);
    console.log('- New breadth weight:', data.modifications?.breadthWeight);
    
    if (data.executionResult) {
      console.log('\nExecution Result:');
      console.log('- Success:', data.executionResult.success);
      console.log('- Model updated:', !!data.executionResult.modelUpdated);
      console.log('- Analysis returned:', !!data.executionResult.analysis);
      console.log('- Affected HCPs:', data.executionResult.affectedHCPs);
    }
    
    console.log('\n✅ Focus analysis test completed');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testPotentialFocusAnalysis();