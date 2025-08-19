'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, TrendingUp, FileCheck, Brain, Lightbulb, HeadphonesIcon,
  Zap, Activity, Sparkles, ArrowUpRight, FileText, PenTool
} from 'lucide-react';
import Link from 'next/link';
import { darkTheme } from '@/lib/design-system/dark-theme';
import { useUserMode } from '@/lib/contexts/UserModeContext';
import { useAgentData } from '@/lib/contexts/AgentDataContext';

// All 9 agents in a 3x3 grid
const agents = [
  // Row 1 - Planning
  {
    id: 'customer',
    name: 'Customer Planning',
    icon: Users,
    description: '5-module microsegmentation',
    color: darkTheme.agents.customer,
    sequence: 1,
  },
  {
    id: 'engagement',
    name: 'Engagement Planning',
    icon: TrendingUp,
    description: 'Budget optimization',
    color: darkTheme.agents.budget,
    sequence: 2,
  },
  {
    id: 'content-planning',
    name: 'Content Planning',
    icon: FileText,
    description: 'Gap analysis & inventory',
    color: { primary: '#A78BFA', light: '#C4B5FD', dark: '#8B5CF6' },
    sequence: 3,
  },
  // Row 2 - Content & Orchestration
  {
    id: 'content-generation',
    name: 'Content Generation',
    icon: PenTool,
    description: 'Asset creation',
    color: { primary: '#818CF8', light: '#A5B4FC', dark: '#6366F1' },
    sequence: 4,
  },
  {
    id: 'mlr-accelerator',
    name: 'MLR Accelerator',
    icon: FileCheck,
    description: 'Accelerated review & approval',
    color: { primary: '#34D399', light: '#6EE7B7', dark: '#10B981' },
    sequence: 5,
  },
  {
    id: 'orchestration',
    name: 'AI Orchestration',
    icon: Brain,
    description: 'Journey optimization',
    color: darkTheme.agents.orchestration,
    sequence: 6,
  },
  // Row 3 - Activation & Field
  {
    id: 'activation',
    name: 'Digital Activation',
    icon: Zap,
    description: 'Vendor integration',
    color: { primary: '#5EEAD4', light: '#99F6E4', dark: '#14B8A6' },
    sequence: 7,
  },
  {
    id: 'suggestions',
    name: 'Field Suggestions',
    icon: Lightbulb,
    description: 'HQ-designed triggers',
    color: { primary: '#FBBf24', light: '#FDE047', dark: '#F59E0B' },
    sequence: 8,
  },
  {
    id: 'copilot',
    name: 'Field Copilot',
    icon: HeadphonesIcon,
    description: 'Rep AI assistant',
    color: darkTheme.agents.copilot,
    sequence: 9,
  },
];

export function FlowVisualizationCompact() {
  const [activeAgent, setActiveAgent] = useState<string | null>(null);
  const [flowStep, setFlowStep] = useState(0);
  const { isAgentEnabled } = useUserMode();

  // Sequential flow animation
  useEffect(() => {
    const flowInterval = setInterval(() => {
      const nextStep = (flowStep + 1) % agents.length;
      setFlowStep(nextStep);
      setActiveAgent(agents[nextStep]?.id || null);
    }, 3000);

    return () => clearInterval(flowInterval);
  }, [flowStep]);

  return (
    <div className="min-h-screen p-6" style={{ backgroundColor: darkTheme.neutral.white }}>
      <div className="max-w-[1400px] mx-auto">
        {/* Professional Title */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-bold mb-2"
            style={{ 
              color: darkTheme.neutral.charcoal,
              fontFamily: 'var(--font-space-grotesk)',
              letterSpacing: '0.02em'
            }}>
            CX AgentVerse
          </h1>
          <p className="text-lg" 
            style={{ 
              color: darkTheme.neutral.darkGray,
              fontFamily: 'var(--font-inter)'
            }}>
            Intelligent Agent Orchestration Platform
          </p>
        </motion.div>

        {/* Omni Agent - Compact Horizontal Card */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-6"
        >
          <Link href="/agents/omni">
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="relative rounded-xl p-4 border cursor-pointer transition-all"
              style={{
                backgroundColor: darkTheme.neutral.lightGray,
                borderColor: darkTheme.neutral.gray,
                height: '100px'
              }}
            >
              <div className="flex items-center justify-center h-full gap-6">
                <div className="w-16 h-16 rounded-xl flex items-center justify-center"
                  style={{ 
                    background: `linear-gradient(135deg, #6B46C1, #9F7AEA)`
                  }}>
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                
                <div className="flex-1">
                  <h2 className="text-2xl font-bold mb-1" 
                    style={{ 
                      color: darkTheme.neutral.charcoal,
                      fontFamily: 'var(--font-space-grotesk)'
                    }}>
                    Omni Agent
                  </h2>
                  <p className="text-sm" style={{ color: darkTheme.neutral.darkGray }}>
                    Master Orchestrator - Intelligent routing & coordination across all specialized agents
                  </p>
                </div>

                <div className="flex items-center gap-2 px-3 py-1 rounded-full"
                  style={{ backgroundColor: `${darkTheme.success.main}20` }}>
                  <motion.div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: darkTheme.success.main }}
                    animate={{ opacity: [1, 0.5, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <span className="text-xs font-medium" style={{ color: darkTheme.success.main }}>
                    Active
                  </span>
                </div>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* 3x3 Agent Grid */}
        <div className="grid grid-cols-3 gap-4">
          {agents.map((agent, index) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 + index * 0.05 }}
            >
              <AgentCard
                agent={agent}
                isActive={activeAgent === agent.id}
                onHover={setActiveAgent}
                isEnabled={isAgentEnabled(agent.id)}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

// Compact Agent Card Component
interface AgentCardProps {
  agent: any;
  isActive: boolean;
  onHover: (agentId: string | null) => void;
  isEnabled: boolean;
}

function AgentCard({ agent, isActive, onHover, isEnabled }: AgentCardProps) {
  const CardContent = (
    <motion.div
      whileHover={isEnabled ? { scale: 1.03 } : {}}
      onHoverStart={() => isEnabled && onHover(agent.id)}
      onHoverEnd={() => isEnabled && onHover(null)}
      className={`relative rounded-lg p-4 h-[180px] transition-all border ${
        isEnabled ? 'cursor-pointer' : 'cursor-not-allowed'
      }`}
      style={{
        backgroundColor: darkTheme.neutral.offWhite,
        borderColor: isActive && isEnabled ? agent.color.primary : darkTheme.neutral.gray,
        opacity: isEnabled ? 1 : 0.4,
        boxShadow: isActive && isEnabled ? `0 0 20px ${agent.color.primary}30` : 'none',
      }}
    >
      {/* Sequence Badge */}
      <div className="absolute -right-2 -top-2 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white"
        style={{ 
          backgroundColor: agent.color.primary,
          fontFamily: 'var(--font-jetbrains-mono)'
        }}>
        {agent.sequence}
      </div>

      {/* Active Indicator */}
      {isActive && isEnabled && (
        <motion.div
          className="absolute top-3 left-3 w-2 h-2 rounded-full"
          style={{ backgroundColor: agent.color.primary }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="flex flex-col h-full">
        {/* Icon */}
        <div className="w-12 h-12 rounded-lg p-2.5 mb-3"
          style={{
            background: isEnabled 
              ? `linear-gradient(135deg, ${agent.color.primary}, ${agent.color.light})`
              : `linear-gradient(135deg, ${darkTheme.neutral.gray}, ${darkTheme.neutral.lightGray})`,
          }}>
          <agent.icon className="w-full h-full text-white" />
        </div>
        
        {/* Content */}
        <div className="flex-1">
          <h3 className="font-semibold text-base mb-1" 
            style={{ 
              color: darkTheme.neutral.charcoal,
              fontFamily: 'var(--font-space-grotesk)'
            }}>
            {agent.name}
          </h3>
          <p className="text-xs" 
            style={{ 
              color: darkTheme.neutral.darkGray,
              fontFamily: 'var(--font-inter)'
            }}>
            {agent.description}
          </p>
        </div>

        {/* Hover Arrow */}
        {isEnabled && (
          <motion.div
            className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{ color: agent.color.primary }}
          >
            <ArrowUpRight size={16} />
          </motion.div>
        )}
      </div>
    </motion.div>
  );
  
  return isEnabled ? (
    <Link href={`/agents/${agent.id}`}>
      {CardContent}
    </Link>
  ) : (
    CardContent
  );
}