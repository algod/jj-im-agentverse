#!/usr/bin/env node

// Test script to verify potential module driver analysis Q&A flow

async function testPotentialDriverAnalysis() {
  const baseUrl = 'http://localhost:3009';
  const sessionId = 'test-drivers-' + Date.now();
  
  console.log('Testing Potential Module Driver Analysis Q&A...\n');
  
  // Test the gemini-contextual-chat API for driver analysis
  try {
    const response = await fetch(`${baseUrl}/api/agents/gemini-contextual-chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: 'What are the top drivers of depth vs breadth prediction?',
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
    console.log('- Intent:', data.modifications?.intent);
    console.log('- Has execution result:', !!data.executionResult);
    
    if (data.executionResult?.analysisUpdate) {
      const update = data.executionResult.analysisUpdate;
      console.log('\nAnalysis Update Generated:');
      console.log('- Title:', update.title);
      console.log('- Has description:', !!update.description);
      console.log('- Number of visualizations:', update.visualizations?.length || 0);
      
      if (update.visualizations) {
        update.visualizations.forEach((viz, index) => {
          console.log(`\nVisualization ${index + 1}:`);
          console.log('  - Type:', viz.type);
          console.log('  - Title:', viz.title);
          console.log('  - Has data:', !!viz.data);
          
          if (viz.type === 'radar' && viz.data) {
            console.log('  - Categories:', viz.data.length);
            console.log('  - First category:', viz.data[0]?.category);
          } else if (viz.type === 'bar' && viz.data) {
            console.log('  - Number of drivers:', viz.data.length);
            console.log('  - Top driver:', viz.data[0]?.name);
          }
        });
      }
      
      if (update.insights) {
        console.log('\nInsights Generated:');
        update.insights.forEach((insight, index) => {
          console.log(`${index + 1}. ${insight}`);
        });
      }
    }
    
    console.log('\n✅ Driver analysis test completed successfully');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error('Stack trace:', error.stack);
    }
  }
}

// Run the test
testPotentialDriverAnalysis();