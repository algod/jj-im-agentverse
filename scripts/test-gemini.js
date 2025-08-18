#!/usr/bin/env node

/**
 * Standalone Gemini API Test Script
 * Tests Gemini integration independently of the Next.js application
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env.local' });

async function testGeminiIntegration() {
  console.log('🧪 Starting Gemini API Integration Test...\n');
  
  const results = {
    environmentCheck: false,
    apiKeyValidation: false,
    clientInitialization: false,
    modelCreation: false,
    basicPrompt: false,
    contextualPrompt: false
  };

  try {
    // Step 1: Environment Variable Check
    console.log('1️⃣ Checking environment variables...');
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      console.error('❌ GEMINI_API_KEY not found in environment');
      console.log('Available GEMINI-related env vars:', 
        Object.keys(process.env).filter(k => k.includes('GEMINI'))
      );
      return results;
    }
    
    results.environmentCheck = true;
    console.log('✅ Environment variable exists');

    // Step 2: API Key Validation
    console.log('\n2️⃣ Validating API key...');
    if (apiKey === 'your_gemini_api_key_here' || apiKey === 'demo-key-please-add-real-key') {
      console.error('❌ API key is placeholder value');
      return results;
    }
    
    if (apiKey.length < 20) {
      console.warn('⚠️ API key seems short, might be invalid');
    }
    
    results.apiKeyValidation = true;
    console.log(`✅ API key format looks valid (length: ${apiKey.length})`);

    // Step 3: Client Initialization
    console.log('\n3️⃣ Initializing GoogleGenerativeAI client...');
    const genAI = new GoogleGenerativeAI(apiKey);
    results.clientInitialization = true;
    console.log('✅ Client initialized successfully');

    // Step 4: Model Creation
    console.log('\n4️⃣ Creating Gemini 2.5 Pro model...');
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-pro',
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 1000
      }
    });
    results.modelCreation = true;
    console.log('✅ Model created successfully');

    // Step 5: Basic Prompt Test
    console.log('\n5️⃣ Testing basic prompt...');
    const basicResult = await model.generateContent('Hello! Please respond with exactly: "Gemini 2.5 Pro is working correctly"');
    const basicResponse = await basicResult.response;
    const basicText = basicResponse.text();
    
    results.basicPrompt = true;
    console.log('✅ Basic prompt successful');
    console.log('Response:', basicText.trim());

    // Step 6: Contextual Prompt Test (Pharmaceutical)
    console.log('\n6️⃣ Testing pharmaceutical context prompt...');
    const contextPrompt = `
You are a pharmaceutical Customer Planning Agent. 
Analyze this scenario: An HCP in oncology has been prescribing our competitor's drug but shows interest in our new therapy. 
The main barrier is formulary access. 
Provide 2 specific action recommendations.
Keep response under 100 words.
    `;
    
    const contextResult = await model.generateContent(contextPrompt);
    const contextResponse = await contextResult.response;
    const contextText = contextResponse.text();
    
    results.contextualPrompt = true;
    console.log('✅ Contextual prompt successful');
    console.log('Response:', contextText.trim());

    // Summary
    console.log('\n📊 Test Results Summary:');
    Object.entries(results).forEach(([test, passed]) => {
      console.log(`${passed ? '✅' : '❌'} ${test}: ${passed ? 'PASSED' : 'FAILED'}`);
    });

    const allPassed = Object.values(results).every(Boolean);
    console.log(`\n🎯 Overall Status: ${allPassed ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}`);
    
    if (allPassed) {
      console.log('\n🚀 Gemini integration is working correctly!');
      console.log('The chat interface should work properly in your application.');
    } else {
      console.log('\n🔧 Issues found. Please resolve the failed tests before proceeding.');
    }

    return results;

  } catch (error) {
    console.error('\n💥 Test failed with error:', error.message);
    
    if (error.message.includes('API_KEY_INVALID')) {
      console.log('\n🔑 The API key appears to be invalid. Please check:');
      console.log('1. Get a valid key from https://aistudio.google.com/app/apikey');
      console.log('2. Ensure it\'s properly set in your .env.local file');
      console.log('3. Make sure there are no extra spaces or quotes');
    }
    
    if (error.message.includes('quotaExceeded')) {
      console.log('\n📊 API quota exceeded. Please check your usage limits.');
    }
    
    if (error.message.includes('PERMISSION_DENIED')) {
      console.log('\n🚫 Permission denied. Check if your API key has proper permissions.');
    }

    console.log('\nFull error details:', error);
    return results;
  }
}

// Run the test
if (require.main === module) {
  testGeminiIntegration()
    .then(() => {
      console.log('\n✨ Test completed.');
    })
    .catch(error => {
      console.error('Test script error:', error);
      process.exit(1);
    });
}

module.exports = { testGeminiIntegration };