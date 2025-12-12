#!/usr/bin/env node

/**
 * Standalone Gemini API Test Script
 * Tests Gemini integration independently of the Next.js application
 */

const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config({ path: '.env.local' });

// Test Gemini API connection
async function testGeminiConnection() {
  console.log('🔍 Testing Gemini API Connection...\n');
  
  // Check environment variables
  const apiKey = process.env.GEMINI_API_KEY;
  console.log('📋 Environment Check:');
  console.log(`   GEMINI_API_KEY exists: ${apiKey ? '✅ Yes' : '❌ No'}`);
  console.log(`   API Key length: ${apiKey ? apiKey.length : 0}`);
  console.log(`   API Key prefix: ${apiKey ? apiKey.substring(0, 8) + '...' : 'N/A'}`);
  
  if (!apiKey) {
    console.log('\n❌ No API key found. Please set GEMINI_API_KEY environment variable.');
    console.log('   You can set it in Vercel dashboard or locally in .env.local file.');
    return;
  }
  
  if (apiKey === 'your_gemini_api_key_here' || apiKey === 'demo-key-please-add-real-key') {
    console.log('\n❌ API key is set to placeholder value. Please set a real Gemini API key.');
    return;
  }
  
  try {
    console.log('\n🚀 Initializing Gemini client...');
    const genAI = new GoogleGenerativeAI(apiKey);
    
    console.log('✅ Gemini client created successfully');
    
    console.log('\n🧠 Testing model access...');
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-pro',
      generationConfig: {
        temperature: 0.3,
        // FIXED: Removed maxOutputTokens as it was causing empty responses
      },
    });
    
    console.log('✅ Model created successfully');
    
    console.log('\n💬 Testing content generation...');
    const result = await model.generateContent('Hello, this is a test message. Please respond with exactly: "Gemini 2.5 Pro is working correctly"');
    const response = await result.response;
    const text = response.text();
    
    if (text && text.trim()) {
      console.log('✅ Content generation successful!');
      console.log(`   Response: "${text.trim()}"`);
      
      if (text.toLowerCase().includes('gemini') && text.toLowerCase().includes('working')) {
        console.log('\n🎉 Gemini API is working correctly!');
      } else {
        console.log('\n⚠️  Response received but not as expected. This might indicate a configuration issue.');
      }
    } else {
      console.log('\n⚠️  Content generation returned empty response. This might indicate a configuration issue.');
      console.log('   Response length:', text ? text.length : 0);
    }
    
  } catch (error) {
    console.log('\n❌ Gemini API test failed:');
    console.log(`   Error: ${error.message}`);
    console.log(`   Type: ${error.constructor.name}`);
    
    if (error.message.includes('API_KEY_INVALID')) {
      console.log('\n💡 This looks like an invalid API key error.');
      console.log('   Please check your API key in the Google AI Studio.');
    } else if (error.message.includes('QUOTA_EXCEEDED')) {
      console.log('\n💡 This looks like a quota exceeded error.');
      console.log('   Please check your Gemini API usage limits.');
    } else if (error.message.includes('PERMISSION_DENIED')) {
      console.log('\n💡 This looks like a permission error.');
      console.log('   Please check if your API key has the correct permissions.');
    } else if (error.message.includes('UNAVAILABLE')) {
      console.log('\n💡 This looks like a service unavailable error.');
      console.log('   Please try again later or check Google AI Studio status.');
    }
    
    console.log('\n🔧 Troubleshooting steps:');
    console.log('   1. Verify your API key is correct in Google AI Studio');
    console.log('   2. Check if you have sufficient quota remaining');
    console.log('   3. Ensure your API key has the right permissions');
    console.log('   4. Try regenerating your API key');
  }
}

// Run the test
testGeminiConnection().catch(console.error);