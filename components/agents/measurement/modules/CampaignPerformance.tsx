'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Activity, Users, DollarSign, Eye, Clock, Target, Award, AlertCircle } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

interface CampaignPerformanceProps {
  onClose?: () => void;
}

// Generate 6 fictitious campaigns with performance data
const campaigns = [
  {
    id: 'VYN-001',
    name: 'Vyndamax HCP Education Drive',
    status: 'Live',
    startDate: '2024-09-01',
    endDate: '2024-12-31',
    channels: ['Medscape Alerts', 'Display Ads', 'HQ Emails'],
    targetAudience: 'Cardiologists, Neurologists',
    budget: 1.2,
    spent: 0.8,
    rxLiftBaseline: 145,
    rxLiftCurrent: 189,
    engagementScoreBaseline: 2.1,
    engagementScoreCurrent: 3.4,
    impressions: 247000,
    clicks: 9880,
    conversions: 423,
    hcpReached: 1847,
    performance: 'Excellent'
  },
  {
    id: 'NUR-002', 
    name: 'Nurtec Migraine Awareness',
    status: 'Live',
    startDate: '2024-08-15',
    endDate: '2024-11-30',
    channels: ['Doximity Alerts', 'Medscape eDetails', '3rd Party Emails'],
    targetAudience: 'Neurologists, Primary Care',
    budget: 0.9,
    spent: 0.7,
    rxLiftBaseline: 98,
    rxLiftCurrent: 142,
    engagementScoreBaseline: 1.8,
    engagementScoreCurrent: 2.9,
    impressions: 189000,
    clicks: 7560,
    conversions: 321,
    hcpReached: 1432,
    performance: 'Good'
  },
  {
    id: 'LOR-003',
    name: 'Lorbrena ALK+ NSCLC Focus',
    status: 'Live', 
    startDate: '2024-10-01',
    endDate: '2025-01-31',
    channels: ['Display Ads', 'Medscape Alerts', 'HQ Emails'],
    targetAudience: 'Oncologists, Hematologists',
    budget: 1.5,
    spent: 0.4,
    rxLiftBaseline: 67,
    rxLiftCurrent: 89,
    engagementScoreBaseline: 2.3,
    engagementScoreCurrent: 3.1,
    impressions: 156000,
    clicks: 6240,
    conversions: 178,
    hcpReached: 987,
    performance: 'Good'
  },
  {
    id: 'PAX-004',
    name: 'Paxlovid Access & Awareness',
    status: 'Live',
    startDate: '2024-07-01', 
    endDate: '2024-12-15',
    channels: ['HQ Emails', 'Medscape eDetails', 'Paid Search'],
    targetAudience: 'Primary Care, Emergency Medicine',
    budget: 2.1,
    spent: 1.6,
    rxLiftBaseline: 234,
    rxLiftCurrent: 298,
    engagementScoreBaseline: 1.9,
    engagementScoreCurrent: 3.2,
    impressions: 412000,
    clicks: 16480,
    conversions: 687,
    hcpReached: 2341,
    performance: 'Excellent'
  },
  {
    id: 'VYN-005',
    name: 'Vyndamax TTR Amyloidosis Symposium',
    status: 'Completed',
    startDate: '2024-06-01',
    endDate: '2024-09-30', 
    channels: ['Doximity Alerts', 'Display Ads', 'Web Sessions'],
    targetAudience: 'Cardiologists, Neurologists',
    budget: 0.8,
    spent: 0.8,
    rxLiftBaseline: 112,
    rxLiftCurrent: 156,
    engagementScoreBaseline: 2.0,
    engagementScoreCurrent: 3.3,
    impressions: 198000,
    clicks: 7920,
    conversions: 298,
    hcpReached: 1245,
    performance: 'Excellent'
  },
  {
    id: 'NUR-006',
    name: 'Nurtec Preventive Care Initiative',
    status: 'Live',
    startDate: '2024-09-15',
    endDate: '2024-12-31',
    channels: ['Medscape Alerts', '3rd Party Emails', 'HQ Emails'],
    targetAudience: 'Neurologists, Headache Specialists',
    budget: 1.1,
    spent: 0.5,
    rxLiftBaseline: 87,
    rxLiftCurrent: 118,
    engagementScoreBaseline: 1.7,
    engagementScoreCurrent: 2.6,
    impressions: 167000,
    clicks: 6680,
    conversions: 241,
    hcpReached: 1156,
    performance: 'Good'
  }
];

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export function CampaignPerformance({ onClose }: CampaignPerformanceProps) {
  const liveCampaigns = campaigns.filter(c => c.status === 'Live');
  const completedCampaigns = campaigns.filter(c => c.status === 'Completed');

  // Aggregate metrics
  const totalBudget = campaigns.reduce((sum, c) => sum + c.budget, 0);
  const totalSpent = campaigns.reduce((sum, c) => sum + c.spent, 0);
  const totalRxLift = campaigns.reduce((sum, c) => sum + (c.rxLiftCurrent - c.rxLiftBaseline), 0);
  const avgEngagementLift = campaigns.reduce((sum, c) => sum + (c.engagementScoreCurrent - c.engagementScoreBaseline), 0) / campaigns.length;

  // Chart data
  const rxLiftData = campaigns.map(c => ({
    name: c.name.split(' ')[0],
    baseline: c.rxLiftBaseline,
    current: c.rxLiftCurrent,
    lift: c.rxLiftCurrent - c.rxLiftBaseline
  }));

  const engagementData = campaigns.map(c => ({
    name: c.name.split(' ')[0],
    baseline: c.engagementScoreBaseline,
    current: c.engagementScoreCurrent,
    lift: c.engagementScoreCurrent - c.engagementScoreBaseline
  }));

  const budgetData = campaigns.map((c, index) => ({
    name: c.name.split(' ')[0],
    budget: c.budget,
    spent: c.spent,
    fill: COLORS[index % COLORS.length]
  }));

  const performanceData = campaigns.map(c => ({
    name: c.name.split(' ')[0],
    rxLift: c.rxLiftCurrent - c.rxLiftBaseline,
    engagementLift: (c.engagementScoreCurrent - c.engagementScoreBaseline) * 10, // Scale for visibility
    conversions: c.conversions,
    roi: ((c.rxLiftCurrent - c.rxLiftBaseline) / c.spent * 0.1).toFixed(1)
  }));

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-gray-700">
        <div>
          <h2 className="text-2xl font-semibold text-white">Live Campaign Performance Report</h2>
          <p className="text-sm text-gray-400 mt-1">{liveCampaigns.length} active campaigns, {completedCampaigns.length} completed</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors"
          >
            Back to Overview
          </button>
        )}
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 p-4 rounded-xl border border-blue-500/30"
        >
          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8 text-blue-400" />
            <div>
              <p className="text-sm text-gray-400">Live Campaigns</p>
              <p className="text-2xl font-bold text-white">{liveCampaigns.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-gradient-to-br from-green-500/20 to-green-600/20 p-4 rounded-xl border border-green-500/30"
        >
          <div className="flex items-center gap-3">
            <TrendingUp className="w-8 h-8 text-green-400" />
            <div>
              <p className="text-sm text-gray-400">Total Rx Lift</p>
              <p className="text-2xl font-bold text-white">{totalRxLift}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 p-4 rounded-xl border border-purple-500/30"
        >
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-purple-400" />
            <div>
              <p className="text-sm text-gray-400">Avg Engagement Lift</p>
              <p className="text-2xl font-bold text-white">+{avgEngagementLift.toFixed(1)}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 p-4 rounded-xl border border-orange-500/30"
        >
          <div className="flex items-center gap-3">
            <DollarSign className="w-8 h-8 text-orange-400" />
            <div>
              <p className="text-sm text-gray-400">Budget Utilization</p>
              <p className="text-2xl font-bold text-white">{((totalSpent / totalBudget) * 100).toFixed(0)}%</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-2 gap-6">
        {/* Rx Lift Performance */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-800/50 p-6 rounded-xl border border-gray-700"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
            Rx Lift by Campaign
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={rxLiftData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }} 
              />
              <Legend />
              <Bar dataKey="baseline" fill="#6B7280" name="Baseline" />
              <Bar dataKey="current" fill="#10B981" name="Current" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Engagement Score Lift */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-gray-800/50 p-6 rounded-xl border border-gray-700"
        >
          <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-400" />
            Engagement Score Lift
          </h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={engagementData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9CA3AF" />
              <YAxis stroke="#9CA3AF" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1F2937', 
                  border: '1px solid #374151',
                  borderRadius: '8px'
                }} 
              />
              <Legend />
              <Line type="monotone" dataKey="baseline" stroke="#6B7280" strokeWidth={2} name="Baseline" />
              <Line type="monotone" dataKey="current" stroke="#8B5CF6" strokeWidth={2} name="Current" />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Campaign Details Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gray-800/50 p-6 rounded-xl border border-gray-700"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-400" />
          Campaign Performance Details
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-700">
                <th className="text-left p-3 text-gray-400">Campaign</th>
                <th className="text-left p-3 text-gray-400">Status</th>
                <th className="text-left p-3 text-gray-400">Rx Lift</th>
                <th className="text-left p-3 text-gray-400">Engagement Lift</th>
                <th className="text-left p-3 text-gray-400">Budget</th>
                <th className="text-left p-3 text-gray-400">HCPs Reached</th>
                <th className="text-left p-3 text-gray-400">Performance</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="border-b border-gray-700/50 hover:bg-gray-700/30">
                  <td className="p-3">
                    <div>
                      <p className="text-white font-medium">{campaign.name}</p>
                      <p className="text-xs text-gray-400">{campaign.id}</p>
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      campaign.status === 'Live' 
                        ? 'bg-green-500/20 text-green-400' 
                        : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-white">+{campaign.rxLiftCurrent - campaign.rxLiftBaseline}</span>
                      <TrendingUp className="w-3 h-3 text-green-400" />
                    </div>
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-2">
                      <span className="text-white">+{(campaign.engagementScoreCurrent - campaign.engagementScoreBaseline).toFixed(1)}</span>
                      <TrendingUp className="w-3 h-3 text-purple-400" />
                    </div>
                  </td>
                  <td className="p-3">
                    <div>
                      <p className="text-white">${campaign.spent}M / ${campaign.budget}M</p>
                      <div className="w-16 h-1 bg-gray-600 rounded mt-1">
                        <div 
                          className="h-1 bg-blue-400 rounded" 
                          style={{ width: `${(campaign.spent / campaign.budget) * 100}%` }}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="p-3 text-white">{campaign.hcpReached.toLocaleString()}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 rounded-full text-xs ${
                      campaign.performance === 'Excellent' 
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-yellow-500/20 text-yellow-400'
                    }`}>
                      {campaign.performance}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Performance Comparison Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="bg-gray-800/50 p-6 rounded-xl border border-gray-700"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Award className="w-5 h-5 text-yellow-400" />
          Multi-Metric Performance Comparison
        </h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={performanceData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" stroke="#9CA3AF" />
            <YAxis stroke="#9CA3AF" />
            <Tooltip 
              contentStyle={{ 
                backgroundColor: '#1F2937', 
                border: '1px solid #374151',
                borderRadius: '8px'
              }} 
            />
            <Legend />
            <Area type="monotone" dataKey="rxLift" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} name="Rx Lift" />
            <Area type="monotone" dataKey="engagementLift" stackId="2" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} name="Engagement Lift (×10)" />
            <Area type="monotone" dataKey="conversions" stackId="3" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} name="Conversions" />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {/* Key Insights */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 p-6 rounded-xl border border-blue-500/30"
      >
        <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Eye className="w-5 h-5 text-blue-400" />
          Key Performance Insights
        </h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <h4 className="text-sm font-medium text-blue-400 mb-2">Top Performers</h4>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>• Vyndamax campaigns showing 30% Rx lift</li>
              <li>• Paxlovid achieving highest engagement scores</li>
              <li>• Medscape Alerts driving best conversions</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium text-green-400 mb-2">Opportunities</h4>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>• Lorbrena has 70% budget remaining</li>
              <li>• Nurtec campaigns can scale engagement</li>
              <li>• Cross-channel synergies available</li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-medium text-orange-400 mb-2">Recommendations</h4>
            <ul className="text-sm text-gray-300 space-y-1">
              <li>• Increase Lorbrena campaign investment</li>
              <li>• Replicate Vyndamax success patterns</li>
              <li>• Optimize Nurtec channel mix</li>
            </ul>
          </div>
        </div>
      </motion.div>
    </div>
  );
}