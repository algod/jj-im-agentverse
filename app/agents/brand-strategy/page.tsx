'use client';

import { useState, useRef, useEffect } from 'react';
import { useAgentData } from '@/lib/contexts/AgentDataContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, Bot, User, Loader2, Users, Brain, Target, 
  BarChart3, FileText, Shield, TrendingUp, Search,
  Lightbulb, MessageSquare, CheckCircle2, AlertCircle,
  Home, ChevronDown, X, UserCheck, UsersIcon
} from 'lucide-react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { AgentHeader } from '@/components/ui/AgentHeader';

// Specialized Agent Definitions
const SPECIALIZED_AGENTS = [
  {
    id: 'competitive-intelligence',
    name: 'Competitive Intelligence',
    abbreviation: '@CI',
    icon: Target,
    color: '#ef4444',
    description: 'Synthesizes competitor news, launches, positioning, and market share trends',
    personality: 'Skeptical, detail-oriented, concise; cites sources where relevant'
  },
  {
    id: 'analytics',
    name: 'Analytics',
    abbreviation: '@Analytics',
    icon: BarChart3,
    color: '#3b82f6',
    description: 'Performs descriptive and diagnostic analytics on sales, prescribing trends, and campaign effectiveness',
    personality: 'Methodical, precise, data-driven'
  },
  {
    id: 'marketing-strategist',
    name: 'Marketing Strategist',
    abbreviation: '@Marketing',
    icon: Lightbulb,
    color: '#f59e0b',
    description: 'Generates campaign concepts, messaging strategies, and brand activation plans',
    personality: 'Creative, persuasive, high-level thinker'
  },
  {
    id: 'market-researcher',
    name: 'Market Researcher',
    abbreviation: '@MarketResearch',
    icon: Search,
    color: '#8b5cf6',
    description: 'Interprets qualitative and quantitative HCP research',
    personality: 'Curious, meticulous, analytical'
  },
  {
    id: 'rep-note-synthesizer',
    name: 'Rep Note Synthesizer',
    abbreviation: '@RepNoteSynthesizer',
    icon: FileText,
    color: '#10b981',
    description: 'Summarizes CRM/rep notes to identify trends, objections, and insights',
    personality: 'Observant, pragmatic, patterns-focused'
  },
  {
    id: 'regulatory-compliance',
    name: 'Regulatory & Compliance',
    abbreviation: '@Regulatory',
    icon: Shield,
    color: '#dc2626',
    description: 'Checks campaigns and messaging against regulations',
    personality: 'Rule-conscious, precise'
  },
  {
    id: 'clinical-advisor',
    name: 'Clinical Advisor',
    abbreviation: '@Clinical',
    icon: CheckCircle2,
    color: '#059669',
    description: 'Provides clinical context, differentiators, and evidence-based interpretations',
    personality: 'Scientific, neutral, evidence-focused'
  },
  {
    id: 'trend-scout',
    name: 'Trend & Insight Scout',
    abbreviation: '@TrendScout',
    icon: TrendingUp,
    color: '#7c3aed',
    description: 'Monitors external trends (payers, guidelines, publications)',
    personality: 'Forward-looking, concise'
  },
  {
    id: 'orchestrator',
    name: 'Strategic Facilitator',
    abbreviation: '@Orchestrator',
    icon: Brain,
    color: '#1f2937',
    description: 'Routes queries, synthesizes multi-agent outputs, structures responses',
    personality: 'Neutral, clear, concise'
  }
];

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agent?: typeof SPECIALIZED_AGENTS[0];
}

interface PreloadedAnswer {
  response: string;
  timestamp: Date;
}

const COMMON_QUESTIONS = [
  "Tell me the barriers Nurtec is facing based on rep notes",
  "What are the key messages we can use to address these barriers",
  "What campaigns can be created to effectively convey these messages",
  "How will market react to these campaigns based on market research"
];

export default function BrandStrategyPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [interactionMode, setInteractionMode] = useState<'single' | 'team'>('team');
  const [selectedSingleAgent, setSelectedSingleAgent] = useState<string | null>(null);
  
  // Use global preloaded answers from context
  const { preloadedAnswers, isPreloading } = useAgentData();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Preload common questions in the background
  useEffect(() => {
    const preloadQuestions = async () => {
      console.log('Starting background preload of common questions...');
      
      for (const question of COMMON_QUESTIONS) {
        try {
          const response = await fetch('/api/agents/brand-strategy', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              message: question,
              mode: 'team',
              selectedAgent: null,
              conversationHistory: []
            }),
          });

          if (response.ok) {
            const data = await response.json();
            setPreloadedAnswers(prev => ({
              ...prev,
              [question]: {
                response: data.response,
                timestamp: new Date()
              }
            }));
            console.log(`Preloaded: "${question.substring(0, 30)}..."`);
          }
        } catch (error) {
          console.error(`Failed to preload question: ${question}`, error);
        }
      }
      
      setIsPreloading(false);
      console.log('Background preloading completed!');
    };

    // Start preloading after a short delay to not interfere with initial page load
    const timer = setTimeout(preloadQuestions, 1000);
    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;
    if (interactionMode === 'single' && !selectedSingleAgent) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/agents/brand-strategy', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: inputValue,
          mode: interactionMode,
          selectedAgent: selectedSingleAgent,
          conversationHistory: messages
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get response');
      }

      const data = await response.json();
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: data.response,
        timestamp: new Date(),
        agent: data.agent ? SPECIALIZED_AGENTS.find(a => a.id === data.agent) : undefined
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatMessage = (content: string) => {
    let formattedContent = content;
    
    // Bold text
    formattedContent = formattedContent.replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-black">$1</strong>');
    
    // Agent mentions
    formattedContent = formattedContent.replace(/@(\w+)/g, '<span class="text-blue-600 font-semibold">@$1</span>');
    
    // Bullet points
    formattedContent = formattedContent.replace(/^• (.*$)/gm, '<div class="flex items-start mb-1"><span class="text-black mr-2">•</span><span class="text-gray-800">$1</span></div>');
    
    // Numbered lists
    formattedContent = formattedContent.replace(/^\d+\. (.*$)/gm, '<div class="flex items-start mb-1"><span class="text-black mr-2 font-bold">1.</span><span class="text-gray-800">$1</span></div>');
    
    // Convert line breaks to HTML
    formattedContent = formattedContent.replace(/\n/g, '<br>');
    
    return formattedContent;
  };

  return (
    <DarkThemeWrapper>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
        {/* Agent Header */}
        <AgentHeader agentName="Brand Strategy" agentIcon={Brain} agentColor="#1f2937" />

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-4 pt-20">
          {/* Common Questions - Compact version */}
          <div className="mb-4">
            <div className="bg-white/95 rounded-xl p-4 backdrop-blur-sm border border-gray-200 shadow-lg">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-semibold text-gray-900">Quick Start Questions</h3>
                {isPreloading && (
                  <div className="flex items-center gap-2 text-xs text-blue-600">
                    <div className="w-3 h-3 border border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                    Pre-loading answers...
                  </div>
                )}
                {!isPreloading && Object.keys(preloadedAnswers).length > 0 && (
                  <div className="flex items-center gap-1 text-xs text-green-600">
                    <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                    {Object.keys(preloadedAnswers).length} cached
                  </div>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {COMMON_QUESTIONS.map((question, idx) => {
                  const isPreloaded = preloadedAnswers[question];
                  
                  return (
                    <button
                      key={idx}
                      onClick={async () => {
                        // Prevent multiple clicks while processing
                        if (isLoading) return;
                        
                        // Switch to team collaboration mode
                        setInteractionMode('team');
                        setSelectedSingleAgent(null);
                        
                        // Create user message
                        const userMessage: Message = {
                          id: Date.now().toString(),
                          type: 'user',
                          content: question,
                          timestamp: new Date()
                        };

                        setMessages(prev => [...prev, userMessage]);
                        setInputValue('');
                        setIsLoading(true);

                        try {
                          let responseContent: string;
                          
                          // Use preloaded answer if available
                          if (preloadedAnswers[question]) {
                            console.log(`Using preloaded answer for: "${question.substring(0, 30)}..."`);
                            responseContent = preloadedAnswers[question].response;
                            
                            // Simulate 2-second loading for better UX
                            await new Promise(resolve => setTimeout(resolve, 2000));
                          } else {
                            console.log(`Fetching fresh answer for: "${question.substring(0, 30)}..."`);
                            const response = await fetch('/api/agents/brand-strategy', {
                              method: 'POST',
                              headers: {
                                'Content-Type': 'application/json',
                              },
                              body: JSON.stringify({
                                message: question,
                                mode: 'team',
                                selectedAgent: null,
                                conversationHistory: []
                              }),
                            });

                            if (!response.ok) {
                              throw new Error('Failed to get response');
                            }

                            const data = await response.json();
                            responseContent = data.response;
                          }
                          
                          const assistantMessage: Message = {
                            id: (Date.now() + 1).toString(),
                            type: 'assistant',
                            content: responseContent,
                            timestamp: new Date(),
                            agent: undefined // Team mode doesn't have a specific agent
                          };

                          setMessages(prev => [...prev, assistantMessage]);
                        } catch (error) {
                          console.error('Error processing question:', error);
                          const errorMessage: Message = {
                            id: (Date.now() + 1).toString(),
                            type: 'assistant',
                            content: 'Sorry, I encountered an error. Please try again.',
                            timestamp: new Date()
                          };
                          setMessages(prev => [...prev, errorMessage]);
                        } finally {
                          setIsLoading(false);
                        }
                      }}
                      disabled={isLoading}
                      className={`text-left p-2 text-xs rounded-lg border transition-all duration-200 relative ${
                        isLoading 
                          ? 'bg-gray-100 text-gray-500 border-gray-200 cursor-not-allowed' 
                          : 'text-gray-700 bg-gray-50 hover:bg-blue-50 hover:text-blue-700 border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {/* Preload indicator */}
                      {isPreloaded && (
                        <div className="absolute top-1 right-1">
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                        </div>
                      )}
                      
                      &quot;{question}&quot;
                      
                      {/* Loading text */}
                      {isLoading && (
                        <div className="text-xs text-gray-500 mt-1">
                          {isPreloaded ? 'Loading cached response...' : 'Generating response...'}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-[calc(100vh-180px)]">
            {/* Left Panel - Interaction Mode Section */}
            <div className="lg:col-span-2">
              <div className="bg-white/95 rounded-2xl p-4 backdrop-blur-sm border border-gray-200 shadow-lg h-full">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Digital Twin Agents</h2>
                  <p className="text-sm text-gray-600">
                    Choose your interaction mode to engage with our AI-powered digital twin agents
                  </p>
                </div>

                {/* Interaction Mode Toggle */}
                <div className="mb-4">
                  <div className="bg-gray-100 rounded-xl p-1 flex">
                    <button
                      onClick={() => setInteractionMode('single')}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm ${
                        interactionMode === 'single'
                          ? 'bg-white text-gray-900 shadow-md'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <UserCheck className="w-4 h-4" />
                      Single Agent
                    </button>
                    <button
                      onClick={() => {
                        setInteractionMode('team');
                        setSelectedSingleAgent(null); // Reset agent selection when switching to team mode
                      }}
                      className={`flex-1 px-4 py-2 rounded-lg font-medium transition-all flex items-center justify-center gap-2 text-sm ${
                        interactionMode === 'team'
                          ? 'bg-white text-gray-900 shadow-md'
                          : 'text-gray-600 hover:text-gray-900'
                      }`}
                    >
                      <UsersIcon className="w-4 h-4" />
                      Team Collaboration
                    </button>
                  </div>
                </div>

                {/* Mode Description */}
                <div className="mb-4">
                  {interactionMode === 'single' ? (
                    <div className="bg-blue-50 rounded-xl p-3 border border-blue-200">
                      <h3 className="text-sm font-semibold text-blue-900 mb-1">Single Agent Mode</h3>
                      <p className="text-xs text-blue-800">
                        Select one specialized agent below to get focused expertise from that specific domain expert.
                      </p>
                    </div>
                  ) : (
                    <div className="bg-purple-50 rounded-xl p-3 border border-purple-200">
                      <h3 className="text-sm font-semibold text-purple-900 mb-1">Team Collaboration Mode</h3>
                      <p className="text-xs text-purple-800">
                        Use @ mentions to call specific agents (@CI, @Analytics, etc.) or ask general questions for the team to collaborate on.
                      </p>
                    </div>
                  )}
                </div>

                {/* Agent Selection - for Single Agent Mode */}
                {interactionMode === 'single' && (
                  <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-700 mb-3">
                      Select Agent
                    </label>
                    <div className="space-y-1.5 max-h-80 overflow-y-auto border border-gray-200 rounded-lg p-2 bg-gray-50">
                      {SPECIALIZED_AGENTS.map((agent) => (
                        <motion.div
                          key={agent.id}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          className={`p-2 rounded-lg border cursor-pointer transition-all ${
                            selectedSingleAgent === agent.id
                              ? 'border-blue-500 bg-blue-50 shadow-md'
                              : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm'
                          }`}
                          onClick={() => setSelectedSingleAgent(
                            selectedSingleAgent === agent.id ? null : agent.id
                          )}
                        >
                          <div className="flex items-start gap-2">
                            <div 
                              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                              style={{ backgroundColor: agent.color }}
                            >
                              <agent.icon className="w-3.5 h-3.5 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-bold text-gray-900">{agent.abbreviation}</span>
                                <span className="text-xs font-medium text-gray-700">{agent.name}</span>
                              </div>
                              <p className="text-xs text-gray-600 leading-tight line-clamp-2">{agent.description}</p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Team Collaboration Grid - for Team Mode */}
                {interactionMode === 'team' && (
                  <div className="grid grid-cols-2 gap-2 max-h-96 overflow-y-auto">
                    {SPECIALIZED_AGENTS.map((agent) => (
                      <div
                        key={agent.id}
                        className="p-2 rounded-lg border border-gray-200 bg-white text-center"
                      >
                        <div 
                          className="w-6 h-6 rounded-lg flex items-center justify-center mx-auto mb-1"
                          style={{ backgroundColor: agent.color }}
                        >
                          <agent.icon className="w-3 h-3 text-white" />
                        </div>
                        <div className="text-xs font-bold text-gray-900">{agent.abbreviation}</div>
                        <div className="text-xs text-gray-600 mt-1 line-clamp-1">{agent.name}</div>
                      </div>
                    ))}
                  </div>
                )}

                {interactionMode === 'team' && (
                  <div className="mt-4 text-xs text-gray-500 p-3 bg-gray-50 rounded-lg">
                    💡 Tip: Use @ mentions like @CI, @Analytics, @Marketing to call specific agents
                  </div>
                )}
              </div>
            </div>

            {/* Right Panel - Chat Interface */}
            <div className="lg:col-span-3">
              <div className="bg-white/95 rounded-2xl backdrop-blur-sm border border-gray-200 shadow-lg h-full flex flex-col">
                {/* Selected Agent Status */}
                {interactionMode === 'single' && selectedSingleAgent && (
                  <div className="p-4 border-b border-gray-200">
                    {(() => {
                      const agent = SPECIALIZED_AGENTS.find(a => a.id === selectedSingleAgent);
                      return agent ? (
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: agent.color }}
                          >
                            <agent.icon className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold text-gray-900">
                              Active Agent: {agent.name}
                            </div>
                            <div className="text-xs text-gray-600">{agent.description}</div>
                          </div>
                        </div>
                      ) : null;
                    })()}
                  </div>
                )}

                {/* Chat Messages Area */}
                <div 
                  ref={chatContainerRef}
                  className="flex-1 p-6 overflow-y-auto"
                  style={{
                    minHeight: '400px'
                  }}
                >
                  {messages.length === 0 && (
                    <div className="text-center py-12">
                      <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">Digital Twin Agents</h3>
                      <p className="text-gray-600">
                        Ask questions to our AI-Powered Digital Twin Agents
                      </p>
                      {interactionMode === 'single' && !selectedSingleAgent && (
                        <p className="text-blue-600 mt-2 text-sm">
                          Please select an agent above to start chatting
                        </p>
                      )}
                    </div>
                  )}

                  {messages.map((message) => (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-3xl mx-4 my-3 ${message.type === 'user' ? 'ml-auto' : 'mr-auto'}`}>
                        <div className={`flex items-start gap-3 ${message.type === 'user' ? 'flex-row-reverse' : ''}`}>
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                            message.type === 'user' 
                              ? 'bg-blue-500' 
                              : message.agent 
                                ? '' 
                                : 'bg-gray-500'
                          }`}
                          style={message.agent ? { backgroundColor: message.agent.color } : undefined}
                          >
                            {message.type === 'user' ? (
                              <User className="w-4 h-4 text-white" />
                            ) : message.agent ? (
                              <message.agent.icon className="w-4 h-4 text-white" />
                            ) : (
                              <Bot className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div className={`flex-1 ${message.type === 'user' ? 'text-right' : ''}`}>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-sm font-medium text-gray-900">
                                {message.type === 'user' ? 'You' : message.agent ? message.agent.name : 'Assistant'}
                              </span>
                              <span className="text-xs text-gray-500">
                                {message.timestamp.toLocaleTimeString()}
                              </span>
                            </div>
                            <div className={`p-3 rounded-lg ${
                              message.type === 'user' 
                                ? 'bg-blue-500 text-white' 
                                : 'bg-gray-100 text-gray-900'
                            }`}>
                              <div dangerouslySetInnerHTML={{ __html: formatMessage(message.content) }} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}

                  {isLoading && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="flex justify-start"
                    >
                      <div className="max-w-3xl mx-4 my-3">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-gray-500 flex items-center justify-center">
                            <Loader2 className="w-4 h-4 text-white animate-spin" />
                          </div>
                          <div className="flex-1">
                            <div className="p-3 bg-gray-100 rounded-lg">
                              <span className="text-gray-600">Thinking...</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Chat Input */}
                <div className="p-6 border-t border-gray-200">
                  <div className="space-y-4">
                    <div className="flex gap-3">
                      <textarea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage();
                          }
                        }}
                        placeholder={
                          interactionMode === 'single' 
                            ? selectedSingleAgent 
                              ? "Ask a question to the selected agent..."
                              : "Please select an agent above first..."
                            : "Ask a question to the Digital Twin Agents..."
                        }
                        className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-black"
                        rows={3}
                        disabled={isLoading || (interactionMode === 'single' && !selectedSingleAgent)}
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!inputValue.trim() || isLoading || (interactionMode === 'single' && !selectedSingleAgent)}
                        className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-2"
                      >
                        {isLoading ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        Send
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DarkThemeWrapper>
  );
}