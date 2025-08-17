import { agentMappings, AgentMapping, AgentModule } from './agent-module-mappings';
import { getGeminiModel, isGeminiConfigured } from '@/lib/gemini-config';
import { 
  normalizeQuery, 
  extractPharmaEntities, 
  matchBusinessPattern,
  pharmaTerminology 
} from './pharma-terminology';

export interface EnhancedIntentResult {
  query: string;
  normalizedQuery: string;
  agent: AgentMapping | null;
  module: AgentModule | null;
  confidence: number;
  reasoning: string;
  suggestedRoute: string;
  queryParams: Record<string, string>;
  extractedContext: {
    brand?: string;
    timeframe?: string;
    metrics?: string[];
    entities?: string[];
    actions?: string[];
  };
  alternativeInterpretations?: {
    agent: AgentMapping;
    module: AgentModule | null;
    confidence: number;
    reasoning: string;
  }[];
  detectionMethod: 'ai' | 'pattern' | 'semantic' | 'fuzzy' | 'fallback';
  intentType?: 'start' | 'output' | 'review' | 'specific';
  targetModule?: string;
  skipToResults?: boolean;
}

// Enhanced pharmaceutical-specific prompt
const PHARMA_INTENT_PROMPT = `You are an expert pharmaceutical commercial AI routing system. Your task is to analyze user queries and determine the most appropriate agent and module for handling their request.

PHARMACEUTICAL CONTEXT AND TERMINOLOGY:
- "customers" refers to HCPs (Healthcare Providers/Physicians/Doctors)
- "top customers" or "best customers" means high-value HCP identification and prioritization
- "identify" or "find" customers means customer planning and segmentation
- "barriers" are obstacles preventing HCP prescribing behavior
- "budget" or "spend" relates to marketing investment allocation
- "ROI" is return on investment for marketing channels
- "content" or "assets" are marketing materials requiring MLR approval
- "journey" or "sequence" is customer engagement orchestration
- "NBA" is Next Best Action recommendations
- "field" refers to sales representatives
- "activation" means campaign execution and deployment

AVAILABLE AGENTS AND THEIR PURPOSE:
1. Customer Planning Agent (id: customer)
   - Purpose: Identify, prioritize, and segment high-value HCPs
   - Key phrases: "identify top customers", "prioritize HCPs", "customer segmentation", "barrier analysis"
   - Modules: persona-analysis, performance-metrics, potential-prediction, preference-mapping, microsegmentation

2. Engagement Planning Agent (id: engagement)
   - Purpose: Budget allocation and ROI optimization across channels
   - Key phrases: "allocate budget", "channel ROI", "marketing spend", "investment optimization"
   - Modules: budget-allocation, response-curves, roi-analysis, quarterly-planning

3. Content Planning Agent (id: content-planning)
   - Purpose: Content inventory assessment and gap analysis
   - Key phrases: "content gaps", "missing assets", "content needs", "message mapping"
   - Modules: inventory-assessment, gap-analysis, message-mapping

4. Content Generation Agent (id: content-generation)
   - Purpose: Create new marketing content and assets
   - Key phrases: "generate content", "create assets", "develop materials", "build creatives"
   - Modules: blueprint-creation, variant-generation

5. Content Approval Agent (id: content-approval)
   - Purpose: MLR review and compliance approval
   - Key phrases: "content approval", "MLR review", "compliance check", "approval status"
   - Modules: mlr-standards, review-engine, approval-summary, veeva-integration

6. AI Orchestration Agent (id: orchestration)
   - Purpose: Customer journey optimization and NBA
   - Key phrases: "customer journey", "next best action", "engagement sequence", "NBA"
   - Modules: journey-builder, nba-engine, model-performance

7. Digital Activation Agent (id: activation)
   - Purpose: Campaign execution and vendor integration
   - Key phrases: "activate campaign", "launch program", "execute marketing", "deploy campaign"
   - Modules: campaign-setup, vendor-integration, execution-status

8. Field Suggestions Agent (id: suggestions)
   - Purpose: Field force recommendations and triggers
   - Key phrases: "field suggestions", "rep recommendations", "trigger configuration", "field priorities"
   - Modules: trigger-config, priority-management, feedback-loop, performance-dashboard

9. Field Copilot Agent (id: copilot)
   - Purpose: Sales rep support and pre-call planning
   - Key phrases: "pre-call planning", "prepare for meeting", "territory summary", "coaching"
   - Modules: pre-call, territory-summary, virtual-coaching, call-assistant

CRITICAL INSTRUCTIONS:
1. ALWAYS map "identify top customers" or similar to Customer Planning Agent
2. When user mentions "customers" they mean HCPs/physicians
3. "Priority" or "prioritize" customers means customer segmentation
4. Be confident (0.8+) when clear keywords match
5. Consider the business workflow context

Query: "{QUERY}"
Normalized Query: "{NORMALIZED_QUERY}"

Return a JSON response with:
{
  "agent_id": "agent_id",
  "module_id": "module_id",
  "confidence": 0.0-1.0,
  "reasoning": "explanation",
  "extracted_context": {
    "brand": "if mentioned",
    "timeframe": "if mentioned",
    "entities": ["identified entities"],
    "actions": ["identified actions"]
  },
  "alternatives": [
    {
      "agent_id": "alternative_agent",
      "module_id": "alternative_module",
      "confidence": 0.0-1.0
    }
  ]
}

IMPORTANT: Return ONLY valid JSON, no other text.`;

// Detect the intent type from the query
function detectIntentType(query: string): { 
  type: 'start' | 'output' | 'review' | 'specific',
  skipToResults: boolean,
  targetModule?: string 
} {
  const lowerQuery = query.toLowerCase();
  
  // Output-focused patterns
  const outputPatterns = [
    /show\s+(?:me\s+)?(?:the\s+)?(?:final\s+)?(?:outputs?|results?|summary|recommendations?)/i,
    /what\s+(?:are\s+)?(?:the\s+)?(?:outputs?|results?|outcomes?)/i,
    /(?:view|display|get)\s+(?:the\s+)?(?:outputs?|results?|analysis)/i,
    /customer\s+planning\s+(?:outputs?|results?|summary)/i,
    /prioritization\s+(?:strategy|results?|outputs?)/i,
    /budget\s+allocation\s+(?:results?|outputs?|recommendations?)/i,
    /approval\s+summary/i,
    /(?:final|completed)\s+(?:recommendations?|analysis|report)/i
  ];
  
  // Review-focused patterns
  const reviewPatterns = [
    /review\s+(?:the\s+)?(?:latest|current|recent)/i,
    /check\s+(?:the\s+)?(?:status|progress|results?)/i,
    /show\s+(?:me\s+)?(?:what|how)\s+.*\s+(?:performed|did|went)/i
  ];
  
  // Start workflow patterns
  const startPatterns = [
    /(?:help\s+me|i\s+want\s+to|let's|start|begin)\s+(?:identify|find|discover|create|build|develop)/i,
    /(?:who\s+should|who\s+are|identify|find)\s+(?:my\s+)?(?:priority|top|best)/i,
    /(?:create|build|develop|generate)\s+(?:new|a)\s+/i,
    /how\s+(?:should|can|do)\s+i\s+/i
  ];
  
  // Check for output intent
  for (const pattern of outputPatterns) {
    if (pattern.test(lowerQuery)) {
      // Determine target module based on context
      let targetModule: string | undefined;
      
      if (/customer|hcp|priorit|segment/i.test(lowerQuery)) {
        targetModule = 'microsegmentation';
      } else if (/barrier/i.test(lowerQuery)) {
        targetModule = 'persona';
      } else if (/performance|kpi|metric/i.test(lowerQuery)) {
        targetModule = 'performance';
      } else if (/potential|opportunity|forecast/i.test(lowerQuery)) {
        targetModule = 'potential';
      } else if (/preference|channel|affinity/i.test(lowerQuery)) {
        targetModule = 'preference';
      } else if (/budget|allocation|roi/i.test(lowerQuery)) {
        targetModule = 'roi-analysis';
      } else if (/content.*approval|mlr/i.test(lowerQuery)) {
        targetModule = 'approval-summary';
      } else if (/journey|orchestration|nba/i.test(lowerQuery)) {
        targetModule = 'journey-output';
      }
      
      return { 
        type: 'output', 
        skipToResults: true, 
        targetModule 
      };
    }
  }
  
  // Check for review intent
  for (const pattern of reviewPatterns) {
    if (pattern.test(lowerQuery)) {
      return { 
        type: 'review', 
        skipToResults: true 
      };
    }
  }
  
  // Check for start intent
  for (const pattern of startPatterns) {
    if (pattern.test(lowerQuery)) {
      return { 
        type: 'start', 
        skipToResults: false 
      };
    }
  }
  
  // Default to start if unclear
  return { 
    type: 'specific', 
    skipToResults: false 
  };
}

// Layer 1: AI-powered detection with Gemini
async function detectWithAI(query: string, normalizedQuery: string): Promise<EnhancedIntentResult | null> {
  if (!isGeminiConfigured()) {
    console.log('Gemini not configured, skipping AI detection');
    return null;
  }
  
  const model = getGeminiModel('gemini-2.5-flash');
  if (!model) {
    return null;
  }
  
  try {
    const prompt = PHARMA_INTENT_PROMPT
      .replace('{QUERY}', query)
      .replace('{NORMALIZED_QUERY}', normalizedQuery);
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in AI response');
    }
    
    const aiResponse = JSON.parse(jsonMatch[0]);
    
    // Map to our agent structure
    const agent = agentMappings.find(a => a.id === aiResponse.agent_id) || null;
    const agentModule = agent?.modules.find(m => m.id === aiResponse.module_id) || null;
    
    // Build alternatives
    const alternatives = aiResponse.alternatives?.map((alt: any) => {
      const altAgent = agentMappings.find(a => a.id === alt.agent_id);
      const altModule = altAgent?.modules.find(m => m.id === alt.module_id) || null;
      return {
        agent: altAgent,
        module: altModule,
        confidence: alt.confidence || 0.5,
        reasoning: `Alternative: ${altAgent?.name}`
      };
    }).filter((alt: any) => alt.agent) || [];
    
    // Detect intent type
    const intentInfo = detectIntentType(query);
    
    // Update query params based on intent type
    const updatedQueryParams = { 
      ...(agentModule?.queryParams || {}),
      ...(intentInfo.skipToResults ? {
        view: 'results',
        autoPopulate: 'true',
        ...(intentInfo.targetModule && { module: intentInfo.targetModule })
      } : {})
    };
    
    return {
      query,
      normalizedQuery,
      agent,
      module: agentModule,
      confidence: aiResponse.confidence || 0.8,
      reasoning: aiResponse.reasoning || 'AI-detected intent',
      suggestedRoute: agent?.route || '/agents/omni',
      queryParams: updatedQueryParams,
      extractedContext: aiResponse.extracted_context || {},
      alternativeInterpretations: alternatives,
      detectionMethod: 'ai',
      intentType: intentInfo.type,
      targetModule: intentInfo.targetModule,
      skipToResults: intentInfo.skipToResults
    };
  } catch (error) {
    console.error('AI detection failed:', error);
    return null;
  }
}

// Layer 2: Pattern-based detection using business rules
function detectWithPatterns(query: string, normalizedQuery: string): EnhancedIntentResult | null {
  const patternMatch = matchBusinessPattern(query);
  
  if (patternMatch && patternMatch.confidence >= 0.7) {
    const agent = agentMappings.find(a => a.id === patternMatch.agent) || null;
    const agentModule = agent?.modules.find(m => m.id === patternMatch.module) || null;
    
    const entities = extractPharmaEntities(query);
    const intentInfo = detectIntentType(query);
    
    // Override intent type if pattern explicitly marks as output
    const finalIntentType = patternMatch.isOutput ? 'output' : intentInfo.type;
    const skipToResults = patternMatch.isOutput || intentInfo.skipToResults;
    
    // Update query params based on intent type
    const updatedQueryParams = { 
      ...(agentModule?.queryParams || {}),
      ...(skipToResults ? {
        view: 'results',
        autoPopulate: 'true',
        ...(patternMatch.module ? { module: patternMatch.module } : 
            intentInfo.targetModule ? { module: intentInfo.targetModule } : {})
      } : {})
    };
    
    return {
      query,
      normalizedQuery,
      agent,
      module: agentModule,
      confidence: patternMatch.confidence,
      reasoning: patternMatch.reasoning,
      suggestedRoute: agent?.route || '/agents/omni',
      queryParams: updatedQueryParams,
      extractedContext: {
        actions: entities.actions,
        entities: entities.entities,
        metrics: entities.metrics,
        timeframe: entities.timeframes?.join(', ')
      },
      detectionMethod: 'pattern',
      intentType: finalIntentType,
      targetModule: patternMatch.module || intentInfo.targetModule,
      skipToResults: skipToResults
    };
  }
  
  return null;
}

// Layer 3: Semantic similarity matching
function detectWithSemanticMatching(query: string, normalizedQuery: string): EnhancedIntentResult | null {
  let bestMatch = {
    agent: null as AgentMapping | null,
    module: null as AgentModule | null,
    confidence: 0,
    reasoning: ''
  };
  
  const entities = extractPharmaEntities(query);
  const lowerNormalized = normalizedQuery.toLowerCase();
  
  // Check each agent and module
  for (const agent of agentMappings) {
    for (const mod of agent.modules) {
      let score = 0;
      const matchReasons: string[] = [];
      
      // Check module examples (highest weight)
      for (const example of mod.examples) {
        const exampleNormalized = normalizeQuery(example).toLowerCase();
        if (lowerNormalized.includes(exampleNormalized) || exampleNormalized.includes(lowerNormalized)) {
          score += 20;
          matchReasons.push(`matches example: "${example}"`);
        }
      }
      
      // Check module keywords
      for (const keyword of mod.keywords) {
        if (lowerNormalized.includes(keyword.toLowerCase())) {
          score += 10;
          matchReasons.push(`keyword: ${keyword}`);
        }
      }
      
      // Check agent keywords
      for (const keyword of agent.keywords) {
        if (lowerNormalized.includes(keyword.toLowerCase())) {
          score += 5;
          if (!matchReasons.some(r => r.includes(keyword))) {
            matchReasons.push(`agent keyword: ${keyword}`);
          }
        }
      }
      
      // Bonus for entity matches
      if (entities.actions.length > 0 || entities.entities.length > 0) {
        score += 10;
        matchReasons.push('entity match');
      }
      
      // Update best match
      if (score > bestMatch.confidence) {
        bestMatch = {
          agent,
          module: mod,
          confidence: Math.min(score / 40, 1),
          reasoning: `Semantic match: ${matchReasons.slice(0, 3).join(', ')}`
        };
      }
    }
  }
  
  if (bestMatch.confidence >= 0.5) {
    const intentInfo = detectIntentType(query);
    
    // Update query params based on intent type
    const updatedQueryParams = { 
      ...(bestMatch.module?.queryParams || {}),
      ...(intentInfo.skipToResults ? {
        view: 'results',
        autoPopulate: 'true',
        ...(intentInfo.targetModule && { module: intentInfo.targetModule })
      } : {})
    };
    
    return {
      query,
      normalizedQuery,
      agent: bestMatch.agent,
      module: bestMatch.module,
      confidence: bestMatch.confidence,
      reasoning: bestMatch.reasoning,
      suggestedRoute: bestMatch.agent?.route || '/agents/omni',
      queryParams: updatedQueryParams,
      extractedContext: {
        actions: entities.actions,
        entities: entities.entities,
        metrics: entities.metrics,
        timeframe: entities.timeframes?.join(', ')
      },
      detectionMethod: 'semantic',
      intentType: intentInfo.type,
      targetModule: intentInfo.targetModule,
      skipToResults: intentInfo.skipToResults
    };
  }
  
  return null;
}

// Layer 4: Fuzzy matching with confidence calibration
function detectWithFuzzyMatching(query: string, normalizedQuery: string): EnhancedIntentResult {
  const entities = extractPharmaEntities(query);
  const lowerNormalized = normalizedQuery.toLowerCase();
  
  const intentInfo = detectIntentType(query);
  
  // Default to customer planning for customer-related queries
  if (lowerNormalized.includes('hcp') || lowerNormalized.includes('customer')) {
    const customerAgent = agentMappings.find(a => a.id === 'customer');
    if (customerAgent) {
      // Update query params based on intent type
      const updatedQueryParams = { 
        module: 'microsegmentation', 
        section: 'strategy',
        ...(intentInfo.skipToResults ? {
          view: 'results',
          autoPopulate: 'true',
          ...(intentInfo.targetModule && { module: intentInfo.targetModule })
        } : {})
      };
      
      return {
        query,
        normalizedQuery,
        agent: customerAgent,
        module: customerAgent.modules.find(m => m.id === 'microsegmentation') || null,
        confidence: 0.6,
        reasoning: 'Customer/HCP mentioned - defaulting to Customer Planning',
        suggestedRoute: customerAgent.route,
        queryParams: updatedQueryParams,
        extractedContext: {
          actions: entities.actions,
          entities: entities.entities
        },
        detectionMethod: 'fuzzy',
        intentType: intentInfo.type,
        targetModule: intentInfo.targetModule,
        skipToResults: intentInfo.skipToResults
      };
    }
  }
  
  // Default response when no clear match
  return {
    query,
    normalizedQuery,
    agent: null,
    module: null,
    confidence: 0.2,
    reasoning: 'No clear match found. Please provide more specific keywords.',
    suggestedRoute: '/agents/omni',
    queryParams: {},
    extractedContext: {
      actions: entities.actions,
      entities: entities.entities,
      metrics: entities.metrics,
      timeframe: entities.timeframes?.join(', ')
    },
    detectionMethod: 'fallback',
    intentType: intentInfo.type,
    targetModule: intentInfo.targetModule,
    skipToResults: intentInfo.skipToResults
  };
}

// Main enhanced detection function with multi-layer architecture
export async function detectIntentEnhanced(query: string): Promise<EnhancedIntentResult> {
  // Preprocessing
  const normalizedQuery = normalizeQuery(query);
  console.log('Original query:', query);
  console.log('Normalized query:', normalizedQuery);
  
  // Layer 1: Try pattern matching FIRST for better output detection
  // Pattern matching is more reliable for specific output queries
  const patternResult = detectWithPatterns(query, normalizedQuery);
  if (patternResult && patternResult.confidence >= 0.7) {
    console.log('✅ Pattern detection successful:', patternResult.confidence);
    console.log('Pattern detected output intent:', patternResult.skipToResults);
    return patternResult;
  }
  
  // Layer 2: Try AI detection if no pattern match
  const aiResult = await detectWithAI(query, normalizedQuery);
  if (aiResult && aiResult.confidence >= 0.7) {
    console.log('✅ AI detection successful:', aiResult.confidence);
    return aiResult;
  }
  
  // Layer 3: Try semantic matching
  const semanticResult = detectWithSemanticMatching(query, normalizedQuery);
  if (semanticResult && semanticResult.confidence >= 0.5) {
    console.log('✅ Semantic detection successful:', semanticResult.confidence);
    return semanticResult;
  }
  
  // Layer 4: Fuzzy matching fallback
  console.log('⚠️ Using fuzzy matching fallback');
  return detectWithFuzzyMatching(query, normalizedQuery);
}

// Get intelligent suggestions based on partial query
export async function getSmartSuggestions(partialQuery: string): Promise<string[]> {
  const suggestions: string[] = [];
  const normalized = normalizeQuery(partialQuery).toLowerCase();
  
  // Add pattern-based suggestions
  const commonQueries = [
    "Help me identify the top customers for my brand",
    "Show barrier analysis for high-value HCPs",
    "What's the optimal budget allocation across channels?",
    "Review the latest content approval summary",
    "Generate next best actions for priority customers",
    "Show ROI analysis for email marketing",
    "Create customer journey for new HCPs",
    "Configure field suggestions for my team",
    "Prepare pre-call plan for Dr. Smith",
    "Analyze performance metrics for Q2"
  ];
  
  // Filter suggestions based on partial match
  for (const query of commonQueries) {
    if (query.toLowerCase().includes(partialQuery.toLowerCase()) ||
        normalizeQuery(query).toLowerCase().includes(normalized)) {
      suggestions.push(query);
    }
  }
  
  // Add module-specific suggestions
  for (const agent of agentMappings) {
    for (const mod of agent.modules) {
      for (const example of mod.examples) {
        if (example.toLowerCase().startsWith(partialQuery.toLowerCase()) && 
            !suggestions.includes(example)) {
          suggestions.push(example);
        }
      }
    }
  }
  
  return suggestions.slice(0, 8); // Return top 8 suggestions
}