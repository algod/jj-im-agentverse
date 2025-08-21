import { GoogleGenerativeAI } from '@google/generative-ai';

// API Key validation and fallback handling
const getApiKey = (): string => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'demo-key-please-add-real-key') {
    console.warn('⚠️ Gemini API key not configured properly. Using fallback detection mode.');
    return '';
  }
  
  return apiKey;
};

// Initialize Gemini with proper error handling
export const initializeGemini = () => {
  const apiKey = getApiKey();
  
  if (!apiKey) {
    return null;
  }
  
  try {
    return new GoogleGenerativeAI(apiKey);
  } catch (error) {
    console.error('Failed to initialize Gemini:', error);
    return null;
  }
};

// Get model with fallback handling - FIXED: removed problematic maxOutputTokens
export const getGeminiModel = (modelName: string = 'gemini-2.5-pro') => {
  const genAI = initializeGemini();
  
  if (!genAI) {
    return null;
  }
  
  try {
    return genAI.getGenerativeModel({ 
      model: modelName,
      generationConfig: {
        temperature: 0.3,
        topK: 20,
        topP: 0.9,
        // FIXED: Removed maxOutputTokens as it was causing empty responses
      },
    });
  } catch (error) {
    console.error(`Failed to get ${modelName} model:`, error);
    return null;
  }
};

// Validate API key at runtime
export const isGeminiConfigured = (): boolean => {
  const apiKey = getApiKey();
  return !!apiKey && apiKey.length > 0;
};

// Test API connectivity with detailed error reporting
export const testGeminiConnection = async (): Promise<boolean> => {
  const model = getGeminiModel();
  
  if (!model) {
    console.warn('[Gemini] No model available for connection test');
    return false;
  }
  
  try {
    console.log('[Gemini] Testing connection with simple prompt...');
    const result = await model.generateContent('Test connection - respond with "OK"');
    const response = await result.response;
    const text = response.text();
    
    if (text && text.trim()) {
      console.log('[Gemini] ✅ Connection test successful');
      return true;
    } else {
      console.warn('[Gemini] ⚠️ Connection test returned empty response');
      return false;
    }
  } catch (error: any) {
    console.error('[Gemini] ❌ Connection test failed:', error.message);
    
    // Provide specific error guidance
    if (error.message.includes('API_KEY_INVALID')) {
      console.error('[Gemini] 🔑 Invalid API key. Please check your Gemini API key in Google AI Studio.');
    } else if (error.message.includes('QUOTA_EXCEEDED')) {
      console.error('[Gemini] 📊 API quota exceeded. Check your usage limits in Google AI Studio.');
    } else if (error.message.includes('PERMISSION_DENIED')) {
      console.error('[Gemini] 🚫 Permission denied. Check if your API key has the correct permissions.');
    } else if (error.message.includes('UNAVAILABLE')) {
      console.error('[Gemini] 🌐 Service unavailable. Please try again later.');
    } else if (error.message.includes('NETWORK_ERROR')) {
      console.error('[Gemini] 🌐 Network error. Check your internet connection.');
    }
    
    return false;
  }
};

// Enhanced connection status with detailed information
export const getGeminiStatus = async () => {
  const configured = isGeminiConfigured();
  const connected = configured ? await testGeminiConnection() : false;
  
  return {
    configured,
    connected,
    message: !configured 
      ? 'Gemini API key not configured. Please set GEMINI_API_KEY in your environment variables.'
      : !connected 
      ? 'Gemini API configured but connection failed. Please check your API key and try again.'
      : 'Gemini API fully operational.',
    recommendations: !configured 
      ? [
          'Set GEMINI_API_KEY in your .env.local file',
          'Add the key to Vercel environment variables',
          'Get your API key from https://makersuite.google.com/app/apikey'
        ]
      : !connected 
      ? [
          'Verify your API key is correct',
          'Check if you have sufficient quota remaining',
          'Ensure your API key has the right permissions',
          'Try regenerating your API key'
        ]
      : []
  };
};