const { MicrosegmentationEngine } = require('../lib/agents/customer-planning/microsegmentation-engine');

async function testBalanceScore() {
  const engine = MicrosegmentationEngine.getInstance();
  
  console.log('🔍 Testing Balance Score Calculation...\n');
  
  const config = {
    brand: 'Test Brand',
    therapeutic_area: 'Test Area'
  };
  
  try {
    const result = await engine.analyzeMicrosegmentation(config);
    
    console.log('📊 Balance Score Analysis:');
    console.log(`   - Balance Score: ${result.fourPAnalysis.balanceScore}%`);
    console.log(`   - Dominant Factor: ${result.fourPAnalysis.dominantFactor}`);
    
    // Let's see the individual 4P scores to understand the variance
    if (result.hcpSegments && result.hcpSegments.length > 0) {
      const sample = result.hcpSegments.slice(0, 5);
      console.log('\n📋 Sample HCP 4P Scores:');
      sample.forEach((hcp, i) => {
        console.log(`   HCP ${i+1}: P=${hcp.fourPScores.persona}, Perf=${hcp.fourPScores.performance}, Pot=${hcp.fourPScores.potential}, Pref=${hcp.fourPScores.preference}`);
      });
      
      // Calculate averages manually
      const personas = result.hcpSegments.map(h => h.fourPScores.persona);
      const performances = result.hcpSegments.map(h => h.fourPScores.performance);
      const potentials = result.hcpSegments.map(h => h.fourPScores.potential);
      const preferences = result.hcpSegments.map(h => h.fourPScores.preference);
      
      const avgScores = {
        persona: personas.reduce((a, b) => a + b, 0) / personas.length,
        performance: performances.reduce((a, b) => a + b, 0) / performances.length,
        potential: potentials.reduce((a, b) => a + b, 0) / potentials.length,
        preference: preferences.reduce((a, b) => a + b, 0) / preferences.length
      };
      
      console.log('\n📈 Average 4P Scores:');
      console.log(`   - Persona: ${avgScores.persona.toFixed(2)}`);
      console.log(`   - Performance: ${avgScores.performance.toFixed(2)}`);
      console.log(`   - Potential: ${avgScores.potential.toFixed(2)}`);
      console.log(`   - Preference: ${avgScores.preference.toFixed(2)}`);
      
      // Calculate variance manually
      const scores = Object.values(avgScores);
      const mean = scores.reduce((a, b) => a + b, 0) / scores.length;
      const variance = scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) / scores.length;
      const balanceScore = Math.max(0, 100 - variance);
      
      console.log('\n🔢 Balance Calculation:');
      console.log(`   - Mean of averages: ${mean.toFixed(2)}`);
      console.log(`   - Variance: ${variance.toFixed(2)}`);
      console.log(`   - Balance Score: ${Math.round(balanceScore)}%`);
      
      if (variance > 100) {
        console.log('\n⚠️  ISSUE FOUND: Variance is > 100, causing balance score to be 0!');
        console.log('   This suggests the 4P average scores are very spread out.');
      }
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testBalanceScore();