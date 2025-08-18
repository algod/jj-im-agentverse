import { 
  GoogleGenerativeAI, 
  GenerativeModel, 
  ChatSession,
  HarmCategory,
  HarmBlockThreshold 
} from '@google/generative-ai';
import { generateAgentPrompt, getAgentConfig } from './agent-prompts';
import { customerIntelligence } from '@/lib/services/customer-intelligence';
import { budgetIntelligence } from '@/lib/services/budget-intelligence';
import { contentIntelligence } from '@/lib/services/content-intelligence';
import { orchestrationIntelligence } from '@/lib/services/orchestration-intelligence';
import { suggestionsIntelligence } from '@/lib/services/suggestions-intelligence';
import { copilotIntelligence } from '@/lib/services/copilot-intelligence';

// API Key validation and error handling
const getApiKey = (): string => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  console.log('[Gemini] Checking API key configuration...');
  
  if (!apiKey) {
    console.error('[Gemini] ❌ GEMINI_API_KEY environment variable not found');
    console.log('[Gemini] Available env vars:', Object.keys(process.env).filter(k => k.includes('GEMINI')));
    return '';
  }
  
  if (apiKey === 'your_gemini_api_key_here' || apiKey === 'demo-key-please-add-real-key') {
    console.error('[Gemini] ❌ API key is set to placeholder value');
    console.log('[Gemini] Please set a real Gemini API key in environment variables');
    return '';
  }
  
  if (apiKey.length < 20) {
    console.warn('[Gemini] ⚠️ API key seems too short, might be invalid');
  }
  
  console.log(`[Gemini] ✅ API key found (length: ${apiKey.length}, prefix: ${apiKey.substring(0, 8)}...)`);
  return apiKey;
};

// Dynamic client initialization - no module-level caching
let cachedClient: GoogleGenerativeAI | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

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

// Note: Use getGeminiClient() function instead of cached export
// All clients are now dynamic and will check for API key on each use

// Dynamic model creation function - FIXED: removed problematic maxOutputTokens
export function getGeminiProModel(temperature: number = 0.7) {
  const client = getGeminiClient();
  if (!client) {
    return null;
  }
  
  return client.getGenerativeModel({ 
    model: 'gemini-2.5-pro', // Gemini 2.5 Pro with advanced reasoning capabilities
    generationConfig: {
      temperature, // Balanced for reasoning and creativity
      topK: 40,
      topP: 0.95,
      // FIXED: Removed maxOutputTokens as it was causing empty responses
      candidateCount: 1,
      stopSequences: [],
      responseMimeType: "text/plain",
    },
    safetySettings: [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ],
  });
}

// Note: Use getGeminiProModel() function instead of cached export

export interface AgentChatMessage {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

export interface ChatConfig {
  systemPrompt?: string; // Optional - will use agent-specific prompt if not provided
  agentId: string;
  conversationHistory?: AgentChatMessage[];
  temperature?: number;
  includeContext?: boolean; // Whether to include intelligence service data
  hcpId?: string; // For HCP-specific context
  territoryId?: string; // For territory-specific context
}

export class AgentChatSession {
  private model: GenerativeModel | null = null;
  private chatSession: ChatSession | null = null;
  private systemPrompt: string;
  private agentId: string;
  private conversationHistory: AgentChatMessage[] = [];
  private config: ChatConfig;
  private modelAvailable: boolean = false;

  constructor(config: ChatConfig) {
    this.config = config;
    this.agentId = config.agentId;
    this.conversationHistory = config.conversationHistory || [];
    
    // Generate enhanced system prompt with agent-specific configuration
    this.systemPrompt = this.generateEnhancedPrompt(config);
    
    // Get agent-specific temperature or use default
    const agentConfig = getAgentConfig(config.agentId);
    const temperature = config.temperature || agentConfig.temperature;
    
    // Create model instance with dynamic client initialization
    const client = getGeminiClient();
    if (!client) {
      this.modelAvailable = false;
      console.error(`[Gemini][${this.agentId}] Client not available - API key missing or invalid`);
      console.warn(`[Gemini][${this.agentId}] Chat session will use fallback responses`);
      this.model = null;
    } else {
      try {
        this.model = client.getGenerativeModel({ 
          model: 'gemini-2.5-pro',
          generationConfig: {
            temperature,
            topK: 40,
            topP: 0.95,
            // FIXED: Removed maxOutputTokens as it was causing empty responses
            candidateCount: 1,
            responseMimeType: "text/plain",
          },
          systemInstruction: this.systemPrompt,
        });
        this.modelAvailable = true;
        console.log(`[Gemini][${this.agentId}] Model initialized successfully with fresh client`);
      } catch (error) {
        this.modelAvailable = false;
        this.model = null;
        console.error(`[Gemini][${this.agentId}] Model creation failed:`, error);
      }
    }
  }

  private generateEnhancedPrompt(config: ChatConfig): string {
    // Use provided prompt or generate agent-specific prompt
    if (config.systemPrompt) {
      return config.systemPrompt;
    }

    // Gather contextual data from intelligence services if requested
    let contextData: any = {};
    
    if (config.includeContext) {
      try {
        contextData = this.gatherContextualData(config);
      } catch (error) {
        console.warn(`Failed to gather context for agent ${config.agentId}:`, error);
      }
    }

    return generateAgentPrompt(config.agentId, contextData);
  }

  private gatherContextualData(config: ChatConfig): any {
    const context: any = {};

    // Gather basic agent-specific data (non-async for build simplicity)
    try {
      switch (this.agentId) {
        case 'customer':
          if (config.hcpId) {
            const barriers = customerIntelligence.analyzeBarriers(config.hcpId);
            context.hcpData = { barriers };
          }
          break;
        case 'budget':
          const budgetAnalysis = budgetIntelligence.optimizeBudget(47000000);
          context.budgetData = budgetAnalysis;
          break;
        case 'content':
          const contentAnalysis = contentIntelligence.analyzeContentLibrary();
          context.contentData = { analysis: contentAnalysis };
          break;
        case 'orchestration':
          if (config.hcpId) {
            const journey = orchestrationIntelligence.optimizeJourney(config.hcpId);
            context.journeyData = journey;
          }
          break;
        case 'suggestions':
          if (config.territoryId) {
            const analysis = suggestionsIntelligence.analyzeTerritoryTriggers(config.territoryId);
            context.territoryData = analysis;
          }
          break;
        default:
          break;
      }
    } catch (error) {
      console.warn(`Failed to gather context for agent ${this.agentId}:`, error);
    }

    return context;
  }

  async initializeChat(): Promise<void> {
    if (!this.modelAvailable || !this.model) {
      console.warn(`[Gemini][${this.agentId}] Cannot initialize chat - model not available`);
      return; // Don't throw error, handle gracefully
    }
    
    try {
      // Ensure conversation history starts with user message for Gemini
      const validHistory = this.conversationHistory.filter((msg, index) => {
        // Keep only if it's a user message or if there's already a user message before it
        if (index === 0) return msg.role === 'user';
        return true;
      });
      
      this.chatSession = this.model.startChat({
        history: validHistory,
      });
      console.log(`[Gemini][${this.agentId}] Chat session initialized with ${validHistory.length} messages`);
    } catch (error) {
      console.error(`[Gemini][${this.agentId}] Failed to initialize chat session:`, error);
      this.modelAvailable = false; // Mark as unavailable
      this.chatSession = null;
    }
  }

  async sendMessage(message: string): Promise<string> {
    // Check if model is available first
    if (!this.modelAvailable) {
      console.warn(`[Gemini][${this.agentId}] ⚠️ Model unavailable, using fallback response (check API key)`);
      console.log(`[Gemini][${this.agentId}] Message: "${message.substring(0, 50)}..."`);
      return this.getFallbackResponse(message);
    }
    
    console.log(`[Gemini][${this.agentId}] ✅ Using Gemini 2.5 Pro for response`);

    if (!this.chatSession) {
      await this.initializeChat();
      // If still no chat session after init, return fallback
      if (!this.chatSession) {
        return this.getFallbackResponse(message);
      }
    }

    try {
      // Enhance message with agent-specific context if needed
      const enhancedMessage = this.enhanceMessage(message);
      
      const result = await this.chatSession!.sendMessage(enhancedMessage);
      const response = await result.response;
      const text = response.text();
      
      // Update conversation history with original message (not enhanced)
      this.conversationHistory.push(
        { role: 'user', parts: [{ text: message }] },
        { role: 'model', parts: [{ text }] }
      );

      console.log(`[Gemini][${this.agentId}] Message sent successfully`);
      return text;
    } catch (error) {
      console.error(`[Gemini][${this.agentId}] Chat error:`, error);
      // Return fallback instead of throwing
      return this.getFallbackResponse(message);
    }
  }

  private enhanceMessage(message: string): string {
    // Add agent-specific context hints for better responses
    const agentConfig = getAgentConfig(this.agentId);
    
    let enhancedMessage = message;
    
    // Add capability context for better understanding
    if (message.toLowerCase().includes('help') || message.toLowerCase().includes('what can you')) {
      enhancedMessage += `\n\nNote: I specialize in: ${agentConfig.capabilities.join(', ')}`;
    }

    // Add business rules context for decision-making questions
    if (message.toLowerCase().includes('should') || message.toLowerCase().includes('recommend')) {
      enhancedMessage += `\n\nConsider these business rules: ${agentConfig.businessRules.join('; ')}`;
    }

    return enhancedMessage;
  }

  async *sendMessageStream(message: string): AsyncIterable<string> {
    // Check if model is available first
    if (!this.modelAvailable) {
      console.warn(`[Gemini][${this.agentId}] Model unavailable, streaming fallback response`);
      const fallbackResponse = this.getFallbackResponse(message);
      yield fallbackResponse;
      return;
    }

    if (!this.chatSession) {
      await this.initializeChat();
      // If still no chat session after init, return fallback
      if (!this.chatSession) {
        const fallbackResponse = this.getFallbackResponse(message);
        yield fallbackResponse;
        return;
      }
    }

    try {
      // Enhance message with agent-specific context
      const enhancedMessage = this.enhanceMessage(message);
      
      const result = await this.chatSession!.sendMessageStream(enhancedMessage);
      let fullResponse = '';

      for await (const chunk of result.stream) {
        const chunkText = chunk.text();
        fullResponse += chunkText;
        yield chunkText;
      }

      // Update conversation history with original message (not enhanced)
      this.conversationHistory.push(
        { role: 'user', parts: [{ text: message }] },
        { role: 'model', parts: [{ text: fullResponse }] }
      );
    } catch (error) {
      console.error(`[Gemini][${this.agentId}] Streaming error:`, error);
      // Yield fallback instead of throwing
      const fallbackResponse = this.getFallbackResponse(message);
      yield fallbackResponse;
    }
  }

  private getFallbackResponse(message: string): string {
    const fallbackResponses: Record<string, string[]> = {
      'customer': [
        `I'm here to help with Customer Planning analysis! We're analyzing 2,847 HCPs across 5 primary barrier categories. For your question about "${message.slice(0, 50)}...", I recommend checking the visualization panel for current barrier analysis data.`,
        `Our Customer Planning analysis covers referral pathways, side effects management, prior authorization, formulary access, and diagnostic barriers. Please refer to the module output panel for detailed analysis.`,
        `The Customer Planning system maintains comprehensive HCP prioritization data. For immediate insights about "${message.slice(0, 30)}...", please check the barrier visualization.`
      ],
      'budget': [
        `I'm here to help with Budget Planning! We manage $47M in promotional spend with 3.2x average ROI. For questions about "${message.slice(0, 40)}...", please refer to the budget allocation visualization.`,
        `We optimize across field force, digital, speaker programs, and conference investments. Check the visualization panel for current allocation data.`
      ]
    };

    const agentResponses = fallbackResponses[this.agentId] || [
      `I'm here to help! Please check the visualization panel for current analysis data or try your question again.`,
      `I'm ready to assist. For immediate help, please refer to the module output panel or retry your request.`
    ];

    // Add specific context if message contains certain keywords
    if (message.toLowerCase().includes('kpi') || message.toLowerCase().includes('metric')) {
      return `Our KPI analysis includes ${this.agentId === 'customer' ? 'barrier prevalence, HCP segmentation, and opportunity scoring' : 'performance metrics and ROI calculations'}. Please check the visualization panel for detailed KPI data.`;
    }

    if (message.toLowerCase().includes('barrier') && this.agentId === 'customer') {
      return `Our barrier analysis covers: Referral Pathways (28% prevalence), Side Effects Management (22%), Prior Authorization (20%), Formulary Access (18%), and Diagnostic Requirements (12%). Please refer to the barrier visualization for detailed insights.`;
    }

    // Return random fallback response
    return agentResponses[Math.floor(Math.random() * agentResponses.length)];
  }

  getConversationHistory(): AgentChatMessage[] {
    return [...this.conversationHistory];
  }

  clearHistory(): void {
    this.conversationHistory = [];
    this.chatSession = null;
  }
}

// Rate limiting utilities
interface RateLimitState {
  requests: number;
  lastReset: number;
  blocked: boolean;
}

const rateLimitStates = new Map<string, RateLimitState>();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_MINUTE = 30;
const COOLDOWN_PERIOD = 5 * 1000; // 5 seconds

export function checkRateLimit(agentId: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  let state = rateLimitStates.get(agentId);

  if (!state) {
    state = { requests: 0, lastReset: now, blocked: false };
    rateLimitStates.set(agentId, state);
  }

  // Reset window if needed
  if (now - state.lastReset >= RATE_LIMIT_WINDOW) {
    state.requests = 0;
    state.lastReset = now;
    state.blocked = false;
  }

  // Check if currently blocked
  if (state.blocked && now - state.lastReset < COOLDOWN_PERIOD) {
    return { allowed: false, retryAfter: COOLDOWN_PERIOD - (now - state.lastReset) };
  }

  // Check request limit
  if (state.requests >= MAX_REQUESTS_PER_MINUTE) {
    state.blocked = true;
    return { allowed: false, retryAfter: COOLDOWN_PERIOD };
  }

  // Allow request and increment counter
  state.requests++;
  return { allowed: true };
}

// Retry logic with exponential backoff
export async function withRetry<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: Error;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error as Error;
      
      if (attempt === maxRetries) break;
      
      const delay = baseDelay * Math.pow(2, attempt);
      console.warn(`Attempt ${attempt + 1} failed, retrying in ${delay}ms:`, error);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  
  throw lastError!;
}

// Agent chat session factory with intelligence integration
export function createAgentChatSession(agentId: string, options?: {
  includeContext?: boolean;
  hcpId?: string;
  territoryId?: string;
  temperature?: number;
}): AgentChatSession {
  const config: ChatConfig = {
    agentId,
    includeContext: options?.includeContext || false,
    hcpId: options?.hcpId,
    territoryId: options?.territoryId,
    temperature: options?.temperature,
  };

  return new AgentChatSession(config);
}

// Enhanced streaming response with agent context
export async function streamAgentResponse(
  agentId: string, 
  message: string,
  options?: {
    includeContext?: boolean;
    hcpId?: string;
    territoryId?: string;
  }
): Promise<AsyncIterable<string>> {
  const session = createAgentChatSession(agentId, options);
  return session.sendMessageStream(message);
}

// Get agent capabilities and configuration
export function getAgentInfo(agentId: string) {
  try {
    const config = getAgentConfig(agentId);
    return {
      agentId,
      capabilities: config.capabilities,
      dataContext: config.dataContext,
      temperature: config.temperature,
      businessRules: config.businessRules
    };
  } catch (error) {
    return null;
  }
}

// Validate agent message for business context
export function validateAgentMessage(agentId: string, message: string): {
  isValid: boolean;
  suggestions?: string[];
  warnings?: string[];
} {
  const validation: { isValid: boolean; suggestions?: string[]; warnings?: string[] } = { 
    isValid: true, 
    suggestions: [], 
    warnings: [] 
  };
  
  try {
    const config = getAgentConfig(agentId);
    
    // Check if message aligns with agent capabilities
    const hasRelevantCapability = config.capabilities.some(cap => 
      message.toLowerCase().includes(cap.toLowerCase().split(' ')[0])
    );
    
    if (!hasRelevantCapability && message.length > 20) {
      validation.suggestions!.push(
        `This question might be better suited for: ${config.capabilities.slice(0, 2).join(', ')}`
      );
    }
    
    // Check for pharmaceutical compliance
    const riskyTerms = ['guarantee', 'cure', 'best drug', 'always works'];
    const hasRiskyTerms = riskyTerms.some(term => 
      message.toLowerCase().includes(term)
    );
    
    if (hasRiskyTerms) {
      validation.warnings!.push(
        'Question contains terms that may require regulatory compliance review'
      );
    }
    
  } catch (error) {
    validation.warnings!.push('Unable to validate message for this agent');
  }
  
  return validation;
}

// Note: Legacy exports removed - use getGeminiClient() and getGeminiProModel() functions instead

export async function streamGeminiResponse(prompt: string) {
  const model = getGeminiProModel();
  if (!model) {
    throw new Error('Gemini model not available. Please check your API key configuration.');
  }
  const result = await model.generateContentStream(prompt);
  return result.stream;
}