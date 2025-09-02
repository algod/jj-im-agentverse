'use client';

import { useState } from 'react';
import { 
  TrendingUp, Users, Activity, Download, 
  Mail, Globe, Phone, User, BarChart3
} from 'lucide-react';
import { DynamicCrossTab } from '@/components/charts/measurement/DynamicCrossTab';
import { DriverAnalysisPanel } from '@/components/charts/measurement/DriverAnalysisPanel';

interface ExecutionToEngagementProps {
  data: any;
  onComplete: () => void;
}

export function ExecutionToEngagement({ data, onComplete }: ExecutionToEngagementProps) {
  const [selectedXAxis, setSelectedXAxis] = useState('microsegment');
  const [selectedYAxis, setSelectedYAxis] = useState('preference');
  const [selectedMicrosegmentFilter, setSelectedMicrosegmentFilter] = useState<string>('all');
  const [selectedContentFilter, setSelectedContentFilter] = useState<string>('all');

  // Mock data
  const droppedHCPs = {
    total: 481,
    byMicrosegment: {
      'Champions': 52,
      'Growers': 134,
      'Converters': 108,
      'Maintainers': 98,
      'Defenders': 89
    },
    byPersona: {
      'Formulary': 182,
      'Referral Pathways': 129,
      'Side Effects': 95,
      'Insurance': 48,
      'Diagnostic': 27
    },
    byPerformance: {
      'Top 20%': 38,
      'Top 40%': 72,
      'Middle 20%': 125,
      'Bottom 40%': 142,
      'Bottom 20%': 104
    },
    byPotential: {
      'Very High': 48,
      'High': 96,
      'Medium': 168,
      'Low': 108,
      'Very Low': 61
    },
    byPreference: {
      'Field-Heavy': 215,
      'Digital-First': 142,
      'Balanced': 89,
      'Email-Preferred': 35
    }
  };

  const engagementByChannel = {
    // Personal Channels
    'Detailing': { 
      rate: 72.3, 
      cei: 3.8,
      trend: '+1.2%',
      category: 'Personal',
      microsegments: {
        'Champions': 82.1,
        'Growers': 75.4,
        'Converters': 71.2,
        'Maintainers': 68.5,
        'Defenders': 65.3
      }
    },
    'Samples': { 
      rate: 68.5, 
      cei: 3.2,
      trend: '+2.8%',
      category: 'Personal',
      microsegments: {
        'Champions': 78.3,
        'Growers': 71.2,
        'Converters': 67.8,
        'Maintainers': 64.2,
        'Defenders': 60.5
      }
    },
    'Speaker Programs': { 
      rate: 62.4, 
      cei: 3.5,
      trend: '+0.9%',
      category: 'Personal',
      microsegments: {
        'Champions': 72.1,
        'Growers': 65.3,
        'Converters': 61.8,
        'Maintainers': 58.2,
        'Defenders': 54.6
      }
    },
    // Digital Channels
    'Display Ads': { 
      rate: 28.4, 
      cei: 1.9,
      trend: '+0.5%',
      category: 'Digital',
      microsegments: {
        'Champions': 35.4,
        'Growers': 30.8,
        'Converters': 27.3,
        'Maintainers': 24.9,
        'Defenders': 22.2
      }
    },
    'Medscape Alerts': { 
      rate: 42.3, 
      cei: 2.4,
      trend: '+3.2%',
      category: 'Digital',
      microsegments: {
        'Champions': 49.8,
        'Growers': 44.2,
        'Converters': 41.5,
        'Maintainers': 38.7,
        'Defenders': 35.1
      }
    },
    'Doximity Alerts': { 
      rate: 39.7, 
      cei: 2.2,
      trend: '+2.1%',
      category: 'Digital',
      microsegments: {
        'Champions': 46.2,
        'Growers': 41.5,
        'Converters': 38.9,
        'Maintainers': 36.2,
        'Defenders': 32.8
      }
    },
    'Medscape eDetails': { 
      rate: 38.2, 
      cei: 2.8,
      trend: '+5.1%',
      category: 'Digital',
      microsegments: {
        'Champions': 45.7,
        'Growers': 40.2,
        'Converters': 37.5,
        'Maintainers': 34.8,
        'Defenders': 31.1
      }
    },
    'Doximity eDetails': { 
      rate: 36.8, 
      cei: 2.6,
      trend: '+4.3%',
      category: 'Digital',
      microsegments: {
        'Champions': 43.2,
        'Growers': 38.6,
        'Converters': 35.9,
        'Maintainers': 33.4,
        'Defenders': 29.8
      }
    },
    'HQ Emails': { 
      rate: 45.6, 
      cei: 2.3,
      trend: '-2.3%',
      category: 'Digital',
      microsegments: {
        'Champions': 52.3,
        'Growers': 47.8,
        'Converters': 44.2,
        'Maintainers': 41.6,
        'Defenders': 38.4
      }
    },
    '3rd Party Emails': { 
      rate: 32.1, 
      cei: 1.8,
      trend: '-0.7%',
      category: 'Digital',
      microsegments: {
        'Champions': 38.5,
        'Growers': 34.2,
        'Converters': 31.6,
        'Maintainers': 28.9,
        'Defenders': 25.7
      }
    }
  };

  const engagementByContent = {
    'Clinical Data': {
      rate: 68.5,
      trend: '+3.2%',
      microsegments: {
        'Champions': 78.2,
        'Growers': 71.3,
        'Converters': 67.8,
        'Maintainers': 64.2,
        'Defenders': 60.5
      }
    },
    'Patient Outcomes': {
      rate: 62.3,
      trend: '+1.8%',
      microsegments: {
        'Champions': 72.1,
        'Growers': 65.4,
        'Converters': 61.2,
        'Maintainers': 57.8,
        'Defenders': 54.3
      }
    },
    'Dosing Guidelines': {
      rate: 54.7,
      trend: '-0.5%',
      microsegments: {
        'Champions': 62.3,
        'Growers': 56.8,
        'Converters': 53.2,
        'Maintainers': 49.6,
        'Defenders': 46.4
      }
    },
    'Formulary Support': {
      rate: 48.2,
      trend: '+2.1%',
      microsegments: {
        'Champions': 56.7,
        'Growers': 50.2,
        'Converters': 46.5,
        'Maintainers': 43.8,
        'Defenders': 40.1
      }
    }
  };

  // Helper functions for filtered rates
  const getFilteredRate = (channelData: any, microsegment: string) => {
    if (microsegment === 'all') {
      return channelData.rate;
    }
    return channelData.microsegments[microsegment] || channelData.rate;
  };

  const getFilteredTrend = (channelData: any, microsegment: string) => {
    if (microsegment === 'all') {
      return channelData.trend;
    }
    const segmentRate = channelData.microsegments[microsegment];
    const avgRate = channelData.rate;
    const diff = segmentRate - avgRate;
    return diff > 0 ? `+${(diff / 10).toFixed(1)}%` : `${(diff / 10).toFixed(1)}%`;
  };

  const getFilteredCEI = (channelData: any, microsegment: string) => {
    if (microsegment === 'all') {
      return channelData.cei;
    }
    // Adjust CEI based on microsegment performance
    const adjustment = (channelData.microsegments[microsegment] - channelData.rate) / 20;
    return Math.max(1, Math.min(5, channelData.cei + adjustment)).toFixed(1);
  };

  const ceiTrend = [2.8, 3.0, 3.1, 3.2];
  
  const driverAnalysis = [
    {
      factor: 'Content-Channel Alignment Issues',
      impact: 'high' as const,
      affected_hcps: 287,
      confidence: 0.88,
      recommendation: 'Realign content delivery to match HCP channel preferences. Deploy barrier-specific content through preferred channels'
    },
    {
      factor: 'HCP Engagement Preference Mismatch',
      impact: 'high' as const,
      affected_hcps: 234,
      confidence: 0.85,
      recommendation: 'Implement preference-based routing. Shift field resources to high-touch HCPs, digital for self-service segments'
    },
    {
      factor: 'Message Fatigue and Oversaturation',
      impact: 'medium' as const,
      affected_hcps: 198,
      confidence: 0.79,
      recommendation: 'Optimize frequency caps per microsegment. Reduce touchpoints for Defenders, increase for Champions'
    },
    {
      factor: 'Digital Platform Access Barriers',
      impact: 'medium' as const,
      affected_hcps: 156,
      confidence: 0.76,
      recommendation: 'Simplify digital authentication process. Provide single sign-on and mobile-optimized experiences'
    },
    {
      factor: 'Timing and Frequency Optimization Gaps',
      impact: 'medium' as const,
      affected_hcps: 134,
      confidence: 0.72,
      recommendation: 'Deploy AI-based best-time-to-engage. Leverage HCP availability patterns and preference data'
    },
    {
      factor: 'Competitive Share of Voice',
      impact: 'low' as const,
      affected_hcps: 98,
      confidence: 0.68,
      recommendation: 'Increase presence in key channels. Focus on differentiated value messaging'
    },
    {
      factor: 'Content Relevance to Barrier Profile',
      impact: 'low' as const,
      affected_hcps: 87,
      confidence: 0.71,
      recommendation: 'Map content to specific HCP barriers. Prioritize formulary content for affected segments'
    },
    {
      factor: 'Multi-channel Coordination Failures',
      impact: 'low' as const,
      affected_hcps: 45,
      confidence: 0.65,
      recommendation: 'Implement omnichannel orchestration platform. Ensure consistent messaging across touchpoints'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Executive Summary */}
      <div className="pb-6 border-b border-gray-700">
        <h2 className="text-2xl font-semibold text-white mb-4">Execution to Engagement Analysis</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Executive Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Overall Engagement Rate</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">80.0%</span>
                  <span className="text-xs text-green-400">+2.1%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Customer Engagement Index</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-blue-400">3.2</span>
                  <span className="text-xs text-green-400">+0.1</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Dropped HCPs</span>
                <span className="text-lg font-semibold text-orange-400">481</span>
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
                Fix content-channel alignment (287 HCPs) - Expected 35% engagement lift
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                Deploy preference-based routing for Champions/Growers - Improve CEI by 0.4
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                Optimize engagement frequency by microsegment - Reduce fatigue by 23%
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                Implement omnichannel orchestration - Increase coordination efficiency by 40%
              </li>
            </ul>
          </div>
        </div>

        {/* CEI Trend */}
        <div className="mt-4 p-4 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <div className="flex justify-between items-center mb-3">
            <h4 className="text-sm font-medium text-gray-400">CEI Score Trend</h4>
            <div className="flex gap-2 text-xs">
              {ceiTrend.map((cei, index) => (
                <span key={index} className={`px-2 py-1 rounded ${
                  index === ceiTrend.length - 1 ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'
                }`}>
                  Q{index + 1}: {cei}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-400">
            <Activity className="w-4 h-4" />
            <span>Customer Engagement Index showing steady improvement</span>
          </div>
        </div>
      </div>

      {/* Profile of HCPs with Low Engagement */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">Profile of HCPs with Low Engagement</h3>
        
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
                <option value="preference">Preference</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 block mb-1">Y-Axis</label>
              <select 
                value={selectedYAxis}
                onChange={(e) => setSelectedYAxis(e.target.value)}
                className="px-3 py-2 rounded bg-gray-800 text-white text-sm border border-gray-700"
              >
                <option value="preference">Preference</option>
                <option value="persona">Persona</option>
                <option value="microsegment">Microsegment</option>
                <option value="performance">Performance</option>
                <option value="potential">Potential</option>
              </select>
            </div>
            <div className="ml-auto">
              <p className="text-xs text-gray-400">Total Dropped</p>
              <p className="text-2xl font-bold text-orange-400">481 HCPs</p>
            </div>
          </div>
        </div>

        {/* Cross-Tab Visualization */}
        <DynamicCrossTab 
          xAxis={selectedXAxis}
          yAxis={selectedYAxis}
          data={droppedHCPs}
        />

        {/* Engagement by Channel */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-400">
              Engagement Rate by Channel
              {selectedMicrosegmentFilter !== 'all' && (
                <span className="ml-2 text-blue-400">- {selectedMicrosegmentFilter}</span>
              )}
            </h4>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-400">Filter by:</label>
              <select
                value={selectedMicrosegmentFilter}
                onChange={(e) => setSelectedMicrosegmentFilter(e.target.value)}
                className="px-3 py-1.5 rounded bg-gray-800 text-white text-xs border border-gray-700 focus:border-blue-500 focus:outline-none"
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
              <span className="ml-auto flex items-center gap-1 px-2 py-0.5 rounded bg-blue-600/20 border border-blue-600/30">
                <span className="text-blue-400 font-medium">{selectedMicrosegmentFilter}</span>
                <span className="text-gray-400">segment view</span>
              </span>
            )}
          </div>
          <div className="space-y-2">
            {Object.entries(engagementByChannel).map(([channel, data]) => (
              <div key={channel} className="rounded-lg" style={{
                background: selectedMicrosegmentFilter !== 'all' && data.microsegments[selectedMicrosegmentFilter as keyof typeof data.microsegments] > 60 
                  ? 'rgba(30, 41, 59, 0.4)' 
                  : 'rgba(30, 41, 59, 0.3)',
                border: selectedMicrosegmentFilter !== 'all' && data.microsegments[selectedMicrosegmentFilter as keyof typeof data.microsegments] > 60
                  ? '1px solid rgba(59, 130, 246, 0.2)'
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
                        <span className="ml-2 text-xs text-blue-400">
                          CEI: {getFilteredCEI(data, selectedMicrosegmentFilter)}
                        </span>
                        <span className={`ml-2 text-xs ${
                          getFilteredTrend(data, selectedMicrosegmentFilter).startsWith('+') ? 'text-green-400' : 'text-red-400'
                        }`}>{getFilteredTrend(data, selectedMicrosegmentFilter)}</span>
                      </div>
                      {/* Progress bar */}
                      <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-blue-500 to-cyan-500"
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

        {/* Engagement by Content Purpose */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-sm font-medium text-gray-400">
              Engagement Rate by Content Purpose
              {selectedContentFilter !== 'all' && (
                <span className="ml-2 text-purple-400">- {selectedContentFilter}</span>
              )}
            </h4>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-400">Filter by:</label>
              <select
                value={selectedContentFilter}
                onChange={(e) => setSelectedContentFilter(e.target.value)}
                className="px-3 py-1.5 rounded bg-gray-800 text-white text-xs border border-gray-700 focus:border-purple-500 focus:outline-none"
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
          <div className="space-y-2">
            {Object.entries(engagementByContent).map(([content, data]) => {
              const filteredRate = selectedContentFilter === 'all' 
                ? data.rate 
                : data.microsegments[selectedContentFilter as keyof typeof data.microsegments] || data.rate;
              
              return (
                <div key={content} className="rounded-lg" style={{
                  background: selectedContentFilter !== 'all' && filteredRate > 60 
                    ? 'rgba(30, 41, 59, 0.4)' 
                    : 'rgba(30, 41, 59, 0.3)',
                  border: selectedContentFilter !== 'all' && filteredRate > 60
                    ? '1px solid rgba(168, 85, 247, 0.2)'
                    : '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <div className="p-4">
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-white">{content}</span>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <span className="text-lg font-semibold text-white">{filteredRate}%</span>
                          <span className={`ml-2 text-xs ${
                            data.trend.startsWith('+') ? 'text-green-400' : 'text-red-400'
                          }`}>{data.trend}</span>
                        </div>
                        {/* Progress bar */}
                        <div className="w-24 h-2 bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                            style={{ width: `${filteredRate}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top reasons for engagement dropoff */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">Top reasons for engagement dropoff</h3>
        <DriverAnalysisPanel drivers={driverAnalysis} />
      </div>

      {/* HCP Level Action Plan - Channel Optimization */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-white">HCP Level Action Plan - Channel Optimization</h3>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{
              background: 'rgba(30, 41, 59, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
            <Download className="w-4 h-4" />
            Download Engagement Recovery List
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Channel Optimization Matrix */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Channel Optimization Matrix</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 rounded" style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-blue-400">Personal Touch Priority</span>
                  <span className="text-lg font-bold text-white">234</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Champions & Growers - High Touch</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Detailing:</span>
                    <span className="text-white">112 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Speaker Programs:</span>
                    <span className="text-white">78 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Samples:</span>
                    <span className="text-white">44 HCPs</span>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded" style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-purple-400">Digital Enhancement</span>
                  <span className="text-lg font-bold text-white">198</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Converters & Maintainers - Digital First</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Medscape Suite:</span>
                    <span className="text-white">87 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Doximity Suite:</span>
                    <span className="text-white">65 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">HQ Emails:</span>
                    <span className="text-white">46 HCPs</span>
                  </div>
                </div>
              </div>
              
              <div className="p-3 rounded" style={{ background: 'rgba(251, 191, 36, 0.1)', border: '1px solid rgba(251, 191, 36, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-yellow-400">Frequency Optimization</span>
                  <span className="text-lg font-bold text-white">49</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Defenders - Reduced Touch</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Display Ads:</span>
                    <span className="text-white">28 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">3rd Party Email:</span>
                    <span className="text-white">21 HCPs</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Content Strategy Realignment */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Content Strategy Realignment</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 1-2: Content-Channel Mapping</span>
                    <span className="text-xs text-gray-400">287 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Align barrier-specific content with preferred channels</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 2-3: Preference-Based Routing</span>
                    <span className="text-xs text-gray-400">234 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Deploy omnichannel orchestration based on HCP preferences</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 3-4: Frequency Optimization</span>
                    <span className="text-xs text-gray-400">198 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Adjust touchpoint frequency to reduce fatigue</p>
                </div>
              </div>
            </div>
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
          Continue to Conversion Analysis
        </button>
      </div>
    </div>
  );
}