'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Database, TrendingUp, Users, BarChart3, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'agent';
  timestamp: Date;
  data?: any;
  toolsUsed?: string[];
  reasoning?: string[];
}

interface EnhancedModuleChatInterfaceProps {
  moduleId: string;
  moduleName: string;
  onQueryResult?: (result: any) => void;
  sessionId?: string;
}

// Sample questions for each module
const MODULE_SAMPLE_QUESTIONS: Record<string, string[]> = {
  persona: [
    "What are the top 3 barriers for oncology HCPs in my territory?",
    "How many HCPs have referral pathway barriers?",
    "Show barrier distribution across all specialties",
    "Which territories have the highest barrier severity?"
  ],
  performance: [
    "Which HCPs have shown the most growth in the last 6 months?",
    "What's the average market share for top performers?",
    "Show performance trends by territory",
    "Which KPIs are most predictive of success?"
  ],
  potential: [
    "Which HCPs have the highest revenue opportunity?",
    "What's the total opportunity value in my territory?",
    "Show depth vs breadth opportunity distribution",
    "Which specialties have untapped potential?"
  ],
  preference: [
    "What's the optimal channel mix for high-value HCPs?",
    "Which HCPs prefer digital engagement?",
    "Show engagement frequency recommendations",
    "What content types resonate best?"
  ],
  microsegmentation: [
    "How do I optimize barrier weights for maximum ROI?",
    "Compare growth vs efficiency segmentation strategies",
    "Which segment should I prioritize?",
    "Show segment migration patterns"
  ]
};

export function EnhancedModuleChatInterface({ 
  moduleId, 
  moduleName, 
  onQueryResult,
  sessionId: propSessionId 
}: EnhancedModuleChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(propSessionId || null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize session on mount if not provided
  useEffect(() => {
    if (!sessionId) {
      initializeSession();
    }
  }, []);

  const initializeSession = async () => {
    try {
      const response = await fetch('/api/v2/agents/customer-planning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'query',
          params: {
            query: 'Initialize session for ' + moduleName,
            moduleId
          },
          brandContext: {
            therapeutic_area: 'Oncology',
            brand_name: 'Product X',
            objectives: ['Increase market share', 'Improve HCP engagement'],
            barriers_focus: ['B001', 'B003', 'B004']
          }
        })
      });
      
      const data = await response.json();
      if (data.sessionId) {
        setSessionId(data.sessionId);
      }
    } catch (error) {
      console.error('Failed to initialize session:', error);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: input,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/v2/agents/customer-planning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'query',
          params: {
            query: input,
            moduleId
          },
          sessionId,
          brandContext: {
            therapeutic_area: 'Oncology',
            brand_name: 'Product X'
          }
        })
      });

      const data = await response.json();

      if (data.success) {
        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response || formatDataResponse(data.data),
          sender: 'agent',
          timestamp: new Date(),
          data: data.data,
          toolsUsed: data.toolsUsed,
          reasoning: data.reasoning
        };

        setMessages(prev => [...prev, agentMessage]);
        
        // Update session ID if returned
        if (data.sessionId && !sessionId) {
          setSessionId(data.sessionId);
        }

        // Pass results to parent component
        if (onQueryResult && data.data) {
          onQueryResult(data.data);
        }
      } else {
        throw new Error(data.error || 'Failed to process query');
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `Error: ${error instanceof Error ? error.message : 'Failed to process query'}`,
        sender: 'agent',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSampleQuestion = async (question: string) => {
    if (isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: question,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const response = await fetch('/api/v2/agents/customer-planning', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'sample_question',
          params: {
            question,
            moduleId
          },
          sessionId
        })
      });

      const data = await response.json();

      if (data.success) {
        const agentMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: data.response || formatDataResponse(data.data),
          sender: 'agent',
          timestamp: new Date(),
          data: data.data,
          toolsUsed: data.toolsUsed,
          reasoning: data.reasoning
        };

        setMessages(prev => [...prev, agentMessage]);
        
        if (data.sessionId && !sessionId) {
          setSessionId(data.sessionId);
        }

        if (onQueryResult && data.data) {
          onQueryResult(data.data);
        }
      }
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Failed to process sample question. Please try again.',
        sender: 'agent',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDataResponse = (data: any): string => {
    if (!data) return 'Analysis complete.';
    
    // Handle array of results
    if (Array.isArray(data)) {
      const firstItem = data[0];
      if (firstItem?.totalHCPs) {
        return `Analyzed ${firstItem.totalHCPs} HCPs across multiple dimensions. Check visualization for details.`;
      }
      if (firstItem?.totalOpportunity) {
        return `Identified opportunities across ${data.length} categories. Total value: ${firstItem.totalOpportunity}`;
      }
      return `Found ${data.length} results. Check visualization panel for details.`;
    }
    
    // Format based on data structure
    if (data.totalHCPs) {
      return `Analyzed ${data.totalHCPs} HCPs. ${data.barrierAnalysis ? 
        `Top barrier: ${data.barrierAnalysis[0]?.name} affecting ${data.barrierAnalysis[0]?.percentage?.toFixed(1)}% of HCPs.` : 
        'Check visualization for details.'}`;
    }
    
    if (data.totalOpportunity) {
      return `Total opportunity identified: ${data.totalOpportunity}. ${data.topOpportunities?.length ? 
        `Found ${data.topOpportunities.length} high-value opportunities.` : 
        'Top opportunities available in visualization.'}`;
    }
    
    if (data.segments) {
      return `Created ${data.segments.length} microsegments with ${data.coverage} coverage. ${data.segments[0]?.expectedImpact || ''}`;
    }

    if (data.weightsApplied) {
      return `Barrier weights updated successfully. ${data.hcpsUpdated ? 
        `Recalculated analysis for ${data.hcpsUpdated} HCPs.` : 
        'Ready for recalculation.'}`;
    }
    
    return 'Analysis complete. Check the visualization panel for detailed results.';
  };

  const sampleQuestions = MODULE_SAMPLE_QUESTIONS[moduleId] || [];

  return (
    <div className="flex flex-col h-full bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-blue-600" />
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">
              {moduleName} Assistant
            </h3>
          </div>
          {sessionId && (
            <span className="text-xs text-gray-500 dark:text-gray-400">
              Session: {sessionId.slice(0, 8)}...
            </span>
          )}
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
            <Sparkles className="w-12 h-12 mx-auto mb-4 text-blue-500" />
            <p className="text-lg font-medium mb-2">Ask me about {moduleName}</p>
            <p className="text-sm">
              I can query the database, analyze patterns, and provide data-driven insights.
            </p>
          </div>
        )}
        
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[80%] ${
                message.sender === 'user' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700'
              } rounded-lg px-4 py-3 shadow-sm`}>
                <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                
                {/* Show reasoning if available */}
                {message.reasoning && message.reasoning.length > 0 && (
                  <details className="mt-3 pt-2 border-t border-opacity-20 border-current">
                    <summary className="text-xs opacity-70 cursor-pointer hover:opacity-100">
                      View reasoning ({message.reasoning.length} steps)
                    </summary>
                    <ol className="mt-2 space-y-1 text-xs opacity-80">
                      {message.reasoning.map((step, idx) => (
                        <li key={idx} className="pl-2">
                          {idx + 1}. {step}
                        </li>
                      ))}
                    </ol>
                  </details>
                )}
                
                {/* Show tools used */}
                {message.toolsUsed && message.toolsUsed.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-opacity-20 border-current">
                    <div className="flex items-center gap-2 text-xs opacity-80">
                      <Database className="w-3 h-3" />
                      <span>Tools: {message.toolsUsed.join(', ')}</span>
                    </div>
                  </div>
                )}
                
                <p className={`text-xs mt-2 ${
                  message.sender === 'user' ? 'text-blue-100' : 'text-gray-500 dark:text-gray-400'
                }`}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex justify-start"
          >
            <div className="bg-white dark:bg-gray-800 rounded-lg px-4 py-3 shadow-sm border border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-2">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  Querying database and analyzing...
                </span>
              </div>
            </div>
          </motion.div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Sample Questions */}
      {messages.length === 0 && sampleQuestions.length > 0 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 font-medium">
            Sample questions (powered by backend):
          </p>
          <div className="grid grid-cols-1 gap-2">
            {sampleQuestions.slice(0, 4).map((question, index) => (
              <button
                key={index}
                onClick={() => handleSampleQuestion(question)}
                disabled={isLoading}
                className="text-left text-sm p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-500 dark:hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-gray-700 transition-all duration-200 disabled:opacity-50 group"
              >
                <div className="flex items-start gap-2">
                  <BarChart3 className="w-4 h-4 text-gray-400 group-hover:text-blue-500 mt-0.5" />
                  <span className="text-gray-700 dark:text-gray-300">{question}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input Area */}
      <div className="border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-800">
        <div className="flex items-center space-x-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder={`Ask about ${moduleName.toLowerCase()}...`}
            disabled={isLoading}
            className="flex-1 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 placeholder-gray-400"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="p-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
          Powered by Gemini 2.5 Pro with live database queries
        </p>
      </div>
    </div>
  );
}