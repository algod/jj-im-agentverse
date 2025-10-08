'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Users, TrendingUp, FileCheck, Brain, 
  Zap, Sparkles, Package, Shield, Activity, LogOut, BarChart3,
  ArrowRight, Settings, MessageSquare, Search, FileText, Database, Target
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/lib/contexts/AuthContext';

export function FlowVisualizationSlide() {
  const [hoveredAgent, setHoveredAgent] = useState<string | null>(null);
  const { logout } = useAuth();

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

      <div className="relative z-10 max-w-[1800px] mx-auto p-8">
        {/* Header */}
        <div className="border-b border-white/10 pb-6 mb-8">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-5xl font-bold mb-2 tracking-tight"
                style={{ 
                  fontFamily: 'var(--font-space-grotesk)',
                  background: 'linear-gradient(180deg, #ffffff 0%, #a855f7 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                CX AgentVerse
              </h1>
              <p className="text-lg text-purple-300 font-medium" 
                style={{ fontFamily: 'var(--font-inter)' }}>
                Enterprise AI Agent Orchestration Platform
              </p>
              <p className="text-sm text-gray-400 mt-1" 
                style={{ fontFamily: 'var(--font-inter)' }}>
                Powered by Advanced Multi-Agent Intelligence
              </p>
            </div>
            
            {/* ZS Logo and Logout */}
            <div className="flex items-center gap-4">
              <Image
                src="/images/zs_logo_RGB_TRANSPARENT.png"
                alt="ZS"
                width={80}
                height={27}
                priority
                className="object-contain"
              />
              <button
                onClick={logout}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-gray-400 hover:text-white transition-all duration-200 group"
                style={{
                  background: 'rgba(17, 24, 39, 0.6)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
              >
                <LogOut className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Exact PowerPoint Layout Implementation */}
        <div className="relative h-[900px] w-full">
          
          {/* LEFT COLUMN - Customer 360 (EDL/External) */}
          <div className="absolute left-8 top-20 w-56">
            <motion.div
              className="p-4 rounded-xl border-2 h-96"
              style={{
                background: 'rgba(17, 24, 39, 0.85)',
                backdropFilter: 'blur(20px)',
                border: '2px solid rgba(59, 130, 246, 0.4)',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
              }}
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex items-center gap-3 mb-4 pb-3 border-b border-blue-400/30">
                <Users className="w-6 h-6 text-blue-400" />
                <div>
                  <div className="font-bold text-white text-lg">Customer 360</div>
                  <div className="text-sm text-blue-300">(EDL/External)</div>
                </div>
              </div>
              <div className="space-y-3">
                <div className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <div className="text-sm font-medium text-white">3rd Party Engagement</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <div className="text-sm font-medium text-white">SF Activity</div>
                  <div className="text-xs text-gray-400">(Calls, L&L, RTE)</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <div className="text-sm font-medium text-white">Owned Data</div>
                  <div className="text-xs text-gray-400">(Web, HQ)</div>
                </div>
                <div className="p-2 rounded-lg bg-slate-800/50 border border-slate-700/50">
                  <div className="text-sm font-medium text-white">HCP Attributes</div>
                  <div className="text-xs text-gray-400">(Sales/Claims/Segment)</div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* MAIN VERTICAL FLOW - Center Column */}
          <div className="absolute left-80 top-20 w-80">
            
            {/* 1. Budget Optimization Agent */}
            <Link href="/agents/customer">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-purple-600 text-white p-4 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center mb-6"
                style={{ width: '160px', height: '80px', margin: '0 auto' }}
              >
                <TrendingUp className="w-6 h-6 mb-2" />
                <div className="text-sm font-semibold">Budget Optimization Agent</div>
                <div className="text-xs opacity-90">(MMx + CE³)</div>
              </motion.div>
            </Link>

            {/* Arrow Down */}
            <div className="flex justify-center mb-6">
              <div className="transform rotate-90">
                <ArrowRight className="w-6 h-6 text-purple-500" />
              </div>
            </div>

            {/* 2. Guard-rails/Constraints Agent */}
            <motion.div
              className="bg-purple-600 text-white p-4 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center mb-6"
              style={{ width: '160px', height: '80px', margin: '0 auto' }}
              whileHover={{ scale: 1.05 }}
            >
              <Shield className="w-6 h-6 mb-2" />
              <div className="text-sm font-semibold">Guard-rails/Constraints</div>
              <div className="text-xs opacity-90">Agent</div>
            </motion.div>

            {/* Arrow Down */}
            <div className="flex justify-center mb-6">
              <div className="transform rotate-90">
                <ArrowRight className="w-6 h-6 text-purple-500" />
              </div>
            </div>

            {/* 3. Omnichannel Optimization Agent */}
            <Link href="/agents/orchestration">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-purple-600 text-white p-4 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center mb-6"
                style={{ width: '160px', height: '80px', margin: '0 auto' }}
              >
                <Brain className="w-6 h-6 mb-2" />
                <div className="text-sm font-semibold">Omnichannel Optimization</div>
                <div className="text-xs opacity-90">Agent</div>
              </motion.div>
            </Link>

            {/* Arrow Down */}
            <div className="flex justify-center mb-6">
              <div className="transform rotate-90">
                <ArrowRight className="w-6 h-6 text-purple-500" />
              </div>
            </div>

            {/* 4. Content Hyper-personalization Agent */}
            <Link href="/agents/content-planning">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-purple-600 text-white p-4 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center mb-6"
                style={{ width: '160px', height: '80px', margin: '0 auto' }}
              >
                <Sparkles className="w-6 h-6 mb-2" />
                <div className="text-sm font-semibold">Content Hyper-personalization</div>
                <div className="text-xs opacity-90">Agent</div>
              </motion.div>
            </Link>

            {/* Arrow Down */}
            <div className="flex justify-center mb-6">
              <div className="transform rotate-90">
                <ArrowRight className="w-6 h-6 text-purple-500" />
              </div>
            </div>

            {/* 5. Execution Agent */}
            <Link href="/agents/activation">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="bg-purple-600 text-white p-4 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center"
                style={{ width: '160px', height: '80px', margin: '0 auto' }}
              >
                <Zap className="w-6 h-6 mb-2" />
                <div className="text-sm font-semibold">Execution Agent</div>
              </motion.div>
            </Link>
          </div>

          {/* RIGHT COLUMN - Outputs & Measurement */}
          <div className="absolute right-8 top-20 w-56">
            <div className="space-y-4">
              
              {/* Outputs Section */}
              <motion.div 
                className="p-4 rounded-lg"
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="text-lg font-semibold text-white mb-3 text-center">Outputs</div>
                
                {/* Veeva */}
                <div className="mb-3">
                  <div className="bg-blue-600 text-white px-3 py-1 rounded text-xs font-bold text-center mb-1">VEEVA</div>
                  <div className="text-sm text-white text-center">SF Engagement</div>
                </div>
                
                {/* Owned */}
                <div className="mb-3">
                  <div className="text-sm font-medium text-white text-center">Owned</div>
                  <div className="text-xs text-gray-400 text-center">(Web, HQE)</div>
                </div>
                
                {/* 3rd Party Publishers */}
                <div>
                  <div className="text-sm font-semibold mb-2 text-white text-center">3rd Party Publishers</div>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div className="text-gray-300">• MEDPAGE</div>
                    <div className="text-gray-300">• DOXIMITY</div>
                    <div className="text-gray-300">• SERMO</div>
                    <div className="text-gray-300">• HAYMARKET</div>
                    <div className="text-gray-300">• PULSEPOINT</div>
                    <div className="text-gray-300">• OTHERS</div>
                  </div>
                </div>
              </motion.div>

              {/* Measurement & Insights Agent */}
              <Link href="/agents/measurement">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-purple-600 text-white p-4 rounded-xl cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center"
                  style={{ width: '100%', height: '80px' }}
                >
                  <BarChart3 className="w-6 h-6 mb-2" />
                  <div className="text-sm font-semibold">Measurement & Insights Agent</div>
                </motion.div>
              </Link>

              {/* Feedback */}
              <motion.div 
                className="p-3 rounded-lg text-center"
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  backdropFilter: 'blur(16px)',
                  border: '1px solid rgba(255, 255, 255, 0.06)',
                }}
              >
                <div className="text-sm font-semibold text-white">Feedback</div>
                <div className="text-xs text-gray-400">Closed loop execution</div>
              </motion.div>
            </div>
          </div>

          {/* BOTTOM ROW - External Data Sources */}
          <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2">
            <div className="text-lg font-bold text-purple-300 mb-4 text-center">External Data Sources</div>
            <div className="flex justify-center gap-6">
              
              <motion.div 
                className="p-3 rounded-lg text-center"
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  backdropFilter: 'blur(16px)',
                  border: '2px solid rgba(59, 130, 246, 0.5)',
                  width: '140px'
                }}
                whileHover={{ scale: 1.02 }}
              >
                <Database className="w-5 h-5 mx-auto mb-2 text-blue-400" />
                <div className="text-xs font-semibold text-white">Real-time Unstructured Data</div>
                <div className="text-xs text-gray-400">(Call Notes, HCP Web Search)</div>
              </motion.div>

              <motion.div 
                className="p-3 rounded-lg text-center"
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  backdropFilter: 'blur(16px)',
                  border: '2px solid rgba(59, 130, 246, 0.5)',
                  width: '140px'
                }}
                whileHover={{ scale: 1.02 }}
              >
                <Search className="w-5 h-5 mx-auto mb-2 text-blue-400" />
                <div className="text-xs font-semibold text-white">Market Research</div>
                <div className="text-xs text-gray-400">Intelligence & Analysis</div>
              </motion.div>

              <motion.div 
                className="p-3 rounded-lg text-center"
                style={{
                  background: 'rgba(15, 23, 42, 0.6)',
                  backdropFilter: 'blur(16px)',
                  border: '2px solid rgba(59, 130, 246, 0.5)',
                  width: '140px'
                }}
                whileHover={{ scale: 1.02 }}
              >
                <FileCheck className="w-5 h-5 mx-auto mb-2 text-blue-400" />
                <div className="text-xs font-semibold text-white">Competitor Content</div>
                <div className="text-xs text-gray-400">Messaging Inference</div>
              </motion.div>
            </div>
            <div className="text-center mt-2">
              <div className="text-xs text-white">(To identify context/Barriers)</div>
            </div>
          </div>

          {/* SECONDARY WORKFLOW - Bottom Center */}
          <div className="absolute bottom-40 left-1/2 transform -translate-x-1/2">
            <div className="flex items-center gap-3">
              
              {/* Contextualization Agent */}
              <motion.div
                className="bg-purple-600 text-white p-3 rounded-lg cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center"
                style={{ width: '100px', height: '60px' }}
                whileHover={{ scale: 1.05 }}
              >
                <Brain className="w-4 h-4 mb-1" />
                <div className="text-xs font-semibold">Contextualization</div>
              </motion.div>

              <ArrowRight className="w-4 h-4 text-blue-500" />

              {/* HCP Barrier Inference Agent */}
              <Link href="/agents/customer">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-purple-600 text-white p-3 rounded-lg cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center"
                  style={{ width: '100px', height: '60px' }}
                >
                  <Target className="w-4 h-4 mb-1" />
                  <div className="text-xs font-semibold">HCP Barrier Inference</div>
                </motion.div>
              </Link>

              <ArrowRight className="w-4 h-4 text-blue-500" />

              {/* Content Agent */}
              <Link href="/agents/content-generation">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-purple-600 text-white p-3 rounded-lg cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center"
                  style={{ width: '100px', height: '60px' }}
                >
                  <FileText className="w-4 h-4 mb-1" />
                  <div className="text-xs font-semibold">Content Agent</div>
                </motion.div>
              </Link>

              <ArrowRight className="w-4 h-4 text-blue-500" />

              {/* Content Hub */}
              <Link href="/agents/mlr-accelerator">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  className="bg-purple-600 text-white p-3 rounded-lg cursor-pointer shadow-lg hover:shadow-xl transition-all duration-300 flex flex-col justify-center items-center text-center"
                  style={{ width: '100px', height: '60px' }}
                >
                  <Package className="w-4 h-4 mb-1" />
                  <div className="text-xs font-semibold">Content Hub</div>
                </motion.div>
              </Link>
            </div>
          </div>

          {/* MAIN FLOW ARROWS */}
          {/* Customer 360 to Budget Optimization */}
          <div className="absolute left-64 top-28">
            <ArrowRight className="w-6 h-6 text-purple-500" />
          </div>
          
          {/* Execution to Outputs */}
          <div className="absolute left-[440px] top-[500px]">
            <ArrowRight className="w-6 h-6 text-purple-500" />
          </div>
          
          {/* Outputs to Measurement */}
          <div className="absolute right-64 top-[450px]">
            <div className="transform rotate-90">
              <ArrowRight className="w-5 h-5 text-purple-500" />
            </div>
          </div>

          {/* Feedback loop from Measurement back to Customer 360 */}
          <div className="absolute right-32 top-8">
            <div className="transform rotate-180">
              <ArrowRight className="w-6 h-6 text-purple-400" />
            </div>
          </div>
          
          {/* External Data Sources to Secondary Workflow */}
          <div className="absolute bottom-32 left-1/2">
            <div className="transform rotate-90">
              <ArrowRight className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          
          {/* Secondary workflow to Content Hyper-personalization */}
          <div className="absolute bottom-48 left-1/2">
            <div className="transform rotate-90">
              <ArrowRight className="w-5 h-5 text-blue-400" />
            </div>
          </div>
          
          {/* Customer 360 to HCP Barrier Inference */}
          <div className="absolute left-48 bottom-52">
            <div className="transform rotate-45">
              <ArrowRight className="w-4 h-4 text-blue-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}