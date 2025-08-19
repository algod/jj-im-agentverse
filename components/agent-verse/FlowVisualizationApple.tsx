'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, TrendingUp, FileCheck, Brain, Lightbulb, HeadphonesIcon,
  Zap, Sparkles, ArrowUpRight, Package, GitBranch, CheckCircle2,
  Cpu, Target, Layers, Code, Database, Cloud, Shield, Activity
} from 'lucide-react';
import Link from 'next/link';
import { darkTheme } from '@/lib/design-system/dark-theme';

// Agent data with full descriptions
const agents = [
  {
    id: 'customer',
    name: 'Customer Planning',
    icon: Users,
    description: '5-module microsegmentation',
    objective: '4P framework: Persona, Performance, Potential, Preference',
    toolkit: ['Barrier Detection ML', 'Pattern Recognition', 'Behavioral Analytics'],
    outputs: 'Priority HCP list with microsegments',
    color: { primary: '#60a5fa', light: '#93bbfc', dark: '#3b82f6' },
    sequence: 1,
  },
  {
    id: 'engagement',
    name: 'Engagement Planning',
    icon: TrendingUp,
    description: 'Budget optimization',
    objective: 'ROI maximization across channels × segments',
    toolkit: ['Impact Attribution', 'Response Curves', 'Optimization Engine'],
    outputs: 'Optimal resource allocation',
    color: { primary: '#34d399', light: '#6ee7b7', dark: '#10b981' },
    sequence: 2,
  },
  {
    id: 'orchestration',
    name: 'AI Orchestration',
    icon: Brain,
    description: 'Journey optimization',
    objective: 'AI-powered engagement sequences',
    toolkit: ['BERT Model', 'Genetic Algorithms', 'NBA Engine'],
    outputs: 'Personalized customer journeys',
    color: { primary: '#f472b6', light: '#f9a8d4', dark: '#ec4899' },
    sequence: 6,
  },
  {
    id: 'activation',
    name: 'Digital Activation',
    icon: Zap,
    description: 'Vendor integration',
    objective: 'Executes campaigns via partners',
    toolkit: ['API Gateway', 'Vendor Connectors', 'Execution Monitor'],
    outputs: 'Activated campaigns',
    color: { primary: '#14b8a6', light: '#5eead4', dark: '#0d9488' },
    sequence: 7,
  },
  {
    id: 'suggestions',
    name: 'Field Suggestions',
    icon: Lightbulb,
    description: 'HQ-designed triggers',
    objective: '7 trigger types with prioritization',
    toolkit: ['Trigger Engine', 'Priority Matrix', 'Feedback Loop'],
    outputs: 'Prioritized field actions',
    color: { primary: '#fbbf24', light: '#fcd34d', dark: '#f59e0b' },
    sequence: 8,
  },
  {
    id: 'copilot',
    name: 'Field Copilot',
    icon: HeadphonesIcon,
    description: 'Rep AI assistant',
    objective: 'Pre-call planning & coaching',
    toolkit: ['Virtual Coach', 'Call Planner', 'Territory Insights'],
    outputs: 'Field insights & feedback',
    color: { primary: '#66bb6a', light: '#81c784', dark: '#4caf50' },
    sequence: 9,
  },
];

// Content Supply Chain data
const contentSupplyChain = {
  id: 'content-supply-chain',
  name: 'Content Supply Chain',
  description: 'End-to-end content workflow',
  phases: [
    {
      id: 'planning',
      name: 'Planning',
      icon: FileCheck,
      detail: 'Gap analysis & inventory',
      color: '#a78bfa'
    },
    {
      id: 'generation',
      name: 'Generation',
      icon: Sparkles,
      detail: 'Asset creation & variants',
      color: '#818cf8'
    },
    {
      id: 'approval',
      name: 'Approval',
      icon: CheckCircle2,
      detail: 'MLR review & Veeva sync',
      color: '#34d399'
    }
  ],
  objective: 'Integrated content development from planning to approval',
  toolkit: ['Gap Analyzer', 'Content Generator', 'MLR Engine', 'Veeva Integration'],
  outputs: 'MLR-approved content library ready for omnichannel activation',
  sequence: [3, 4, 5]
};

export function FlowVisualizationApple() {
  const [activeAgent, setActiveAgent] = useState<string | null>(null);
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);
  const [flowStep, setFlowStep] = useState(0);

  // Smooth flow animation
  useEffect(() => {
    const flowInterval = setInterval(() => {
      const totalSteps = agents.length + contentSupplyChain.phases.length;
      const nextStep = (flowStep + 1) % totalSteps;
      setFlowStep(nextStep);
      
      if (nextStep < agents.length) {
        setActiveAgent(agents[nextStep]?.id || null);
      } else {
        setActiveAgent('content-supply-chain');
      }
    }, 3000);

    return () => clearInterval(flowInterval);
  }, [flowStep]);

  return (
    <div className="min-h-screen relative overflow-hidden"
      style={{ 
        background: 'linear-gradient(180deg, #000000 0%, #0a0f1c 50%, #111827 100%)'
      }}>
      
      {/* Ambient background effect */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto p-4">
        {/* Premium Title - Reduced height */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="text-center mb-4"
        >
          <h1 className="text-4xl font-semibold mb-1 tracking-tight"
            style={{ 
              fontFamily: 'var(--font-space-grotesk)',
              background: 'linear-gradient(180deg, #ffffff 0%, #94a3b8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}>
            CX AgentVerse
          </h1>
          <p className="text-sm text-gray-400" 
            style={{ fontFamily: 'var(--font-inter)' }}>
            Intelligent Agent Orchestration Platform
          </p>
        </motion.div>

        {/* Omni Agent - Glass Morphism Card - Reduced height */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-4"
        >
          <Link href="/agents/omni">
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative overflow-hidden rounded-xl p-4 cursor-pointer"
              style={{
                background: 'rgba(17, 24, 39, 0.6)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                boxShadow: `
                  0 4px 6px rgba(0, 0, 0, 0.1),
                  0 10px 40px rgba(0, 0, 0, 0.2),
                  inset 0 1px 0 rgba(255, 255, 255, 0.1)
                `
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <motion.div 
                    className="w-14 h-14 rounded-xl flex items-center justify-center"
                    style={{ 
                      background: 'linear-gradient(135deg, #6B46C1 0%, #9F7AEA 100%)',
                      boxShadow: '0 8px 32px rgba(107, 70, 193, 0.3)'
                    }}
                    animate={{ 
                      boxShadow: [
                        '0 8px 32px rgba(107, 70, 193, 0.3)',
                        '0 8px 48px rgba(107, 70, 193, 0.5)',
                        '0 8px 32px rgba(107, 70, 193, 0.3)'
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Cpu className="w-8 h-8 text-white" />
                  </motion.div>
                  
                  <div>
                    <h2 className="text-2xl font-semibold text-white"
                      style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                      Omni Agent
                    </h2>
                    <p className="text-sm text-gray-400">
                      Master Orchestrator — Intelligent routing & coordination
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-3 h-3 rounded-full bg-green-400"
                  />
                  <span className="text-sm text-green-400 font-medium">Live</span>
                </div>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* Agent Grid - 2x3 + Content Supply Chain */}
        <div className="space-y-3">
          {/* First Row: Customer, Engagement, Orchestration */}
          <div className="grid grid-cols-3 gap-3">
            {[agents[0], agents[1], agents[2]].map((agent, index) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 + index * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <AppleAgentCard
                  agent={agent}
                  isActive={activeAgent === agent.id}
                  isHovered={hoveredAgent === agent.id}
                  onHover={setHoveredAgent}
                />
              </motion.div>
            ))}
          </div>

          {/* Second Row: Content Supply Chain (full width) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <ContentSupplyChainCard
              isActive={activeAgent === 'content-supply-chain'}
              isHovered={hoveredAgent === 'content-supply-chain'}
              onHover={setHoveredAgent}
            />
          </motion.div>

          {/* Third Row: Activation, Suggestions, Copilot */}
          <div className="grid grid-cols-3 gap-3">
            {[agents[3], agents[4], agents[5]].map((agent, index) => (
              <motion.div
                key={agent.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 + index * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              >
                <AppleAgentCard
                  agent={agent}
                  isActive={activeAgent === agent.id}
                  isHovered={hoveredAgent === agent.id}
                  onHover={setHoveredAgent}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Apple-style Agent Card
interface AppleAgentCardProps {
  agent: any;
  isActive: boolean;
  isHovered: boolean;
  onHover: (id: string | null) => void;
}

function AppleAgentCard({ agent, isActive, isHovered, onHover }: AppleAgentCardProps) {
  const CardContent = (
    <motion.div
      whileHover={{ scale: 1.03, y: -3 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onHoverStart={() => onHover(agent.id)}
      onHoverEnd={() => onHover(null)}
      className="relative h-full cursor-pointer overflow-hidden rounded-2xl"
      style={{
        background: isHovered 
          ? 'rgba(30, 41, 59, 0.8)' 
          : 'rgba(17, 24, 39, 0.6)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${isActive ? agent.color.primary + '60' : 'rgba(255, 255, 255, 0.1)'}`,
        boxShadow: isActive 
          ? `0 0 40px ${agent.color.primary}40, inset 0 1px 0 rgba(255, 255, 255, 0.1)`
          : 'inset 0 1px 0 rgba(255, 255, 255, 0.05)',
        minHeight: '180px'
      }}
    >
      {/* Sequence Badge */}
      <div className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center"
        style={{ 
          background: `linear-gradient(135deg, ${agent.color.primary}40, ${agent.color.dark}40)`,
          border: `1px solid ${agent.color.primary}60`,
          fontFamily: 'var(--font-jetbrains-mono)',
          fontSize: '12px',
          color: agent.color.primary
        }}>
        {agent.sequence}
      </div>

      {/* Active Pulse */}
      {isActive && (
        <motion.div
          className="absolute top-4 left-4 w-2 h-2 rounded-full"
          style={{ backgroundColor: agent.color.primary }}
          animate={{ 
            opacity: [0.3, 1, 0.3],
            scale: [0.8, 1.2, 0.8]
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      )}

      <div className="p-4">
        {/* Icon and Title */}
        <div className="flex items-start gap-3 mb-3">
          <motion.div 
            className="w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: `linear-gradient(135deg, ${agent.color.primary}, ${agent.color.dark})`,
              boxShadow: isHovered ? `0 8px 24px ${agent.color.primary}40` : 'none'
            }}
            animate={isActive ? { 
              boxShadow: [
                `0 4px 16px ${agent.color.primary}30`,
                `0 8px 24px ${agent.color.primary}50`,
                `0 4px 16px ${agent.color.primary}30`
              ]
            } : {}}
            transition={{ duration: 2, repeat: isActive ? Infinity : 0 }}
          >
            <agent.icon className="w-6 h-6 text-white" />
          </motion.div>
          
          <div className="flex-1">
            <h3 className="text-base font-semibold text-white"
              style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              {agent.name}
            </h3>
            <p className="text-xs text-gray-400">
              {agent.description}
            </p>
          </div>
        </div>

        {/* Progressive Disclosure - Show on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="space-y-2 mt-2 pt-2 border-t border-gray-700"
            >
              <div>
                <div className="flex items-center gap-1 mb-1">
                  <Target size={12} className="text-gray-500" />
                  <span className="text-xs font-medium text-gray-500 uppercase">Objective</span>
                </div>
                <p className="text-xs text-gray-300">{agent.objective}</p>
              </div>

              <div>
                <div className="flex items-center gap-1 mb-1">
                  <Code size={12} className="text-gray-500" />
                  <span className="text-xs font-medium text-gray-500 uppercase">Toolkit</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {agent.toolkit.map((tool: string, idx: number) => (
                    <span key={idx} className="text-xs px-1 py-0.5 rounded"
                      style={{ 
                        background: `${agent.color.primary}15`,
                        color: agent.color.primary,
                        border: `1px solid ${agent.color.primary}30`,
                        fontSize: '10px'
                      }}>
                      {tool}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center gap-1 mb-1">
                  <Package size={12} className="text-gray-500" />
                  <span className="text-xs font-medium text-gray-500 uppercase">Output</span>
                </div>
                <p className="text-xs text-gray-300">{agent.outputs}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hover Arrow */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="absolute bottom-4 right-4"
            style={{ color: agent.color.primary }}
          >
            <ArrowUpRight size={20} />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  return (
    <Link href={`/agents/${agent.id}`}>
      {CardContent}
    </Link>
  );
}

// Content Supply Chain Card
interface ContentSupplyChainCardProps {
  isActive: boolean;
  isHovered: boolean;
  onHover: (id: string | null) => void;
}

function ContentSupplyChainCard({ isActive, isHovered, onHover }: ContentSupplyChainCardProps) {
  const CardContent = (
    <motion.div
      whileHover={{ scale: 1.02, y: -3 }}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onHoverStart={() => onHover('content-supply-chain')}
      onHoverEnd={() => onHover(null)}
      className="relative overflow-hidden rounded-2xl cursor-pointer"
      style={{
        background: isHovered 
          ? 'rgba(30, 41, 59, 0.8)' 
          : 'rgba(17, 24, 39, 0.6)',
        backdropFilter: 'blur(20px)',
        border: `1px solid ${isActive ? '#a78bfa60' : 'rgba(255, 255, 255, 0.1)'}`,
        boxShadow: isActive 
          ? '0 0 40px rgba(167, 139, 250, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
          : 'inset 0 1px 0 rgba(255, 255, 255, 0.05)'
      }}
    >
      {/* Sequence Badges */}
      <div className="absolute top-4 right-4 flex gap-2">
        {contentSupplyChain.sequence.map((seq, idx) => (
          <div key={idx} className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ 
              background: `linear-gradient(135deg, ${contentSupplyChain.phases[idx].color}40, ${contentSupplyChain.phases[idx].color}20)`,
              border: `1px solid ${contentSupplyChain.phases[idx].color}60`,
              fontFamily: 'var(--font-jetbrains-mono)',
              fontSize: '12px',
              color: contentSupplyChain.phases[idx].color
            }}>
            {seq}
          </div>
        ))}
      </div>

      <div className="p-4">
        {/* Title Section */}
        <div className="mb-3">
          <h3 className="text-xl font-semibold text-white mb-1"
            style={{ fontFamily: 'var(--font-space-grotesk)' }}>
            {contentSupplyChain.name}
          </h3>
          <p className="text-sm text-gray-400">
            {contentSupplyChain.description}
          </p>
        </div>

        {/* Three Phases Flow */}
        <div className="flex items-center justify-between mb-3">
          {contentSupplyChain.phases.map((phase, idx) => (
            <div key={phase.id} className="flex items-center flex-1">
              <Link 
                href={idx === 0 ? '/agents/content-planning' : idx === 1 ? '/agents/content-generation' : '/agents/mlr-accelerator'}
                className="flex flex-col items-center flex-1"
              >
                <motion.div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-2 cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${phase.color}, ${phase.color}dd)`,
                    boxShadow: isActive ? `0 6px 20px ${phase.color}30` : 'none'
                  }}
                  whileHover={{ scale: 1.1 }}
                  animate={isActive ? {
                    boxShadow: [
                      `0 3px 12px ${phase.color}20`,
                      `0 6px 20px ${phase.color}40`,
                      `0 3px 12px ${phase.color}20`
                    ]
                  } : {}}
                  transition={{ 
                    duration: 2, 
                    repeat: isActive ? Infinity : 0,
                    delay: idx * 0.3
                  }}
                >
                  <phase.icon className="w-6 h-6 text-white" />
                </motion.div>
                <h4 className="text-sm text-white font-medium">{phase.name}</h4>
                <p className="text-xs text-gray-500 text-center">{phase.detail}</p>
              </Link>
              
              {idx < contentSupplyChain.phases.length - 1 && (
                <div className="flex items-center justify-center px-4">
                  <motion.div
                    animate={{ x: isActive ? [0, 5, 0] : 0 }}
                    transition={{ duration: 2, repeat: isActive ? Infinity : 0, delay: idx * 0.5 }}
                  >
                    <GitBranch className="w-6 h-6 text-gray-600 rotate-90" />
                  </motion.div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Progressive Disclosure */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="space-y-2 pt-3 border-t border-gray-700"
            >
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <Target size={12} className="text-gray-500" />
                    <span className="text-xs font-medium text-gray-500 uppercase">Objective</span>
                  </div>
                  <p className="text-xs text-gray-300">{contentSupplyChain.objective}</p>
                </div>

                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <Code size={12} className="text-gray-500" />
                    <span className="text-xs font-medium text-gray-500 uppercase">Toolkit</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {contentSupplyChain.toolkit.map((tool, idx) => (
                      <span key={idx} className="text-xs px-1 py-0.5 rounded"
                        style={{ 
                          background: '#a78bfa15',
                          color: '#a78bfa',
                          border: '1px solid #a78bfa30',
                          fontSize: '10px'
                        }}>
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center gap-1 mb-1">
                    <Package size={12} className="text-gray-500" />
                    <span className="text-xs font-medium text-gray-500 uppercase">Output</span>
                  </div>
                  <p className="text-xs text-gray-300">{contentSupplyChain.outputs}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Hover Arrows */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            className="absolute bottom-4 right-4 flex gap-2"
          >
            {contentSupplyChain.phases.map((phase, idx) => {
              const href = idx === 0 ? '/agents/content-planning' : 
                          idx === 1 ? '/agents/content-generation' : 
                          '/agents/mlr-accelerator';
              return (
                <Link key={idx} href={href}>
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ 
                      background: `${phase.color}20`,
                      border: `1px solid ${phase.color}40`
                    }}
                  >
                    <ArrowUpRight size={16} style={{ color: phase.color }} />
                  </motion.div>
                </Link>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );

  return CardContent;
}