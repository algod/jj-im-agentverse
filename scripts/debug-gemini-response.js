require('dotenv').config({ path: '.env.local' });
const { GoogleGenerativeAI } = require('@google/generative-ai');

async function debugGeminiResponse() {
  console.log('🔍 Debugging Gemini Response Issues...\n');
  
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.log('❌ No API key found');
    return;
  }
  
  console.log(`✅ API key found (${apiKey.length} chars)`);
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Test 1: Simple response
    console.log('\n📝 Test 1: Simple response');
    const model1 = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-pro'
    });
    
    const result1 = await model1.generateContent('Say exactly: "Hello World"');
    const response1 = await result1.response;
    const text1 = response1.text();
    console.log(`   Raw response: "${text1}"`);
    console.log(`   Response type: ${typeof text1}`);
    console.log(`   Response length: ${text1 ? text1.length : 0}`);
    console.log(`   Response bytes: ${Buffer.from(text1 || '').length}`);
    
    // Test 2: Response with specific config
    console.log('\n📝 Test 2: Response with specific config');
    const model2 = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-pro',
      generationConfig: {
        temperature: 0.1,
        topK: 1,
        topP: 0.1,
      },
    });
    
    const result2 = await model2.generateContent('Say exactly: "Hello World"');
    const response2 = await result2.response;
    const text2 = response2.text();
    console.log(`   Raw response: "${text2}"`);
    console.log(`   Response type: ${typeof text2}`);
    console.log(`   Response length: ${text2 ? text2.length : 0}`);
    
    // Test 3: Check response metadata
    console.log('\n📊 Response metadata:');
    console.log(`   Result object: ${result1 ? '✅' : '❌'}`);
    console.log(`   Response object: ${response1 ? '✅' : '❌'}`);
    console.log(`   Text method: ${typeof response1.text === 'function' ? '✅' : '❌'}`);
    
    if (response1) {
      console.log(`   Usage metadata: ${response1.usageMetadata ? 'Available' : 'Not available'}`);
      console.log(`   Response metadata: ${response1.responseMetadata ? 'Available' : 'Not available'}`);
      console.log(`   Safety ratings: ${response1.safetyRatings ? 'Available' : 'Not available'}`);
    }
    
    // Test 4: Check for encoding issues
    console.log('\n🔤 Encoding check:');
    if (text1) {
      console.log(`   ASCII: ${text1.split('').map(c => c.charCodeAt(0)).join(', ')}`);
      console.log(`   UTF-8 valid: ${Buffer.from(text1, 'utf8').toString('utf8') === text1}`);
      console.log(`   Contains special chars: ${/[^\x00-\x7F]/.test(text1)}`);
    }
    
    // Test 5: Try different prompt
    console.log('\n📝 Test 5: Different prompt');
    const result3 = await model1.generateContent('What is 2+2? Answer with just the number.');
    const response3 = await result3.response;
    const text3 = response3.text();
    console.log(`   Response: "${text3}"`);
    
  } catch (error) {
    console.log('\n❌ Error occurred:');
    console.log(`   Message: ${error.message}`);
    console.log(`   Type: ${error.constructor.name}`);
    console.log(`   Stack: ${error.stack}`);
  }
}

debugGeminiResponse().catch(console.error);
