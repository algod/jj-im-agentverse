'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, CheckCircle, XCircle, Activity } from 'lucide-react';
import { generateFunnelMetrics } from '@/lib/workflows/measurement-workflow';

interface TrendComparisonProps {
  currentQuarter: string;
  comparisonQuarters: string[];
  metrics: any;
}

export function TrendComparison({ currentQuarter, comparisonQuarters, metrics }: TrendComparisonProps) {
  // Get real quarterly data
  const allQuarters = [...comparisonQuarters, currentQuarter];
  const historicalData: Record<string, any> = {};
  const dropOffRates: Record<string, any> = {};
  
  allQuarters.forEach(quarter => {
    const data = generateFunnelMetrics(quarter);
    historicalData[quarter] = {
      planning: data.planning.count,
      execution: data.execution.count,
      engagement: data.engagement.count,
      conversion: data.conversion.nbrx
    };
    
    // Calculate drop-off rates
    dropOffRates[quarter] = {
      planningToExecution: data.execution.dropOffRate || 15.5,
      executionToEngagement: data.engagement.dropOffRate || 20.0,
      engagementToConversion: data.conversion.dropOffRate || 78.0
    };
  });

  const quarters = [...comparisonQuarters, currentQuarter];
  const stages = ['planning', 'execution', 'engagement', 'conversion'];
  const stageColors: Record<string, string> = {
    planning: 'from-blue-500 to-cyan-500',
    execution: 'from-green-500 to-emerald-500',
    engagement: 'from-purple-500 to-pink-500',
    conversion: 'from-orange-500 to-amber-500'
  };

  const getMaxValue = (stage: string) => {
    return Math.max(...quarters.map(q => historicalData[q]?.[stage] || 0));
  };

  const getTrendIcon = (current: number, previous: number, isDropOff: boolean = false) => {
    const change = ((current - previous) / previous) * 100;
    // For drop-off rates, lower is better
    if (isDropOff) {
      if (change < -2) return { icon: TrendingUp, color: 'text-green-400' };
      if (change > 2) return { icon: TrendingDown, color: 'text-red-400' };
    } else {
      if (change > 2) return { icon: TrendingUp, color: 'text-green-400' };
      if (change < -2) return { icon: TrendingDown, color: 'text-red-400' };
    }
    return { icon: Minus, color: 'text-gray-400' };
  };

  return (
    <div className="space-y-6">
      {/* Drop-off Rate Evolution */}
      <div className="p-4 rounded-lg" style={{
        background: 'rgba(30, 41, 59, 0.5)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <h4 className="text-sm font-medium text-gray-400 mb-3">Drop-off Rate Evolution</h4>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-400">Planning → Execution</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg font-bold text-white">
                {dropOffRates[currentQuarter]?.planningToExecution.toFixed(1)}%
              </span>
              {(() => {
                const prev = dropOffRates[comparisonQuarters[0]]?.planningToExecution || 22;
                const curr = dropOffRates[currentQuarter]?.planningToExecution || 15.5;
                const improvement = prev - curr;
                return (
                  <span className={`text-xs ${improvement > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {improvement > 0 ? '↓' : '↑'}{Math.abs(improvement).toFixed(1)}pp
                  </span>
                );
              })()}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-400">Execution → Engagement</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg font-bold text-white">
                {dropOffRates[currentQuarter]?.executionToEngagement.toFixed(1)}%
              </span>
              {(() => {
                const prev = dropOffRates[comparisonQuarters[0]]?.executionToEngagement || 25;
                const curr = dropOffRates[currentQuarter]?.executionToEngagement || 20;
                const improvement = prev - curr;
                return (
                  <span className={`text-xs ${improvement > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {improvement > 0 ? '↓' : '↑'}{Math.abs(improvement).toFixed(1)}pp
                  </span>
                );
              })()}
            </div>
          </div>
          <div>
            <p className="text-xs text-gray-400">Engagement → Conversion</p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-lg font-bold text-white">
                {dropOffRates[currentQuarter]?.engagementToConversion.toFixed(1)}%
              </span>
              {(() => {
                const prev = dropOffRates[comparisonQuarters[0]]?.engagementToConversion || 79.5;
                const curr = dropOffRates[currentQuarter]?.engagementToConversion || 78;
                const improvement = prev - curr;
                return (
                  <span className={`text-xs ${improvement > 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {improvement > 0 ? '↓' : '↑'}{Math.abs(improvement).toFixed(1)}pp
                  </span>
                );
              })()}
            </div>
          </div>
        </div>
      </div>

      {/* Performance Scorecard */}
      <div className="p-4 rounded-lg" style={{
        background: 'rgba(30, 41, 59, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.05)'
      }}>
        <h4 className="text-sm font-medium text-gray-400 mb-3">Performance vs Benchmark</h4>
        <div className="space-y-2">
          {[
            { stage: 'Execution Rate', current: 84.5, benchmark: 85, target: 90 },
            { stage: 'Engagement Rate', current: 80.0, benchmark: 78, target: 85 },
            { stage: 'CEI Score', current: 3.2, benchmark: 3.0, target: 3.5 },
            { stage: 'Conversion Rate', current: 22.0, benchmark: 25, target: 30 }
          ].map((item) => {
            const vssBenchmark = item.current >= item.benchmark;
            const vssTarget = item.current >= item.target;
            return (
              <div key={item.stage} className="flex items-center justify-between">
                <span className="text-xs text-gray-300">{item.stage}</span>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-white">{item.current}%</span>
                  <div className="flex items-center gap-1">
                    {vssBenchmark ? (
                      <CheckCircle className="w-3 h-3 text-green-400" />
                    ) : (
                      <XCircle className="w-3 h-3 text-red-400" />
                    )}
                    <span className="text-xs text-gray-400">vs {item.benchmark}%</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {vssTarget ? (
                      <CheckCircle className="w-3 h-3 text-green-400" />
                    ) : (
                      <XCircle className="w-3 h-3 text-yellow-400" />
                    )}
                    <span className="text-xs text-gray-400">tgt {item.target}%</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quarterly Trend Lines - Custom Implementation */}
      <div className="space-y-6">
        {/* HCP Count Trends */}
        <div className="p-4 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <h4 className="text-sm font-medium text-gray-400 mb-3">HCP Count Trends</h4>
          
          {/* Custom Line Chart */}
          <div className="relative h-48">
            {(() => {
              // Calculate min and max values for proper scaling
              const allValues = stages.flatMap(stage => 
                allQuarters.map(q => historicalData[q]?.[stage] || 0)
              );
              const minValue = Math.min(...allValues);
              const maxValue = Math.max(...allValues);
              const padding = (maxValue - minValue) * 0.1;
              const chartMin = Math.floor((minValue - padding) / 100) * 100;
              const chartMax = Math.ceil((maxValue + padding) / 100) * 100;
              const range = chartMax - chartMin;
              
              // Generate y-axis labels
              const yLabels = [];
              for (let i = 0; i <= 4; i++) {
                yLabels.push(Math.round(chartMin + (range * (i / 4))));
              }
              yLabels.reverse();
              
              return (
                <>
                  {/* Grid Lines */}
                  <div className="absolute inset-0 grid grid-rows-4" style={{
                    backgroundImage: `repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0px, transparent 1px, transparent 100%)`
                  }}>
                    {yLabels.map((val, i) => (
                      <div key={val} className="relative">
                        <span className="absolute -left-10 text-xs text-gray-500">{val.toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                  
                  {/* Lines */}
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                    {['planning', 'execution', 'engagement', 'conversion'].map((stage, idx) => {
                      const color = ['#3B82F6', '#10B981', '#A78BFA', '#F97316'][idx];
                      const points = allQuarters.map((q, i) => {
                        const value = historicalData[q]?.[stage] || 0;
                        const x = (i / (allQuarters.length - 1)) * 400;
                        const y = 200 - ((value - chartMin) / range) * 200;
                        return `${x},${y}`;
                      }).join(' ');
                      
                      return (
                        <g key={stage}>
                          <polyline
                            points={points}
                            fill="none"
                            stroke={color}
                            strokeWidth="2"
                          />
                          {allQuarters.map((q, i) => {
                            const value = historicalData[q]?.[stage] || 0;
                            const x = (i / (allQuarters.length - 1)) * 400;
                            const y = 200 - ((value - chartMin) / range) * 200;
                            return (
                              <circle key={`${stage}-${i}`} cx={x} cy={y} r="4" fill={color} />
                            );
                          })}
                        </g>
                      );
                    })}
                  </svg>
                </>
              );
            })()}
            
            {/* X-Axis Labels */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-between text-xs text-gray-500 mt-2">
              {allQuarters.map(q => (
                <span key={q}>{q.replace(' 2024', '')}</span>
              ))}
            </div>
          </div>
          
          {/* Legend */}
          <div className="flex gap-4 mt-4 justify-center">
            {[['Planning', '#3B82F6'], ['Execution', '#10B981'], ['Engagement', '#A78BFA'], ['Conversion', '#F97316']].map(([name, color]) => (
              <div key={name} className="flex items-center gap-1">
                <div className="w-3 h-3 rounded" style={{ backgroundColor: color as string }} />
                <span className="text-xs text-gray-400">{name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Conversion Rate Trends */}
        <div className="p-4 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.05)'
        }}>
          <h4 className="text-sm font-medium text-gray-400 mb-3">Stage-to-Stage Conversion Rates</h4>
          
          <div className="space-y-3">
            {[
              { name: 'Planning → Execution', key: 'execution', color: '#10B981' },
              { name: 'Execution → Engagement', key: 'engagement', color: '#A78BFA' },
              { name: 'Engagement → Conversion', key: 'conversion', color: '#F97316' }
            ].map(({ name, key, color }) => {
              const currentRate = key === 'execution' ? 84.5 : key === 'engagement' ? 80.0 : 22.0;
              const q1Rate = key === 'execution' ? 78.0 : key === 'engagement' ? 75.0 : 20.5;
              const improvement = currentRate - q1Rate;
              
              return (
                <div key={name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded" style={{ backgroundColor: color }} />
                    <span className="text-xs text-gray-300">{name}</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex gap-2 text-xs">
                      {allQuarters.map(q => {
                        const data = generateFunnelMetrics(q);
                        const rate = key === 'execution' ? data.execution.rate : 
                                    key === 'engagement' ? (data.engagement.count / data.execution.count * 100) :
                                    data.conversion.rate;
                        return (
                          <div key={q} className="text-center">
                            <div className="text-xs text-gray-500 mb-1">{q.replace(' 2024', '')}</div>
                            <span className="px-2 py-1 rounded bg-gray-800 inline-block">
                              {rate.toFixed(1)}%
                            </span>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex items-center gap-1">
                      {improvement > 0 ? (
                        <TrendingUp className="w-3 h-3 text-green-400" />
                      ) : (
                        <TrendingDown className="w-3 h-3 text-red-400" />
                      )}
                      <span className={`text-xs ${improvement > 0 ? 'text-green-400' : 'text-red-400'}`}>
                        {improvement > 0 ? '+' : ''}{improvement.toFixed(1)}pp
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sparkline Summary */}
        <div className="grid grid-cols-4 gap-4">
          {stages.map((stage) => {
            const currentValue = historicalData[currentQuarter]?.[stage] || 0;
            const previousQuarterValue = historicalData[allQuarters[allQuarters.length - 2]]?.[stage] || 0;
            const change = ((currentValue - previousQuarterValue) / previousQuarterValue * 100);
            const isPositive = change > 0;
            
            return (
              <div key={stage} className="p-3 rounded-lg" style={{
                background: 'rgba(30, 41, 59, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.05)'
              }}>
                <div className="flex justify-between items-start mb-2">
                  <p className="text-xs text-gray-400 capitalize">{stage}</p>
                  {isPositive ? (
                    <TrendingUp className="w-3 h-3 text-green-400" />
                  ) : (
                    <TrendingDown className="w-3 h-3 text-red-400" />
                  )}
                </div>
                <p className="text-lg font-bold text-white">{currentValue.toLocaleString()}</p>
                <p className={`text-xs mt-1 ${isPositive ? 'text-green-400' : 'text-red-400'}`}>
                  {isPositive ? '+' : ''}{change.toFixed(1)}% vs Q3
                </p>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Insights Summary */}
      <div className="mt-4 p-3 rounded-lg" style={{
        background: 'rgba(30, 41, 59, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <p className="text-xs font-medium text-gray-400 mb-2">Performance Summary</p>
        <div className="space-y-1">
          <p className="text-xs text-gray-300">
            ✅ Conversion rates improved by 2.5pp at Planning→Execution since Q3
          </p>
          <p className="text-xs text-gray-300">
            ⚠️ Drop-off from Engagement→Conversion remains high at 78% - biggest opportunity area
          </p>
          <p className="text-xs text-gray-300">
            💡 Champions microsegment achieves 29% end-to-end conversion - best performer
          </p>
          <p className="text-xs text-gray-300">
            🎯 Growers segment opportunity: 700+ HCPs lost worth ~$13.5M potential revenue
          </p>
          <p className="text-xs text-gray-300">
            🔍 No-barrier HCPs show 35% conversion - prioritize for rapid activation
          </p>
        </div>
      </div>
    </div>
  );
}