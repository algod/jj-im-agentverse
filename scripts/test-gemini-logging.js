require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function testGeminiLogging() {
  console.log('🔍 Testing Gemini Logging...\n');
  console.log('📋 This script will show you what Gemini logs look like in your terminal.\n');
  console.log('🌐 In your browser, you should see similar logs in the Console tab (F12).\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('❌ No API key found');
    return;
  }
  
  console.log(`✅ API key found (${apiKey.length} chars)`);
  console.log(`🔑 Key prefix: ${apiKey.substring(0, 12)}...\n`);
  
  try {
    console.log('🚀 Initializing Gemini client...');
    const genAI = new GoogleGenerativeAI(apiKey);
    console.log('✅ Gemini client created successfully\n');
    
    console.log('🧠 Creating model...');
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-pro'
    });
    console.log('✅ Model created successfully\n');
    
    console.log('💬 Testing content generation...');
    const result = await model.generateContent('Say exactly: "Gemini is working correctly"');
    const response = await result.response;
    const text = response.text();
    
    console.log(`📝 Response: "${text}"`);
    console.log(`✅ Response length: ${text.length} characters\n`);
    
    console.log('🎯 Logging Summary:');
    console.log('   • Terminal logs: ✅ Above (you should see these)');
    console.log('   • Browser logs: Check F12 → Console tab');
    console.log('   • Network logs: Check F12 → Network tab');
    console.log('   • API responses: Check the chat interface');
    
  } catch (error) {
    console.log('\n❌ Error occurred:');
    console.log(`   Message: ${error.message}`);
    console.log(`   Type: ${error.constructor.name}`);
  }
}

console.log('🚀 Starting Gemini Logging Test...\n');
testGeminiLogging().catch(console.error);
