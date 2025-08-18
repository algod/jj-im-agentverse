import { GoogleGenerativeAI } from '@google/generative-ai';

// API Key validation
const getApiKey = (): string => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'demo-key-please-add-real-key') {
    console.warn('⚠️ Gemini API key not configured properly. Using fallback mode.');
    return '';
  }
  
  return apiKey;
};

const API_KEY = getApiKey();

// Initialize with error handling
const initializeGenAI = () => {
  if (!API_KEY) {
    console.warn('Gemini client initialized without API key - using fallback mode');
    return null;
  }
  try {
    return new GoogleGenerativeAI(API_KEY);
  } catch (error) {
    console.error('Failed to initialize Gemini client:', error);
    return null;
  }
};

export const genAI = initializeGenAI();

export const geminiPro = genAI?.getGenerativeModel({ 
  model: 'gemini-2.5-pro',
  generationConfig: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 8192,
  },
});

export const geminiFlash = genAI?.getGenerativeModel({ 
  model: 'gemini-2.5-pro',
  generationConfig: {
    temperature: 0.3,
    topK: 20,
    topP: 0.9,
    maxOutputTokens: 2048,
  },
});

// Note: Function calling configuration can be added when needed
// For now, we'll use the standard model for the demo
export const geminiProWithTools = geminiPro;

export async function streamGeminiResponse(prompt: string) {
  if (!geminiPro) {
    throw new Error('Gemini model not available. Please check your API key configuration.');
  }
  const result = await geminiPro.generateContentStream(prompt);
  return result.stream;
}

export async function streamGeminiFlashResponse(prompt: string) {
  if (!geminiFlash) {
    throw new Error('Gemini model not available. Please check your API key configuration.');
  }
  const result = await geminiFlash.generateContentStream(prompt);
  return result.stream;
}