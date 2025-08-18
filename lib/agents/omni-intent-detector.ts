import { getGeminiFlash } from '@/lib/gemini';
import { agentMappings, AgentMapping, AgentModule } from './agent-module-mappings';

export interface IntentDetectionResult {
  query: string;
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
  };
  alternativeInterpretations?: {
    agent: AgentMapping;
    module: AgentModule | null;
    confidence: number;
  }[];
}

const INTENT_DETECTION_PROMPT = `You are an intelligent routing assistant for the DCE OmniVerse pharmaceutical platform. Your task is to analyze user queries and determine which agent and specific module they should be routed to.

Available Agents and Modules:
${JSON.stringify(agentMappings.map(agent => ({
  name: agent.name,
  description: agent.description,
  modules: agent.modules.map(m => ({
    name: m.name,
    description: m.description,
    examples: m.examples
  }))
})), null, 2)}

Analyze the following query and return a JSON response with:
1. agent_id: The ID of the most relevant agent
2. module_id: The ID of the specific module within that agent (if applicable)
3. confidence: A score from 0 to 1 indicating confidence in the match
4. reasoning: Brief explanation of why this agent/module was chosen
5. extracted_context: Any relevant entities, timeframes, or metrics mentioned
6. alternative_agents: Up to 2 alternative agent/module combinations if relevant

Query: "{QUERY}"

Return ONLY valid JSON. Be specific about modules when the query clearly indicates a particular function.`;

export async function detectIntentWithAI(query: string): Promise<IntentDetectionResult> {
  try {
    const geminiFlash = getGeminiFlash();
    if (!geminiFlash) {
      throw new Error('Gemini API not configured. Please check your API key.');
    }

    const prompt = INTENT_DETECTION_PROMPT.replace('{QUERY}', query);
    const result = await geminiFlash.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    
    const aiResponse = JSON.parse(jsonMatch[0]);
    
    const agent = agentMappings.find(a => a.id === aiResponse.agent_id) || null;
    const agentModule = agent?.modules.find(m => m.id === aiResponse.module_id) || null;
    
    const queryParams = agentModule?.queryParams || {};
    
    const alternativeInterpretations = aiResponse.alternative_agents?.map((alt: any) => {
      const altAgent = agentMappings.find(a => a.id === alt.agent_id);
      const altModule = altAgent?.modules.find(m => m.id === alt.module_id) || null;
      return {
        agent: altAgent,
        module: altModule,
        confidence: alt.confidence || 0.5
      };
    }).filter((alt: any) => alt.agent) || [];
    
    return {
      query,
      agent,
      module: agentModule,
      confidence: aiResponse.confidence || 0.8,
      reasoning: aiResponse.reasoning || 'Detected based on keywords and context',
      suggestedRoute: agent?.route || '/agents/omni',
      queryParams,
      extractedContext: {
        brand: aiResponse.extracted_context?.brand,
        timeframe: aiResponse.extracted_context?.timeframe,
        metrics: aiResponse.extracted_context?.metrics || [],
        entities: aiResponse.extracted_context?.entities || []
      },
      alternativeInterpretations
    };
  } catch (error) {
    console.error('AI intent detection failed:', error);
    return fallbackIntentDetection(query);
  }
}

export function fallbackIntentDetection(query: string): IntentDetectionResult {
  const lowerQuery = query.toLowerCase();
  let bestMatch = {
    agent: null as AgentMapping | null,
    agentModule: null as AgentModule | null,
    confidence: 0,
    reasoning: ''
  };

  for (const agent of agentMappings) {
    for (const agentModule of agent.modules) {
      let score = 0;
      const matchedKeywords: string[] = [];
      
      for (const example of agentModule.examples) {
        const exampleLower = example.toLowerCase();
        if (lowerQuery.includes(exampleLower) || exampleLower.includes(lowerQuery)) {
          score += 15;
          matchedKeywords.push(`example: "${example}"`);
        }
      }
      
      for (const keyword of agentModule.keywords) {
        if (lowerQuery.includes(keyword)) {
          score += 8;
          matchedKeywords.push(keyword);
        }
      }
      
      for (const keyword of agent.keywords) {
        if (lowerQuery.includes(keyword)) {
          score += 3;
          if (!matchedKeywords.includes(keyword)) {
            matchedKeywords.push(keyword);
          }
        }
      }
      
      if (score > bestMatch.confidence) {
        bestMatch = {
          agent,
          agentModule,
          confidence: Math.min(score / 30, 1),
          reasoning: `Matched based on: ${matchedKeywords.slice(0, 3).join(', ')}`
        };
      }
    }
    
    if (bestMatch.confidence < 0.3) {
      let agentScore = 0;
      const matchedKeywords: string[] = [];
      
      for (const keyword of agent.keywords) {
        if (lowerQuery.includes(keyword)) {
          agentScore += 5;
          matchedKeywords.push(keyword);
        }
      }
      
      if (agentScore > bestMatch.confidence * 30) {
        bestMatch = {
          agent,
          agentModule: null,
          confidence: Math.min(agentScore / 30, 1),
          reasoning: `Matched agent based on: ${matchedKeywords.join(', ')}`
        };
      }
    }
  }
  
  const extractedContext = extractContext(query);
  
  return {
    query,
    agent: bestMatch.agent,
    module: bestMatch.agentModule,
    confidence: bestMatch.confidence,
    reasoning: bestMatch.reasoning || 'No specific match found',
    suggestedRoute: bestMatch.agent?.route || '/agents/omni',
    queryParams: bestMatch.agentModule?.queryParams || {},
    extractedContext
  };
}

function extractContext(query: string) {
  const context: any = {};
  
  const brandMatches = query.match(/\b(BrandX|Brand\s+\w+|[A-Z][a-z]+(?:mab|nib|ib|mab|zole|pril|sartan))\b/g);
  if (brandMatches) {
    context.brand = brandMatches[0];
  }
  
  const timeframeMatches = query.match(/\b(Q[1-4]|quarter|month|year|week|today|tomorrow|next|last|current)\b/gi);
  if (timeframeMatches) {
    context.timeframe = timeframeMatches.join(' ');
  }
  
  const metricKeywords = ['roi', 'revenue', 'growth', 'conversion', 'engagement', 'completion', 'adoption'];
  const metrics = metricKeywords.filter(metric => query.toLowerCase().includes(metric));
  if (metrics.length > 0) {
    context.metrics = metrics;
  }
  
  const entityMatches = query.match(/\b(Dr\.\s+\w+|HCP\s+\#?\d+|territory\s+\w+|region\s+\w+)\b/gi);
  if (entityMatches) {
    context.entities = entityMatches;
  }
  
  return context;
}

export async function getIntentSuggestions(partialQuery: string): Promise<string[]> {
  const suggestions: string[] = [];
  const lowerQuery = partialQuery.toLowerCase();
  
  for (const agent of agentMappings) {
    for (const agentModule of agent.modules) {
      for (const example of agentModule.examples) {
        if (example.toLowerCase().startsWith(lowerQuery)) {
          suggestions.push(example);
        }
      }
    }
  }
  
  return suggestions.slice(0, 5);
}