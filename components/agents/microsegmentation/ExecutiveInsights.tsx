'use client';

import React from 'react';
import { TrendingUp, AlertTriangle, Target, Zap, DollarSign, Users } from 'lucide-react';

interface InsightData {
  segments: any[];
  strategyOptions: any[];
  fourPAnalysis: any;
  totalOpportunity: number;
  recommendedStrategy: any;
}

interface ExecutiveInsightsProps {
  data: InsightData;
}

export function ExecutiveInsights({ data }: ExecutiveInsightsProps) {
  // Generate insights based on data
  const generateInsights = () => {
    const insights = [];
    
    // Opportunity Highlight
    if (data.segments && data.segments.length > 0) {
      const topSegment = data.segments.reduce((prev, current) => 
        (current.expectedOutcomes?.revenueImpact || 0) > (prev.expectedOutcomes?.revenueImpact || 0) ? current : prev
      );
      
      if (topSegment && topSegment.expectedOutcomes) {
        insights.push({
          type: 'opportunity',
          icon: TrendingUp,
          color: 'text-green-400',
          bgColor: 'bg-green-900/20',
          title: 'Highest Opportunity',
          message: `${topSegment.name} segment offers ${formatCurrency(topSegment.expectedOutcomes.revenueImpact)} opportunity with ${((topSegment.expectedOutcomes.revenueImpact / (topSegment.resourceRequirements?.budget || 1)) * 100).toFixed(0)}% ROI in ${topSegment.expectedOutcomes.timeToImpact} months`
        });
      }
    }
    
    // 4P Balance Analysis
    if (data.fourPAnalysis) {
      const dominantFactor = data.fourPAnalysis.dominantFactor;
      const balanceScore = data.fourPAnalysis.balanceScore;
      
      if (balanceScore < 50) {
        insights.push({
          type: 'balance',
          icon: AlertTriangle,
          color: 'text-yellow-400',
          bgColor: 'bg-yellow-900/20',
          title: '4P Imbalance Detected',
          message: `Current strategy shows ${dominantFactor} bias. Consider rebalancing weights for optimal coverage across all factors (current balance: ${balanceScore}%)`
        });
      } else {
        insights.push({
          type: 'balance',
          icon: Target,
          color: 'text-blue-400',
          bgColor: 'bg-blue-900/20',
          title: '4P Strategy Balanced',
          message: `Well-balanced approach with ${balanceScore}% balance score. ${dominantFactor} is the leading factor driving segmentation`
        });
      }
    }
    
    // Key Success Factors
    if (data.segments && data.segments.length > 0) {
      const barriersMap = new Map<string, number>();
      data.segments.forEach(segment => {
        segment.targetedBarriers?.forEach((barrier: string) => {
          barriersMap.set(barrier, (barriersMap.get(barrier) || 0) + segment.hcpCount);
        });
      });
      
      const topBarrier = Array.from(barriersMap.entries()).reduce((a, b) => a[1] > b[1] ? a : b);
      const barrierDescriptions: Record<string, string> = {
        'B001': 'referral pathways',
        'B002': 'side effect management',
        'B003': 'insurance navigation',
        'B004': 'formulary inclusion',
        'B005': 'diagnostic tool training'
      };
      
      if (topBarrier) {
        insights.push({
          type: 'success',
          icon: Zap,
          color: 'text-purple-400',
          bgColor: 'bg-purple-900/20',
          title: 'Critical Success Factor',
          message: `Focus on ${barrierDescriptions[topBarrier[0]] || topBarrier[0]} affecting ${topBarrier[1]} HCPs across segments for maximum impact`
        });
      }
    }
    
    // Resource Efficiency
    if (data.recommendedStrategy) {
      const efficiency = data.recommendedStrategy.expectedImpact?.roi || 0;
      const budget = data.recommendedStrategy.resourceAllocation?.budget || 0;
      
      insights.push({
        type: 'efficiency',
        icon: DollarSign,
        color: 'text-emerald-400',
        bgColor: 'bg-emerald-900/20',
        title: 'Resource Allocation',
        message: `${data.recommendedStrategy.name} strategy delivers ${efficiency}x ROI with ${formatCurrency(budget)} investment, ${data.recommendedStrategy.resourceAllocation?.fieldPercentage || 0}% field / ${data.recommendedStrategy.resourceAllocation?.digitalPercentage || 0}% digital mix`
      });
    }
    
    return insights;
  };
  
  const formatCurrency = (value: number): string => {
    if (value >= 1000000) {
      return `$${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `$${(value / 1000).toFixed(0)}K`;
    }
    return `$${value.toFixed(0)}`;
  };
  
  const insights = generateInsights();
  
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-200">Executive Insights</h4>
        <div className="flex items-center gap-1">
          <Users className="w-3 h-3 text-gray-500" />
          <span className="text-xs text-gray-400">
            {data.segments?.reduce((sum, s) => sum + s.hcpCount, 0) || 0} Total HCPs
          </span>
        </div>
      </div>
      
      <div className="space-y-2">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div 
              key={index}
              className={`p-3 rounded-lg border border-gray-700 ${insight.bgColor} hover:border-gray-600 transition-all`}
            >
              <div className="flex items-start gap-3">
                <div className={`mt-0.5 ${insight.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <h5 className={`text-xs font-semibold mb-1 ${insight.color}`}>
                    {insight.title}
                  </h5>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    {insight.message}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {/* Quick Metrics Bar */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-gray-700">
        <div className="text-center">
          <p className="text-lg font-bold text-white">
            {data.segments?.length || 0}
          </p>
          <p className="text-xs text-gray-400">Active Segments</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-green-400">
            {formatCurrency(data.totalOpportunity || 0)}
          </p>
          <p className="text-xs text-gray-400">Total Opportunity</p>
        </div>
        <div className="text-center">
          <p className="text-lg font-bold text-blue-400">
            {data.recommendedStrategy?.expectedImpact?.roi || 0}x
          </p>
          <p className="text-xs text-gray-400">Expected ROI</p>
        </div>
      </div>
    </div>
  );
}