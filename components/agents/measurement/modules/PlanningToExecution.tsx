'use client';

import { useState } from 'react';
import { 
  TrendingUp, AlertCircle, Users, Download, 
  Target, BarChart3
} from 'lucide-react';
import { DynamicCrossTab } from '@/components/charts/measurement/DynamicCrossTab';
import { DriverAnalysisPanel } from '@/components/charts/measurement/DriverAnalysisPanel';

interface PlanningToExecutionProps {
  data: any;
  analysis: any;
  onComplete: () => void;
}

export function PlanningToExecution({ data, analysis, onComplete }: PlanningToExecutionProps) {
  const [selectedXAxis, setSelectedXAxis] = useState('microsegment');
  const [selectedYAxis, setSelectedYAxis] = useState('persona');
  const [showDetailedPlan, setShowDetailedPlan] = useState(false);
  const [selectedMicrosegmentFilter, setSelectedMicrosegmentFilter] = useState<string>('all');

  // Mock data for dropped HCPs
  const droppedHCPs = {
    total: 442,
    byMicrosegment: {
      'Champions': 45,
      'Growers': 123,
      'Converters': 98,
      'Maintainers': 89,
      'Defenders': 87
    },
    byPersona: {
      'Formulary': 168,
      'Referral Pathways': 119,
      'Side Effects': 88,
      'Insurance': 44,
      'Diagnostic': 23
    },
    byPerformance: {
      'Top 20%': 34,
      'Top 40%': 67,
      'Middle 20%': 112,
      'Bottom 40%': 134,
      'Bottom 20%': 95
    },
    byPotential: {
      'Very High': 45,
      'High': 89,
      'Medium': 156,
      'Low': 98,
      'Very Low': 54
    }
  };

  const executionByChannel = {
    // Personal Channels
    'Detailing': { rate: 87.2, trend: '+2.3%', category: 'Personal', microsegments: {
      'Champions': 92.1,
      'Growers': 88.4,
      'Converters': 85.6,
      'Maintainers': 83.2,
      'Defenders': 81.5
    }},
    'Samples': { rate: 84.5, trend: '+3.1%', category: 'Personal', microsegments: {
      'Champions': 89.3,
      'Growers': 85.2,
      'Converters': 82.7,
      'Maintainers': 80.1,
      'Defenders': 78.4
    }},
    'Speaker Programs': { rate: 76.8, trend: '+1.8%', category: 'Personal', microsegments: {
      'Champions': 82.4,
      'Growers': 78.1,
      'Converters': 75.3,
      'Maintainers': 72.9,
      'Defenders': 70.2
    }},
    // Digital Channels
    'Display Ads': { rate: 68.3, trend: '+0.9%', category: 'Digital', microsegments: {
      'Champions': 73.5,
      'Growers': 69.8,
      'Converters': 67.2,
      'Maintainers': 65.1,
      'Defenders': 62.4
    }},
    'Medscape Alerts': { rate: 72.1, trend: '+2.4%', category: 'Digital', microsegments: {
      'Champions': 77.2,
      'Growers': 73.6,
      'Converters': 71.0,
      'Maintainers': 68.5,
      'Defenders': 65.8
    }},
    'Doximity Alerts': { rate: 70.8, trend: '+1.7%', category: 'Digital', microsegments: {
      'Champions': 75.9,
      'Growers': 72.2,
      'Converters': 69.5,
      'Maintainers': 67.3,
      'Defenders': 64.7
    }},
    'Medscape eDetails': { rate: 74.2, trend: '+3.2%', category: 'Digital', microsegments: {
      'Champions': 79.1,
      'Growers': 75.6,
      'Converters': 73.0,
      'Maintainers': 70.4,
      'Defenders': 67.8
    }},
    'Doximity eDetails': { rate: 73.5, trend: '+2.8%', category: 'Digital', microsegments: {
      'Champions': 78.4,
      'Growers': 74.9,
      'Converters': 72.3,
      'Maintainers': 69.8,
      'Defenders': 67.1
    }},
    'HQ Emails': { rate: 78.5, trend: '-1.2%', category: 'Digital', microsegments: {
      'Champions': 82.3,
      'Growers': 79.8,
      'Converters': 77.2,
      'Maintainers': 75.6,
      'Defenders': 72.4
    }},
    '3rd Party Emails': { rate: 65.4, trend: '+0.5%', category: 'Digital', microsegments: {
      'Champions': 70.2,
      'Growers': 66.8,
      'Converters': 64.3,
      'Maintainers': 62.1,
      'Defenders': 59.5
    }}
  };

  // Helper function to get filtered rate based on selected microsegment
  const getFilteredRate = (channelData: any, microsegment: string) => {
    if (microsegment === 'all') {
      return channelData.rate;
    }
    return channelData.microsegments[microsegment] || channelData.rate;
  };

  // Helper function to calculate trend for filtered view
  const getFilteredTrend = (channelData: any, microsegment: string) => {
    if (microsegment === 'all') {
      return channelData.trend;
    }
    // Calculate relative trend for microsegment (mock calculation)
    const segmentRate = channelData.microsegments[microsegment];
    const avgRate = channelData.rate;
    const diff = segmentRate - avgRate;
    return diff > 0 ? `+${(diff / 10).toFixed(1)}%` : `${(diff / 10).toFixed(1)}%`;
  };

  const defaultAnalysis = analysis || {
    drivers: [
      {
        factor: 'HCP-Vendor Data Match Issues',
        impact: 'high',
        affected_hcps: 234,
        confidence: 0.88,
        recommendation: 'Implement data quality initiative with vendor reconciliation process. Expected recovery: 85% of affected HCPs within 30 days'
      },
      {
        factor: 'Territory Coverage Gaps',
        impact: 'high',
        affected_hcps: 189,
        confidence: 0.82,
        recommendation: 'Reallocate field resources to high-opportunity territories. Deploy virtual engagement for underserved areas'
      },
      {
        factor: 'Channel Preference Mismatch',
        impact: 'medium',
        affected_hcps: 156,
        confidence: 0.75,
        recommendation: 'Activate omnichannel routing based on HCP preferences. Prioritize personal touchpoints for Champions segment'
      },
      {
        factor: 'Institutional Access Restrictions',
        impact: 'medium',
        affected_hcps: 98,
        confidence: 0.71,
        recommendation: 'Expedite credentialing process and establish institutional partnerships. Focus on virtual alternatives'
      },
      {
        factor: 'Timing and Scheduling Conflicts',
        impact: 'medium',
        affected_hcps: 87,
        confidence: 0.69,
        recommendation: 'Implement AI-based scheduling optimization. Leverage best-time-to-engage analytics'
      },
      {
        factor: 'Content Relevance Issues',
        impact: 'low',
        affected_hcps: 67,
        confidence: 0.73,
        recommendation: 'Deploy barrier-specific messaging. Align content with identified HCP challenges'
      },
      {
        factor: 'Competitive Interference',
        impact: 'low',
        affected_hcps: 45,
        confidence: 0.65,
        recommendation: 'Increase share of voice through targeted speaker programs and peer influence campaigns'
      }
    ]
  };

  return (
    <div className="p-6 space-y-6">
      {/* Executive Summary */}
      <div className="pb-6 border-b border-gray-700">
        <h2 className="text-2xl font-semibold text-white mb-4">Planning to Execution Analysis</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Executive Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Overall Execution Rate</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">84.5%</span>
                  <span className="text-xs text-green-400">+3.2%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Dropped HCPs</span>
                <span className="text-lg font-semibold text-orange-400">442</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Opportunity Loss</span>
                <span className="text-lg font-semibold text-red-400">$2.3M</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-lg" style={{
            background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
            border: '1px solid rgba(249, 115, 22, 0.3)'
          }}>
            <h3 className="text-sm font-medium text-orange-400 mb-3">Strategic Recommendations</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                Fix HCP-vendor data match issues (234 HCPs) - Expected $4.2M recovery
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                Activate omnichannel routing for Champions/Growers - Prioritize personal channels
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                Optimize territory coverage gaps (189 HCPs) - Reallocate field resources
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                Deploy preference-based channel selection - Improve engagement by 23%
              </li>
            </ul>
          </div>
        </div>

        {/* Trend Chart */}
        <div className="mt-4 p-4 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-medium text-gray-400">Execution Rate Trend</h4>
            <div className="flex gap-2 text-xs">
              <span className="px-2 py-1 rounded bg-gray-700 text-gray-300">Q1: 78.2%</span>
              <span className="px-2 py-1 rounded bg-gray-700 text-gray-300">Q2: 80.5%</span>
              <span className="px-2 py-1 rounded bg-gray-700 text-gray-300">Q3: 81.3%</span>
              <span className="px-2 py-1 rounded bg-orange-600 text-white">Q4: 84.5%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Profile of HCPs who dropped off */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">Profile of HCPs who dropped off</h3>
        
        {/* Dynamic Cross-Tab Selection */}
        <div className="mb-4 p-4 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <div className="flex items-center gap-4">
            <div>
              <label className="text-xs text-gray-400 block mb-1">X-Axis</label>
              <select 
                value={selectedXAxis}
                onChange={(e) => setSelectedXAxis(e.target.value)}
                className="px-3 py-2 rounded bg-gray-800 text-white text-sm border border-gray-700"
              >
                <option value="microsegment">Microsegment</option>
                <option value="persona">Persona</option>
                <option value="performance">Performance</option>
                <option value="potential">Potential</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Y-Axis</label>
              <select 
                value={selectedYAxis}
                onChange={(e) => setSelectedYAxis(e.target.value)}
                className="px-3 py-2 rounded bg-gray-800 text-white text-sm border border-gray-700"
              >
                <option value="persona">Persona</option>
                <option value="microsegment">Microsegment</option>
                <option value="performance">Performance</option>
                <option value="potential">Potential</option>
              </select>
            </div>
            <div className="ml-auto">
              <p className="text-xs text-gray-400">Total Dropped</p>
              <p className="text-2xl font-bold text-orange-400">442 HCPs</p>
            </div>
          </div>
        </div>

        {/* Cross-Tab Visualization */}
        <DynamicCrossTab 
          xAxis={selectedXAxis}
          yAxis={selectedYAxis}
          data={droppedHCPs}
        />

        {/* Execution by Channel */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-400">
              Execution Rate by Channel
              {selectedMicrosegmentFilter !== 'all' && (
                <span className="ml-2 text-orange-400">- {selectedMicrosegmentFilter}</span>
              )}
            </h4>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-400">Filter by:</label>
              <select
                value={selectedMicrosegmentFilter}
                onChange={(e) => setSelectedMicrosegmentFilter(e.target.value)}
                className="px-3 py-1.5 rounded bg-gray-800 text-white text-xs border border-gray-700 focus:border-orange-500 focus:outline-none"
              >
                <option value="all">All HCPs</option>
                <option value="Champions">Champions</option>
                <option value="Growers">Growers</option>
                <option value="Converters">Converters</option>
                <option value="Maintainers">Maintainers</option>
                <option value="Defenders">Defenders</option>
              </select>
            </div>
          </div>
          <div className="mb-3 flex gap-4 text-xs">
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-blue-500" />
              <span className="text-gray-400">Personal Channels</span>
            </span>
            <span className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-purple-500" />
              <span className="text-gray-400">Digital Channels</span>
            </span>
            {selectedMicrosegmentFilter !== 'all' && (
              <span className="ml-auto flex items-center gap-1 px-2 py-0.5 rounded bg-orange-600/20 border border-orange-600/30">
                <span className="text-orange-400 font-medium">{selectedMicrosegmentFilter}</span>
                <span className="text-gray-400">segment view</span>
              </span>
            )}
          </div>
          <div className="space-y-2">
            {Object.entries(executionByChannel).map(([channel, data]) => (
              <div key={channel} className="rounded-lg" style={{
                background: selectedMicrosegmentFilter !== 'all' && data.microsegments[selectedMicrosegmentFilter as keyof typeof data.microsegments] > 80 
                  ? 'rgba(30, 41, 59, 0.4)' 
                  : 'rgba(30, 41, 59, 0.3)',
                border: selectedMicrosegmentFilter !== 'all' && data.microsegments[selectedMicrosegmentFilter as keyof typeof data.microsegments] > 80
                  ? '1px solid rgba(249, 115, 22, 0.2)'
                  : '1px solid rgba(255, 255, 255, 0.1)'
              }}>
                <div className="p-4">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${data.category === 'Personal' ? 'bg-blue-500' : 'bg-purple-500'}`} />
                      <BarChart3 className="w-4 h-4 text-gray-400" />
                      <span className="font-medium text-white">{channel}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-lg font-semibold text-white">
                          {getFilteredRate(data, selectedMicrosegmentFilter)}%
                        </span>
                        <span className={`ml-2 text-xs ${
                          getFilteredTrend(data, selectedMicrosegmentFilter).startsWith('+') ? 'text-green-400' : 'text-red-400'
                        }`}>{getFilteredTrend(data, selectedMicrosegmentFilter)}</span>
                      </div>
                      {/* Progress bar visualization */}
                      <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-orange-500 to-amber-500"
                          style={{ width: `${getFilteredRate(data, selectedMicrosegmentFilter)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top reasons for dropoff */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">Top reasons for dropoff</h3>
        <DriverAnalysisPanel drivers={defaultAnalysis.drivers} />
      </div>

      {/* So What? Box */}
      <div className="p-4 rounded-lg mb-6" style={{
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
        border: '1px solid rgba(249, 115, 22, 0.3)'
      }}>
        <h4 className="text-sm font-medium text-orange-400 mb-3">So What? Action Required</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-medium text-gray-400 mb-1">The Insight</p>
            <p className="text-sm text-white">442 HCPs lost in execution</p>
            <p className="text-xs text-gray-300 mt-1">Champions & Growers: 168 HCPs</p>
            <p className="text-xs text-gray-300">15.5% dropoff rate (vs 22% Q1)</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 mb-1">The Impact</p>
            <p className="text-sm text-white">$8.6M opportunity at risk</p>
            <p className="text-xs text-gray-300 mt-1">168 high-value HCPs = $5.2M</p>
            <p className="text-xs text-gray-300">Avg. $19.5K per HCP</p>
          </div>
          <div>
            <p className="text-xs font-medium text-gray-400 mb-1">Immediate Actions</p>
            <p className="text-sm text-white">Fix data match issues (234 HCPs)</p>
            <p className="text-xs text-gray-300 mt-1">Deploy omnichannel routing (156)</p>
            <p className="text-xs text-gray-300">Optimize field coverage (189)</p>
          </div>
        </div>
      </div>

      {/* HCP Level Action Plan */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-white">HCP Level Action Plan - Channel Prioritization</h3>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{
              background: 'rgba(30, 41, 59, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
            <Download className="w-4 h-4" />
            Download HCP Recovery List
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Channel Priority Matrix */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Channel Priority Matrix</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 rounded" style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-red-400">High-Value Recovery</span>
                  <span className="text-lg font-bold text-white">168</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Champions & Growers via Personal Channels</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Detailing:</span>
                    <span className="text-white">89 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Speaker Programs:</span>
                    <span className="text-white">45 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Samples:</span>
                    <span className="text-white">34 HCPs</span>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded" style={{ background: 'rgba(251, 146, 60, 0.1)', border: '1px solid rgba(251, 146, 60, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-orange-400">Digital Optimization</span>
                  <span className="text-lg font-bold text-white">186</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Converters & Maintainers via Digital</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">HQ Emails:</span>
                    <span className="text-white">67 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Medscape eDetails:</span>
                    <span className="text-white">78 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Doximity Alerts:</span>
                    <span className="text-white">41 HCPs</span>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded" style={{ background: 'rgba(251, 191, 36, 0.1)', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-yellow-400">Monitor & Nurture</span>
                  <span className="text-lg font-bold text-white">88</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Defenders via Automated Touch</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Display Ads:</span>
                    <span className="text-white">45 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">3rd Party Email:</span>
                    <span className="text-white">43 HCPs</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Detailed Action Plan */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Recovery Timeline</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 1-2: Data Quality Fix</span>
                    <span className="text-xs text-gray-400">234 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Vendor reconciliation, data cleansing, match rate improvement</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 2-4: Channel Activation</span>
                    <span className="text-xs text-gray-400">156 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Deploy omnichannel routing, preference-based engagement</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 3-6: Territory Optimization</span>
                    <span className="text-xs text-gray-400">189 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Field reallocation, virtual coverage expansion</p>
                </div>
              </div>
            </div>
            
            {showDetailedPlan && (
              <div className="mt-4 pt-4 border-t border-gray-700 space-y-2">
                <h5 className="text-xs font-medium text-gray-400 mb-2">Specific Actions by Microsegment:</h5>
                <div className="text-xs space-y-1">
                  <div>
                    <span className="text-orange-400">Champions (45 HCPs):</span>
                    <span className="text-gray-300 ml-2">Prioritize through detailing + speaker programs, 3.5 touches/month</span>
                  </div>
                  <div>
                    <span className="text-orange-400">Growers (123 HCPs):</span>
                    <span className="text-gray-300 ml-2">Mixed channel approach with samples, 2.8 touches/month</span>
                  </div>
                  <div>
                    <span className="text-orange-400">Converters (98 HCPs):</span>
                    <span className="text-gray-300 ml-2">Digital-first with Medscape/Doximity, 2.3 touches/month</span>
                  </div>
                  <div>
                    <span className="text-orange-400">Maintainers (89 HCPs):</span>
                    <span className="text-gray-300 ml-2">HQ emails + periodic field touch, 1.8 touches/month</span>
                  </div>
                  <div>
                    <span className="text-orange-400">Defenders (87 HCPs):</span>
                    <span className="text-gray-300 ml-2">Automated digital engagement, 1.2 touches/month</span>
                  </div>
                </div>
              </div>
            )}
            
            <button 
              onClick={() => setShowDetailedPlan(!showDetailedPlan)}
              className="mt-4 text-sm text-orange-400 hover:text-orange-300"
            >
              {showDetailedPlan ? 'Hide Microsegment Details' : 'Show Microsegment Details'}
            </button>
          </div>
        </div>
      </div>

      {/* Action Button */}
      <div className="flex justify-end pt-4">
        <button
          onClick={onComplete}
          className="flex items-center gap-2 px-6 py-3 rounded-lg text-white font-medium transition-all"
          style={{
            background: 'linear-gradient(135deg, #f97316, #ea580c)',
            boxShadow: '0 4px 12px rgba(249, 115, 22, 0.3)'
          }}
        >
          Continue to Engagement Analysis
        </button>
      </div>
    </div>
  );
}