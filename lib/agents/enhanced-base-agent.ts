// Enhanced Base Agent Class with Gemini 2.5 Pro Integration and Database Support
import { GoogleGenerativeAI, GenerativeModel, Content } from '@google/generative-ai';
import { z } from 'zod';
import { PrismaClient } from '@prisma/client';

// Initialize Prisma Client
const prisma = new PrismaClient();

// Tool execution result type
export interface ToolResult {
  toolName: string;
  result: any;
  error?: string;
  executionTime: number;
}

// Agent context for conversation
export interface AgentContext {
  sessionId: string;
  userId?: string;
  workflowId?: string;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    objectives?: string[];
    barriers_focus?: string[];
  };
  conversationHistory?: Content[];
  moduleResults?: Record<string, any>;
  currentModule?: string;
}

// Tool definition
export interface AgentTool {
  name: string;
  description: string;
  parameters: z.ZodObject<any>;
  execute: (params: any, context?: AgentContext) => Promise<any>;
}

// Function call interface matching Gemini's format
interface FunctionCall {
  name: string;
  args: any;
}

// Base Agent Class
export abstract class EnhancedBaseAgent {
  protected model: GenerativeModel;
  protected genAI: GoogleGenerativeAI;
  protected tools: Map<string, AgentTool> = new Map();
  protected systemPrompt: string;
  protected agentId: string;
  protected prisma: PrismaClient;

  constructor(agentId: string, systemPrompt: string) {
    this.agentId = agentId;
    this.systemPrompt = systemPrompt;
    this.prisma = prisma;
    
    // Initialize Gemini with latest model
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY environment variable is required');
    }
    
    this.genAI = new GoogleGenerativeAI(apiKey);
    
    // Configure model with system instruction for deep thinking
    this.model = this.genAI.getGenerativeModel({
      model: 'gemini-2.5-pro', // Using Gemini 2.5 Pro with advanced reasoning capabilities
      systemInstruction: this.systemPrompt,
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 65536, // Increased for detailed reasoning
        responseMimeType: "text/plain",
      },
    });
    
    // Register agent tools
    this.registerTools();
  }

  // Abstract method to be implemented by child agents
  protected abstract registerTools(): void;

  // Register a tool for the agent
  protected registerTool(tool: AgentTool): void {
    this.tools.set(tool.name, tool);
  }

  // Process a user query with reasoning and tool execution
  public async processQuery(query: string, context: AgentContext): Promise<{
    response: string;
    data?: any;
    toolsUsed?: string[];
    reasoning?: string[];
    visualizations?: any;
  }> {
    const startTime = Date.now();
    
    try {
      // Build enhanced prompt with context and available tools
      const enhancedPrompt = this.buildEnhancedPrompt(query, context);
      
      // First, get the model's reasoning about which tools to use
      const reasoningPrompt = `${enhancedPrompt}

Available tools:
${Array.from(this.tools.values()).map(tool => 
  `- ${tool.name}: ${tool.description}`
).join('\n')}

Think step by step:
1. What is the user asking for?
2. What data or calculations are needed?
3. Which tools should be used and with what parameters?
4. What would be the best way to present the results?

Respond with your reasoning and any tool calls needed in this format:
REASONING: [Your step-by-step thinking]
TOOL_CALLS: [List of tools to call with parameters in JSON format]
RESPONSE_TYPE: [text/chart/table/mixed]`;

      const reasoningResult = await this.model.generateContent(reasoningPrompt);
      const reasoningText = reasoningResult.response.text();
      
      // Parse tool calls from reasoning
      const toolCalls = this.parseToolCalls(reasoningText);
      let toolResults: ToolResult[] = [];
      
      if (toolCalls.length > 0) {
        // Execute tool calls
        toolResults = await this.executeToolCalls(toolCalls, context);
      }
      
      // Generate final response with tool results
      const finalPrompt = `${query}

Context: ${JSON.stringify(context.brandContext || {})}
${toolResults.length > 0 ? `
Tool Results:
${toolResults.map(r => `${r.toolName}: ${JSON.stringify(r.result)}`).join('\n')}
` : ''}

Please provide a clear, actionable response based on the data. Include specific numbers and insights.`;

      const finalResult = await this.model.generateContent(finalPrompt);
      const finalResponse = finalResult.response.text();
      
      // Extract reasoning steps
      const reasoning = this.extractReasoning(reasoningText);
      
      // Log interaction to database
      await this.logInteraction(query, finalResponse, toolResults, context, Date.now() - startTime);
      
      // Generate visualizations if needed
      const visualizations = await this.generateVisualizations(toolResults, context);
      
      return {
        response: finalResponse,
        data: toolResults.length > 0 ? toolResults.map(t => t.result) : undefined,
        toolsUsed: toolResults.map(t => t.toolName),
        reasoning,
        visualizations,
      };
    } catch (error) {
      console.error(`Agent ${this.agentId} error:`, error);
      throw error;
    }
  }

  // Parse tool calls from reasoning text
  protected parseToolCalls(reasoningText: string): FunctionCall[] {
    const toolCalls: FunctionCall[] = [];
    
    // Look for TOOL_CALLS section
    const toolCallsMatch = reasoningText.match(/TOOL_CALLS:\s*\[(.*?)\]/s);
    if (toolCallsMatch) {
      try {
        // Parse each tool call
        const callsText = toolCallsMatch[1];
        const calls = callsText.split('\n').filter(line => line.trim());
        
        for (const call of calls) {
          // Try to parse JSON-like format
          const match = call.match(/(\w+):\s*({.*})/);
          if (match) {
            toolCalls.push({
              name: match[1],
              args: JSON.parse(match[2]),
            });
          }
        }
      } catch (error) {
        console.error('Failed to parse tool calls:', error);
      }
    }
    
    return toolCalls;
  }

  // Build enhanced prompt with context
  protected buildEnhancedPrompt(query: string, context: AgentContext): string {
    let prompt = `User Query: ${query}\n\n`;
    
    if (context.currentModule) {
      prompt += `Current Module: ${context.currentModule}\n`;
    }
    
    if (context.brandContext) {
      prompt += `Brand Context:\n`;
      prompt += `- Therapeutic Area: ${context.brandContext.therapeutic_area || 'Not specified'}\n`;
      prompt += `- Brand: ${context.brandContext.brand_name || 'Not specified'}\n`;
      prompt += `- Objectives: ${context.brandContext.objectives?.join(', ') || 'Not specified'}\n`;
    }
    
    if (context.moduleResults) {
      prompt += `\nPrevious Module Results Available: ${Object.keys(context.moduleResults).join(', ')}\n`;
    }
    
    return prompt;
  }

  // Execute tool calls
  protected async executeToolCalls(
    functionCalls: FunctionCall[],
    context: AgentContext
  ): Promise<ToolResult[]> {
    const results: ToolResult[] = [];
    
    for (const call of functionCalls) {
      const tool = this.tools.get(call.name);
      if (!tool) {
        results.push({
          toolName: call.name,
          result: null,
          error: `Tool ${call.name} not found`,
          executionTime: 0,
        });
        continue;
      }
      
      const startTime = Date.now();
      try {
        const result = await tool.execute(call.args, context);
        results.push({
          toolName: call.name,
          result,
          executionTime: Date.now() - startTime,
        });
      } catch (error) {
        results.push({
          toolName: call.name,
          result: null,
          error: error instanceof Error ? error.message : 'Unknown error',
          executionTime: Date.now() - startTime,
        });
      }
    }
    
    return results;
  }

  // Extract reasoning steps from response
  protected extractReasoning(response: string): string[] {
    const reasoning: string[] = [];
    
    // Extract from REASONING section
    const reasoningMatch = response.match(/REASONING:\s*(.*?)(?=TOOL_CALLS:|RESPONSE_TYPE:|$)/s);
    if (reasoningMatch) {
      const lines = reasoningMatch[1].split('\n');
      lines.forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('TOOL_CALLS:') && !trimmed.startsWith('RESPONSE_TYPE:')) {
          reasoning.push(trimmed);
        }
      });
    }
    
    return reasoning;
  }

  // Log interaction to database
  protected async logInteraction(
    query: string,
    response: string,
    toolResults: ToolResult[],
    context: AgentContext,
    responseTime: number
  ): Promise<void> {
    try {
      await this.prisma.chatInteraction.create({
        data: {
          sessionId: context.sessionId,
          agentId: this.agentId,
          userQuery: query,
          agentResponse: response,
          queryIntent: {
            type: 'general',
          },
          dataAccessed: toolResults.length > 0 ? JSON.parse(JSON.stringify({ tools: toolResults })) : null,
          toolsInvoked: toolResults.map(t => t.toolName),
          responseTimeMs: Math.round(responseTime),
        },
      });
    } catch (error) {
      console.error('Failed to log interaction:', error);
    }
  }

  // Generate visualizations based on data
  protected async generateVisualizations(
    toolResults: ToolResult[],
    context: AgentContext
  ): Promise<any> {
    // To be implemented by specific agents based on their visualization needs
    return null;
  }

  // Handle sample questions
  public async handleSampleQuestion(
    question: string,
    context: AgentContext
  ): Promise<any> {
    // Default implementation - can be overridden by specific agents
    return this.processQuery(question, context);
  }

  // Stream responses for real-time updates
  public async *streamResponse(
    query: string,
    context: AgentContext
  ): AsyncGenerator<string, void, unknown> {
    try {
      const enhancedPrompt = this.buildEnhancedPrompt(query, context);
      
      // Stream the response
      const result = await this.model.generateContentStream(enhancedPrompt);
      
      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield text;
        }
      }
    } catch (error) {
      console.error(`Streaming error for agent ${this.agentId}:`, error);
      yield `Error: ${error instanceof Error ? error.message : 'Unknown error'}`;
    }
  }

  // Cleanup resources
  public async cleanup(): Promise<void> {
    await this.prisma.$disconnect();
  }
}