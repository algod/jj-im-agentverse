'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, TrendingUp, FileCheck, Brain, Lightbulb, HeadphonesIcon,
  Zap, Sparkles, ArrowUpRight, Package, GitBranch, CheckCircle2,
  Cpu, Target, Layers, Code, Database, Cloud, Shield, Activity, LogOut, BarChart3
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { darkTheme } from '@/lib/design-system/dark-theme';
import { useAuth } from '@/lib/contexts/AuthContext';

// Agent data with full descriptions
const agents = [
  {
    id: 'customer360',
    name: 'Customer 360',
    icon: Database,
    description: 'Data ingestion & connectivity',
    objective: 'Connect and ingest data from CSCAN/EDL sources',
    toolkit: ['CSCAN Connector', 'EDL Integration', 'Data Pipeline'],
    outputs: 'Unified customer data foundation',
    color: { primary: '#06b6d4', light: '#67e8f9', dark: '#0891b2' },
    sequence: 1,
    section: 'data-foundation'
  },
  {
    id: 'customer',
    name: 'Customer Planning',
    icon: Users,
    description: '5-module microsegmentation',
    objective: '4P framework: Persona, Performance, Potential, Preference',
    toolkit: ['Barrier Detection ML', 'Pattern Recognition', 'Behavioral Analytics'],
    outputs: 'Priority HCP list with microsegments',
    color: { primary: '#60a5fa', light: '#93bbfc', dark: '#3b82f6' },
    sequence: 2,
    section: 'customer-strategy'
  },
  {
    id: 'engagement',
    name: 'MMx',
    icon: TrendingUp,
    description: 'Budget optimization',
    objective: 'ROI maximization across channels × segments',
    toolkit: ['Impact Attribution', 'Response Curves', 'Optimization Engine'],
    outputs: 'Optimal resource allocation',
    color: { primary: '#34d399', light: '#6ee7b7', dark: '#10b981' },
    sequence: 3,
    section: 'customer-strategy'
  },
  {
    id: 'ce3-outputs',
    name: 'CE3 Outputs',
    icon: Target,
    description: 'Quarterly recommendations',
    objective: 'SF calls & Rep triggered email recommendations for 12K customers',
    toolkit: ['Call Optimizer', 'Email Trigger Engine', 'Content Categorizer'],
    outputs: 'Quarterly customer engagement plan',
    color: { primary: '#f59e0b', light: '#fbbf24', dark: '#d97706' },
    sequence: 4,
    section: 'customer-strategy'
  },
  {
    id: 'guardrails',
    name: 'Guardrails',
    icon: Shield,
    description: '4C compliance controls',
    objective: 'Channel × Content guardrails at HCP level across 9 channels',
    toolkit: ['Compliance Engine', 'Rule Builder', 'Channel Monitor'],
    outputs: 'Approved guardrail framework',
    color: { primary: '#ef4444', light: '#f87171', dark: '#dc2626' },
    sequence: 5,
    section: 'customer-strategy'
  },
  {
    id: 'content-planning',
    name: 'Planning',
    icon: FileCheck,
    description: 'Content intelligence',
    objective: 'Gap analysis and inventory management',
    toolkit: ['Gap Analyzer', 'Content Inventory', 'Strategy Builder'],
    outputs: 'Content requirements matrix',
    color: { primary: '#a78bfa', light: '#c4b5fd', dark: '#9333ea' },
    sequence: 6,
    section: 'content-supply'
  },
  {
    id: 'content-generation',
    name: 'Generation',
    icon: Sparkles,
    description: 'Asset creation & variants',
    objective: 'AI-powered content creation',
    toolkit: ['Content Generator', 'Variant Engine', 'Quality Checker'],
    outputs: 'Content assets library',
    color: { primary: '#818cf8', light: '#a5b4fc', dark: '#6366f1' },
    sequence: 7,
    section: 'content-supply',
    disabled: true
  },
  {
    id: 'mlr-accelerator',
    name: 'Approval',
    icon: CheckCircle2,
    description: 'MLR review',
    objective: 'Automated compliance and approval',
    toolkit: ['MLR Engine', 'Compliance Checker', 'Veeva Integration'],
    outputs: 'Approved content library',
    color: { primary: '#34d399', light: '#6ee7b7', dark: '#10b981' },
    sequence: 8,
    section: 'content-supply'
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
    sequence: 9,
    section: 'customer-orchestration'
  },
  {
    id: 'orchestration',
    name: 'Omni Orchestration',
    icon: Brain,
    description: 'Journey optimization',
    objective: 'AI-powered engagement sequences',
    toolkit: ['BERT Model', 'Genetic Algorithms', 'NBA Engine'],
    outputs: 'Personalized customer journeys',
    color: { primary: '#f472b6', light: '#f9a8d4', dark: '#ec4899' },
    sequence: 10,
    section: 'customer-orchestration'
  },
  {
    id: 'content-hyperpersonalization',
    name: 'Content Hyper-personalization',
    icon: Sparkles,
    description: 'AI-driven content personalization',
    objective: 'Hyper-personalized content delivery at scale',
    toolkit: ['Content AI Engine', 'Personalization Algorithms', 'Dynamic Rendering'],
    outputs: 'Personalized content experiences',
    color: { primary: '#8b5cf6', light: '#a78bfa', dark: '#7c3aed' },
    sequence: 11,
    section: 'customer-orchestration'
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
    sequence: 12,
    section: 'omni-activation'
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
    sequence: 13,
    section: 'omni-activation',
    disabled: true
  },
  {
    id: 'measurement',
    name: 'Measurement & Insights',
    icon: BarChart3,
    description: 'Funnel analytics, OMEGA, and Optimization',
    objective: 'Marketing funnel effectiveness & customer progression analysis',
    toolkit: ['Funnel Analytics', 'Driver Analysis', 'Action Planning'],
    outputs: 'Quarterly insights & action plans',
    color: { primary: '#f97316', light: '#fb923c', dark: '#ea580c' },
    sequence: 14,
    section: 'measurement'
  },
];

// Section definitions
const sections = {
  'data-foundation': {
    title: 'Data Foundation',
    agents: agents.filter(a => a.section === 'data-foundation')
  },
  'customer-strategy': {
    title: 'Customer Strategy',
    agents: agents.filter(a => a.section === 'customer-strategy')
  },
  'content-supply': {
    title: 'Content Hub',
    agents: agents.filter(a => a.section === 'content-supply')
  },
  'customer-orchestration': {
    title: 'Customer Orchestration', 
    agents: agents.filter(a => a.section === 'customer-orchestration')
  },
  'omni-activation': {
    title: 'Omni Activation',
    agents: agents.filter(a => a.section === 'omni-activation')
  },
  'measurement': {
    title: 'Measurement & Insights',
    agents: agents.filter(a => a.section === 'measurement')
  }
};

export function FlowVisualizationApple() {
  const [activeAgent, setActiveAgent] = useState<string | null>(null);
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);
  const [flowStep, setFlowStep] = useState(0);
  const [logoHovered, setLogoHovered] = useState(false);
  const { logout } = useAuth();

  // Smooth flow animation
  useEffect(() => {
    const flowInterval = setInterval(() => {
      const nextStep = (flowStep + 1) % agents.length;
      setFlowStep(nextStep);
      setActiveAgent(agents[nextStep]?.id || null);
    }, 3000);

    return () => clearInterval(flowInterval);
  }, [flowStep]);

  return (
    <div className="h-screen relative overflow-y-auto"
      style={{ 
        background: 'linear-gradient(180deg, #000000 0%, #0a0f1c 50%, #111827 100%)'
      }}>
      
      {/* Ambient background effect */}
      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-500 rounded-full blur-3xl animate-pulse" 
          style={{ animationDelay: '1s' }} />
      </div>

      <div className="relative z-10 max-w-[1600px] mx-auto p-2 h-full flex flex-col">
        {/* ZS Logo - Top-left position */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-4 left-4 z-20"
        >
          <div 
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
            style={{ 
              opacity: logoHovered ? 1 : 0.9,
              transition: 'opacity 0.2s ease'
            }}
          >
            <div className="flex items-center justify-center w-32 h-12 bg-white rounded-xl shadow-xl p-2">
              <Image
                src="/images/bms-logo2.png"
                alt="BMS Logo"
                width={120}
                height={40}
                className="object-contain"
                priority
              />
            </div>
          </div>
        </motion.div>

        {/* Logout Button - Top-right position */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="absolute top-4 right-4 z-20"
        >
          <button
            onClick={logout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white transition-all duration-200 group"
            style={{
              background: 'rgba(17, 24, 39, 0.6)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(17, 24, 39, 0.8)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.2)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'rgba(17, 24, 39, 0.6)';
              e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.1)';
            }}
          >
            <LogOut className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" />
            <span>Logout</span>
          </button>
        </motion.div>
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
            BMS CX AgentVerse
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
          className="mb-2"
        >
          <Link href="/agents/omni">
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative overflow-hidden rounded-xl p-2 cursor-pointer"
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
                <div className="flex items-center gap-2">
                  <motion.div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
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
                    <Cpu className="w-5 h-5 text-white" />
                  </motion.div>
                  
                  <div>
                    <h2 className="text-lg font-semibold text-white"
                      style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                      Omni CX Agent
                    </h2>
                    <p className="text-xs text-gray-400"
                      style={{ fontFamily: 'var(--font-inter)' }}>
                      Master Orchestrator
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

        {/* Data Foundation - Customer 360 Standalone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-2"
        >
          <Link href="/agents/customer360">
            <motion.div
              whileHover={{ scale: 1.02, y: -2 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="relative overflow-hidden rounded-xl p-2 cursor-pointer"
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
                <div className="flex items-center gap-2">
                  <motion.div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ 
                      background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
                      boxShadow: '0 8px 32px rgba(6, 182, 212, 0.3)'
                    }}
                    animate={{ 
                      boxShadow: [
                        '0 8px 32px rgba(6, 182, 212, 0.3)',
                        '0 8px 48px rgba(6, 182, 212, 0.5)',
                        '0 8px 32px rgba(6, 182, 212, 0.3)'
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <Database className="w-5 h-5 text-white" />
                  </motion.div>
                  
                  <div>
                    <h2 className="text-lg font-semibold text-white"
                      style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                      Customer 360
                    </h2>
                    <p className="text-xs text-gray-400"
                      style={{ fontFamily: 'var(--font-inter)' }}>
                      Data Foundation & Connectivity Hub
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="px-3 py-1 rounded-full flex items-center gap-2"
                    style={{ 
                      background: '#06b6d420',
                      border: '1px solid #06b6d440'
                    }}>
                    <span style={{ 
                      fontFamily: 'var(--font-jetbrains-mono)',
                      fontSize: '11px',
                      fontWeight: '600',
                      color: '#67e8f9'
                    }}>
                      Data Source
                    </span>
                  </div>
                  <motion.div
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="w-3 h-3 rounded-full bg-cyan-400"
                  />
                  <span className="text-sm text-cyan-400 font-medium">Connected</span>
                </div>
              </div>
              
              {/* Data Sources Preview */}
              <div className="mt-4 grid grid-cols-4 gap-3">
                <div className="flex flex-col items-center p-2 rounded-lg bg-gray-800/50">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center mb-2">
                    <span className="text-xs font-bold text-blue-400">3P</span>
                  </div>
                  <span className="text-xs text-gray-400">3rd Party Engagement</span>
                </div>
                <div className="flex flex-col items-center p-2 rounded-lg bg-gray-800/50">
                  <div className="w-8 h-8 rounded-lg bg-green-500/20 flex items-center justify-center mb-2">
                    <span className="text-xs font-bold text-green-400">SF</span>
                  </div>
                  <span className="text-xs text-gray-400">SF Activity (Calls, L&L, RTE)</span>
                </div>
                <div className="flex flex-col items-center p-2 rounded-lg bg-gray-800/50">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center mb-2">
                    <span className="text-xs font-bold text-purple-400">OD</span>
                  </div>
                  <span className="text-xs text-gray-400">Owned Data (Web, HQ)</span>
                </div>
                <div className="flex flex-col items-center p-2 rounded-lg bg-gray-800/50">
                  <div className="w-8 h-8 rounded-lg bg-orange-500/20 flex items-center justify-center mb-2">
                    <span className="text-xs font-bold text-orange-400">HCP</span>
                  </div>
                  <span className="text-xs text-gray-400">HCP Attributes</span>
                </div>
              </div>
            </motion.div>
          </Link>
        </motion.div>

        {/* Agent Grid - 2x2 Sections with Master Containers */}
        <div className="flex-1 flex flex-col space-y-3">
          {/* Top Row: Customer Strategy | Content Hub */}
          <div className="grid grid-cols-2 gap-3">
            {/* Customer Strategy Master Container */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-2xl"
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                backdropFilter: 'blur(24px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.04)'
              }}
            >
              <div className="p-4">
                <div className="text-center pb-2 mb-3" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <h3 className="text-lg font-semibold text-white"
                    style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                    Customer Strategy
                  </h3>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {sections['customer-strategy'].agents.map((agent, index) => (
                    <AppleAgentCard
                      key={agent.id}
                      agent={agent}
                      isActive={activeAgent === agent.id}
                      isHovered={hoveredAgent === agent.id}
                      onHover={setHoveredAgent}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Content Hub Master Container */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-2xl"
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                backdropFilter: 'blur(24px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.04)'
              }}
            >
              <div className="p-4">
                <div className="text-center pb-2 mb-3" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <h3 className="text-lg font-semibold text-white"
                    style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                    Content Hub
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {sections['content-supply'].agents.map((agent, index) => (
                    <AppleAgentCard
                      key={agent.id}
                      agent={agent}
                      isActive={activeAgent === agent.id}
                      isHovered={hoveredAgent === agent.id}
                      onHover={setHoveredAgent}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Bottom Row: Customer Orchestration | Omni Activation */}
          <div className="grid grid-cols-2 gap-4">
            {/* Customer Orchestration Master Container */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-2xl"
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                backdropFilter: 'blur(24px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.04)'
              }}
            >
              <div className="p-4">
                <div className="text-center pb-2 mb-3" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <h3 className="text-lg font-semibold text-white"
                    style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                    Customer Orchestration
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {sections['customer-orchestration'].agents.map((agent, index) => (
                    <AppleAgentCard
                      key={agent.id}
                      agent={agent}
                      isActive={activeAgent === agent.id}
                      isHovered={hoveredAgent === agent.id}
                      onHover={setHoveredAgent}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Omni Activation Master Container */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="relative overflow-hidden rounded-2xl"
              style={{
                background: 'rgba(15, 23, 42, 0.6)',
                backdropFilter: 'blur(24px)',
                border: '1px solid rgba(255, 255, 255, 0.06)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.2), inset 0 1px 0 rgba(255, 255, 255, 0.04)'
              }}
            >
              <div className="p-4">
                <div className="text-center pb-2 mb-3" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.06)' }}>
                  <h3 className="text-lg font-semibold text-white"
                    style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                    Omni Activation
                  </h3>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {sections['omni-activation'].agents.map((agent, index) => (
                    <AppleAgentCard
                      key={agent.id}
                      agent={agent}
                      isActive={activeAgent === agent.id}
                      isHovered={hoveredAgent === agent.id}
                      onHover={setHoveredAgent}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Performance Measurement - Standalone like Omni CX Agent */}
          {sections['measurement'].agents.map((agent) => (
            <motion.div
              key={agent.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="mt-2"
            >
              <Link href={`/agents/${agent.id}`}>
                <motion.div
                  whileHover={{ scale: 1.02, y: -2 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="relative overflow-hidden rounded-xl p-3 cursor-pointer"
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
                  onMouseEnter={() => setHoveredAgent(agent.id)}
                  onMouseLeave={() => setHoveredAgent(null)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <motion.div 
                        className="w-14 h-14 rounded-xl flex items-center justify-center"
                        style={{ 
                          background: `linear-gradient(135deg, ${agent.color.primary} 0%, ${agent.color.dark} 100%)`,
                          boxShadow: `0 8px 32px ${agent.color.primary}30`
                        }}
                        animate={{ 
                          boxShadow: [
                            `0 8px 32px ${agent.color.primary}30`,
                            `0 8px 48px ${agent.color.primary}50`,
                            `0 8px 32px ${agent.color.primary}30`
                          ]
                        }}
                        transition={{ duration: 3, repeat: Infinity }}
                      >
                        <agent.icon className="w-8 h-8 text-white" />
                      </motion.div>
                      
                      <div>
                        <h2 className="text-lg font-semibold text-white"
                          style={{ fontFamily: 'var(--font-space-grotesk)' }}>
                          {agent.name}
                        </h2>
                        <p className="text-xs text-gray-400"
                          style={{ fontFamily: 'var(--font-inter)' }}>
                          {agent.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {/* Stage Badge */}
                      <div className="px-3 py-1 rounded-full flex items-center gap-2"
                        style={{ 
                          background: `${agent.color.primary}20`,
                          border: `1px solid ${agent.color.primary}40`
                        }}>
                        <span style={{ 
                          fontFamily: 'var(--font-jetbrains-mono)',
                          fontSize: '11px',
                          fontWeight: '600',
                          color: agent.color.light
                        }}>
                          Stage {agent.sequence}
                        </span>
                      </div>
                      
                      {/* Live Analytics Status */}
                      <motion.div
                        animate={{ opacity: [0.5, 1, 0.5] }}
                        transition={{ duration: 2, repeat: Infinity }}
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: agent.color.primary }}
                      />
                      <span className="text-sm font-medium" style={{ color: agent.color.primary }}>
                        Live Analytics
                      </span>
                    </div>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          ))}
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
  const isDisabled = agent.disabled;
  
  const CardContent = (
    <motion.div
      whileHover={!isDisabled ? { scale: 1.03, y: -3 } : undefined}
      transition={{ duration: 0.3, ease: 'easeOut' }}
      onHoverStart={() => onHover(agent.id)}
      onHoverEnd={() => onHover(null)}
      className={`relative h-full overflow-hidden rounded-2xl ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      style={{
        background: isHovered && !isDisabled
          ? 'rgba(30, 41, 59, 0.95)' 
          : 'rgba(20, 27, 45, 0.8)',
        backdropFilter: 'blur(16px)',
        border: `1px solid ${isActive && !isDisabled ? agent.color.primary + '50' : 'rgba(255, 255, 255, 0.06)'}`,
        boxShadow: isActive && !isDisabled
          ? `0 0 24px ${agent.color.primary}25, 0 4px 12px rgba(0, 0, 0, 0.1), inset 0 1px 0 rgba(255, 255, 255, 0.08)`
          : '0 2px 8px rgba(0, 0, 0, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.02)',
        minHeight: '110px',
        opacity: isDisabled ? 0.5 : 1,
        filter: isDisabled ? 'grayscale(0.5)' : 'none'
      }}
    >
      {/* Sequence Badge - Top right corner with better visibility */}
      <div className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center z-10"
        style={{ 
          background: `rgba(30, 30, 45, 0.9)`,
          border: `1px solid ${agent.color.primary}40`,
          fontFamily: 'var(--font-jetbrains-mono)',
          fontSize: '11px',
          fontWeight: '500',
          color: agent.color.primary,
          backdropFilter: 'blur(8px)'
        }}>
        {agent.sequence}
      </div>

      {/* Active Pulse */}
      {isActive && !isDisabled && (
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

      <div className="p-2">
        {/* Icon and Title */}
        <div className="flex items-start gap-2 mb-1">
          <motion.div 
            className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: `linear-gradient(135deg, ${agent.color.primary}, ${agent.color.dark})`,
              boxShadow: isHovered && !isDisabled ? `0 8px 24px ${agent.color.primary}40` : 'none'
            }}
            animate={isActive && !isDisabled ? { 
              boxShadow: [
                `0 4px 16px ${agent.color.primary}30`,
                `0 8px 24px ${agent.color.primary}50`,
                `0 4px 16px ${agent.color.primary}30`
              ]
            } : {}}
            transition={{ duration: 2, repeat: isActive && !isDisabled ? Infinity : 0 }}
          >
            <agent.icon className="w-4 h-4 text-white" />
          </motion.div>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-white leading-tight break-words"
              style={{ fontFamily: 'var(--font-space-grotesk)' }}>
              {agent.name}
            </h3>
            <p className="text-xs text-gray-400 leading-relaxed break-words"
              style={{ fontFamily: 'var(--font-inter)' }}>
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
        {isHovered && !isDisabled && (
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

  // Conditionally wrap with Link only if not disabled
  if (isDisabled) {
    return CardContent;
  }
  
  return (
    <Link href={`/agents/${agent.id}`}>
      {CardContent}
    </Link>
  );
}

