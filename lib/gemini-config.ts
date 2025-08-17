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

// Get model with fallback handling
export const getGeminiModel = (modelName: string = 'gemini-2.5-flash') => {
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
        maxOutputTokens: 2048,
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

// Test API connectivity
export const testGeminiConnection = async (): Promise<boolean> => {
  const model = getGeminiModel();
  
  if (!model) {
    return false;
  }
  
  try {
    const result = await model.generateContent('Test connection');
    const response = await result.response;
    return !!response.text();
  } catch (error) {
    console.error('Gemini connection test failed:', error);
    return false;
  }
};