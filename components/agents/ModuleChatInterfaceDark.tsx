'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { appleTheme } from '@/components/design-system/AppleTheme';
import { AppleButton } from '@/components/design-system/AppleButton';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface ModuleChatInterfaceDarkProps {
  moduleId: string;
  moduleName: string;
  onParameterUpdate: (params: any) => void;
}

export function ModuleChatInterfaceDark({ 
  moduleId, 
  moduleName, 
  onParameterUpdate 
}: ModuleChatInterfaceDarkProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Hello! I'm here to help you with the ${moduleName} module. You can ask me questions or request adjustments to the analysis parameters.`,
      timestamp: new Date(),
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Simulate AI response
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getModuleResponse(moduleId, input),
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 1500);
  };

  const getModuleResponse = (module: string, query: string): string => {
    const responses: Record<string, string[]> = {
      persona: [
        "I've analyzed the barrier distribution across your HCP population. The most prevalent barrier is formulary restrictions affecting 38% of HCPs.",
        "Based on the current data, I recommend focusing on HCPs with referral pathway barriers as they show the highest conversion potential.",
        "The persona analysis has identified 5 distinct behavioral patterns. Would you like to adjust the clustering parameters?",
      ],
      performance: [
        "Historical performance shows a 23% increase in prescriptions over the past quarter.",
        "The top quintile of HCPs accounts for 67% of total prescription volume.",
        "I've identified 142 HCPs showing declining trends that may need intervention.",
      ],
      potential: [
        "The predictive model shows 423 HCPs with high growth potential.",
        "Depth opportunity analysis reveals $28M in untapped potential.",
        "Breadth expansion could add 312 new prescribers in the next quarter.",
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
                <p style={{ 
                  color: message.role === 'user' ? '#fff' : appleTheme.colors.text.primary,
                  fontSize: '13px',
                  lineHeight: '1.5',
                }}>
                  {message.content}
                </p>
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