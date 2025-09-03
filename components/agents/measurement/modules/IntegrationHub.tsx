'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  TrendingUp, FileText, Lightbulb, Brain,
  Download, Upload, Check, ChevronDown, ChevronUp,
  ArrowRight, AlertCircle, Sparkles
} from 'lucide-react';

interface IntegrationHubProps {
  recommendations: any;
  onComplete: () => void;
}

export function IntegrationHub({ recommendations, onComplete }: IntegrationHubProps) {
  const [expandedCard, setExpandedCard] = useState<string | null>(null);
  const [approvedAgents, setApprovedAgents] = useState<string[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<Record<string, boolean>>({});

  const defaultRecommendations = recommendations || {
    engagement: {
      title: 'Channel Optimization by Affinity',
      description: 'Reallocate $920K based on channel-customer affinity mismatches',
      impact: '+35% efficiency',
      status: 'pending',
      details: {
        segment_reallocation: {
          'Defenders to Digital': '234 HCPs ($420K shift)',
          'Champions to Peer Programs': '178 HCPs (+25% budget)',
          'Growers to Virtual': '156 HCPs ($280K)',
          'Maintainers Frequency': '189 HCPs (-$120K)'
        },
        channel_optimization: {
          'Digital-First Model': '234 Defenders with 3.2x affinity',
          'Peer Program Expansion': '$220K for KOL content',
          'Virtual Enhancement': 'Add interactive modules',
          'Field Focus': 'Concentrate on Converters only'
        },
        expected_outcomes: [
          '35% cost reduction for Defenders segment',
          '2.5x engagement lift for Champions',
          'Reach 450 previously unengaged HCPs',
          'Improve channel ROI from 3.4x to 4.8x'
        ]
      },
      hcp_list: '757 HCPs for channel reallocation'
    },
    content: {
      title: 'Barrier-Focused Content Development',
      description: 'Create tailored content to address barriers causing 23% conversion drop',
      impact: '+15% conversion recovery',
      status: 'pending',
      details: {
        barrier_specific_gaps: {
          'B002 Side Effects': '8 assets (4 HCP guides, 4 patient tools)',
          'B003 Prior Auth': '3 navigation toolkits',
          'B001 Referral Paths': '5 specialist connection resources',
          'Peer Testimonials': '5 KOL case studies for Champions'
        },
        content_strategy: {
          'Growers Focus': 'Address B002 causing conversion drops',
          'Champions Enhancement': 'Peer-led content priority',
          'Defenders Digital': 'Mobile-optimized assets',
          'MLR Fast-Track': 'Use pre-approved clinical templates'
        },
        deployment_plan: [
          'Week 1-2: Develop B002 side effects content',
          'Week 2-3: Create peer testimonials for Champions',
          'Week 3-4: MLR accelerated review',
          'Week 4: Deploy through multiple channels'
        ]
      },
      hcp_list: '512 Growers + 423 Champions priority'
    },
    field: {
      title: 'Smart Trigger Optimization',
      description: 'Enable time-sensitive triggers with channel suppression logic',
      impact: '+28% speaker conversion',
      status: 'pending',
      details: {
        trigger_enhancements: {
          '48-Hour Speaker Follow-up': '156 HCPs attended without contact',
          'Digital Affinity Suppression': 'Remove 234 Defenders from field',
          'Peer Content Alert': 'Notify when KOL materials available',
          'Barrier-Specific Coaching': 'B002 objection handling for Growers'
        },
        timing_optimization: [
          'Speaker follow-up within 48 hours (+28% conversion)',
          'Prior auth alert within 24 hours of denial',
          'Peer content push before Champions calls',
          'Weekly cadence for non-urgent suggestions'
        ],
        capacity_management: {
          'Weekly Volume': '165 high-priority suggestions',
          'Rep Capacity': 'Average 8 suggestions per rep',
          'Completion Target': '85% within timing window',
          'Feedback Loop': 'Daily dismissal reason tracking'
        }
      },
      hcp_list: '156 speaker attendees + 512 Growers priority'
    },
    orchestration: {
      title: 'Journey Resequencing by Influence',
      description: 'Redesign Champions journeys with peer influence priority',
      impact: '+18% NBRx',
      status: 'pending',
      details: {
        journey_redesign: {
          'Champions Path': 'Peer content at 3 of 5 touchpoints',
          'Growers Barrier Focus': 'B002 content in consideration phase',
          'Defenders Digital': 'Mobile-first, self-service journey',
          'Converters Acceleration': 'Compress timeline by 30%'
        },
        conditional_logic: [
          'If barrier B002 detected → Deploy SE management content',
          'If peer receptive → Prioritize KOL testimonials',
          'If digital affinity high → Suppress field touches',
          'If speaker attended → Immediate follow-up sequence'
        ],
        nba_refinements: {
          'Barrier-Based Routing': 'Content matches top 2 barriers',
          'Channel Preference': 'Honor affinity scores >2.5x',
          'Timing Windows': 'Respect engagement frequency limits',
          'Influence Mapping': 'Peer content for high-influence HCPs'
        },
        expected_outcomes: {
          'Champions NBRx': '+18% with peer influence',
          'Growers Conversion': '+15% barrier resolution',
          'Overall Efficiency': '+35% channel match',
          'Engagement Quality': '2.5x content relevance score'
        }
      },
      hcp_list: '512 Champions + 512 Growers priority'
    }
  };

  const agentCards = [
    {
      id: 'engagement',
      name: 'Omni Engagement Strategy',
      icon: TrendingUp,
      color: 'from-green-500 to-emerald-600',
      borderColor: 'rgba(34, 211, 153, 0.3)',
      bgColor: 'rgba(34, 211, 153, 0.1)'
    },
    {
      id: 'content',
      name: 'Content Planning',
      icon: FileText,
      color: 'from-purple-500 to-pink-600',
      borderColor: 'rgba(168, 85, 247, 0.3)',
      bgColor: 'rgba(168, 85, 247, 0.1)'
    },
    {
      id: 'field',
      name: 'Field Suggestions',
      icon: Lightbulb,
      color: 'from-yellow-500 to-orange-600',
      borderColor: 'rgba(251, 191, 36, 0.3)',
      bgColor: 'rgba(251, 191, 36, 0.1)'
    },
    {
      id: 'orchestration',
      name: 'Omni Orchestration',
      icon: Brain,
      color: 'from-blue-500 to-cyan-600',
      borderColor: 'rgba(59, 130, 246, 0.3)',
      bgColor: 'rgba(59, 130, 246, 0.1)'
    }
  ];

  const handleApprove = (agentId: string) => {
    setApprovedAgents(prev => [...prev, agentId]);
  };

  const handleFileUpload = (agentId: string) => {
    // Simulate file upload
    setTimeout(() => {
      setUploadedFiles(prev => ({ ...prev, [agentId]: true }));
    }, 1000);
  };

  const isAllApproved = agentCards.every(card => approvedAgents.includes(card.id));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="pb-6 border-b border-gray-700">
        <h2 className="text-2xl font-semibold text-white mb-2">Integration Hub</h2>
        <p className="text-sm text-gray-400">
          Review and approve action plans for downstream agents based on measurement insights
        </p>
        
        {/* Prioritized Action Matrix */}
        <div className="mt-4 p-4 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.5)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h3 className="text-sm font-medium text-gray-400 mb-3">Priority Matrix (Impact vs Effort)</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 rounded" style={{ background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              <p className="text-xs font-medium text-green-400 mb-2">High Impact / Low Effort (Quick Wins)</p>
              <ul className="space-y-1 text-xs text-gray-300">
                <li>• Activate digital channels for 234 high-affinity Defenders ($4.2M)</li>
                <li>• Enable 48-hour speaker follow-up trigger (156 HCPs, +28% conversion)</li>
              </ul>
            </div>
            <div className="p-3 rounded" style={{ background: 'rgba(251, 146, 60, 0.1)', border: '1px solid rgba(251, 146, 60, 0.3)' }}>
              <p className="text-xs font-medium text-orange-400 mb-2">High Impact / High Effort (Strategic)</p>
              <ul className="space-y-1 text-xs text-gray-300">
                <li>• Develop barrier-specific content for Growers conversion drop (+15% recovery)</li>
                <li>• Resequence 512 Champions journeys with peer influence (+18% NBRx)</li>
              </ul>
            </div>
            <div className="p-3 rounded" style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <p className="text-xs font-medium text-blue-400 mb-2">Low Impact / Low Effort (Fill-ins)</p>
              <ul className="space-y-1 text-xs text-gray-300">
                <li>• Optimize email frequency for low engagers (-40% unsubscribes)</li>
                <li>• Refresh competitive positioning for field coaching (+5% effectiveness)</li>
              </ul>
            </div>
            <div className="p-3 rounded" style={{ background: 'rgba(156, 163, 175, 0.1)', border: '1px solid rgba(156, 163, 175, 0.3)' }}>
              <p className="text-xs font-medium text-gray-400 mb-2">Low Impact / High Effort (Deprioritize)</p>
              <ul className="space-y-1 text-xs text-gray-300">
                <li>• Renegotiate all vendor contracts</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Expected Outcomes Dashboard */}
        <div className="grid grid-cols-4 gap-4 mt-4">
          <div className="p-3 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <p className="text-xs text-gray-400">Channel Optimization</p>
            <p className="text-lg font-bold text-green-400">+35% Efficiency</p>
            <p className="text-xs text-gray-300 mt-1">$920K reallocation</p>
          </div>
          <div className="p-3 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <p className="text-xs text-gray-400">Barrier Content</p>
            <p className="text-lg font-bold text-purple-400">+15% Conv</p>
            <p className="text-xs text-gray-300 mt-1">21 targeted assets</p>
          </div>
          <div className="p-3 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <p className="text-xs text-gray-400">Smart Triggers</p>
            <p className="text-lg font-bold text-orange-400">+28% Speaker</p>
            <p className="text-xs text-gray-300 mt-1">668 priority HCPs</p>
          </div>
          <div className="p-3 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <p className="text-xs text-gray-400">Total Impact</p>
            <p className="text-lg font-bold text-blue-400">$12.4M</p>
            <p className="text-xs text-gray-300 mt-1">1,024 HCPs targeted</p>
          </div>
        </div>
      </div>

      {/* Agent Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {agentCards.map((card) => {
          const rec = defaultRecommendations[card.id];
          const isExpanded = expandedCard === card.id;
          const isApproved = approvedAgents.includes(card.id);
          const hasUpload = uploadedFiles[card.id];
          
          return (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${card.bgColor}, ${card.bgColor})`,
                border: `1px solid ${card.borderColor}`
              }}
            >
              {/* Card Header */}
              <div className="p-4">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${card.color} 
                      flex items-center justify-center`}>
                      <card.icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h3 className="font-medium text-white">{card.name}</h3>
                      <p className="text-xs text-gray-400 mt-0.5">{rec.hcp_list}</p>
                    </div>
                  </div>
                  {isApproved && (
                    <div className="flex items-center gap-1 px-2 py-1 rounded bg-green-500/20">
                      <Check className="w-3 h-3 text-green-400" />
                      <span className="text-xs text-green-400">Approved</span>
                    </div>
                  )}
                </div>

                {/* Recommendation Summary */}
                <div className="space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-white">{rec.title}</p>
                      <p className="text-xs text-gray-400 mt-1">{rec.description}</p>
                    </div>
                    <span className="px-2 py-1 rounded text-xs font-medium bg-gray-700 text-green-400">
                      {rec.impact}
                    </span>
                  </div>
                </div>

                {/* Expand/Collapse Button */}
                <button
                  onClick={() => setExpandedCard(isExpanded ? null : card.id)}
                  className="mt-3 flex items-center gap-1 text-xs text-gray-400 hover:text-white transition-colors"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-3 h-3" />
                      Hide Details
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3 h-3" />
                      Show Details
                    </>
                  )}
                </button>
              </div>

              {/* Expanded Content */}
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="border-t border-gray-700"
                  >
                    <div className="p-4 space-y-4">
                      {/* Details Section */}
                      <div>
                        <h4 className="text-xs font-medium text-gray-400 mb-2">Action Details</h4>
                        <div className="space-y-2">
                          {Object.entries(rec.details).map(([key, value]) => {
                            if (typeof value === 'object' && !Array.isArray(value)) {
                              return (
                                <div key={key} className="text-xs">
                                  <p className="text-gray-400 mb-1">
                                    {key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1)}:
                                  </p>
                                  <div className="ml-2 space-y-1">
                                    {Object.entries(value as Record<string, any>).map(([k, v]) => (
                                      <div key={k} className="flex justify-between">
                                        <span className="text-gray-500">{k}:</span>
                                        <span className="text-gray-300">{String(v)}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              );
                            } else if (Array.isArray(value)) {
                              return (
                                <div key={key} className="text-xs">
                                  <p className="text-gray-400 mb-1">
                                    {key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1)}:
                                  </p>
                                  <ul className="ml-2 space-y-1">
                                    {value.map((item, idx) => (
                                      <li key={idx} className="text-gray-300">• {item}</li>
                                    ))}
                                  </ul>
                                </div>
                              );
                            } else {
                              return (
                                <div key={key} className="flex justify-between text-xs">
                                  <span className="text-gray-400">
                                    {key.replace(/_/g, ' ').charAt(0).toUpperCase() + key.replace(/_/g, ' ').slice(1)}:
                                  </span>
                                  <span className="text-gray-300">{String(value)}</span>
                                </div>
                              );
                            }
                          })}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <button className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs"
                          style={{
                            background: 'rgba(30, 41, 59, 0.5)',
                            border: '1px solid rgba(255, 255, 255, 0.2)'
                          }}>
                          <Download className="w-3 h-3" />
                          Download HCP List
                        </button>
                        
                        <button 
                          onClick={() => handleFileUpload(card.id)}
                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs"
                          style={{
                            background: 'rgba(30, 41, 59, 0.5)',
                            border: '1px solid rgba(255, 255, 255, 0.2)'
                          }}>
                          <Upload className="w-3 h-3" />
                          {hasUpload ? 'File Uploaded' : 'Upload Modified'}
                        </button>
                        
                        {!isApproved && (
                          <button 
                            onClick={() => handleApprove(card.id)}
                            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs
                              text-white font-medium bg-gradient-to-r ${card.color}`}
                          >
                            <Check className="w-3 h-3" />
                            Approve
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Module Assistant Integration */}
      <div className="p-4 rounded-lg" style={{
        background: 'rgba(30, 41, 59, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-orange-400 mt-1" />
          <div className="flex-1">
            <h4 className="text-sm font-medium text-orange-400 mb-2">Module Assistant</h4>
            <p className="text-sm text-gray-300 mb-3">
              You can modify the action plans before approval. Ask the assistant to adjust budgets, 
              change priorities, or customize recommendations based on your specific needs.
            </p>
            <div className="flex gap-2">
              <input 
                type="text"
                placeholder="e.g., 'Increase digital budget to $4M' or 'Focus on Champions only'"
                className="flex-1 px-3 py-2 rounded-lg bg-gray-800 text-white text-sm border border-gray-700
                  placeholder-gray-500 focus:outline-none focus:border-orange-500"
              />
              <button className="px-4 py-2 rounded-lg text-sm font-medium text-white
                bg-gradient-to-r from-orange-500 to-amber-600">
                Modify Plans
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Final Actions */}
      <div className="flex justify-between items-center pt-4 border-t border-gray-700">
        <div className="flex items-center gap-2">
          {isAllApproved ? (
            <>
              <Check className="w-5 h-5 text-green-400" />
              <span className="text-sm text-green-400">All agents approved and ready for integration</span>
            </>
          ) : (
            <>
              <AlertCircle className="w-5 h-5 text-yellow-400" />
              <span className="text-sm text-yellow-400">
                {agentCards.length - approvedAgents.length} agents pending approval
              </span>
            </>
          )}
        </div>
        
        <button
          onClick={onComplete}
          disabled={!isAllApproved}
          className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${
            isAllApproved 
              ? 'text-white bg-gradient-to-r from-orange-500 to-amber-600 shadow-lg' 
              : 'text-gray-500 bg-gray-700 cursor-not-allowed'
          }`}
        >
          Complete Integration
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}