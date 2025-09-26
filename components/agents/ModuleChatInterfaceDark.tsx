'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, Sparkles } from 'lucide-react';
import { appleTheme } from '@/components/design-system/AppleTheme';
import { AppleButton } from '@/components/design-system/AppleButton';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';
import { BarChart, Bar, PieChart as RePieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAgenticState } from '@/lib/contexts/AgenticStateContext';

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
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#374151', fontWeight: '500' }} />
                <YAxis tick={{ fontSize: 10, fill: '#374151', fontWeight: '500' }} />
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
  onAnalysisUpdate?: (update: any) => void; // Callback for analysis updates with visualizations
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
  onAnalysisUpdate,
  sessionId 
}: ModuleChatInterfaceDarkProps) {
  // Always call the hook (it's imported, so it's always defined)
  const agenticState = useAgenticState();
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: (moduleId === 'field-suggestions' || moduleId === 'suggestions' || moduleId === 'feedback' || moduleId === 'configuration')
        ? `Welcome. I'm FieldScribe AI, your field enablement partner. I'm ready to help you analyze performance, identify opportunities, and strategize your next move. What's our focus today?`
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
        "Add oral vs. injectable preference as a new barrier",
        "Increase formulary barrier weight by 30% and rerun",
        "Add telehealth adoption barrier for PCPs"
      ],
      performance: [
        "Which KPIs are driving the segmentation?",
        "Add adherence score to the analysis",
        "Remove patient retention from KPIs"
      ],
      potential: [
        "Focus more on depth opportunities (increase to 80%)",
        "Show only high-confidence predictions (>85%)",
        "Disable competitive intelligence features"
      ],
      preference: [
        "Set high affinity threshold to 80% for channels",
        "Apply digital-first strategy",
        "Show HCPs with low email engagement"
      ],
      microsegmentation: [
        "Increase persona weight to 40% and rerun analysis",
        "Compare Growth vs Efficiency ROI",
        "Adjust weights: 30% persona, 30% performance, 20% potential, 20% preference"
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
      attribution: [
        "What is the impact of detailing for champions?",
        "What are the sales in absence of promotion?",
        "Show ROI comparison across all channels"
      ],
      response: [
        "Show response curves by channel",
        "What is the optimal spend level for samples?",
        "Compare channel saturation points"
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

    // Check for budget optimization specific queries with custom handler
    if (moduleId === 'budgetOptimization' && workflowContext?.handleBudgetOptimizationChat) {
      try {
        const response = workflowContext.handleBudgetOptimizationChat(query);
        
        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.message,
          timestamp: new Date(),
        };

        setMessages(prev => [...prev, botMessage]);
        setIsTyping(false);
        
        // If successful update, trigger parameter update to refresh the UI
        if (response.type === 'success') {
          onParameterUpdate({ 
            type: 'budget_update',
            query,
            updatedData: workflowContext.mROIData
          });
        }
        
        return;
      } catch (error) {
        console.error('Custom budget handler error:', error);
        // Fall through to regular API call if custom handler fails
      }
    }

    try {
      // Prepare context data for the API
      const contextData = {
        moduleId,
        moduleName,
        moduleResults,
        barriers: PHARMA_BARRIERS,
        workflowContext
      };

      // Helper function to determine agent ID from module - comprehensive mapping
      const getAgentId = (modId: string): string => {
        // Customer Planning Agent modules
        if (['persona', 'performance', 'potential', 'preference', 'microsegmentation', 'customer-planning'].includes(modId)) {
          return 'customer';
        }
        // Engagement Planning Agent modules
        if (['budget', 'channel', 'roi', 'engagement-planning', 'allocation', 'optimization'].includes(modId)) {
          return 'engagement';
        }
        // Content Planning Agent modules
        if (['content', 'gap', 'planning', 'content-planning', 'inventory', 'review'].includes(modId)) {
          return 'content-planning';
        }
        // Content Generation Agent modules
        if (['generation', 'blueprint', 'variants', 'content-generation', 'derivatives'].includes(modId)) {
          return 'content-generation';
        }
        // MLR Accelerator modules
        if (['mlr', 'guidelines', 'engine', 'assets', 'library', 'mlr-accelerator', 'approval'].includes(modId)) {
          return 'mlr-accelerator';
        }
        // Orchestration Agent modules
        if (['orchestration', 'training', 'nba', 'journey', 'ai-orchestration', 'sequences'].includes(modId)) {
          return 'orchestration';
        }
        // Digital Activation Agent modules
        if (['activation', 'digital-activation', 'salesforce', 'integration', 'execution'].includes(modId)) {
          return 'activation';
        }
        // Field Suggestions Agent modules (ZAIDYN) - uses separate endpoint
        if (['field-suggestions', 'suggestions', 'feedback', 'configuration'].includes(modId)) {
          return 'field-suggestions';
        }
        // Field Copilot Agent modules
        if (['copilot', 'field-copilot', 'pre-call', 'coaching', 'territory'].includes(modId)) {
          return 'copilot';
        }
        // Omni Agent (master orchestrator)
        if (['omni', 'master', 'orchestrator'].includes(modId)) {
          return 'omni';
        }
        
        // Default to customer if module not recognized
        console.warn(`Unknown module ID: ${modId}, defaulting to customer agent`);
        return 'customer';
      };
      
      // Use field-suggestions specific endpoint for field suggestions modules
      const isFieldSuggestionsModule = ['field-suggestions', 'suggestions', 'feedback', 'configuration'].includes(moduleId);
      const apiEndpoint = isFieldSuggestionsModule 
        ? '/api/agents/chat/field-suggestions'
        : '/api/agents/gemini-contextual-chat';
      
      // Prepare request body based on module type
      const requestBody = isFieldSuggestionsModule ? {
        message: query,
        conversationHistory: messages.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.content }]
        })),
        contextData: {
          suggestions: workflowContext?.suggestions || [],
          brandObjectives: workflowContext?.brandObjectives || [],
          feedbackInfo: workflowContext?.feedbackInfo || '',
          reportingInfo: workflowContext?.reportingInfo || '',
          performanceData: workflowContext?.performanceData || '',
          moduleResults: moduleResults
        }
      } : {
        query: query,
        agentId: getAgentId(moduleId),
        moduleId: moduleId,
        sessionId: sessionId || workflowContext?.workflowId || 'demo-session',
        contextData,
        stream: false
      };
      
      // Log the request being sent to Gemini
      console.log('[CLIENT] Sending query to Gemini:', {
        query: query,
        moduleId: moduleId,
        currentSegments: contextData?.moduleResults?.segments?.map((s: any) => ({
          name: s.name,
          count: s.count,
          percentage: ((s.count / (contextData?.moduleResults?.totalHCPs || 2847)) * 100).toFixed(1) + '%'
        })),
        currentKPIs: contextData?.moduleResults?.selectedKPIs?.filter((k: any) => k.enabled).map((k: any) => k.name),
        totalHCPs: contextData?.moduleResults?.totalHCPs
      });
      
      // Call the API endpoint
      const response = await fetch(apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error('API request failed');
      }

      const data = await response.json();
      
      // Log the response from Gemini
      console.log('[CLIENT] Received response from Gemini:', {
        hasExecutionResult: !!data.executionResult,
        hasAnalysisUpdate: !!data.executionResult?.analysisUpdate,
        hasSegmentData: !!data.executionResult?.newSegments,
        modifications: data.executionResult?.modifications,
        newSegments: data.executionResult?.newSegments?.map((s: any) => ({
          name: s.name,
          count: s.count,
          percentage: ((s.count / (data.executionResult?.totalHCPs || 2847)) * 100).toFixed(1) + '%'
        }))
      });
      
      // Handle analysis updates with visualizations
      if (data.executionResult?.analysisUpdate && onAnalysisUpdate) {
        console.log('Received analysis update with visualizations:', data.executionResult.analysisUpdate);
        // Pass the rich update to parent for rendering
        onAnalysisUpdate(data.executionResult.analysisUpdate);
      }
      
      // Handle modifications from Gemini's agentic capabilities
      if (data.modifications) {
        try {
          console.log('Gemini suggested modifications:', data.modifications);
          
          // Special handling for barrier additions to update client-side immediately
          if (data.modifications.intent === 'add_barrier' && data.executionResult?.barrierAdded) {
            // Add visual feedback that barrier was added
            const barrierAddedMessage = `✅ New barrier added: ${data.executionResult.barrierAdded.name} (${data.executionResult.barrierAdded.affectedHCPs} HCPs affected)`;
            setMessages(prev => [...prev, {
              id: Date.now().toString() + '-barrier-added',
              role: 'assistant' as const,
              content: barrierAddedMessage,
              timestamp: new Date()
            }]);
            
            // Get current module results or use default structure with standard barriers
            const currentResults = moduleResults || {
              total_hcps: 2847,
              total_barrier_instances: 6241,
              avg_barriers_per_hcp: 2.2,
              barriers_identified: [
                { barrier: 'Formulary Access Limitations', count: 1823, unique_hcps: 1823, percentage: 64 },
                { barrier: 'Challenges in Finding Specialty Referral Pathways', count: 1542, unique_hcps: 1542, percentage: 54 },
                { barrier: 'Prior Authorization & Coverage Challenges', count: 1289, unique_hcps: 1289, percentage: 45 },
                { barrier: 'Complex Side Effect Management Requirements', count: 897, unique_hcps: 897, percentage: 31 },
                { barrier: 'New Diagnostic Test Adoption Barriers', count: 690, unique_hcps: 690, percentage: 24 }
              ]
            };
            
            // Create new barrier entry for the visualization
            const newBarrier = {
              barrier: data.executionResult.barrierAdded.name,
              count: data.executionResult.barrierAdded.affectedHCPs || 677,
              unique_hcps: data.executionResult.barrierAdded.affectedHCPs || 677,
              percentage: Math.round(((data.executionResult.barrierAdded.affectedHCPs || 677) / 2847) * 100),
              source: 'gemini' // Mark as AI-added
            };
            
            // Update the module results with the new barrier
            const updatedResults = {
              ...currentResults,
              barriers_identified: [...(currentResults.barriers_identified || []), newBarrier].sort(
                (a, b) => b.percentage - a.percentage // Sort by percentage descending
              ),
              total_barrier_instances: (currentResults.total_barrier_instances || 6241) + (data.executionResult.barrierAdded.affectedHCPs || 677),
              // Recalculate average and format to 1 decimal place
              avg_barriers_per_hcp: (((currentResults.total_barrier_instances || 6241) + (data.executionResult.barrierAdded.affectedHCPs || 677)) / 2847).toFixed(1)
            };
            
            // Force update by calling onRerunRequest
            if (typeof onRerunRequest === 'function') {
              // Immediate update with client-side data
              onRerunRequest({
                moduleId,
                modifications: data.modifications,
                analysisData: updatedResults,
                sessionId: sessionId || workflowContext?.workflowId || 'demo-session',
                skipServerRefresh: true // Indicate this is a client-side update
              });
              
              // Note: Server refresh removed to prevent overwriting client-side updates
              // The barrier has been added successfully on the client side and will persist
              // If server sync is needed, it should be done manually or on page refresh
              console.log('[CLIENT] Barrier added successfully, client state updated');
            } else {
              console.error('[CLIENT] onRerunRequest is not defined or not a function');
            }
          }
        } catch (error) {
          console.error('[CLIENT] Error handling barrier addition:', error);
          setMessages(prev => [...prev, {
            id: Date.now().toString() + '-error',
            role: 'assistant' as const,
            content: '⚠️ Error updating visualization. Please refresh the page.',
            timestamp: new Date()
          }]);
        }
        
        // Update agentic state if available
        if (agenticState && data.executionResult?.success) {
          // Apply the modification to global state
          agenticState.applyModification({
            type: data.modifications.intent === 'add_barrier' ? 'barrier_added' : 
                  data.modifications.intent === 'adjust_parameters' ? 'parameter_updated' : 
                  'threshold_modified',
            timestamp: new Date(),
            data: data.modifications.barrier || data.modifications.parameters || data.modifications.thresholds,
            impact: {
              affectedHCPs: data.executionResult.affectedHCPs,
              opportunityChange: data.executionResult.opportunityChange,
              segmentShifts: data.executionResult.segmentShifts
            }
          });
          
          // Apply visualization updates to state
          if (data.visualizationUpdates) {
            data.visualizationUpdates.updates?.forEach((update: any) => {
              agenticState.applyVisualizationUpdate(update);
            });
          }
        }
        
        // Show modification execution status
        if (data.executionResult?.success) {
          const modMessage = `✅ Applied: ${data.modifications.intent}. ${data.executionResult.affectedHCPs || 0} HCPs affected.`;
          setMessages(prev => [...prev, {
            id: Date.now().toString() + '-mod',
            role: 'assistant',
            content: modMessage,
            timestamp: new Date()
          }]);
        }
        
        // Trigger visualization updates
        if (data.visualizationUpdates && onVisualizationRequest) {
          onVisualizationRequest('update', data.visualizationUpdates);
        }
        
        // Trigger rerun with the new analysis data if modifications require it
        // Note: Skip this if we already handled the barrier update above to prevent duplicate calls
        if (onRerunRequest && data.executionResult?.analysis && data.modifications?.intent !== 'add_barrier') {
          onRerunRequest({
            moduleId,
            modifications: data.modifications,
            analysisData: data.executionResult.analysis,
            sessionId: sessionId || 'demo-session'
          });
        } else if (onRerunRequest && data.modifications?.intent !== 'add_barrier') {
          // Only call if not already handled by barrier addition logic
          onRerunRequest({
            moduleId,
            modifications: data.modifications,
            sessionId: sessionId || 'demo-session'
          });
        }
        
        // Update parameters with execution result and visualization updates
        onParameterUpdate({
          modified: true,
          timestamp: new Date(),
          modifications: data.modifications,
          executionResult: data.executionResult,
          visualizationUpdates: data.visualizationUpdates
        });
      }
      
      // Check if re-analysis is required (backward compatibility)
      if (data.requiresReanalysis && onRerunRequest) {
        onRerunRequest(data.configChanges || {});
      }
      
      // Check if new visualization is requested (backward compatibility)
      if (data.visualizationType && onVisualizationRequest) {
        onVisualizationRequest(data.visualizationType, data.visualizationData);
      }
      
      // Process the response - now with Gemini's contextual understanding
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
    <div className="flex flex-col h-full overflow-hidden">
      {/* Messages Area */}
      <div className="flex-1 min-h-0 overflow-y-auto space-y-3 p-3">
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
                className={`max-w-[80%] px-4 py-2 rounded-xl break-words ${
                  message.role === 'user' ? 'ml-auto' : ''
                }`}
                style={{
                  background: message.role === 'user' 
                    ? 'linear-gradient(135deg, #6B46C1, #9F7AEA)'
                    : appleTheme.colors.background.glass,
                  backdropFilter: message.role === 'assistant' ? 'blur(10px)' : 'none',
                  border: message.role === 'assistant' ? `1px solid ${appleTheme.colors.border.light}` : 'none',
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
                        wordBreak: 'break-word',
                        overflowWrap: 'break-word',
                        whiteSpace: 'pre-wrap',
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
                    border: `1px solid ${appleTheme.colors.border.light}`,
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
                  border: `1px solid ${appleTheme.colors.border.light}`,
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
      <div className="p-3 border-t" style={{ borderColor: appleTheme.colors.border.light }}>
        {/* Suggested Questions */}
        {sampleQuestions.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {sampleQuestions.slice(0, 3).map((question, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setInput(question);
                  // Auto-send for certain questions
                  if (question.includes('Show') || question.includes('What')) {
                    setTimeout(() => {
                      setInput(question);
                      handleSend();
                    }, 100);
                  }
                }}
                className="px-3 py-1.5 text-xs rounded-full transition-all"
                style={{
                  border: `1px solid ${appleTheme.colors.border.light}`,
                  backgroundColor: appleTheme.colors.background.tertiary,
                  color: appleTheme.colors.text.secondary
                }}
              >
                {question}
              </motion.button>
            ))}
          </div>
        )}
        
        <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question or request changes..."
            className="flex-1 px-4 py-2 rounded-lg text-sm"
            style={{
              background: appleTheme.colors.background.secondary,
              border: `1px solid ${appleTheme.colors.border.light}`,
              color: appleTheme.colors.text.primary,
              outline: 'none',
            }}
            onFocus={(e) => {
              e.currentTarget.style.border = `1px solid ${appleTheme.colors.border.medium}`;
              e.currentTarget.style.boxShadow = `0 0 0 3px rgba(107, 70, 193, 0.1)`;
            }}
            onBlur={(e) => {
              e.currentTarget.style.border = `1px solid ${appleTheme.colors.border.light}`;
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