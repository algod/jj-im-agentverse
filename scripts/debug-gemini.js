require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function debugGemini() {
  console.log('🔍 Debugging Gemini API Configuration...\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('📋 API Key Info:');
  console.log(`   Length: ${apiKey ? apiKey.length : 0}`);
  console.log(`   Prefix: ${apiKey ? apiKey.substring(0, 12) + '...' : 'N/A'}`);
  console.log(`   Format: ${apiKey ? (apiKey.startsWith('AIza') ? '✅ Valid format' : '❌ Unexpected format') : 'N/A'}`);
  
  if (!apiKey) {
    console.log('\n❌ No API key found');
    return;
  }
  
  try {
    console.log('\n🚀 Testing different model configurations...');
    
    // Test 1: Basic model without custom config
    console.log('\n📝 Test 1: Basic model (no custom config)');
    const basicModel = new GoogleGenerativeAI(apiKey).getGenerativeModel({ 
      model: 'gemini-2.5-pro'
    });
    
    const basicResult = await basicModel.generateContent('Say "Hello World"');
    const basicResponse = await basicResult.response;
    const basicText = basicResponse.text();
    console.log(`   Response: "${basicText}"`);
    console.log(`   Length: ${basicText ? basicText.length : 0}`);
    
    // Test 2: Model with minimal config (no maxOutputTokens)
    console.log('\n📝 Test 2: Model with minimal config (no maxOutputTokens)');
    const minimalModel = new GoogleGenerativeAI(apiKey).getGenerativeModel({ 
      model: 'gemini-2.5-pro',
      generationConfig: {
        // FIXED: Removed maxOutputTokens as it was causing empty responses
      },
    });
    
    const minimalResult = await minimalModel.generateContent('Say "Hello World"');
    const minimalResponse = await minimalResult.response;
    const minimalText = minimalResponse.text();
    console.log(`   Response: "${minimalText}"`);
    console.log(`   Length: ${minimalText ? minimalText.length : 0}`);
    
    // Test 3: Model with your current config (no maxOutputTokens)
    console.log('\n📝 Test 3: Model with your current config (no maxOutputTokens)');
    const currentModel = new GoogleGenerativeAI(apiKey).getGenerativeModel({ 
      model: 'gemini-2.5-pro',
      generationConfig: {
        temperature: 0.3,
        // FIXED: Removed maxOutputTokens as it was causing empty responses
      },
    });
    
    const currentResult = await currentModel.generateContent('Say "Hello World"');
    const currentResponse = await currentResult.response;
    const currentText = currentResponse.text();
    console.log(`   Response: "${currentText}"`);
    console.log(`   Length: ${currentText ? currentText.length : 0}`);
    
    // Test 4: Check if it's a model-specific issue
    console.log('\n📝 Test 4: Testing with gemini-1.5-pro model');
    try {
      const altModel = new GoogleGenerativeAI(apiKey).getGenerativeModel({ 
        model: 'gemini-1.5-pro'
      });
      
      const altResult = await altModel.generateContent('Say "Hello World"');
      const altResponse = await altResult.response;
      const altText = altResponse.text();
      console.log(`   Response: "${altText}"`);
      console.log(`   Length: ${altText ? altText.length : 0}`);
    } catch (error) {
      console.log(`   Error: ${error.message}`);
    }
    
    // Test 5: Check API usage and quota
    console.log('\n📊 Checking API response details...');
    console.log(`   Basic result: ${basicResult ? '✅' : '❌'}`);
    console.log(`   Basic response: ${basicResponse ? '✅' : '❌'}`);
    console.log(`   Basic text method: ${typeof basicResponse.text === 'function' ? '✅' : '❌'}`);
    
    if (basicResult && basicResult.response) {
      console.log(`   Usage metadata:`, basicResult.response.usageMetadata ? 'Available' : 'Not available');
      console.log(`   Response metadata:`, basicResult.response.responseMetadata ? 'Available' : 'Not available');
    }
    
  } catch (error) {
    console.log('\n❌ Debug test failed:');
    console.log(`   Error: ${error.message}`);
    console.log(`   Type: ${error.constructor.name}`);
    console.log(`   Stack: ${error.stack}`);
  }
}

debugGemini().catch(console.error);
