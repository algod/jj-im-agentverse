'use client';

import { useState } from 'react';
import { 
  TrendingUp, Activity, DollarSign, FileText, 
  Download, BarChart3
} from 'lucide-react';
import { DynamicCrossTab } from '@/components/charts/measurement/DynamicCrossTab';
import { DriverAnalysisPanel } from '@/components/charts/measurement/DriverAnalysisPanel';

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
      target: 450
    },
    trx: { 
      current: 1256, 
      trend: [1180, 1210, 1235, 1256],
      change: '+1.7%',
      target: 1300
    },
    claims: { 
      current: 892, 
      trend: [850, 865, 878, 892],
      change: '+1.6%',
      target: 950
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
    },
    {
      factor: 'Competitive Product Switching',
      impact: 'medium' as const,
      affected_hcps: 234,
      confidence: 0.72,
      recommendation: 'Strengthen differentiation messaging. Highlight unique value proposition. Reduce switch rate by 40%'
    },
    {
      factor: 'Dosing Complexity Issues',
      impact: 'low' as const,
      affected_hcps: 145,
      confidence: 0.69,
      recommendation: 'Simplify dosing guidance. Provide titration support tools. Improve dosing compliance to 90%'
    }
  ];

  const currentDrivers = selectedMetric === 'nbrx' ? nbrxDrivers : trxDrivers;

  return (
    <div className="p-6 space-y-6">
      {/* Executive Summary */}
      <div className="pb-6 border-b border-gray-700">
        <h2 className="text-2xl font-semibold text-white mb-4">Engagement to Conversion Analysis</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* NBRx Card */}
          <div className="p-4 rounded-lg" style={{
            background: selectedMetric === 'nbrx' ? 
              'linear-gradient(135deg, rgba(34, 211, 153, 0.1), rgba(16, 185, 129, 0.1))' :
              'rgba(30, 41, 59, 0.5)',
            border: selectedMetric === 'nbrx' ? 
              '1px solid rgba(34, 211, 153, 0.3)' :
              '1px solid rgba(255, 255, 255, 0.1)',
            cursor: 'pointer'
          }}
          onClick={() => setSelectedMetric('nbrx')}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-sm font-medium text-gray-400">NBRx (New-to-Brand)</h3>
                <p className="text-2xl font-bold text-white mt-1">
                  {conversionMetrics.nbrx.current}
                </p>
              </div>
              <div className="text-right">
                <span className={`text-xs ${
                  conversionMetrics.nbrx.change.startsWith('+') ? 'text-green-400' : 'text-red-400'
                }`}>
                  {conversionMetrics.nbrx.change}
                </span>
                <p className="text-xs text-gray-500 mt-1">Target: {conversionMetrics.nbrx.target}</p>
              </div>
            </div>
            <div className="flex gap-1 mt-2">
              {conversionMetrics.nbrx.trend.map((value, index) => (
                <div key={index} className="flex-1 h-8 bg-gray-700 rounded relative overflow-hidden">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-green-500 to-emerald-500"
                    style={{ height: `${(value / 450) * 100}%` }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* TRx Card */}
          <div className="p-4 rounded-lg" style={{
            background: selectedMetric === 'trx' ? 
              'linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(37, 99, 235, 0.1))' :
              'rgba(30, 41, 59, 0.5)',
            border: selectedMetric === 'trx' ? 
              '1px solid rgba(59, 130, 246, 0.3)' :
              '1px solid rgba(255, 255, 255, 0.1)',
            cursor: 'pointer'
          }}
          onClick={() => setSelectedMetric('trx')}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-sm font-medium text-gray-400">TRx (Total Rx)</h3>
                <p className="text-2xl font-bold text-white mt-1">
                  {conversionMetrics.trx.current}
                </p>
              </div>
              <div className="text-right">
                <span className={`text-xs ${
                  conversionMetrics.trx.change.startsWith('+') ? 'text-green-400' : 'text-red-400'
                }`}>
                  {conversionMetrics.trx.change}
                </span>
                <p className="text-xs text-gray-500 mt-1">Target: {conversionMetrics.trx.target}</p>
              </div>
            </div>
            <div className="flex gap-1 mt-2">
              {conversionMetrics.trx.trend.map((value, index) => (
                <div key={index} className="flex-1 h-8 bg-gray-700 rounded relative overflow-hidden">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-500 to-cyan-500"
                    style={{ height: `${(value / 1300) * 100}%` }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Claims Card */}
          <div className="p-4 rounded-lg" style={{
            background: selectedMetric === 'claims' ? 
              'linear-gradient(135deg, rgba(168, 85, 247, 0.1), rgba(147, 51, 234, 0.1))' :
              'rgba(30, 41, 59, 0.5)',
            border: selectedMetric === 'claims' ? 
              '1px solid rgba(168, 85, 247, 0.3)' :
              '1px solid rgba(255, 255, 255, 0.1)',
            cursor: 'pointer'
          }}
          onClick={() => setSelectedMetric('claims')}>
            <div className="flex justify-between items-start mb-2">
              <div>
                <h3 className="text-sm font-medium text-gray-400">Claims Initiations</h3>
                <p className="text-2xl font-bold text-white mt-1">
                  {conversionMetrics.claims.current}
                </p>
              </div>
              <div className="text-right">
                <span className={`text-xs ${
                  conversionMetrics.claims.change.startsWith('+') ? 'text-green-400' : 'text-red-400'
                }`}>
                  {conversionMetrics.claims.change}
                </span>
                <p className="text-xs text-gray-500 mt-1">Target: {conversionMetrics.claims.target}</p>
              </div>
            </div>
            <div className="flex gap-1 mt-2">
              {conversionMetrics.claims.trend.map((value, index) => (
                <div key={index} className="flex-1 h-8 bg-gray-700 rounded relative overflow-hidden">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-purple-500 to-pink-500"
                    style={{ height: `${(value / 950) * 100}%` }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className="mt-4 p-4 rounded-lg" style={{
          background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
          border: '1px solid rgba(249, 115, 22, 0.3)'
        }}>
          <h3 className="text-sm font-medium text-orange-400 mb-3">Key Insights & Actions</h3>
          <ul className="space-y-2 text-sm text-gray-300">
            <li className="flex items-start gap-2">
              <span className="text-orange-400">•</span>
              Address formulary barriers (542 HCPs) - Expected $12.3M revenue impact
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-400">•</span>
              Simplify referral pathways for Champions/Growers - Improve NBRx by 35%
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-400">•</span>
              Deploy patient support programs - Increase persistence to 75% at 6 months
            </li>
            <li className="flex items-start gap-2">
              <span className="text-orange-400">•</span>
              Accelerate prior authorization - Reduce approval time from 7 to 2 days
            </li>
          </ul>
        </div>
      </div>

      {/* Profile of Non-Converting HCPs */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">Profile of Non-Converting HCPs</h3>
        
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
              <p className="text-xs text-gray-400">Not Converting</p>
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
        </button>
      </div>
    </div>
  );
}