'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Minus, ArrowRight, Activity, DollarSign, Target, AlertTriangle, BarChart3 } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

interface FunnelOverviewProps {
  metrics: any;
  quarter: string;
  comparisonQuarters: string[];
  onComplete: () => void;
}

// Generate default metrics if not provided
const generateDefaultMetrics = () => ({
  planning: { count: 2847, rate: 100 },
  execution: { count: 2405, rate: 84.5 },
  engagement: { count: 1924, rate: 80.0 },
  conversion: { nbrx: 423, trx: 1256, claims: 892, rate: 22.0 }
});

export function FunnelOverview({ metrics, quarter, comparisonQuarters, onComplete }: FunnelOverviewProps) {
  const [showCampaignPerformance, setShowCampaignPerformance] = useState(false);
  const defaultMetrics = metrics || generateDefaultMetrics();
  const previousQuarter = comparisonQuarters[comparisonQuarters.length - 1] || 'Q3 2024';

  const calculateROI = () => {
    return 3.4;
  };

  const calculateEffectiveness = () => {
    return 78;
  };

  const getTrend = (current: number, previous: number) => {
    const change = ((current - previous) / previous) * 100;
    if (change > 2) return { icon: TrendingUp, color: 'text-green-400', value: `+${change.toFixed(1)}%` };
    if (change < -2) return { icon: TrendingDown, color: 'text-red-400', value: `${change.toFixed(1)}%` };
    return { icon: Minus, color: 'text-gray-400', value: `${change.toFixed(1)}%` };
  };

  // Simple funnel chart data
  const funnelData = [
    { name: 'Planning', value: defaultMetrics.planning.count, rate: 100 },
    { name: 'Execution', value: defaultMetrics.execution.count, rate: defaultMetrics.execution.rate },
    { name: 'Engagement', value: defaultMetrics.engagement.count, rate: defaultMetrics.engagement.rate },
    { name: 'Conversion', value: defaultMetrics.conversion.nbrx, rate: defaultMetrics.conversion.rate }
  ];

  const trendData = [
    { quarter: 'Q1 2024', planning: 2650, execution: 2067, engagement: 1550, conversion: 318 },
    { quarter: 'Q2 2024', planning: 2720, execution: 2176, engagement: 1688, conversion: 362 },
    { quarter: 'Q3 2024', planning: 2785, execution: 2285, engagement: 1828, conversion: 393 },
    { quarter: 'Q4 2024', planning: 2847, execution: 2405, engagement: 1924, conversion: 423 }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-gray-700">
        <div>
          <h2 className="text-2xl font-semibold text-white">Customer Funnel Overview</h2>
          <p className="text-sm text-gray-400 mt-1">Quarterly performance analysis for {quarter}</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-400">Overall ROI</p>
              <p className="text-2xl font-bold text-green-400">{calculateROI()}x</p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-400">Overall Conversion Rate</p>
              <p className="text-2xl font-bold text-blue-400">{((defaultMetrics.conversion.nbrx / defaultMetrics.planning.count) * 100).toFixed(1)}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Executive Summary - 2 Key Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-lg"
          style={{
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1), rgba(5, 150, 105, 0.1))',
            border: '1px solid rgba(16, 185, 129, 0.3)'
          }}
        >
          <div className="flex items-start gap-3">
            <TrendingUp className="w-5 h-5 text-green-400 mt-1" />
            <div>
              <h4 className="text-sm font-medium text-green-400">Biggest Improvement</h4>
              <p className="text-lg font-bold text-white mt-1">Execution Rate +2.5pp</p>
              <p className="text-xs text-gray-400 mt-1">From 82% in {previousQuarter} to 84.5% in {quarter}</p>
              <p className="text-xs text-gray-300 mt-2">Vendor match improvements driving better reach</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-4 rounded-lg"
          style={{
            background: 'linear-gradient(135deg, rgba(251, 146, 60, 0.1), rgba(249, 115, 22, 0.1))',
            border: '1px solid rgba(251, 146, 60, 0.3)'
          }}
        >
          <div className="flex items-start gap-3">
            <DollarSign className="w-5 h-5 text-orange-400 mt-1" />
            <div>
              <h4 className="text-sm font-medium text-orange-400">Highest Opportunity</h4>
              <p className="text-lg font-bold text-white mt-1">$8.6M Addressable</p>
              <p className="text-xs text-gray-400 mt-1">442 dropped HCPs @ ~$19.5K each</p>
              <p className="text-xs text-gray-300 mt-2">Focus on Growers segment for quick wins</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Funnel Visualization */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-lg font-medium text-white mb-4">Funnel Progression</h3>
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={funnelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                />
                <Legend />
                <Bar dataKey="value" fill="#F59E0B" name="Count" />
                <Bar dataKey="rate" fill="#10B981" name="Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-medium text-white mb-4">Stage Performance Metrics</h3>
          <div className="space-y-3">
            {/* Planning Stage */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="p-4 rounded-lg"
              style={{
                background: 'rgba(30, 41, 59, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-400">Planning</p>
                  <p className="text-xl font-semibold text-white">{defaultMetrics.planning.count.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 mt-1">Total HCP Universe</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-400">Baseline</p>
                  <p className="text-lg text-white">100%</p>
                </div>
              </div>
            </motion.div>

            {/* Execution Stage */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="p-4 rounded-lg"
              style={{
                background: 'rgba(30, 41, 59, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-400">Execution</p>
                  <p className="text-xl font-semibold text-white">{defaultMetrics.execution.count.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 mt-1">Successfully Reached</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-400">Conversion</p>
                  <p className="text-lg text-white">{defaultMetrics.execution.rate}%</p>
                  <p className="text-xs text-green-400">↑6.5pp vs {previousQuarter}</p>
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-gray-700">
                <div className="flex justify-between text-xs">
                  <span className="text-gray-400">Lost at this stage:</span>
                  <span className="text-orange-400">442 HCPs (-15.5%)</span>
                </div>
              </div>
            </motion.div>

            {/* Engagement Stage */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="p-4 rounded-lg"
              style={{
                background: 'rgba(30, 41, 59, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-400">Engagement</p>
                  <p className="text-xl font-semibold text-white">{defaultMetrics.engagement.count.toLocaleString()}</p>
                  <p className="text-xs text-gray-500 mt-1">Actively Engaged</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-400">Of Executed</p>
                  <p className="text-lg text-white">80.0%</p>
                  <p className="text-xs text-green-400">↑5pp vs {previousQuarter}</p>
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-gray-700">
                <div className="flex justify-between">
                  <span className="text-xs text-gray-400">CEI Score:</span>
                  <span className="text-xs font-medium text-blue-400">3.2 (Target: 3.5)</span>
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-xs text-gray-400">Lost at this stage:</span>
                  <span className="text-xs text-orange-400">481 HCPs (-20%)</span>
                </div>
              </div>
            </motion.div>

            {/* Conversion Stage */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="p-4 rounded-lg"
              style={{
                background: 'rgba(30, 41, 59, 0.5)',
                border: '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div className="flex justify-between items-center">
                <div>
                  <p className="text-sm text-gray-400">Conversion</p>
                  <p className="text-xl font-semibold text-white">{defaultMetrics.conversion.nbrx}</p>
                  <p className="text-xs text-gray-500 mt-1">New Prescribers</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-400">Of Engaged</p>
                  <p className="text-lg text-white">{defaultMetrics.conversion.rate}%</p>
                  <p className="text-xs text-green-400">↑1.5pp vs {previousQuarter}</p>
                </div>
              </div>
              <div className="mt-2 pt-2 border-t border-gray-700 grid grid-cols-3 gap-2">
                <div>
                  <p className="text-xs text-gray-400">NBRx</p>
                  <p className="text-sm font-medium text-green-400">{defaultMetrics.conversion.nbrx}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">TRx</p>
                  <p className="text-sm font-medium text-blue-400">{defaultMetrics.conversion.trx.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-400">Claims</p>
                  <p className="text-sm font-medium text-purple-400">{defaultMetrics.conversion.claims}</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Quarterly Comparison */}
      <div>
        <h3 className="text-lg font-medium text-white mb-4">Historical Trend Analysis</h3>
        <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="quarter" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
              />
              <Legend />
              <Line type="monotone" dataKey="planning" stroke="#3B82F6" strokeWidth={2} name="Planning" />
              <Line type="monotone" dataKey="execution" stroke="#10B981" strokeWidth={2} name="Execution" />
              <Line type="monotone" dataKey="engagement" stroke="#8B5CF6" strokeWidth={2} name="Engagement" />
              <Line type="monotone" dataKey="conversion" stroke="#F59E0B" strokeWidth={2} name="Conversion" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* So What? Box */}
      <div className="p-4 rounded-lg" style={{
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
        border: '1px solid rgba(249, 115, 22, 0.3)'
      }}>
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-400 mt-1" />
          <div>
            <h4 className="text-sm font-medium text-orange-400 mb-2">So What? Key Takeaways</h4>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-white">The Insight:</p>
                <p className="text-sm text-gray-300">Execution improved 6.5pp but we&apos;re still losing 442 HCPs (15.5%) at the first transition</p>
              </div>
              <div>
                <p className="text-sm font-medium text-white">The Impact:</p>
                <p className="text-sm text-gray-300">$8.6M opportunity - recovering just 50% would add $4.3M in revenue</p>
              </div>
              <div>
                <p className="text-sm font-medium text-white">The Action:</p>
                <p className="text-sm text-gray-300">1) Fix vendor matching (234 HCPs) 2) Increase field capacity in high-value territories (156 HCPs) 3) Resolve contractual barriers (52 HCPs)</p>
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
          Proceed to Deep Analysis
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}