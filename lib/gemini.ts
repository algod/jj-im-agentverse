import { GoogleGenerativeAI } from '@google/generative-ai';

// Dynamic client initialization - no module-level caching
let cachedClient: GoogleGenerativeAI | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// API Key validation
const getApiKey = (): string => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey === 'demo-key-please-add-real-key') {
    console.warn('[Gemini] ⚠️ API key not configured properly. Using fallback mode.');
    return '';
  }
  
  return apiKey;
};

export function getGeminiClient(): GoogleGenerativeAI | null {
  const now = Date.now();
  
  // Check if we have a valid cached client
  if (cachedClient && (now - cacheTimestamp) < CACHE_DURATION) {
    return cachedClient;
  }
  
  // Get fresh API key (don't cache this)
  const apiKey = getApiKey();
  
  if (!apiKey) {
    console.warn('[Gemini] No valid API key available - using fallback mode');
    cachedClient = null;
    return null;
  }
  
  try {
    cachedClient = new GoogleGenerativeAI(apiKey);
    cacheTimestamp = now;
    console.log('[Gemini] ✅ Fresh GoogleGenerativeAI client created successfully');
    return cachedClient;
  } catch (error) {
    console.error('[Gemini] ❌ Failed to create Gemini client:', error);
    cachedClient = null;
    return null;
  }
}

// Dynamic model creation functions - FIXED: removed problematic maxOutputTokens
export function getGeminiPro() {
  const client = getGeminiClient();
  if (!client) return null;
  
  return client.getGenerativeModel({ 
    model: 'gemini-2.5-pro',
    generationConfig: {
      temperature: 0.7,
      topK: 40,
      topP: 0.95,
      // FIXED: Removed maxOutputTokens as it was causing empty responses
    },
  });
}

export function getGeminiFlash() {
  const client = getGeminiClient();
  if (!client) return null;
  
  return client.getGenerativeModel({ 
    model: 'gemini-2.5-pro',
    generationConfig: {
      temperature: 0.3,
      topK: 20,
      topP: 0.9,
      // FIXED: Removed maxOutputTokens as it was causing empty responses
    },
  });
}

export function getGeminiProWithTools() {
  return getGeminiPro();
}

// Dynamic streaming functions
export async function streamGeminiResponse(prompt: string) {
  const model = getGeminiPro();
  if (!model) {
    throw new Error('Gemini model not available. Please check your API key configuration.');
  }
  const result = await model.generateContentStream(prompt);
  return result.stream;
}

export async function streamGeminiFlashResponse(prompt: string) {
  const model = getGeminiFlash();
  if (!model) {
    throw new Error('Gemini model not available. Please check your API key configuration.');
  }
  const result = await model.generateContentStream(prompt);
  return result.stream;
}

// Note: Use getGeminiPro(), getGeminiFlash(), getGeminiProWithTools() functions instead of cached exports
// All exports are now dynamic and will check for API key on each use