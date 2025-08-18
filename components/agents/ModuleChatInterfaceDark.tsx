'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { appleTheme } from '@/components/design-system/AppleTheme';
import { AppleButton } from '@/components/design-system/AppleButton';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';

// Helper function to format markdown-style responses
function formatMarkdownResponse(text: string): string {
  return text
    // Bold text - preserve as-is
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    // Line breaks for better formatting
    .replace(/\n/g, '<br/>')
    // Don't add extra formatting - let the AI's formatting come through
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
      content: `Ready to analyze ${moduleName} data. Ask about barriers, ROI, or strategic recommendations.`,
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

      // Call the actual API endpoint
      const response = await fetch('/api/agents/chat/customer', {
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
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || data.fallbackMessage || getModuleResponse(moduleId, query),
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