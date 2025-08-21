// Test Gemini's response for adding KPIs to performance module
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load environment variables
dotenv.config({ path: join(__dirname, '..', '.env.local') });

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function testGeminiKPIResponse() {
  console.log('Testing Gemini response for KPI addition...\n');
  
  const model = genAI.getGenerativeModel({ 
    model: 'gemini-2.5-pro',
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
    }
  });
  
  // Simulate the exact prompt that would be sent for adding claims initiated
  const testPrompt = `
## Module-Specific Context
{
  "moduleId": "performance",
  "agentId": "customer",
  "currentKPIs": ["Historical Market Sales", "Customer Engagement Index (CEI)", "Historical Prescription Volume"]
}

## ACTUAL CURRENT DATA FROM VISUALIZATION
CRITICAL: This is the CURRENT state of the Performance Metrics analysis. Use ONLY these numbers:
Number of active KPIs: 3
Active KPIs: 
1. Historical Market Sales
2. Customer Engagement Index (CEI)
3. Historical Prescription Volume

KPI Weights:
- Historical Market Sales: 33%
- Customer Engagement Index (CEI): 33%
- Historical Prescription Volume: 34%

Segments analyzed: High Performers, Growth Potential, Maintain
Total HCPs in analysis: 2847
Analysis confidence: 84%

## User Query
"add claims initiated to the analysis"

## IMPORTANT RESPONSE FORMAT INSTRUCTIONS:

You MUST respond in NATURAL LANGUAGE, as if having a conversation with the user. Do NOT return your entire response as JSON.

Your response should have two distinct sections:

### SECTION 1: NATURAL LANGUAGE RESPONSE
Write a conversational response that includes:
- A direct, friendly acknowledgment of the user's request
- Explain what you're doing or what you found
- If making changes, confirm what will be modified

### SECTION 2: MODIFICATIONS (Only if user requests changes)
ONLY if the user is requesting modifications, include a SEPARATE JSON block:

\`\`\`json
{
  "intent": "add_barrier|adjust_parameters|modify_thresholds|add_custom_kpi|adjust_kpis|modify_segments",
  "kpi": { // if adding custom KPI
    "name": "...",
    "description": "...",
    "unit": "percentage|number|currency|ratio|index",
    "higherIsBetter": true/false,
    "weight": 0.15
  },
  "kpiUpdates": [ // if updating existing KPIs
    {"kpiId": "...", "enabled": true/false, "weight": 0.x}
  ]
}
\`\`\`

SPECIAL INSTRUCTIONS for Performance Module:
- Claims Initiated is a PREDEFINED KPI with id "claims_initiated" - use intent: "adjust_kpis" with kpiUpdates array
- For adding predefined KPIs, enable them using kpiUpdates with enabled: true
- The system will automatically recalculate weights

You are the customer agent in module performance. Be helpful, specific, and conversational.`;

  try {
    const result = await model.generateContent(testPrompt);
    const response = result.response.text();
    
    console.log('=== GEMINI FULL RESPONSE ===');
    console.log(response);
    console.log('\n=== PARSING RESPONSE ===');
    
    // Try to extract JSON from response
    const jsonMatch = response.match(/```json\n([\s\S]*?)\n```/);
    if (jsonMatch) {
      console.log('Found JSON block:');
      const jsonData = JSON.parse(jsonMatch[1]);
      console.log(JSON.stringify(jsonData, null, 2));
      
      // Validate the structure
      console.log('\n=== VALIDATION ===');
      console.log('Intent:', jsonData.intent);
      console.log('Has kpiUpdates?', !!jsonData.kpiUpdates);
      console.log('Has kpi object?', !!jsonData.kpi);
      
      if (jsonData.intent === 'adjust_kpis' && jsonData.kpiUpdates) {
        console.log('✅ Correct structure for enabling predefined KPI');
      } else if (jsonData.intent === 'add_custom_kpi' && jsonData.kpi) {
        console.log('✅ Correct structure for adding custom KPI');
      } else {
        console.log('❌ Unexpected structure');
      }
    } else {
      console.log('No JSON block found in response');
    }
    
  } catch (error) {
    console.error('Error:', error);
  }
}

// Run the test
testGeminiKPIResponse();