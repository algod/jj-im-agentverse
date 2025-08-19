'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { appleTheme } from '@/components/design-system/AppleTheme';
import { AppleButton } from '@/components/design-system/AppleButton';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';
import { BarChart, Bar, PieChart as RePieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

// Helper function to format markdown-style responses
function formatMarkdownResponse(text: string): string {
  return text
    // Bold text - preserve as-is
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Line breaks for better formatting
    .replace(/\n/g, '<br/>')
    // Don't add extra formatting - let the AI's formatting come through
}

// Helper function to render ZAIDYN structured data
function renderZaidynData(content: string): React.ReactNode {
  // Check if this is ZAIDYN structured data
  if (content.startsWith('[ZAIDYN_DATA]') && content.endsWith('[/ZAIDYN_DATA]')) {
    const jsonStr = content.slice(13, -14); // Remove the markers
    try {
      const data = JSON.parse(jsonStr);
      
      if (data.type === 'kpi') {
        return (
          <div className="bg-gray-800 p-4 rounded-lg text-center">
            <p className="text-gray-400 text-sm">{data.title}</p>
            <p className="text-3xl font-bold text-orange-500 my-2">{data.value}</p>
            <p className="text-gray-400 text-xs">{data.description}</p>
          </div>
        );
      }
      
      if (data.type === 'report') {
        const COLORS = ['#F59E0B', '#3B82F6', '#10B981', '#EF4444', '#8B5CF6', '#EC4899'];
        
        if (data.chartType === 'pie') {
          return (
            <div className="bg-gray-800 p-4 rounded-lg">
              <h3 className="text-white mb-2">{data.title}</h3>
              <ResponsiveContainer width="100%" height={200}>
                <RePieChart>
                  <Pie
                    data={data.data}
                    cx="50%"
                    cy="50%"
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey={data.dataKey}
                    label={({name, value}) => `${name}: ${value}`}
                  >
                    {data.data.map((entry: any, index: number) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </RePieChart>
              </ResponsiveContainer>
            </div>
          );
        }
        
        return (
          <div className="bg-gray-800 p-4 rounded-lg">
            <h3 className="text-white mb-2">{data.title}</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#D1D5DB' }} />
                <YAxis tick={{ fontSize: 10, fill: '#D1D5DB' }} />
                <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: 'none' }} />
                <Bar dataKey={data.dataKey} fill="#F59E0B" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );
      }
      
      if (data.type === 'suggestionList') {
        return (
          <div className="space-y-2">
            <p className="text-gray-400 text-sm mb-2">Active Suggestions:</p>
            {data.suggestionIds.map((id: string) => (
              <div key={id} className="bg-gray-800 p-2 rounded border-l-4 border-orange-500">
                <p className="text-white text-sm">{id}</p>
              </div>
            ))}
          </div>
        );
      }
      
      if (data.type === 'newSuggestion') {
        return (
          <div className="bg-green-900/20 border border-green-600 p-4 rounded-lg">
            <p className="text-green-400 font-medium mb-2">New Suggestion Deployed</p>
            <p className="text-white font-medium">{data.suggestion.name}</p>
            <p className="text-gray-400 text-sm mt-1">{data.suggestion.description}</p>
            <p className="text-gray-500 text-xs mt-2">{data.confirmationText}</p>
          </div>
        );
      }
    } catch (e) {
      console.error('Failed to parse ZAIDYN data:', e);
    }
  }
  
  return null;
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ModuleChatInterfaceDarkProps {
  moduleId: string;
  moduleName: string;
  moduleResults?: any; // Current module visualization data
  workflowContext?: any; // Overall workflow context
  onParameterUpdate: (params: any) => void;
  onRerunRequest?: (config: any) => void; // Callback for module re-run
  onVisualizationRequest?: (type: string, data: any) => void; // Callback for new visualizations
  sessionId?: string;
}

export function ModuleChatInterfaceDark({ 
  moduleId, 
  moduleName,
  moduleResults,
  workflowContext, 
  onParameterUpdate,
  onRerunRequest,
  onVisualizationRequest,
  sessionId 
}: ModuleChatInterfaceDarkProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: (moduleId === 'field-suggestions' || moduleId === 'suggestions' || moduleId === 'feedback' || moduleId === 'configuration')
        ? `Welcome. I'm ZAIDYN FieldScribe AI, your field enablement partner. I'm ready to help you analyze performance, identify opportunities, and strategize your next move. What's our focus today?`
        : `Ready to analyze ${moduleName} data. Ask about barriers, ROI, or strategic recommendations.`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [sampleQuestions, setSampleQuestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);
  
  // Initialize with default sample questions
  useEffect(() => {
    const defaultQuestions = getModuleQuestions(moduleId);
    setSampleQuestions(defaultQuestions);
  }, [moduleId]);
  
  const getModuleQuestions = (module: string): string[] => {
    const questions: Record<string, string[]> = {
      persona: [
        "What's the ROI on removing formulary barriers?",
        "Which HCPs drive 80% of revenue?",
        "Show top 3 barrier combinations"
      ],
      performance: [
        "Which KPIs are driving the segmentation?",
        "Add adherence score to the analysis",
        "Remove patient retention from KPIs"
      ],
      potential: [
        "Break down $45M opportunity",
        "What's the quick win strategy?",
        "ROI timeline for expansion"
      ],
      preference: [
        "Optimal spend per HCP segment?",
        "Which channels are saturated?",
        "Cost per conversion by channel"
      ],
      microsegmentation: [
        "Compare Growth vs Efficiency ROI",
        "Which strategy maximizes Q1?",
        "Custom segment for oncology"
      ],
      'field-suggestions': [
        "Show overall completion rate",
        "Compare performance of top 3 triggers",
        "Visual breakdown of dismissal reasons"
      ],
      suggestions: [
        "What's driving low completion rates?",
        "Which trigger has highest ROI?",
        "Analyze field feedback sentiment"
      ],
      feedback: [
        "Show dismissal reason breakdown",
        "What are the top improvement areas?",
        "Compare monthly completion trends"
      ],
      configuration: [
        "How should I adjust trigger sensitivity?",
        "Show current prioritization weights",
        "Suggest optimization for Q2"
      ]
    };
    return questions[module] || questions.persona;
  };

  const handleSend = async (queryText?: string) => {
    const query = queryText || input;
    if (!query.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: query,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    try {
      // Prepare context data for the API
      const contextData = {
        moduleId,
        moduleName,
        moduleResults,
        barriers: PHARMA_BARRIERS,
        workflowContext
      };

      // Determine the correct API endpoint based on moduleId
      const apiEndpoint = (moduleId === 'field-suggestions' || moduleId === 'suggestions' || moduleId === 'feedback' || moduleId === 'configuration')
        ? '/api/agents/chat/field-suggestions'
        : moduleId.startsWith('persona') || moduleId.startsWith('performance') || moduleId.startsWith('potential') || moduleId.startsWith('preference') || moduleId.startsWith('microsegment')
        ? '/api/agents/chat/customer'
        : `/api/agents/chat/${moduleId}`;
      
      // Call the actual API endpoint
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: query,
          conversationHistory: messages
            .filter(m => m.id !== '1') // Filter out the initial welcome message
            .map(m => ({
              role: m.role === 'assistant' ? 'model' : m.role,
              parts: [{ text: m.content }]
            })),
          contextData,
          stream: false
        }),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      
      // Check if re-analysis is required
      if (data.requiresReanalysis && onRerunRequest) {
        onRerunRequest(data.configChanges || {});
      }
      
      // Check if new visualization is requested
      if (data.visualizationType && onVisualizationRequest) {
        onVisualizationRequest(data.visualizationType, data.visualizationData);
      }
      
      // Process the response for ZAIDYN structured data
      let processedContent = data.response || data.fallbackMessage || getModuleResponse(moduleId, query);
      
      // Check if this is a ZAIDYN structured response (for any field suggestions module)
      if ((moduleId === 'field-suggestions' || moduleId === 'suggestions' || moduleId === 'feedback' || moduleId === 'configuration') && typeof processedContent === 'string') {
        try {
          // Try to parse as JSON (ZAIDYN returns raw JSON for structured data)
          const parsed = JSON.parse(processedContent);
          if (parsed.type === 'kpi' || parsed.type === 'report' || parsed.type === 'suggestionList' || parsed.type === 'newSuggestion') {
            // Keep the structured data as JSON string for now
            // The UI component should handle rendering it appropriately
            processedContent = `[ZAIDYN_DATA]${processedContent}[/ZAIDYN_DATA]`;
          }
        } catch (e) {
          // Not JSON, keep as-is (markdown response)
        }
      }
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: processedContent,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat API error:', error);
      
      // Enhanced error handling with specific error types
      let errorMessage = '';
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Unable to connect to the AI service. Please check your internet connection and try again.';
      } else if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('unauthorized')) {
          errorMessage = 'AI service authentication failed. The API key may be invalid or expired.';
        } else if (error.message.includes('429') || error.message.includes('rate limit')) {
          errorMessage = 'AI service rate limit exceeded. Please wait a moment before trying again.';
        } else if (error.message.includes('500')) {
          errorMessage = 'AI service is temporarily unavailable. Please try again in a few moments.';
        } else {
          errorMessage = `AI service error: ${error.message}`;
        }
      } else {
        errorMessage = 'An unexpected error occurred. Using fallback response.';
      }
      
      // Add diagnostic information
      console.log('[Chat] Error details:', {
        error: error instanceof Error ? error.message : String(error),
        moduleId,
        query: query.substring(0, 50) + '...',
        timestamp: new Date().toISOString()
      });
      
      // Show enhanced error message with actionable advice
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ ${errorMessage}\n\nWhile I resolve this issue, I can still help with ${moduleName} module questions using our fallback system. ${getModuleResponse(moduleId, query)}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const getModuleResponse = (module: string, query: string): string => {
    const responses: Record<string, string[]> = {
      persona: [
        "**Formulary barriers** affect **64%** of HCPs (1,823 total). Focus on **Champions segment** - they have highest ROI potential at **3.2x**.",
        "**892 HCPs** show multiple barriers. Prioritize those with formulary + referral combinations for **45% conversion uplift**.",
        "Top opportunity: **423 HCPs** in growth markets. Barrier removal could unlock **$45M** in revenue.",
      ],
      performance: [
        "**Q3 growth: +23%** driven by top quintile (**423 HCPs**). Territory T-15 shows highest momentum.",
        "**Critical insight:** 67% of volume from 20% of HCPs. Reallocation could improve efficiency by **32%**.",
        "**142 at-risk HCPs** identified. Immediate intervention recommended for **$12M revenue protection**.",
      ],
      potential: [
        "**$45M total opportunity** identified. Depth: **$28M**, Breadth: **$17M**. Focus on depth for faster ROI.",
        "ML model shows **423 high-potential HCPs** with **89% confidence**. Expected conversion: **Q2 2025**.",
        "Territory expansion could add **312 new prescribers**. Investment required: **$2.3M**, ROI: **3.8x**.",
      ],
    };

    const moduleResponses = responses[module] || [
      "I'm processing your request and analyzing the relevant data.",
      "The analysis parameters have been updated based on your input.",
      "Would you like me to re-run the analysis with different parameters?",
    ];

    return moduleResponses[Math.floor(Math.random() * moduleResponses.length)];
  };

  return (
    <div className="flex flex-col h-full">
      {/* Sample Questions */}
      {sampleQuestions.length > 0 && messages.length <= 1 && (
        <div className="p-4 border-b border-gray-700">
          <div className="flex items-center gap-2 mb-2">
            <Sparkles className="w-4 h-4 text-blue-400" />
            <span className="text-sm font-medium text-gray-400">
              Suggested Questions
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sampleQuestions.slice(0, 3).map((question, index) => (
              <button
                key={index}
                onClick={() => handleSend(question)}
                className="text-left p-2 rounded-lg text-sm transition-all hover:scale-105 bg-gray-800 text-gray-300 border border-gray-600 hover:bg-gray-700"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto space-y-3 p-3">
        <AnimatePresence mode="popLayout">
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex gap-2 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {message.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ 
                    background: 'linear-gradient(135deg, #6B46C1, #9F7AEA)',
                  }}>
                  <Bot size={16} className="text-white" />
                </div>
              )}
              
              <div 
                className={`max-w-[80%] px-4 py-2 rounded-xl ${
                  message.role === 'user' ? 'ml-auto' : ''
                }`}
                style={{
                  background: message.role === 'user' 
                    ? 'linear-gradient(135deg, #6B46C1, #9F7AEA)'
                    : appleTheme.colors.background.glass,
                  backdropFilter: message.role === 'assistant' ? 'blur(10px)' : 'none',
                  border: message.role === 'assistant' ? `1px solid ${appleTheme.colors.border.default}` : 'none',
                }}
              >
                {message.role === 'assistant' ? (
                  // Check if this is ZAIDYN structured data
                  renderZaidynData(message.content) || (
                    <div 
                      style={{ 
                        color: appleTheme.colors.text.primary,
                        fontSize: '13px',
                        lineHeight: '1.6',
                      }}
                      dangerouslySetInnerHTML={{ 
                        __html: formatMarkdownResponse(message.content) 
                      }}
                    />
                  )
                ) : (
                  <p style={{ 
                    color: '#fff',
                    fontSize: '13px',
                    lineHeight: '1.5',
                  }}>
                    {message.content}
                  </p>
                )}
                <p style={{ 
                  color: message.role === 'user' ? 'rgba(255,255,255,0.7)' : appleTheme.colors.text.muted,
                  fontSize: '10px',
                  marginTop: '4px'
                }}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              
              {message.role === 'user' && (
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ 
                    background: appleTheme.colors.background.secondary,
                    border: `1px solid ${appleTheme.colors.border.default}`,
                  }}>
                  <User size={16} style={{ color: appleTheme.colors.text.primary }} />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing Indicator */}
        <AnimatePresence>
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex gap-2"
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ 
                  background: 'linear-gradient(135deg, #6B46C1, #9F7AEA)',
                }}>
                <Bot size={16} className="text-white" />
              </div>
              <div className="px-4 py-3 rounded-xl"
                style={{
                  background: appleTheme.colors.background.glass,
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${appleTheme.colors.border.default}`,
                }}>
                <div className="flex gap-1">
                  <motion.span
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0 }}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: appleTheme.colors.text.muted }}
                  />
                  <motion.span
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.2 }}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: appleTheme.colors.text.muted }}
                  />
                  <motion.span
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1, repeat: Infinity, delay: 0.4 }}
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: appleTheme.colors.text.muted }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 border-t" style={{ borderColor: appleTheme.colors.border.default }}>
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or request changes..."
            className="flex-1 px-4 py-2 rounded-lg text-sm"
            style={{
              background: appleTheme.colors.background.secondary,
              border: `1px solid ${appleTheme.colors.border.default}`,
              color: appleTheme.colors.text.primary,
              outline: 'none',
            }}
            onFocus={(e) => {
              e.currentTarget.style.border = `1px solid ${appleTheme.colors.border.hover}`;
              e.currentTarget.style.boxShadow = `0 0 0 3px rgba(107, 70, 193, 0.1)`;
            }}
            onBlur={(e) => {
              e.currentTarget.style.border = `1px solid ${appleTheme.colors.border.default}`;
              e.currentTarget.style.boxShadow = 'none';
            }}
          />
          <AppleButton
            type="submit"
            variant="primary"
            size="md"
            icon={Send}
            disabled={!input.trim() || isTyping}
          >
            Send
          </AppleButton>
        </form>
      </div>
    </div>
  );
}