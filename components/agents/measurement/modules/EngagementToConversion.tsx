'use client';

import { useState } from 'react';
import { 
  TrendingUp, Activity, DollarSign, FileText, 
  Download, BarChart3, ArrowRight, ArrowDown, ArrowUp, Minus
} from 'lucide-react';
import { DynamicCrossTab } from '@/components/charts/measurement/DynamicCrossTab';
import { DriverAnalysisPanel } from '@/components/charts/measurement/DriverAnalysisPanel';
import { Line, Bar } from 'recharts';

interface EngagementToConversionProps {
  data: any;
  onComplete: () => void;
}

export function EngagementToConversion({ data, onComplete }: EngagementToConversionProps) {
  const [selectedMetric, setSelectedMetric] = useState('nbrx');
  const [selectedGroup, setSelectedGroup] = useState('microsegment');
  const [selectedXAxis, setSelectedXAxis] = useState('microsegment');
  const [selectedYAxis, setSelectedYAxis] = useState('persona');
  const [selectedMicrosegmentFilter, setSelectedMicrosegmentFilter] = useState<string>('all');

  // Mock data
  const conversionMetrics = {
    nbrx: { 
      current: 423, 
      trend: [380, 395, 410, 423],
      change: '+3.2%',
      monthlyData: [
        { month: 'Q1', value: 380 },
        { month: 'Q2', value: 395 },
        { month: 'Q3', value: 410 },
        { month: 'Q4', value: 423 }
      ]
    },
    trx: { 
      current: 1256, 
      trend: [1180, 1210, 1235, 1256],
      change: '+1.7%',
      monthlyData: [
        { month: 'Q1', value: 1180 },
        { month: 'Q2', value: 1210 },
        { month: 'Q3', value: 1235 },
        { month: 'Q4', value: 1256 }
      ]
    },
    claims: { 
      current: 892, 
      trend: [850, 865, 878, 892],
      change: '+1.6%',
      monthlyData: [
        { month: 'Q1', value: 850 },
        { month: 'Q2', value: 865 },
        { month: 'Q3', value: 878 },
        { month: 'Q4', value: 892 }
      ]
    }
  };

  // HCP Segmentation Data
  const hcpSegmentation = {
    incliners: {
      count: 178,
      percentage: 42.1,
      avgNBRx: 38.5,
      trend: '+18.3%',
      characteristics: {
        'Champions': 89,
        'Growers': 56,
        'Converters': 33
      }
    },
    stable: {
      count: 156,
      percentage: 36.9,
      avgNBRx: 22.3,
      trend: '+0.8%',
      characteristics: {
        'Maintainers': 78,
        'Converters': 45,
        'Growers': 33
      }
    },
    decliners: {
      count: 89,
      percentage: 21.0,
      avgNBRx: 15.2,
      trend: '-12.4%',
      characteristics: {
        'Defenders': 45,
        'Maintainers': 28,
        'Converters': 16
      }
    }
  };

  const droppedHCPs = {
    total: 1501,
    byMicrosegment: {
      'Champions': 156,
      'Growers': 412,
      'Converters': 389,
      'Maintainers': 298,
      'Defenders': 246
    },
    byPersona: {
      'Formulary': 542,
      'Referral Pathways': 389,
      'Side Effects': 285,
      'Insurance': 178,
      'Diagnostic': 107
    },
    byPerformance: {
      'Top 20%': 112,
      'Top 40%': 234,
      'Middle 20%': 398,
      'Bottom 40%': 412,
      'Bottom 20%': 345
    },
    byPotential: {
      'Very High': 178,
      'High': 312,
      'Medium': 489,
      'Low': 334,
      'Very Low': 188
    }
  };

  const conversionByGroup = {
    microsegment: {
      'Champions': { nbrx: 38.2, trx: 142.3, claims: 98.5 },
      'Growers': { nbrx: 28.5, trx: 98.7, claims: 72.3 },
      'Converters': { nbrx: 22.1, trx: 76.4, claims: 58.2 },
      'Maintainers': { nbrx: 18.7, trx: 62.1, claims: 45.6 },
      'Defenders': { nbrx: 12.3, trx: 45.8, claims: 32.1 }
    },
    persona: {
      'Formulary': { nbrx: 32.1, trx: 112.3, claims: 82.5 },
      'Referral Pathways': { nbrx: 28.7, trx: 98.4, claims: 71.2 },
      'Side Effects': { nbrx: 24.3, trx: 84.2, claims: 62.1 },
      'Insurance': { nbrx: 19.8, trx: 68.5, claims: 48.7 },
      'Diagnostic': { nbrx: 15.2, trx: 52.3, claims: 38.4 }
    },
    performance: {
      'Top 20%': { nbrx: 42.3, trx: 156.2, claims: 112.3 },
      'Top 40%': { nbrx: 31.2, trx: 108.4, claims: 78.5 },
      'Middle 20%': { nbrx: 22.8, trx: 78.2, claims: 56.4 },
      'Bottom 40%': { nbrx: 16.4, trx: 56.7, claims: 41.2 },
      'Bottom 20%': { nbrx: 10.2, trx: 35.4, claims: 25.8 }
    },
    potential: {
      'Very High': { nbrx: 38.7, trx: 134.2, claims: 98.6 },
      'High': { nbrx: 29.3, trx: 102.1, claims: 74.8 },
      'Medium': { nbrx: 21.5, trx: 74.8, claims: 54.3 },
      'Low': { nbrx: 15.8, trx: 54.6, claims: 39.8 },
      'Very Low': { nbrx: 9.4, trx: 32.5, claims: 23.7 }
    }
  };

  const nbrxDrivers = [
    {
      factor: 'Unresolved Formulary Access Barriers',
      impact: 'high' as const,
      affected_hcps: 542,
      confidence: 0.91,
      recommendation: 'Deploy dedicated formulary navigation team. Provide bridge programs for Champions segment. Expected: 65% resolution in 30 days'
    },
    {
      factor: 'Complex Referral Pathway Navigation',
      impact: 'high' as const,
      affected_hcps: 389,
      confidence: 0.87,
      recommendation: 'Implement referral coordinator program. Create specialist network maps. Reduce referral time by 40%'
    },
    {
      factor: 'Clinical Confidence and Experience Gaps',
      impact: 'medium' as const,
      affected_hcps: 285,
      confidence: 0.78,
      recommendation: 'Launch peer-to-peer education programs. Deploy virtual training modules. Target 80% confidence improvement'
    },
    {
      factor: 'Prior Authorization Complexity',
      impact: 'medium' as const,
      affected_hcps: 178,
      confidence: 0.74,
      recommendation: 'Provide PA concierge service. Create pre-populated forms. Reduce approval time from 7 to 2 days'
    },
    {
      factor: 'Patient Affordability Concerns',
      impact: 'medium' as const,
      affected_hcps: 156,
      confidence: 0.72,
      recommendation: 'Expand patient assistance programs. Implement copay support. Target 90% patient access rate'
    },
    {
      factor: 'Lack of Peer Advocacy',
      impact: 'low' as const,
      affected_hcps: 98,
      confidence: 0.68,
      recommendation: 'Identify and engage KOL champions. Create peer success stories. Increase advocacy by 50%'
    }
  ];

  const declinerDrivers = [
    {
      factor: 'Competitive Switching - New Alternative Launched',
      impact: 'high' as const,
      affected_hcps: 45,
      confidence: 0.88,
      recommendation: 'Strengthen differentiation messaging. Highlight unique value proposition. Deploy retention program'
    },
    {
      factor: 'Negative Clinical Experience',
      impact: 'high' as const,
      affected_hcps: 28,
      confidence: 0.82,
      recommendation: 'Provide intensive clinical support. Address side effect management. Deploy nurse educator support'
    },
    {
      factor: 'Loss of Insurance Coverage',
      impact: 'medium' as const,
      affected_hcps: 16,
      confidence: 0.75,
      recommendation: 'Activate bridge program immediately. Work with payers for reinstatement. Provide alternative access options'
    }
  ];

  const trxDrivers = [
    {
      factor: 'Patient Adherence and Persistence Issues',
      impact: 'high' as const,
      affected_hcps: 423,
      confidence: 0.89,
      recommendation: 'Deploy comprehensive patient support program. Implement digital adherence tools. Target 75% persistence at 6 months'
    },
    {
      factor: 'Side Effect Management Burden',
      impact: 'high' as const,
      affected_hcps: 367,
      confidence: 0.85,
      recommendation: 'Provide nurse educator support. Create management protocols. Reduce discontinuation by 35%'
    },
    {
      factor: 'Insufficient Patient Support Resources',
      impact: 'medium' as const,
      affected_hcps: 312,
      confidence: 0.76,
      recommendation: 'Launch 24/7 patient hotline. Develop mobile app for patient engagement. Increase satisfaction to 85%'
    }
  ];

  const currentDrivers = selectedMetric === 'nbrx' ? nbrxDrivers : trxDrivers;

  return (
    <div className="p-6 space-y-6">
      {/* Title and Executive Summary Section */}
      <div className="pb-6 border-b border-gray-700">
        <h2 className="text-2xl font-semibold text-white mb-4">Engagement to Conversion Analysis</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Executive Summary */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h3 className="text-sm font-medium text-gray-400 mb-3">Executive Summary</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">NBRx (New-to-Brand)</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">423</span>
                  <span className="text-xs text-green-400">+3.2%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">TRx (Total Rx)</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">1,256</span>
                  <span className="text-xs text-green-400">+1.7%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Claims Initiations</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">892</span>
                  <span className="text-xs text-green-400">+1.6%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Non-Converting HCPs</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">1,501</span>
                  <span className="text-xs text-red-400">15.5% drop</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-300">Conversion Rate</span>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-semibold text-white">22.0%</span>
                  <span className="text-xs text-orange-400">vs 25% target</span>
                </div>
              </div>
            </div>
          </div>

          {/* Key Insights & Recommendations */}
          <div className="p-4 rounded-lg" style={{
            background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
            border: '1px solid rgba(249, 115, 22, 0.3)'
          }}>
            <h3 className="text-sm font-medium text-orange-400 mb-3">Key Insights & Recommendations</h3>
            <ul className="space-y-2 text-sm text-gray-300">
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                <span>Address formulary barriers (542 HCPs) - Expected $12.3M revenue impact</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                <span>Simplify referral pathways for Champions/Growers - Improve NBRx by 35%</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                <span>Deploy patient support programs - Increase persistence to 75% at 6 months</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                <span>Accelerate prior authorization - Reduce approval time from 7 to 2 days</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-orange-400">•</span>
                <span>Focus on declining HCPs (89) to prevent further revenue loss</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Conversion Metrics Visualization */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">Quarterly Conversion Metrics</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* NBRx Chart */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-medium text-gray-300">NBRx (New-to-Brand)</h4>
              <span className={`text-xs ${conversionMetrics.nbrx.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                {conversionMetrics.nbrx.change}
              </span>
            </div>
            <div className="h-32 relative">
              <svg className="w-full h-full" viewBox="0 0 200 100">
                <polyline
                  fill="none"
                  stroke="url(#gradient-nbrx)"
                  strokeWidth="2"
                  points={conversionMetrics.nbrx.trend.map((value, index) => {
                    const x = (index / (conversionMetrics.nbrx.trend.length - 1)) * 180 + 10;
                    const y = 90 - ((value - 350) / 100) * 80;
                    return `${x},${y}`;
                  }).join(' ')}
                />
                <defs>
                  <linearGradient id="gradient-nbrx" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#22d397" />
                    <stop offset="100%" stopColor="#10b981" />
                  </linearGradient>
                </defs>
                {conversionMetrics.nbrx.trend.map((value, index) => {
                  const x = (index / (conversionMetrics.nbrx.trend.length - 1)) * 180 + 10;
                  const y = 90 - ((value - 350) / 100) * 80;
                  return (
                    <g key={index}>
                      <circle cx={x} cy={y} r="3" fill="#22d397" />
                      <text x={x} y={y - 8} fontSize="10" fill="#fff" textAnchor="middle">
                        {value}
                      </text>
                      <text x={x} y="98" fontSize="8" fill="#9ca3af" textAnchor="middle">
                        Q{index + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{conversionMetrics.nbrx.current}</p>
            <p className="text-xs text-gray-400">Current Quarter</p>
          </div>

          {/* TRx Chart */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-medium text-gray-300">TRx (Total Rx)</h4>
              <span className={`text-xs ${conversionMetrics.trx.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                {conversionMetrics.trx.change}
              </span>
            </div>
            <div className="h-32 relative">
              <svg className="w-full h-full" viewBox="0 0 200 100">
                <polyline
                  fill="none"
                  stroke="url(#gradient-trx)"
                  strokeWidth="2"
                  points={conversionMetrics.trx.trend.map((value, index) => {
                    const x = (index / (conversionMetrics.trx.trend.length - 1)) * 180 + 10;
                    const y = 90 - ((value - 1150) / 150) * 80;
                    return `${x},${y}`;
                  }).join(' ')}
                />
                <defs>
                  <linearGradient id="gradient-trx" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#06b6d4" />
                  </linearGradient>
                </defs>
                {conversionMetrics.trx.trend.map((value, index) => {
                  const x = (index / (conversionMetrics.trx.trend.length - 1)) * 180 + 10;
                  const y = 90 - ((value - 1150) / 150) * 80;
                  return (
                    <g key={index}>
                      <circle cx={x} cy={y} r="3" fill="#3b82f6" />
                      <text x={x} y={y - 8} fontSize="10" fill="#fff" textAnchor="middle">
                        {value}
                      </text>
                      <text x={x} y="98" fontSize="8" fill="#9ca3af" textAnchor="middle">
                        Q{index + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{conversionMetrics.trx.current}</p>
            <p className="text-xs text-gray-400">Current Quarter</p>
          </div>

          {/* Claims Chart */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.5)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div className="flex justify-between items-center mb-3">
              <h4 className="text-sm font-medium text-gray-300">Claims Initiations</h4>
              <span className={`text-xs ${conversionMetrics.claims.change.startsWith('+') ? 'text-green-400' : 'text-red-400'}`}>
                {conversionMetrics.claims.change}
              </span>
            </div>
            <div className="h-32 relative">
              <svg className="w-full h-full" viewBox="0 0 200 100">
                <polyline
                  fill="none"
                  stroke="url(#gradient-claims)"
                  strokeWidth="2"
                  points={conversionMetrics.claims.trend.map((value, index) => {
                    const x = (index / (conversionMetrics.claims.trend.length - 1)) * 180 + 10;
                    const y = 90 - ((value - 830) / 80) * 80;
                    return `${x},${y}`;
                  }).join(' ')}
                />
                <defs>
                  <linearGradient id="gradient-claims" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#ec4899" />
                  </linearGradient>
                </defs>
                {conversionMetrics.claims.trend.map((value, index) => {
                  const x = (index / (conversionMetrics.claims.trend.length - 1)) * 180 + 10;
                  const y = 90 - ((value - 830) / 80) * 80;
                  return (
                    <g key={index}>
                      <circle cx={x} cy={y} r="3" fill="#a855f7" />
                      <text x={x} y={y - 8} fontSize="10" fill="#fff" textAnchor="middle">
                        {value}
                      </text>
                      <text x={x} y="98" fontSize="8" fill="#9ca3af" textAnchor="middle">
                        Q{index + 1}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <p className="text-2xl font-bold text-white mt-2">{conversionMetrics.claims.current}</p>
            <p className="text-xs text-gray-400">Current Quarter</p>
          </div>
        </div>
      </div>

      {/* HCP Segmentation by NBRx Performance */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">HCP Segmentation by NBRx Performance</h3>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Incliners */}
          <div className="p-4 rounded-lg" style={{
            background: 'linear-gradient(135deg, rgba(34, 211, 153, 0.1), rgba(16, 185, 129, 0.1))',
            border: '1px solid rgba(34, 211, 153, 0.3)'
          }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ArrowUp className="w-5 h-5 text-green-400" />
                <h4 className="text-base font-medium text-white">Incliners</h4>
              </div>
              <span className="text-xs text-green-400">{hcpSegmentation.incliners.trend}</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">HCP Count</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.incliners.count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">% of Converted</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.incliners.percentage}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Avg NBRx</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.incliners.avgNBRx}</span>
              </div>
              <div className="pt-2 border-t border-gray-700">
                <p className="text-xs text-gray-400 mb-2">Top Microsegments</p>
                {Object.entries(hcpSegmentation.incliners.characteristics).slice(0, 3).map(([segment, count]) => (
                  <div key={segment} className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{segment}:</span>
                    <span className="text-white">{count} HCPs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Stable */}
          <div className="p-4 rounded-lg" style={{
            background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.1))',
            border: '1px solid rgba(59, 130, 246, 0.3)'
          }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Minus className="w-5 h-5 text-blue-400" />
                <h4 className="text-base font-medium text-white">Stable</h4>
              </div>
              <span className="text-xs text-blue-400">{hcpSegmentation.stable.trend}</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">HCP Count</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.stable.count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">% of Converted</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.stable.percentage}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Avg NBRx</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.stable.avgNBRx}</span>
              </div>
              <div className="pt-2 border-t border-gray-700">
                <p className="text-xs text-gray-400 mb-2">Top Microsegments</p>
                {Object.entries(hcpSegmentation.stable.characteristics).slice(0, 3).map(([segment, count]) => (
                  <div key={segment} className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{segment}:</span>
                    <span className="text-white">{count} HCPs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Decliners */}
          <div className="p-4 rounded-lg" style={{
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.1), rgba(220, 38, 38, 0.1))',
            border: '1px solid rgba(239, 68, 68, 0.3)'
          }}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <ArrowDown className="w-5 h-5 text-red-400" />
                <h4 className="text-base font-medium text-white">Decliners</h4>
              </div>
              <span className="text-xs text-red-400">{hcpSegmentation.decliners.trend}</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">HCP Count</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.decliners.count}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">% of Converted</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.decliners.percentage}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-400">Avg NBRx</span>
                <span className="text-sm font-medium text-white">{hcpSegmentation.decliners.avgNBRx}</span>
              </div>
              <div className="pt-2 border-t border-gray-700">
                <p className="text-xs text-gray-400 mb-2">Top Microsegments</p>
                {Object.entries(hcpSegmentation.decliners.characteristics).slice(0, 3).map(([segment, count]) => (
                  <div key={segment} className="flex justify-between text-xs mb-1">
                    <span className="text-gray-400">{segment}:</span>
                    <span className="text-white">{count} HCPs</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Profile of Non-Converting HCPs */}
      <div>
        <div className="flex items-center gap-3 mb-4">
          <h3 className="text-lg font-medium text-white">Profile of Non-Converting HCPs</h3>
          <span className="px-3 py-1 rounded-full text-xs font-medium"
            style={{
              background: 'rgba(249, 115, 22, 0.2)',
              border: '1px solid rgba(249, 115, 22, 0.4)',
              color: '#fb923c'
            }}>
            Conversion Metric: NBRx
          </span>
        </div>
        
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
              <p className="text-xs text-gray-400">Not Converting (NBRx = 0)</p>
              <p className="text-2xl font-bold text-orange-400">1,501 HCPs</p>
            </div>
          </div>
        </div>

        {/* Cross-Tab Visualization */}
        <DynamicCrossTab 
          xAxis={selectedXAxis}
          yAxis={selectedYAxis}
          data={droppedHCPs}
        />

        {/* Conversion Rate by Group */}
        <div className="mt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <h4 className="text-sm font-medium text-gray-400">
                Conversion Rate Analysis
                {selectedMicrosegmentFilter !== 'all' && (
                  <span className="ml-2 text-green-400">- {selectedMicrosegmentFilter}</span>
                )}
              </h4>
              <div className="flex gap-2">
                <select 
                  value={selectedMetric}
                  onChange={(e) => setSelectedMetric(e.target.value)}
                  className="px-3 py-1 rounded bg-gray-800 text-white text-sm border border-gray-700"
                >
                  <option value="nbrx">NBRx</option>
                  <option value="trx">TRx</option>
                  <option value="claims">Claims</option>
                </select>
                <select 
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                  className="px-3 py-1 rounded bg-gray-800 text-white text-sm border border-gray-700"
                >
                  <option value="microsegment">Microsegment</option>
                  <option value="persona">Persona</option>
                  <option value="performance">Performance</option>
                  <option value="potential">Potential</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-gray-400">Filter by:</label>
              <select
                value={selectedMicrosegmentFilter}
                onChange={(e) => setSelectedMicrosegmentFilter(e.target.value)}
                className="px-3 py-1.5 rounded bg-gray-800 text-white text-xs border border-gray-700 focus:border-green-500 focus:outline-none"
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

          <div className="space-y-3">
            {Object.entries(conversionByGroup[selectedGroup as keyof typeof conversionByGroup]).map(([group, metrics]: [string, any]) => {
              // Apply microsegment filter if not 'all' and if viewing by microsegment
              if (selectedMicrosegmentFilter !== 'all' && selectedGroup === 'microsegment' && group !== selectedMicrosegmentFilter) {
                return null;
              }
              
              // Adjust value based on filter for other groupings
              let value = metrics[selectedMetric as keyof typeof metrics];
              if (selectedMicrosegmentFilter !== 'all' && selectedGroup !== 'microsegment') {
                // Apply a modifier based on selected microsegment (mock calculation)
                const modifier = selectedMicrosegmentFilter === 'Champions' ? 1.2 : 
                               selectedMicrosegmentFilter === 'Growers' ? 1.1 :
                               selectedMicrosegmentFilter === 'Converters' ? 1.0 :
                               selectedMicrosegmentFilter === 'Maintainers' ? 0.9 : 0.8;
                value = (value * modifier).toFixed(1);
              }
              
              const maxValue = selectedMetric === 'nbrx' ? 50 : selectedMetric === 'trx' ? 200 : 150;
              const isHighPerformer = value > (maxValue * 0.7);
              
              return group ? (
                <div key={group} className="p-3 rounded-lg" style={{
                  background: isHighPerformer ? 'rgba(30, 41, 59, 0.4)' : 'rgba(30, 41, 59, 0.3)',
                  border: isHighPerformer 
                    ? '1px solid rgba(34, 211, 153, 0.2)'
                    : '1px solid rgba(255, 255, 255, 0.1)'
                }}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-white">{group}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-gray-400">
                        {value} {selectedMetric === 'nbrx' ? 'NBRx' : selectedMetric === 'trx' ? 'TRx' : 'Claims'}
                      </span>
                      {/* Progress bar next to value */}
                      <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-500 ${
                            selectedMetric === 'nbrx' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                            selectedMetric === 'trx' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                            'bg-gradient-to-r from-purple-500 to-pink-500'
                          }`}
                          style={{ width: `${Math.min(100, (value / maxValue) * 100)}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-500 ${
                        selectedMetric === 'nbrx' ? 'bg-gradient-to-r from-green-500 to-emerald-500' :
                        selectedMetric === 'trx' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' :
                        'bg-gradient-to-r from-purple-500 to-pink-500'
                      }`}
                      style={{ width: `${Math.min(100, (value / maxValue) * 100)}%` }}
                    />
                  </div>
                </div>
              ) : null;
            })}
          </div>
        </div>
      </div>

      {/* Top reasons for conversion failure */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">
          Top reasons for conversion failure ({selectedMetric === 'nbrx' ? 'NBRx Focus' : 'TRx Focus'})
        </h3>
        <DriverAnalysisPanel drivers={currentDrivers} />
      </div>

      {/* Driver Analysis for Declining HCPs */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">
          Driver Analysis for Declining HCPs (89 HCPs at Risk)
        </h3>
        <DriverAnalysisPanel drivers={declinerDrivers} />
      </div>

      {/* HCP Level Action Plan - Conversion Acceleration */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-medium text-white">HCP Level Action Plan - Conversion Acceleration</h3>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm"
            style={{
              background: 'rgba(30, 41, 59, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
            <Download className="w-4 h-4" />
            Download Conversion Priority List
          </button>
        </div>
        
        <div className="space-y-4">
          {/* Conversion Acceleration Matrix */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Conversion Acceleration Matrix</h4>
            <div className="grid grid-cols-3 gap-4">
              <div className="p-3 rounded" style={{ background: 'rgba(34, 211, 153, 0.1)', border: '1px solid rgba(34, 211, 153, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-green-400">Formulary Navigation</span>
                  <span className="text-lg font-bold text-white">542</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">High-Value HCPs Blocked</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Champions:</span>
                    <span className="text-white">156 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Growers:</span>
                    <span className="text-white">234 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Converters:</span>
                    <span className="text-white">152 HCPs</span>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-700">
                  <p className="text-xs text-green-400">Potential: +423 NBRx/month</p>
                </div>
              </div>
              
              <div className="p-3 rounded" style={{ background: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-blue-400">Patient Support</span>
                  <span className="text-lg font-bold text-white">423</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Adherence Improvement Needed</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Side Effects:</span>
                    <span className="text-white">187 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Affordability:</span>
                    <span className="text-white">156 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Complexity:</span>
                    <span className="text-white">80 HCPs</span>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-700">
                  <p className="text-xs text-blue-400">Potential: +856 TRx/month</p>
                </div>
              </div>
              
              <div className="p-3 rounded" style={{ background: 'rgba(168, 85, 247, 0.1)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-purple-400">Clinical Education</span>
                  <span className="text-lg font-bold text-white">285</span>
                </div>
                <p className="text-xs text-gray-300 mb-2">Confidence Building Required</p>
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Peer Programs:</span>
                    <span className="text-white">145 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Clinical Data:</span>
                    <span className="text-white">89 HCPs</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Guidelines:</span>
                    <span className="text-white">51 HCPs</span>
                  </div>
                </div>
                <div className="mt-2 pt-2 border-t border-gray-700">
                  <p className="text-xs text-purple-400">Potential: +234 NBRx/month</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Implementation Timeline */}
          <div className="p-4 rounded-lg" style={{
            background: 'rgba(30, 41, 59, 0.3)',
            border: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h4 className="text-sm font-medium text-gray-400 mb-3">Conversion Acceleration Timeline</h4>
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 1-2: Formulary Fast Track</span>
                    <span className="text-xs text-gray-400">542 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Deploy navigation team, expedite P&T submissions, bridge programs</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-blue-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 2-4: Patient Support Launch</span>
                    <span className="text-xs text-gray-400">423 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Activate nurse educators, copay assistance, adherence tools</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 3-6: Clinical Confidence Building</span>
                    <span className="text-xs text-gray-400">285 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Peer-to-peer programs, virtual training, KOL engagement</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 1-4: Decliner Retention Program</span>
                    <span className="text-xs text-gray-400">89 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Intensive support for declining HCPs, competitive response strategy</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-orange-500" />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-white">Week 4-8: Referral Optimization</span>
                    <span className="text-xs text-gray-400">389 HCPs</span>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">Specialist network mapping, referral coordinator program</p>
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-700">
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs text-gray-400">Expected NBRx Lift</p>
                  <p className="text-lg font-bold text-green-400">+657</p>
                  <p className="text-xs text-gray-500">per month</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Expected TRx Lift</p>
                  <p className="text-lg font-bold text-blue-400">+856</p>
                  <p className="text-xs text-gray-500">per month</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Revenue Impact</p>
                  <p className="text-lg font-bold text-orange-400">$18.7M</p>
                  <p className="text-xs text-gray-500">annualized</p>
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
          Generate Integration Plans
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}