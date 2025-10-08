'use client';

import { useState, useEffect } from 'react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, Send, Bot, ArrowRight, Brain, Loader2, 
  Workflow as WorkflowIcon, CheckCircle, AlertCircle,
  TrendingUp, Zap, Target, MessageSquare, Users, FileCheck, Database,
  HeadphonesIcon, Shield, BarChart3, Upload, Power, PowerOff, Lightbulb
} from 'lucide-react';
import { AgentHeader } from '@/components/ui/AgentHeader';
import { appleTheme } from '@/components/design-system/AppleTheme';

// Light theme glass styles
const getGlassStyles = () => ({
  background: 'rgba(255, 255, 255, 0.8)',
  backdropFilter: 'blur(20px)',
  border: '1px solid rgba(0, 0, 0, 0.06)',
  boxShadow: '0 4px 6px rgba(0, 0, 0, 0.05), 0 10px 40px rgba(0, 0, 0, 0.1)'
});
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { WorkflowVisualization } from '@/components/WorkflowVisualization';
import { CustomerPlanningWorkflow } from '@/components/agents/CustomerPlanningWorkflow';
import { detectWorkflow, executeWorkflowStep, Workflow } from '@/lib/workflows/customer-priority-workflow';
import { detectMLRWorkflow } from '@/lib/workflows/mlr-accelerator-workflow';
import { agentMappings } from '@/lib/agents/agent-module-mappings';

// Agent data matching the main dashboard structure
const agents = [
  {
    id: 'customer360',
    name: 'Customer 360',
    icon: Database,
    description: 'Data ingestion & connectivity',
    objective: 'Connect and ingest data from EDL & External sources',
    color: { primary: '#06b6d4', light: '#67e8f9', dark: '#0891b2' },
    sequence: 1,
    section: 'data-foundation',
    route: '/agents/customer360'
  },
  {
    id: 'brand-strategy',
    name: 'Brand Strategy',
    icon: Lightbulb,
    description: 'Strategic brand insights & positioning',
    objective: 'Competitive intelligence, analytics, and strategic planning',
    color: { primary: '#8b5cf6', light: '#a78bfa', dark: '#7c3aed' },
    sequence: 2,
    section: 'customer-strategy',
    route: '/agents/brand-strategy'
  },
  {
    id: 'customer',
    name: 'Customer Planning',
    icon: Users,
    description: '5-module microsegmentation',
    objective: '4P framework: Persona, Performance, Potential, Preference',
    color: { primary: '#60a5fa', light: '#93bbfc', dark: '#3b82f6' },
    sequence: 3,
    section: 'customer-strategy',
    route: '/agents/customer'
  },
  {
    id: 'engagement',
    name: 'MMx',
    icon: TrendingUp,
    description: 'Budget optimization',
    objective: 'ROI maximization across channels × segments',
    color: { primary: '#34d399', light: '#6ee7b7', dark: '#10b981' },
    sequence: 4,
    section: 'customer-strategy',
    route: '/agents/engagement'
  },
  {
    id: 'guardrails',
    name: 'Guardrails',
    icon: Shield,
    description: '4C compliance controls',
    objective: 'Channel × Content guardrails at HCP level across 9 channels',
    color: { primary: '#ef4444', light: '#f87171', dark: '#dc2626' },
    sequence: 5,
    section: 'customer-strategy',
    route: '/agents/guardrails'
  },
  {
    id: 'content-planning',
    name: 'Content Planning',
    icon: FileCheck,
    description: 'Content intelligence',
    objective: 'Gap analysis and inventory management',
    color: { primary: '#a78bfa', light: '#c4b5fd', dark: '#9333ea' },
    sequence: 6,
    section: 'content-supply',
    route: '/agents/content-planning'
  },
  {
    id: 'content-generation',
    name: 'Content Generation',
    icon: Sparkles,
    description: 'Asset creation & variants',
    objective: 'AI-powered content creation',
    color: { primary: '#818cf8', light: '#a5b4fc', dark: '#6366f1' },
    sequence: 7,
    section: 'content-supply',
    route: '/agents/content-generation',
    disabled: true
  },
  {
    id: 'mlr-accelerator',
    name: 'Content Approval',
    icon: CheckCircle,
    description: 'MLR review',
    objective: 'Automated compliance and approval',
    color: { primary: '#34d399', light: '#6ee7b7', dark: '#10b981' },
    sequence: 8,
    section: 'content-supply',
    route: '/agents/mlr-accelerator'
  },
  {
    id: 'suggestions',
    name: 'Field Suggestions',
    icon: Target,
    description: 'HQ-designed triggers',
    objective: '7 trigger types with prioritization',
    color: { primary: '#fbbf24', light: '#fcd34d', dark: '#f59e0b' },
    sequence: 9,
    section: 'customer-orchestration',
    route: '/agents/suggestions'
  },
  {
    id: 'orchestration',
    name: 'Omni Orchestration',
    icon: Brain,
    description: 'Journey optimization',
    objective: 'AI-powered engagement sequences',
    color: { primary: '#f472b6', light: '#f9a8d4', dark: '#ec4899' },
    sequence: 10,
    section: 'customer-orchestration',
    route: '/agents/orchestration'
  },
  {
    id: 'content-hyperpersonalization',
    name: 'Content Hyperpersonalization',
    icon: Sparkles,
    description: 'AI-driven content personalization',
    objective: 'Hyper-personalized content delivery at scale',
    color: { primary: '#8b5cf6', light: '#a78bfa', dark: '#7c3aed' },
    sequence: 11,
    section: 'customer-orchestration',
    route: '/agents/content-hyperpersonalization'
  },
  {
    id: 'activation',
    name: 'Digital Activation',
    icon: Zap,
    description: 'Vendor integration',
    objective: 'Executes campaigns via partners',
    color: { primary: '#14b8a6', light: '#5eead4', dark: '#0d9488' },
    sequence: 12,
    section: 'omni-activation',
    route: '/agents/activation'
  },
  {
    id: 'copilot',
    name: 'Field Copilot',
    icon: HeadphonesIcon,
    description: 'Rep AI assistant',
    objective: 'Pre-call planning & coaching',
    color: { primary: '#66bb6a', light: '#81c784', dark: '#4caf50' },
    sequence: 13,
    section: 'omni-activation',
    route: '/agents/copilot',
    disabled: true
  },
  {
    id: 'measurement',
    name: 'Measurement & Insights',
    icon: BarChart3,
    description: 'Funnel analytics, OMEGA, and Optimization',
    objective: 'Marketing funnel effectiveness & customer progression analysis',
    color: { primary: '#f97316', light: '#fb923c', dark: '#ea580c' },
    sequence: 14,
    section: 'measurement',
    route: '/agents/measurement'
  }
];

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  agentRoute?: string;
  moduleRoute?: string;
  confidence?: number;
  reasoning?: string;
}

interface IntentDetectionResult {
  agent: any;
  module: any;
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
    agent: any;
    module: any;
    confidence: number;
    reasoning?: string;
  }[];
  detectionMethod?: 'ai' | 'pattern' | 'semantic' | 'fuzzy' | 'fallback';
  normalizedQuery?: string;
  geminiStatus?: {
    configured: boolean;
    connected: boolean;
  };
  intentType?: 'start' | 'output' | 'review' | 'specific';
  targetModule?: string;
  skipToResults?: boolean;
}

export default function OmniAgent() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: 'Hello! I\'m the Omni Agent, your intelligent orchestrator. I can point you to the right agentic workflow and outputs based on your question.\n\nTry asking:\n• "Help me identify the top customers for my brand"\n• "Show barrier analysis for high-value HCPs"\n• "What\'s the optimal budget allocation?"\n• "Review content approval summary"',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [activeRoute, setActiveRoute] = useState<string | null>(null);
  const [activeWorkflow, setActiveWorkflow] = useState<Workflow | null>(null);
  const [showCustomerPlanning, setShowCustomerPlanning] = useState(false);
  const [brandContext, setBrandContext] = useState<any>(null);
  const [currentIntent, setCurrentIntent] = useState<IntentDetectionResult | null>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Agent activation state
  const [agentStatus, setAgentStatus] = useState<Record<string, boolean>>(() => {
    const initialStatus: Record<string, boolean> = {};
    agents.forEach(agent => {
      // Default: Field Copilot and Content Generation are disabled, others enabled
      initialStatus[agent.id] = !agent.disabled;
    });
    return initialStatus;
  });

  const toggleAgentStatus = (agentId: string) => {
    setAgentStatus(prev => ({
      ...prev,
      [agentId]: !prev[agentId]
    }));
  };

  // Real-time intent detection as user types
  useEffect(() => {
    const detectIntent = async () => {
      if (input.length > 5) {
        setIsDetecting(true);
        try {
          const response = await fetch('/api/agents/omni/detect-intent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ query: input })
          });
          
          if (response.ok) {
            const result = await response.json();
            setCurrentIntent(result);
          }
        } catch (error) {
          console.error('Intent detection error:', error);
        } finally {
          setIsDetecting(false);
        }
      } else {
        setCurrentIntent(null);
      }
    };

    const debounceTimer = setTimeout(detectIntent, 500);
    return () => clearTimeout(debounceTimer);
  }, [input]);

  // Get suggestions as user types
  useEffect(() => {
    const getSuggestions = async () => {
      if (input.length > 2) {
        try {
          const response = await fetch(`/api/agents/omni/detect-intent?q=${encodeURIComponent(input)}`);
          if (response.ok) {
            const data = await response.json();
            setSuggestions(data.suggestions || []);
            setShowSuggestions(data.suggestions?.length > 0);
          }
        } catch (error) {
          console.error('Suggestion error:', error);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const debounceTimer = setTimeout(getSuggestions, 300);
    return () => clearTimeout(debounceTimer);
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsProcessing(true);
    setShowSuggestions(false);

    try {
      // Use AI-powered intent detection
      const response = await fetch('/api/agents/omni/detect-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: userMessage.content })
      });

      if (!response.ok) {
        throw new Error('Intent detection failed');
      }

      const intentResult: IntentDetectionResult = await response.json();
      
      console.log('Intent Detection Result:', {
        agent: intentResult.agent?.name,
        module: intentResult.module?.name,
        intentType: intentResult.intentType,
        skipToResults: intentResult.skipToResults,
        queryParams: intentResult.queryParams
      });
      
      // Check for workflow first (for backward compatibility) - but skip if we have an output intent
      const workflow = (intentResult.intentType !== 'output' && intentResult.intentType !== 'review') 
        ? (detectWorkflow(userMessage.content) || detectMLRWorkflow(userMessage.content))
        : null;
      
      if (workflow && workflow.id === 'customer-priority') {
        // Handle customer planning workflow
        const extractedContext = {
          therapeutic_area: intentResult.extractedContext?.brand || 'Oncology',
          brand_name: 'BrandX',
          objectives: ['Increase market share', 'Improve HCP engagement', 'Optimize resource allocation']
        };
        setBrandContext(extractedContext);
        setActiveWorkflow(workflow);
        
        const responseMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `Perfect! I understand you want to identify priority customers. I'll activate the Customer Planning Agent which will guide you through 5 comprehensive modules:\n\n1. **Persona Analysis** - Barrier inferencing\n2. **Performance Metrics** - Historical KPI analysis\n3. **Potential Prediction** - ML-based opportunity forecasting\n4. **Preference Mapping** - Channel and content affinity\n5. **Microsegmentation** - Strategic prioritization\n\nTransitioning to Customer Planning Workflow...`,
          timestamp: new Date(),
          confidence: 0.95
        };
        setMessages(prev => [...prev, responseMessage]);
        
        setTimeout(() => {
          router.push('/agents/customer?workflow=active');
        }, 1500);
      } else if (intentResult.agent) {
        // AI-detected intent with specific module
        let routeUrl = intentResult.suggestedRoute;
        
        // Add query parameters for module-specific navigation
        if (intentResult.module && intentResult.queryParams) {
          const params = new URLSearchParams(intentResult.queryParams);
          routeUrl = `${routeUrl}?${params.toString()}`;
        }
        
        // Add extracted context as query parameters
        if (intentResult.extractedContext) {
          const contextParams = new URLSearchParams();
          if (intentResult.extractedContext.brand) {
            contextParams.set('brand', intentResult.extractedContext.brand);
          }
          if (intentResult.extractedContext.timeframe) {
            contextParams.set('timeframe', intentResult.extractedContext.timeframe);
          }
          const separator = routeUrl.includes('?') ? '&' : '?';
          routeUrl = `${routeUrl}${separator}${contextParams.toString()}`;
        }
        
        const methodIndicator = intentResult.detectionMethod ? ` [${intentResult.detectionMethod}]` : '';
        
        // Customize message based on intent type
        let messageContent: string;
        if (intentResult.intentType === 'output' && intentResult.skipToResults) {
          messageContent = intentResult.module 
            ? `✅ I'll take you directly to the **${intentResult.module.name} outputs** in the **${intentResult.agent.name}**${methodIndicator}.\n\n${intentResult.reasoning}\n\nNavigating to the results view...`
            : `✅ I'm taking you to the **${intentResult.agent.name} outputs**${methodIndicator}.\n\n${intentResult.reasoning}\n\nLoading pre-computed results...`;
        } else if (intentResult.intentType === 'review') {
          messageContent = `✅ I'll show you the current **${intentResult.agent.name}** status${methodIndicator}.\n\n${intentResult.reasoning}\n\nNavigating to review mode...`;
        } else {
          messageContent = intentResult.module 
            ? `✅ I understand you want to access **${intentResult.module.name}** in the **${intentResult.agent.name}**${methodIndicator}.\n\n${intentResult.reasoning}\n\nNavigating to the specific module now...`
            : `✅ I'm routing you to the **${intentResult.agent.name}**${methodIndicator}.\n\n${intentResult.reasoning}\n\nPreparing the agent interface...`;
        }
        
        const responseMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: messageContent,
          timestamp: new Date(),
          agentRoute: intentResult.agent.id,
          moduleRoute: intentResult.module?.id,
          confidence: intentResult.confidence,
          reasoning: intentResult.reasoning
        };
        
        setMessages(prev => [...prev, responseMessage]);
        setActiveRoute(intentResult.agent.id);
        
        // Navigate with module-specific parameters
        setTimeout(() => {
          router.push(routeUrl);
        }, 1500);
      } else {
        // No clear intent detected - provide helpful guidance
        const geminiNote = intentResult.geminiStatus && !intentResult.geminiStatus.configured 
          ? '\n\n⚠️ **Note**: Gemini API is not configured. Using pattern matching fallback.'
          : '';
        
        const responseMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: `I couldn't find a clear match for your query. ${intentResult.reasoning || ''}\n\nTry being more specific with pharmaceutical terms:\n\n• "Identify top customers" → Customer Planning\n• "Budget allocation for channels" → Engagement Planning\n• "Content approval status" → Content Approval\n• "Customer journey optimization" → Orchestration${geminiNote}`,
          timestamp: new Date(),
          confidence: intentResult.confidence || 0.2
        };
        setMessages(prev => [...prev, responseMessage]);
      }
    } catch (error) {
      console.error('Processing error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: 'I encountered an error while processing your request. Please try again or rephrase your query.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsProcessing(false);
      setCurrentIntent(null);
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return '#10B981';
    if (confidence >= 0.5) return '#F59E0B';
    return '#EF4444';
  };

  const getConfidenceLabel = (confidence: number) => {
    if (confidence >= 0.8) return 'High Confidence';
    if (confidence >= 0.5) return 'Medium Confidence';
    return 'Low Confidence';
  };

  return (
    <DarkThemeWrapper>
    <div className="min-h-screen relative overflow-hidden"
      style={{ 
        background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
      }}>
      
      {/* Ambient background effects */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-200 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>
      
      {/* Agent Header */}
      <AgentHeader agentName="Omni Agent" agentIcon={Sparkles} agentColor="#6366f1" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8">
        
        {/* Active Workflow Display for other workflows */}
        {activeWorkflow && activeWorkflow.id !== 'customer-priority' && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <WorkflowVisualization 
              workflow={activeWorkflow}
              onStepClick={(step, index) => {
                const updated = executeWorkflowStep(activeWorkflow, index);
                setActiveWorkflow(updated);
              }}
            />
          </motion.div>
        )}
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chat Interface */}
          <div className="lg:col-span-2">
            <div className="rounded-xl overflow-hidden"
              style={{ ...getGlassStyles() }}>
              
              {/* Messages */}
              <div className="h-[600px] overflow-y-auto p-6 space-y-4">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}
                  >
                    {message.role === 'assistant' && (
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ 
                          background: 'linear-gradient(135deg, #6B46C1, #9F7AEA)'
                        }}>
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    
                    <div className={`max-w-[80%] ${message.role === 'user' ? 'order-first' : ''}`}>
                      <div className="rounded-lg p-4"
                        style={{
                          backgroundColor: message.role === 'user' 
                            ? 'rgba(107, 70, 193, 0.8)' 
                            : appleTheme.colors.background.secondary,
                          color: appleTheme.colors.text.primary,
                          backdropFilter: 'blur(10px)'
                        }}>
                        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                        
                        {message.confidence !== undefined && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="mt-3 flex items-center gap-3"
                          >
                            <div className="flex items-center gap-2">
                              <div 
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: getConfidenceColor(message.confidence) }}
                              />
                              <span className="text-xs font-medium" 
                                style={{ color: getConfidenceColor(message.confidence) }}>
                                {getConfidenceLabel(message.confidence)}
                              </span>
                            </div>
                            {message.agentRoute && (
                              <>
                                <ArrowRight size={14} />
                                <span className="text-xs">
                                  {message.moduleRoute 
                                    ? `${agentMappings.find(a => a.id === message.agentRoute)?.name} → ${message.moduleRoute}`
                                    : agentMappings.find(a => a.id === message.agentRoute)?.name}
                                </span>
                              </>
                            )}
                          </motion.div>
                        )}
                      </div>
                      <p className="text-xs mt-1 px-2" style={{ color: appleTheme.colors.text.muted }}>
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
                
                {isProcessing && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center"
                      style={{ 
                        background: 'linear-gradient(135deg, #6B46C1, #9F7AEA)'
                      }}>
                      <Loader2 className="w-5 h-5 text-white animate-spin" />
                    </div>
                    <div className="rounded-lg p-4" 
                      style={{ 
                        backgroundColor: appleTheme.colors.background.secondary,
                        backdropFilter: 'blur(10px)'
                      }}>
                      <p className="text-sm" style={{ color: appleTheme.colors.text.muted }}>
                        Analyzing your request and identifying the right workflow...
                      </p>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Intent Detection Display */}
              <AnimatePresence>
                {currentIntent && !isProcessing && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t border-b overflow-hidden"
                    style={{ borderColor: appleTheme.colors.border.light }}
                  >
                    <div className="p-3" style={{ background: 'linear-gradient(to right, rgba(107, 70, 193, 0.1), rgba(159, 122, 234, 0.1))' }}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Zap size={16} className="text-purple-600" />
                          <span className="text-xs font-medium" style={{ color: appleTheme.colors.text.secondary }}>
                            Workflow Detection
                          </span>
                          {currentIntent.agent && (
                            <div className="flex items-center gap-2">
                              <ArrowRight size={14} className="text-gray-400" />
                              <span className="text-xs px-2 py-1 rounded-full"
                                style={{ 
                                  backgroundColor: currentIntent.agent.color?.primary + '20',
                                  color: currentIntent.agent.color?.primary
                                }}>
                                {currentIntent.agent.name}
                              </span>
                              {currentIntent.module && (
                                <>
                                  <ArrowRight size={14} className="text-gray-400" />
                                  <span className="text-xs px-2 py-1 rounded-full" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: appleTheme.colors.text.secondary }}>
                                    {currentIntent.module.name}
                                  </span>
                                </>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-2 h-2 rounded-full animate-pulse"
                            style={{ backgroundColor: getConfidenceColor(currentIntent.confidence) }}
                          />
                          <span className="text-xs" style={{ color: getConfidenceColor(currentIntent.confidence) }}>
                            {Math.round(currentIntent.confidence * 100)}% confident
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Input with Suggestions */}
              <div className="relative">
                {/* Suggestions Dropdown */}
                <AnimatePresence>
                  {showSuggestions && suggestions.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute bottom-full left-0 right-0 mb-2 rounded-lg shadow-lg border"
                      style={{ 
                        ...getGlassStyles(),
                        borderColor: appleTheme.colors.border.light
                      }}
                    >
                      <div className="p-2">
                        <p className="text-xs px-2 pb-1" style={{ color: appleTheme.colors.text.muted }}>Suggestions:</p>
                        {suggestions.map((suggestion, index) => (
                          <button
                            key={index}
                            onClick={() => {
                              setInput(suggestion);
                              setShowSuggestions(false);
                            }}
                            className="w-full text-left px-3 py-2 text-sm rounded transition-colors"
                            style={{ 
                              color: appleTheme.colors.text.secondary
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            {suggestion}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="border-t p-4" style={{ borderColor: appleTheme.colors.border.light }}>
                  <div className="flex gap-3">
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        placeholder="Ask about any agent or module... (e.g., 'review content approval summary')"
                        className="w-full px-4 py-3 rounded-lg border transition-all focus:outline-none focus:ring-2 focus:ring-purple-500"
                        style={{
                          borderColor: appleTheme.colors.border.light,
                          backgroundColor: appleTheme.colors.background.secondary,
                          color: appleTheme.colors.text.primary,
                          backdropFilter: 'blur(10px)'
                        }}
                      />
                      {isDetecting && (
                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                          <Loader2 size={16} className="animate-spin text-purple-500" />
                        </div>
                      )}
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={handleSend}
                      disabled={!input.trim() || isProcessing}
                      className="px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 disabled:opacity-50"
                      style={{
                        background: 'linear-gradient(135deg, #6B46C1, #9F7AEA)',
                        color: 'white'
                      }}
                    >
                      <Send size={18} />
                      Send
                    </motion.button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Agent Routes and Examples */}
          <div className="space-y-6">
            {/* AI Capabilities */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-xl p-6 border"
              style={{ 
                ...getGlassStyles(),
                background: 'linear-gradient(135deg, rgba(107, 70, 193, 0.1), rgba(159, 122, 234, 0.1))',
                borderColor: 'rgba(159, 122, 234, 0.3)'
              }}
            >
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-5 h-5 text-purple-400" />
                <h3 className="text-lg font-bold" style={{ color: appleTheme.colors.text.primary }}>
                  Orchestration Capabilities
                </h3>
              </div>
              <div className="space-y-3">
                <div className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5" />
                  <p className="text-xs" style={{ color: appleTheme.colors.text.secondary }}>
                    Natural language understanding to route to agentic workflows
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5" />
                  <p className="text-xs" style={{ color: appleTheme.colors.text.secondary }}>
                    Direct navigation to specific modules within agents
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5" />
                  <p className="text-xs" style={{ color: appleTheme.colors.text.secondary }}>
                    Context extraction (brands, timeframes, metrics)
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle size={16} className="text-green-500 mt-0.5" />
                  <p className="text-xs" style={{ color: appleTheme.colors.text.secondary }}>
                    Real-time workflow detection with confidence scoring
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Workflow Sequence */}
            <div className="rounded-xl p-6"
              style={{ ...getGlassStyles() }}>
              <h3 className="text-lg font-bold mb-4" style={{ color: appleTheme.colors.text.primary }}>
                Agent Workflow Sequence
              </h3>
              
              <div className="space-y-4">
                {/* Workflow Flow Visualization */}
                <div className="flex flex-wrap items-center gap-2 mb-4">
                  {agents.slice(0, 6).map((agent, index) => (
                    <div key={agent.id} className="flex items-center">
                      <div 
                        className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{ 
                          backgroundColor: agentStatus[agent.id] ? agent.color.primary : '#6b7280',
                          color: 'white'
                        }}
                      >
                        {agent.sequence}
                      </div>
                      {index < 5 && (
                        <ArrowRight size={12} className="text-gray-500 mx-1" />
                      )}
                    </div>
                  ))}
                </div>
                
                <div className="text-xs text-gray-400 mb-4">
                  Data Foundation → Customer Strategy → Content Hub → Orchestration → Activation → Measurement
                </div>
              </div>
            </div>

            {/* Available Agents */}
            <div className="rounded-xl p-6"
              style={{ ...getGlassStyles() }}>
              <h3 className="text-lg font-bold mb-4" style={{ color: appleTheme.colors.text.primary }}>
                Available Agents
              </h3>
              
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {agents.map((agent) => {
                  const isActive = agentStatus[agent.id];
                  const isRouteActive = activeRoute === agent.id;
                  
                  return (
                    <motion.div
                      key={agent.id}
                      animate={{
                        scale: isRouteActive ? 1.05 : 1,
                        opacity: isRouteActive ? 1 : (activeRoute && !isRouteActive ? 0.5 : 1)
                      }}
                      className="rounded-lg p-3 border transition-all"
                      style={{
                        borderColor: isRouteActive 
                          ? agent.color.primary 
                          : appleTheme.colors.border.light,
                        backgroundColor: isRouteActive 
                          ? `${agent.color.primary}20` 
                          : 'transparent',
                        opacity: !isActive ? 0.6 : 1
                      }}
                    >
                      <div className="flex items-center gap-3">
                        {/* Activation Toggle */}
                        <button
                          onClick={() => toggleAgentStatus(agent.id)}
                          className="flex items-center justify-center w-6 h-6 rounded-full transition-all"
                          style={{
                            backgroundColor: isActive ? agent.color.primary : '#6b7280'
                          }}
                        >
                          {isActive ? (
                            <Power className="w-3 h-3 text-white" />
                          ) : (
                            <PowerOff className="w-3 h-3 text-white" />
                          )}
                        </button>
                        
                        {/* Agent Link */}
                        {isActive ? (
                          <Link href={agent.route || `/agents/${agent.id}`} className="flex-1">
                            <div className="flex items-center gap-3 cursor-pointer">
                              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                                style={{ 
                                  background: `linear-gradient(135deg, ${agent.color.primary}, ${agent.color.dark})`
                                }}>
                                <agent.icon className="w-4 h-4 text-white" />
                              </div>
                              <div className="flex-1">
                                <p className="font-medium text-sm" style={{ color: appleTheme.colors.text.primary }}>
                                  {agent.name}
                                </p>
                                <p className="text-xs" style={{ color: appleTheme.colors.text.muted }}>
                                  {agent.description} • Stage {agent.sequence}
                                </p>
                              </div>
                              {isRouteActive && (
                                <motion.div
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                >
                                  <Loader2 size={16} style={{ color: agent.color.primary }} />
                                </motion.div>
                              )}
                            </div>
                          </Link>
                        ) : (
                          <div className="flex-1 flex items-center gap-3 opacity-50">
                            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-gray-600">
                              <agent.icon className="w-4 h-4 text-gray-300" />
                            </div>
                            <div className="flex-1">
                              <p className="font-medium text-sm text-gray-500">
                                {agent.name}
                              </p>
                              <p className="text-xs text-gray-600">
                                {agent.description} • Stage {agent.sequence} • Deactivated
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Smart Query Examples */}
            <div className="rounded-xl p-6"
              style={{ ...getGlassStyles() }}>
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare size={18} style={{ color: '#9F7AEA' }} />
                <h3 className="text-lg font-bold" style={{ color: appleTheme.colors.text.primary }}>
                  Smart Query Examples
                </h3>
              </div>
              
              <div className="space-y-2">
                {[
                  { query: "Review the latest content approval summary", icon: <Target size={14} /> },
                  { query: "Show barrier analysis for high-value HCPs", icon: <TrendingUp size={14} /> },
                  { query: "What's the ROI for email channel in Q2?", icon: <TrendingUp size={14} /> },
                  { query: "Generate next best actions for champions", icon: <Zap size={14} /> },
                  { query: "Check field suggestion performance dashboard", icon: <Target size={14} /> },
                  { query: "Prepare pre-call plan for Dr. Smith", icon: <MessageSquare size={14} /> }
                ].map((item, index) => (
                  <motion.button
                    key={index}
                    whileHover={{ x: 5 }}
                    onClick={() => setInput(item.query)}
                    className="w-full text-left px-3 py-2 rounded-lg text-sm transition-all flex items-center gap-2 group"
                    style={{
                      backgroundColor: 'rgba(159, 122, 234, 0.1)',
                      color: appleTheme.colors.text.secondary,
                      border: '1px solid transparent'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(159, 122, 234, 0.2)';
                      e.currentTarget.style.borderColor = 'rgba(159, 122, 234, 0.3)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'rgba(159, 122, 234, 0.1)';
                      e.currentTarget.style.borderColor = 'transparent';
                    }}
                  >
                    <span className="text-purple-500 group-hover:text-purple-600">{item.icon}</span>
                    <span className="flex-1">{item.query}</span>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </DarkThemeWrapper>
  );
}