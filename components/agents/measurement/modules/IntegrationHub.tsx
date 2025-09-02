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
      title: 'Optimize Budget Allocation',
      description: 'Shift $500K from conferences to digital channels',
      impact: '+12% ROI',
      status: 'pending',
      details: {
        current_allocation: {
          'Field': '$8.2M',
          'Digital': '$3.1M', 
          'Conferences': '$2.5M',
          'Other': '$1.2M'
        },
        recommended_allocation: {
          'Field': '$8.2M',
          'Digital': '$3.6M',
          'Conferences': '$2.0M',
          'Other': '$1.2M'
        },
        expected_outcomes: [
          'Increase digital engagement by 25%',
          'Improve ROI from 3.4x to 3.8x',
          'Reach 450 additional HCPs'
        ]
      },
      hcp_list: '287 HCPs targeted for reallocation'
    },
    content: {
      title: 'Address Content Gaps',
      description: 'Create 15 new assets for Champions segment',
      impact: '+8% engagement',
      status: 'pending',
      details: {
        gap_analysis: {
          'Clinical Data': '3 assets needed',
          'Patient Outcomes': '5 assets needed',
          'Formulary Support': '4 assets needed',
          'Side Effect Management': '3 assets needed'
        },
        priority_segments: ['Champions', 'Growers'],
        channels: ['Email', 'Web', 'Virtual'],
        timeline: 'Complete within 4 weeks'
      },
      hcp_list: '423 Champions segment HCPs'
    },
    field: {
      title: 'Activate New Triggers',
      description: 'Enable speaker program follow-up trigger',
      impact: '+5% conversion',
      status: 'pending',
      details: {
        triggers_to_activate: [
          'Speaker program follow-up (Priority 1)',
          'Low prescription fulfillment alert (Priority 2)',
          'Positive payer coverage notification (Priority 3)'
        ],
        expected_volume: '145 suggestions/week',
        field_capacity: 'Within current capacity',
        monitoring: 'Weekly performance review'
      },
      hcp_list: '156 HCPs for immediate follow-up'
    },
    orchestration: {
      title: 'Optimize Customer Journeys',
      description: 'Refine journey for Growers segment',
      impact: '+15% NBRx',
      status: 'pending',
      details: {
        journey_optimization: {
          'Awareness': 'Increase touchpoints from 2 to 3',
          'Consideration': 'Add peer testimonials',
          'Trial': 'Implement patient starter program',
          'Adoption': 'Deploy adherence support'
        },
        nba_adjustments: [
          'Prioritize clinical education for new adopters',
          'Increase frequency for high-potential HCPs',
          'Add formulary navigation support'
        ],
        expected_lift: {
          'NBRx': '+15%',
          'TRx': '+8%',
          'Retention': '+12%'
        }
      },
      hcp_list: '512 Growers segment HCPs'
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
                <li>• Fix vendor matching (234 HCPs, $4.2M)</li>
                <li>• Enable speaker follow-up trigger (156 HCPs)</li>
              </ul>
            </div>
            <div className="p-3 rounded" style={{ background: 'rgba(251, 146, 60, 0.1)', border: '1px solid rgba(251, 146, 60, 0.3)' }}>
              <p className="text-xs font-medium text-orange-400 mb-2">High Impact / High Effort (Strategic)</p>
              <ul className="space-y-1 text-xs text-gray-300">
                <li>• Optimize Growers journey (512 HCPs, +15% NBRx)</li>
                <li>• Create 15 new content assets (+8% engagement)</li>
              </ul>
            </div>
            <div className="p-3 rounded" style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <p className="text-xs font-medium text-blue-400 mb-2">Low Impact / Low Effort (Fill-ins)</p>
              <ul className="space-y-1 text-xs text-gray-300">
                <li>• Adjust email frequency for Maintainers</li>
                <li>• Update field coaching materials</li>
              </ul>
            </div>
            <div className="p-3 rounded" style={{ background: 'rgba(156, 163, 175, 0.1)', border: '1px solid rgba(156, 163, 175, 0.3)' }}>
              <p className="text-xs font-medium text-gray-400 mb-2">Low Impact / High Effort (Deprioritize)</p>
              <ul className="space-y-1 text-xs text-gray-300">
                <li>• Complete system integration overhaul</li>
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
            <p className="text-xs text-gray-400">If Budget Optimized</p>
            <p className="text-lg font-bold text-green-400">+12% ROI</p>
            <p className="text-xs text-gray-300 mt-1">$500K reallocation</p>
          </div>
          <div className="p-3 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <p className="text-xs text-gray-400">If Content Created</p>
            <p className="text-lg font-bold text-purple-400">+8% Engage</p>
            <p className="text-xs text-gray-300 mt-1">15 new assets</p>
          </div>
          <div className="p-3 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <p className="text-xs text-gray-400">If Field Activated</p>
            <p className="text-lg font-bold text-orange-400">+15% Recovery</p>
            <p className="text-xs text-gray-300 mt-1">156 Champions</p>
          </div>
          <div className="p-3 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <p className="text-xs text-gray-400">Total Opportunity</p>
            <p className="text-lg font-bold text-blue-400">$8.6M</p>
            <p className="text-xs text-gray-300 mt-1">442 HCPs</p>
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