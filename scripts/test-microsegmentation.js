// Test script for microsegmentation API with dynamic features
const baseUrl = 'http://localhost:3005';

async function testMicrosegmentation() {
  console.log('🧪 Testing Microsegmentation Module Integration\n');
  
  try {
    // Test 1: Initial analysis
    console.log('1️⃣ Testing initial microsegmentation analysis...');
    const initialResponse = await fetch(`${baseUrl}/api/agents/customer-planning/microsegmentation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'analyze',
        sessionId: 'test-session-' + Date.now()
      })
    });
    
    const initialData = await initialResponse.json();
    if (initialData.success) {
      console.log('✅ Initial analysis successful');
      console.log(`   - Total HCPs: ${initialData.data.hcpSegments.length}`);
      console.log(`   - Segments: ${initialData.data.strategicSegments.length}`);
      console.log(`   - Recommended Strategy: ${initialData.data.recommendedStrategy.name}`);
      console.log(`   - 4P Balance Score: ${initialData.data.fourPAnalysis.balanceScore}%\n`);
    } else {
      console.log('❌ Initial analysis failed:', initialData.error);
    }
    
    // Test 2: Weight adjustment
    console.log('2️⃣ Testing 4P weight adjustment...');
    const weightResponse = await fetch(`${baseUrl}/api/agents/customer-planning/microsegmentation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'adjust_weights',
        config: {
          weights: {
            persona: 0.30,
            performance: 0.20,
            potential: 0.35,
            preference: 0.15
          }
        },
        sessionId: 'test-session-weights'
      })
    });
    
    const weightData = await weightResponse.json();
    if (weightData.success) {
      console.log('✅ Weight adjustment successful');
      console.log(`   - New weights applied`);
      console.log(`   - Segment shifts: ${weightData.data.impact.segmentShifts} HCPs`);
      console.log(`   - ROI change: ${weightData.data.impact.roiChange}%\n`);
    } else {
      console.log('❌ Weight adjustment failed:', weightData.error);
    }
    
    // Test 3: Strategy comparison
    console.log('3️⃣ Testing strategy comparison...');
    const strategyResponse = await fetch(`${baseUrl}/api/agents/customer-planning/microsegmentation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'change_strategy',
        config: {
          strategy: 'growth_focus'
        },
        sessionId: 'test-session-strategy'
      })
    });
    
    const strategyData = await strategyResponse.json();
    if (strategyData.success) {
      console.log('✅ Strategy change successful');
      console.log(`   - New strategy: Growth Focus`);
      console.log(`   - Expected growth: ${strategyData.data.analysis.recommendedStrategy.expectedImpact.growth}`);
      console.log(`   - ROI: ${strategyData.data.analysis.recommendedStrategy.expectedImpact.roi}x\n`);
      
      // Show comparison
      if (strategyData.data.comparison) {
        console.log('   Strategy Comparison:');
        strategyData.data.comparison.forEach(s => {
          console.log(`   - ${s.strategy}: ${s.metrics.expectedGrowth} growth, ${s.metrics.roi}x ROI`);
        });
        console.log('');
      }
    } else {
      console.log('❌ Strategy change failed:', strategyData.error);
    }
    
    // Test 4: Deep dive analysis
    console.log('4️⃣ Testing deep dive into Champions segment...');
    const deepDiveResponse = await fetch(`${baseUrl}/api/agents/customer-planning/microsegmentation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'deep_dive',
        config: {
          segmentName: 'Champions',
          analysisType: 'segment'
        },
        sessionId: 'test-session-deepdive'
      })
    });
    
    const deepDiveData = await deepDiveResponse.json();
    if (deepDiveData.success) {
      console.log('✅ Deep dive analysis successful');
      const segment = deepDiveData.data.segment;
      console.log(`   - Segment: ${segment.name}`);
      console.log(`   - HCP Count: ${segment.hcpCount}`);
      console.log(`   - Dominant 4P Factor: ${deepDiveData.data.fourPAnalysis.dominantFactor}`);
      console.log(`   - Total ROI: $${(deepDiveData.data.opportunities.totalROI / 1000000).toFixed(1)}M\n`);
    } else {
      console.log('❌ Deep dive failed:', deepDiveData.error);
    }
    
    // Test 5: 4P Correlation analysis
    console.log('5️⃣ Testing 4P correlation analysis...');
    const correlationResponse = await fetch(`${baseUrl}/api/agents/customer-planning/microsegmentation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'deep_dive',
        config: {
          analysisType: '4p_correlation'
        },
        sessionId: 'test-session-correlation'
      })
    });
    
    const correlationData = await correlationResponse.json();
    if (correlationData.success) {
      console.log('✅ 4P correlation analysis successful');
      console.log('   Strongest correlations:');
      correlationData.data.strongestCorrelations.forEach(corr => {
        console.log(`   - ${corr.factors.join(' ↔ ')}: ${corr.correlation} (${corr.interpretation})`);
      });
      console.log('');
    } else {
      console.log('❌ Correlation analysis failed:', correlationData.error);
    }
    
    // Test 6: Export functionality
    console.log('6️⃣ Testing export functionality...');
    const exportResponse = await fetch(`${baseUrl}/api/agents/customer-planning/microsegmentation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'export',
        config: {},
        sessionId: 'test-session-export'
      })
    });
    
    const exportData = await exportResponse.json();
    if (exportData.success) {
      console.log('✅ Export successful');
      console.log(`   - Total HCPs: ${exportData.data.summary.totalHCPs}`);
      console.log(`   - Total Opportunity: $${(exportData.data.summary.totalOpportunity / 1000000).toFixed(1)}M`);
      console.log(`   - Strategy: ${exportData.data.summary.strategy}\n`);
    } else {
      console.log('❌ Export failed:', exportData.error);
    }
    
    console.log('🎉 All tests completed!\n');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error);
  }
}

// Run the test
testMicrosegmentation();