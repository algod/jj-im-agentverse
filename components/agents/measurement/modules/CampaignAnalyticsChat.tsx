'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, TrendingUp, Users, DollarSign, Eye, BarChart3, Send, Sparkles } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';

interface CampaignAnalyticsChatProps {
  selectedBrand?: string;
  onComplete?: () => void;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

// Campaign data filtered by brand with enhanced metrics
const getAllCampaigns = () => {
  return {
    'Vyndamax': [
      {
        id: 'VYN-001',
        name: 'Vyndamax HCP Education Drive',
        type: 'Education',
        status: 'Live',
        startDate: '2024-09-01',
        endDate: '2024-12-31',
        channels: ['Medscape Alerts', 'Display Ads', 'HQ Emails'],
        targetAudience: 'Cardiologists, Neurologists',
        budget: 1.2,
        spent: 0.8,
        rxLiftBaseline: 145,
        rxLiftCurrent: 189,
        rxLiftPercent: 30.3,
        engagementScoreBaseline: 2.1,
        engagementScoreCurrent: 3.4,
        ceScoreLiftPercent: 61.9,
        impressions: 247000,
        clicks: 9880,
        conversions: 423,
        hcpReached: 1847,
        performance: 'Excellent',
        segmentDistribution: { Champions: 32, Growers: 28, Converters: 24, Maintainers: 11, Defenders: 5 }
      },
      {
        id: 'VYN-002',
        name: 'Vyndamax TTR Amyloidosis Symposium',
        type: 'Conference/Event',
        status: 'Completed',
        startDate: '2024-06-01',
        endDate: '2024-09-30', 
        channels: ['Doximity Alerts', 'Display Ads', 'Web Sessions'],
        targetAudience: 'Cardiologists, Neurologists',
        budget: 0.8,
        spent: 0.8,
        rxLiftBaseline: 112,
        rxLiftCurrent: 156,
        rxLiftPercent: 39.3,
        engagementScoreBaseline: 2.0,
        engagementScoreCurrent: 3.3,
        ceScoreLiftPercent: 65.0,
        impressions: 198000,
        clicks: 7920,
        conversions: 298,
        hcpReached: 1245,
        performance: 'Excellent',
        segmentDistribution: { Champions: 38, Growers: 25, Converters: 20, Maintainers: 12, Defenders: 5 }
      },
      {
        id: 'VYN-003',
        name: 'Vyndamax Digital Detailing',
        type: 'Digital Engagement',
        status: 'Live',
        startDate: '2024-08-01',
        endDate: '2024-11-30',
        channels: ['Medscape eDetails', 'Doximity One', '3rd Party Emails'],
        targetAudience: 'Cardiologists, Heart Failure Specialists',
        budget: 0.6,
        spent: 0.45,
        rxLiftBaseline: 89,
        rxLiftCurrent: 124,
        rxLiftPercent: 39.3,
        engagementScoreBaseline: 1.9,
        engagementScoreCurrent: 2.8,
        ceScoreLiftPercent: 47.4,
        impressions: 134000,
        clicks: 5360,
        conversions: 187,
        hcpReached: 923,
        performance: 'Good',
        segmentDistribution: { Champions: 29, Growers: 31, Converters: 23, Maintainers: 13, Defenders: 4 }
      },
      {
        id: 'VYN-004',
        name: 'Vyndamax Patient Case Studies',
        type: 'Content Marketing',
        status: 'Live',
        startDate: '2024-07-15',
        endDate: '2024-12-31',
        channels: ['Medscape Alerts', 'HQ Emails', 'Display Ads'],
        targetAudience: 'Cardiologists, Internal Medicine',
        budget: 0.9,
        spent: 0.7,
        rxLiftBaseline: 98,
        rxLiftCurrent: 132,
        rxLiftPercent: 34.7,
        engagementScoreBaseline: 2.2,
        engagementScoreCurrent: 3.1,
        ceScoreLiftPercent: 40.9,
        impressions: 178000,
        clicks: 7120,
        conversions: 267,
        hcpReached: 1234,
        performance: 'Good',
        segmentDistribution: { Champions: 27, Growers: 33, Converters: 26, Maintainers: 10, Defenders: 4 }
      },
      {
        id: 'VYN-005',
        name: 'Vyndamax Speaker Program',
        type: 'Speaker Program',
        status: 'Completed',
        startDate: '2024-05-01',
        endDate: '2024-08-31',
        channels: ['Field Engagement', 'Web Sessions', 'HQ Emails'],
        targetAudience: 'Cardiologists, Key Opinion Leaders',
        budget: 1.8,
        spent: 1.8,
        rxLiftBaseline: 167,
        rxLiftCurrent: 223,
        rxLiftPercent: 33.5,
        engagementScoreBaseline: 2.4,
        engagementScoreCurrent: 3.7,
        ceScoreLiftPercent: 54.2,
        impressions: 89000,
        clicks: 3560,
        conversions: 178,
        hcpReached: 567,
        performance: 'Excellent',
        segmentDistribution: { Champions: 45, Growers: 22, Converters: 18, Maintainers: 12, Defenders: 3 }
      },
      {
        id: 'VYN-006',
        name: 'Vyndamax Clinical Evidence Update',
        type: 'Scientific Communication',
        status: 'Planned',
        startDate: '2024-11-01',
        endDate: '2025-02-28',
        channels: ['Medscape Alerts', 'Journal Ads', '3rd Party Emails'],
        targetAudience: 'Cardiologists, Researchers',
        budget: 1.1,
        spent: 0.0,
        rxLiftBaseline: 0,
        rxLiftCurrent: 0,
        rxLiftPercent: 0,
        engagementScoreBaseline: 0,
        engagementScoreCurrent: 0,
        ceScoreLiftPercent: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        hcpReached: 0,
        performance: 'Planned',
        segmentDistribution: { Champions: 0, Growers: 0, Converters: 0, Maintainers: 0, Defenders: 0 }
      }
    ],
    'Nurtec': [
      {
        id: 'NUR-001',
        name: 'Nurtec Migraine Awareness',
        type: 'Disease Awareness',
        status: 'Live',
        startDate: '2024-08-15',
        endDate: '2024-11-30',
        channels: ['Doximity Alerts', 'Medscape eDetails', '3rd Party Emails'],
        targetAudience: 'Neurologists, Primary Care',
        budget: 0.9,
        spent: 0.7,
        rxLiftBaseline: 98,
        rxLiftCurrent: 142,
        rxLiftPercent: 44.9,
        engagementScoreBaseline: 1.8,
        engagementScoreCurrent: 2.9,
        ceScoreLiftPercent: 61.1,
        impressions: 189000,
        clicks: 7560,
        conversions: 321,
        hcpReached: 1432,
        performance: 'Good',
        segmentDistribution: { Champions: 25, Growers: 35, Converters: 22, Maintainers: 14, Defenders: 4 }
      },
      {
        id: 'NUR-002',
        name: 'Nurtec Preventive Care Initiative',
        type: 'Clinical Education',
        status: 'Live',
        startDate: '2024-09-15',
        endDate: '2024-12-31',
        channels: ['Medscape Alerts', '3rd Party Emails', 'HQ Emails'],
        targetAudience: 'Neurologists, Headache Specialists',
        budget: 1.1,
        spent: 0.5,
        rxLiftBaseline: 87,
        rxLiftCurrent: 118,
        rxLiftPercent: 35.6,
        engagementScoreBaseline: 1.7,
        engagementScoreCurrent: 2.6,
        ceScoreLiftPercent: 52.9,
        impressions: 167000,
        clicks: 6680,
        conversions: 241,
        hcpReached: 1156,
        performance: 'Good',
        segmentDistribution: { Champions: 30, Growers: 28, Converters: 25, Maintainers: 13, Defenders: 4 }
      },
      {
        id: 'NUR-003',
        name: 'Nurtec Patient Journey Optimization',
        type: 'Digital Engagement',
        status: 'Live',
        startDate: '2024-07-01',
        endDate: '2024-10-31',
        channels: ['Doximity One', 'Display Ads', 'Web Sessions'],
        targetAudience: 'Primary Care, Urgent Care',
        budget: 0.7,
        spent: 0.6,
        rxLiftBaseline: 76,
        rxLiftCurrent: 103,
        rxLiftPercent: 35.5,
        engagementScoreBaseline: 1.6,
        engagementScoreCurrent: 2.4,
        ceScoreLiftPercent: 50.0,
        impressions: 145000,
        clicks: 5800,
        conversions: 198,
        hcpReached: 987,
        performance: 'Average',
        segmentDistribution: { Champions: 22, Growers: 32, Converters: 28, Maintainers: 15, Defenders: 3 }
      },
      {
        id: 'NUR-004',
        name: 'Nurtec ODT Convenience Messaging',
        type: 'Product Feature',
        status: 'Completed',
        startDate: '2024-05-15',
        endDate: '2024-08-15',
        channels: ['Medscape eDetails', 'HQ Emails', '3rd Party Emails'],
        targetAudience: 'Neurologists, Family Medicine',
        budget: 0.8,
        spent: 0.8,
        rxLiftBaseline: 91,
        rxLiftCurrent: 127,
        rxLiftPercent: 39.6,
        engagementScoreBaseline: 1.9,
        engagementScoreCurrent: 2.8,
        ceScoreLiftPercent: 47.4,
        impressions: 156000,
        clicks: 6240,
        conversions: 234,
        hcpReached: 1123,
        performance: 'Good',
        segmentDistribution: { Champions: 28, Growers: 30, Converters: 24, Maintainers: 14, Defenders: 4 }
      },
      {
        id: 'NUR-005',
        name: 'Nurtec Real-World Evidence Study',
        type: 'Scientific Communication',
        status: 'Completed',
        startDate: '2024-04-01',
        endDate: '2024-07-31',
        channels: ['Journal Ads', 'Medscape Alerts', 'Conference Materials'],
        targetAudience: 'Neurologists, Researchers',
        budget: 1.3,
        spent: 1.3,
        rxLiftBaseline: 134,
        rxLiftCurrent: 178,
        rxLiftPercent: 32.8,
        engagementScoreBaseline: 2.1,
        engagementScoreCurrent: 3.2,
        ceScoreLiftPercent: 52.4,
        impressions: 98000,
        clicks: 3920,
        conversions: 156,
        hcpReached: 698,
        performance: 'Excellent',
        segmentDistribution: { Champions: 42, Growers: 26, Converters: 19, Maintainers: 11, Defenders: 2 }
      },
      {
        id: 'NUR-006',
        name: 'Nurtec Acute Treatment Focus',
        type: 'Treatment Positioning',
        status: 'Planned',
        startDate: '2024-12-01',
        endDate: '2025-03-31',
        channels: ['Medscape eDetails', 'Display Ads', 'HQ Emails'],
        targetAudience: 'Emergency Medicine, Urgent Care',
        budget: 0.9,
        spent: 0.0,
        rxLiftBaseline: 0,
        rxLiftCurrent: 0,
        rxLiftPercent: 0,
        engagementScoreBaseline: 0,
        engagementScoreCurrent: 0,
        ceScoreLiftPercent: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        hcpReached: 0,
        performance: 'Planned',
        segmentDistribution: { Champions: 0, Growers: 0, Converters: 0, Maintainers: 0, Defenders: 0 }
      }
    ],
    'Lorbrena': [
      {
        id: 'LOR-001',
        name: 'Lorbrena ALK+ NSCLC Focus',
        type: 'Disease Education',
        status: 'Live', 
        startDate: '2024-10-01',
        endDate: '2025-01-31',
        channels: ['Display Ads', 'Medscape Alerts', 'HQ Emails'],
        targetAudience: 'Oncologists, Hematologists',
        budget: 1.5,
        spent: 0.4,
        rxLiftBaseline: 67,
        rxLiftCurrent: 89,
        rxLiftPercent: 32.8,
        engagementScoreBaseline: 2.3,
        engagementScoreCurrent: 3.1,
        ceScoreLiftPercent: 34.8,
        impressions: 156000,
        clicks: 6240,
        conversions: 178,
        hcpReached: 987,
        performance: 'Good',
        segmentDistribution: { Champions: 35, Growers: 28, Converters: 22, Maintainers: 12, Defenders: 3 }
      },
      {
        id: 'LOR-002',
        name: 'Lorbrena Clinical Data Spotlight',
        type: 'Scientific Communication',
        status: 'Live',
        startDate: '2024-09-01',
        endDate: '2024-12-31',
        channels: ['Journal Ads', 'Medscape eDetails', 'Conference Materials'],
        targetAudience: 'Oncologists, Pulmonologists',
        budget: 1.8,
        spent: 1.0,
        rxLiftBaseline: 45,
        rxLiftCurrent: 72,
        rxLiftPercent: 60.0,
        engagementScoreBaseline: 2.0,
        engagementScoreCurrent: 3.4,
        ceScoreLiftPercent: 70.0,
        impressions: 89000,
        clicks: 3560,
        conversions: 134,
        hcpReached: 567,
        performance: 'Excellent',
        segmentDistribution: { Champions: 41, Growers: 24, Converters: 20, Maintainers: 13, Defenders: 2 }
      },
      {
        id: 'LOR-003',
        name: 'Lorbrena Resistance Testing Education',
        type: 'Clinical Education',
        status: 'Completed',
        startDate: '2024-06-01',
        endDate: '2024-09-30',
        channels: ['Medscape Alerts', '3rd Party Emails', 'Web Sessions'],
        targetAudience: 'Oncologists, Pathologists',
        budget: 1.2,
        spent: 1.2,
        rxLiftBaseline: 38,
        rxLiftCurrent: 56,
        rxLiftPercent: 47.4,
        engagementScoreBaseline: 1.8,
        engagementScoreCurrent: 2.9,
        ceScoreLiftPercent: 61.1,
        impressions: 134000,
        clicks: 5360,
        conversions: 123,
        hcpReached: 756,
        performance: 'Good',
        segmentDistribution: { Champions: 33, Growers: 29, Converters: 23, Maintainers: 12, Defenders: 3 }
      },
      {
        id: 'LOR-004',
        name: 'Lorbrena Patient Access Program',
        type: 'Access Support',
        status: 'Live',
        startDate: '2024-08-15',
        endDate: '2025-02-28',
        channels: ['HQ Emails', 'Display Ads', 'Field Materials'],
        targetAudience: 'Oncologists, Oncology Nurses',
        budget: 0.9,
        spent: 0.3,
        rxLiftBaseline: 29,
        rxLiftCurrent: 41,
        rxLiftPercent: 41.4,
        engagementScoreBaseline: 1.7,
        engagementScoreCurrent: 2.5,
        ceScoreLiftPercent: 47.1,
        impressions: 98000,
        clicks: 3920,
        conversions: 87,
        hcpReached: 445,
        performance: 'Average',
        segmentDistribution: { Champions: 27, Growers: 31, Converters: 26, Maintainers: 14, Defenders: 2 }
      },
      {
        id: 'LOR-005',
        name: 'Lorbrena CNS Metastases Focus',
        type: 'Product Feature',
        status: 'Completed',
        startDate: '2024-05-01',
        endDate: '2024-08-31',
        channels: ['Medscape eDetails', 'Doximity Alerts', 'Conference Materials'],
        targetAudience: 'Neuro-Oncologists, Radiation Oncologists',
        budget: 1.1,
        spent: 1.1,
        rxLiftBaseline: 23,
        rxLiftCurrent: 34,
        rxLiftPercent: 47.8,
        engagementScoreBaseline: 2.1,
        engagementScoreCurrent: 3.2,
        ceScoreLiftPercent: 52.4,
        impressions: 67000,
        clicks: 2680,
        conversions: 78,
        hcpReached: 334,
        performance: 'Excellent',
        segmentDistribution: { Champions: 38, Growers: 26, Converters: 21, Maintainers: 13, Defenders: 2 }
      },
      {
        id: 'LOR-006',
        name: 'Lorbrena Biomarker Testing Initiative',
        type: 'Diagnostic Education',
        status: 'Planned',
        startDate: '2024-12-15',
        endDate: '2025-04-30',
        channels: ['Journal Ads', 'Medscape Alerts', 'Lab Partnerships'],
        targetAudience: 'Pathologists, Molecular Diagnostics',
        budget: 1.4,
        spent: 0.0,
        rxLiftBaseline: 0,
        rxLiftCurrent: 0,
        rxLiftPercent: 0,
        engagementScoreBaseline: 0,
        engagementScoreCurrent: 0,
        ceScoreLiftPercent: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        hcpReached: 0,
        performance: 'Planned',
        segmentDistribution: { Champions: 0, Growers: 0, Converters: 0, Maintainers: 0, Defenders: 0 }
      }
    ],
    'Paxlovid': [
      {
        id: 'PAX-001',
        name: 'Paxlovid Access & Awareness',
        type: 'Access & Awareness',
        status: 'Live',
        startDate: '2024-07-01', 
        endDate: '2024-12-15',
        channels: ['HQ Emails', 'Medscape eDetails', 'Paid Search'],
        targetAudience: 'Primary Care, Emergency Medicine',
        budget: 2.1,
        spent: 1.6,
        rxLiftBaseline: 234,
        rxLiftCurrent: 298,
        rxLiftPercent: 27.4,
        engagementScoreBaseline: 1.9,
        engagementScoreCurrent: 3.2,
        ceScoreLiftPercent: 68.4,
        impressions: 412000,
        clicks: 16480,
        conversions: 687,
        hcpReached: 2341,
        performance: 'Excellent',
        segmentDistribution: { Champions: 28, Growers: 34, Converters: 24, Maintainers: 12, Defenders: 2 }
      },
      {
        id: 'PAX-002',
        name: 'Paxlovid High-Risk Patient Identification',
        type: 'Clinical Education',
        status: 'Live',
        startDate: '2024-08-01',
        endDate: '2024-11-30',
        channels: ['Medscape Alerts', 'Doximity One', '3rd Party Emails'],
        targetAudience: 'Primary Care, Internal Medicine',
        budget: 1.5,
        spent: 1.1,
        rxLiftBaseline: 187,
        rxLiftCurrent: 245,
        rxLiftPercent: 31.0,
        engagementScoreBaseline: 2.0,
        engagementScoreCurrent: 3.1,
        ceScoreLiftPercent: 55.0,
        impressions: 298000,
        clicks: 11920,
        conversions: 456,
        hcpReached: 1876,
        performance: 'Good',
        segmentDistribution: { Champions: 31, Growers: 32, Converters: 22, Maintainers: 13, Defenders: 2 }
      },
      {
        id: 'PAX-003',
        name: 'Paxlovid Drug Interaction Management',
        type: 'Safety Education',
        status: 'Live',
        startDate: '2024-09-15',
        endDate: '2025-01-15',
        channels: ['Medscape eDetails', 'HQ Emails', 'Clinical Decision Tools'],
        targetAudience: 'Pharmacists, Primary Care',
        budget: 1.0,
        spent: 0.4,
        rxLiftBaseline: 156,
        rxLiftCurrent: 198,
        rxLiftPercent: 26.9,
        engagementScoreBaseline: 1.8,
        engagementScoreCurrent: 2.7,
        ceScoreLiftPercent: 50.0,
        impressions: 234000,
        clicks: 9360,
        conversions: 334,
        hcpReached: 1567,
        performance: 'Good',
        segmentDistribution: { Champions: 26, Growers: 35, Converters: 25, Maintainers: 12, Defenders: 2 }
      },
      {
        id: 'PAX-004',
        name: 'Paxlovid Telehealth Integration',
        type: 'Digital Integration',
        status: 'Completed',
        startDate: '2024-06-01',
        endDate: '2024-09-30',
        channels: ['Digital Platforms', 'Web Sessions', 'API Integrations'],
        targetAudience: 'Telehealth Providers, Urgent Care',
        budget: 1.8,
        spent: 1.8,
        rxLiftBaseline: 123,
        rxLiftCurrent: 167,
        rxLiftPercent: 35.8,
        engagementScoreBaseline: 1.6,
        engagementScoreCurrent: 2.8,
        ceScoreLiftPercent: 75.0,
        impressions: 178000,
        clicks: 7120,
        conversions: 298,
        hcpReached: 1234,
        performance: 'Excellent',
        segmentDistribution: { Champions: 33, Growers: 29, Converters: 23, Maintainers: 13, Defenders: 2 }
      },
      {
        id: 'PAX-005',
        name: 'Paxlovid Real-World Outcomes Study',
        type: 'Scientific Communication',
        status: 'Completed',
        startDate: '2024-04-15',
        endDate: '2024-08-15',
        channels: ['Journal Ads', 'Conference Materials', 'Medscape Alerts'],
        targetAudience: 'Infectious Disease, Researchers',
        budget: 1.3,
        spent: 1.3,
        rxLiftBaseline: 89,
        rxLiftCurrent: 124,
        rxLiftPercent: 39.3,
        engagementScoreBaseline: 2.2,
        engagementScoreCurrent: 3.4,
        ceScoreLiftPercent: 54.5,
        impressions: 124000,
        clicks: 4960,
        conversions: 187,
        hcpReached: 876,
        performance: 'Excellent',
        segmentDistribution: { Champions: 39, Growers: 27, Converters: 20, Maintainers: 12, Defenders: 2 }
      },
      {
        id: 'PAX-006',
        name: 'Paxlovid Post-Exposure Prophylaxis',
        type: 'Treatment Expansion',
        status: 'Planned',
        startDate: '2024-11-15',
        endDate: '2025-03-15',
        channels: ['Medscape eDetails', 'HQ Emails', 'Clinical Guidelines'],
        targetAudience: 'Infectious Disease, Occupational Health',
        budget: 1.1,
        spent: 0.0,
        rxLiftBaseline: 0,
        rxLiftCurrent: 0,
        rxLiftPercent: 0,
        engagementScoreBaseline: 0,
        engagementScoreCurrent: 0,
        ceScoreLiftPercent: 0,
        impressions: 0,
        clicks: 0,
        conversions: 0,
        hcpReached: 0,
        performance: 'Planned',
        segmentDistribution: { Champions: 0, Growers: 0, Converters: 0, Maintainers: 0, Defenders: 0 }
      }
    ]
  };
};

export function CampaignAnalyticsChat({ selectedBrand = 'Vyndamax', onComplete }: CampaignAnalyticsChatProps) {
  const [messages, setMessages] = useState<Array<{id: string, type: 'user' | 'bot', content: string, charts?: any[]}>>([
    {
      id: '1',
      type: 'bot',
      content: `👋 **Campaign Analytics Assistant**\n\nI can help you analyze ${selectedBrand} campaign performance. Ask me questions like:\n\n• "How many campaigns are live and show performance report"\n• "Show me Rx lift trends"\n• "What's the engagement performance?"\n• "Display budget utilization"\n• "Compare campaign performance"\n\nWhat would you like to explore?`
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const allCampaigns = getAllCampaigns();
  const brandCampaigns = allCampaigns[selectedBrand as keyof typeof allCampaigns] || [];

  const generateChartResponse = (query: string) => {
    const lowerQuery = query.toLowerCase();
    const charts = [];
    let responseText = '';

    // Check for different types of queries
    if (lowerQuery.includes('live') && lowerQuery.includes('campaign')) {
      const liveCampaigns = brandCampaigns.filter(c => c.status === 'Live');
      const completedCampaigns = brandCampaigns.filter(c => c.status === 'Completed');
      const plannedCampaigns = brandCampaigns.filter(c => c.status === 'Planned');
      const activeCampaigns = brandCampaigns.filter(c => c.status !== 'Planned');
      
      const avgRxLift = activeCampaigns.reduce((sum, c) => sum + c.rxLiftPercent, 0) / activeCampaigns.length;
      const avgCELift = activeCampaigns.reduce((sum, c) => sum + c.ceScoreLiftPercent, 0) / activeCampaigns.length;
      const totalBudget = brandCampaigns.reduce((sum, c) => sum + c.budget, 0);
      
      responseText = `🚀 **${selectedBrand} Campaign Performance Report**\n\n**Campaign Portfolio:**\n• Live: ${liveCampaigns.length} campaigns\n• Completed: ${completedCampaigns.length} campaigns\n• Planned: ${plannedCampaigns.length} campaigns\n\n**Performance Summary:**\n• Avg Rx Lift: ${avgRxLift.toFixed(1)}%\n• Avg CE Score Lift: ${avgCELift.toFixed(1)}%\n• Total Budget: $${totalBudget.toFixed(1)}M\n\n**Campaign Types:** ${[...new Set(activeCampaigns.map(c => c.type))].join(', ')}`;
      
      // Performance overview chart
      charts.push({
        type: 'performance',
        title: `${selectedBrand} Campaign Performance by Type & Lift`,
        data: activeCampaigns.map(c => ({
          name: c.name.split(' ')[0],
          type: c.type,
          rxLiftPercent: c.rxLiftPercent,
          ceLiftPercent: c.ceScoreLiftPercent,
          budget: c.budget,
          status: c.status,
          performance: c.performance
        }))
      });

      // Detailed table
      charts.push({
        type: 'table',
        title: `${selectedBrand} Comprehensive Campaign Analytics`,
        data: brandCampaigns
      });
    }

    if (lowerQuery.includes('rx lift') || lowerQuery.includes('prescription')) {
      const activeCampaigns = brandCampaigns.filter(c => c.status !== 'Planned');
      const totalRxLift = activeCampaigns.reduce((sum, c) => sum + (c.rxLiftCurrent - c.rxLiftBaseline), 0);
      const avgLiftPercent = activeCampaigns.reduce((sum, c) => sum + c.rxLiftPercent, 0) / activeCampaigns.length;
      
      responseText = `📈 **${selectedBrand} Rx Lift Analysis**\n\nTotal Rx Lift: +${totalRxLift}\nAverage Lift: ${avgLiftPercent.toFixed(1)}%\nBest Performing: ${activeCampaigns.sort((a, b) => b.rxLiftPercent - a.rxLiftPercent)[0]?.name.split(' ')[0]} (${activeCampaigns[0]?.rxLiftPercent}%)`;
      
      charts.push({
        type: 'rxLift',
        title: `${selectedBrand} Rx Lift Performance by Campaign Type`,
        data: activeCampaigns.map(c => ({
          name: c.name.split(' ')[0],
          type: c.type,
          baseline: c.rxLiftBaseline,
          current: c.rxLiftCurrent,
          liftPercent: c.rxLiftPercent,
          status: c.status
        }))
      });
    }

    if (lowerQuery.includes('engagement')) {
      const activeCampaigns = brandCampaigns.filter(c => c.status !== 'Planned');
      const avgCELift = activeCampaigns.reduce((sum, c) => sum + c.ceScoreLiftPercent, 0) / activeCampaigns.length;
      const totalHCPs = activeCampaigns.reduce((sum, c) => sum + c.hcpReached, 0);
      
      responseText = `👥 **${selectedBrand} Customer Engagement Analysis**\n\nAverage CE Score Lift: ${avgCELift.toFixed(1)}%\nTotal HCPs Reached: ${totalHCPs.toLocaleString()}\nBest CE Performance: ${activeCampaigns.sort((a, b) => b.ceScoreLiftPercent - a.ceScoreLiftPercent)[0]?.name.split(' ')[0]} (${activeCampaigns.sort((a, b) => b.ceScoreLiftPercent - a.ceScoreLiftPercent)[0]?.ceScoreLiftPercent}%)`;
      
      charts.push({
        type: 'engagement',
        title: `${selectedBrand} Customer Engagement Score Performance`,
        data: activeCampaigns.map(c => ({
          name: c.name.split(' ')[0],
          type: c.type,
          baseline: c.engagementScoreBaseline,
          current: c.engagementScoreCurrent,
          liftPercent: c.ceScoreLiftPercent,
          hcpReached: c.hcpReached
        }))
      });
    }

    if (lowerQuery.includes('budget')) {
      const totalBudget = brandCampaigns.reduce((sum, c) => sum + c.budget, 0);
      const totalSpent = brandCampaigns.reduce((sum, c) => sum + c.spent, 0);
      responseText = `💰 **${selectedBrand} Budget Analysis**\n\nTotal Budget: $${totalBudget.toFixed(1)}M\nTotal Spent: $${totalSpent.toFixed(1)}M\nUtilization: ${((totalSpent / totalBudget) * 100).toFixed(1)}%`;
      
      charts.push({
        type: 'budget',
        title: `${selectedBrand} Budget Utilization`,
        data: brandCampaigns.map((c, index) => ({
          name: c.name.split(' ')[0],
          budget: c.budget,
          spent: c.spent,
          fill: COLORS[index % COLORS.length]
        }))
      });
    }

    if (lowerQuery.includes('segment') || lowerQuery.includes('distribution')) {
      const activeCampaigns = brandCampaigns.filter(c => c.status !== 'Planned');
      const segmentSummary = activeCampaigns.reduce((acc, c) => {
        Object.keys(c.segmentDistribution).forEach(segment => {
          acc[segment] = (acc[segment] || 0) + c.segmentDistribution[segment as keyof typeof c.segmentDistribution];
        });
        return acc;
      }, {} as Record<string, number>);
      
      responseText = `🎯 **${selectedBrand} Segment Distribution Analysis**\n\nChampions: ${segmentSummary.Champions}% | Growers: ${segmentSummary.Growers}% | Converters: ${segmentSummary.Converters}%\nMaintainers: ${segmentSummary.Maintainers}% | Defenders: ${segmentSummary.Defenders}%\n\nFocus: ${Object.entries(segmentSummary).sort((a, b) => b[1] - a[1])[0][0]} segment shows highest engagement`;
      
      charts.push({
        type: 'segments',
        title: `${selectedBrand} Campaign Performance by Segment`,
        data: activeCampaigns.map(c => ({
          name: c.name.split(' ')[0],
          type: c.type,
          Champions: c.segmentDistribution.Champions,
          Growers: c.segmentDistribution.Growers,
          Converters: c.segmentDistribution.Converters,
          Maintainers: c.segmentDistribution.Maintainers,
          Defenders: c.segmentDistribution.Defenders
        }))
      });
    }

    if (lowerQuery.includes('compare')) {
      const activeCampaigns = brandCampaigns.filter(c => c.status !== 'Planned');
      responseText = `📊 **${selectedBrand} Campaign Comparison**\n\nPerformance comparison across Rx Lift, CE Score Lift, and Campaign Types:`;
      
      charts.push({
        type: 'comparison',
        title: `${selectedBrand} Multi-Metric Performance Comparison`,
        data: activeCampaigns.map(c => ({
          name: c.name.split(' ')[0],
          type: c.type,
          rxLiftPercent: c.rxLiftPercent,
          ceLiftPercent: c.ceScoreLiftPercent,
          conversions: c.conversions,
          hcpReached: c.hcpReached / 100 // Scale for visibility
        }))
      });
    }

    return { responseText, charts };
  };

  const renderChart = (chart: any) => {
    switch (chart.type) {
      case 'performance':
        return (
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
            <h4 className="text-lg font-semibold text-white mb-4">{chart.title}</h4>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chart.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  formatter={(value, name) => {
                    if (name === 'rxLiftPercent' || name === 'ceLiftPercent') return [`${value}%`, name];
                    if (name === 'budget') return [`$${value}M`, 'Budget'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Bar dataKey="rxLiftPercent" fill="#10B981" name="Rx Lift %" />
                <Bar dataKey="ceLiftPercent" fill="#8B5CF6" name="CE Score Lift %" />
                <Bar dataKey="budget" fill="#3B82F6" name="Budget ($M)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'rxLift':
        return (
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
            <h4 className="text-lg font-semibold text-white mb-4">{chart.title}</h4>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chart.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  formatter={(value, name) => {
                    if (name === 'liftPercent') return [`${value}%`, 'Rx Lift %'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Bar dataKey="baseline" fill="#6B7280" name="Baseline Rx" />
                <Bar dataKey="current" fill="#10B981" name="Current Rx" />
                <Bar dataKey="liftPercent" fill="#F59E0B" name="Lift %" yAxisId="right" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'engagement':
        return (
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
            <h4 className="text-lg font-semibold text-white mb-4">{chart.title}</h4>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chart.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  formatter={(value, name) => {
                    if (name === 'liftPercent') return [`${value}%`, 'CE Score Lift %'];
                    if (name === 'hcpReached') return [`${value.toLocaleString()}`, 'HCPs Reached'];
                    return [value, name];
                  }}
                />
                <Legend />
                <Area dataKey="baseline" fill="#6B7280" stroke="#6B7280" name="Baseline CE Score" fillOpacity={0.3} />
                <Area dataKey="current" fill="#8B5CF6" stroke="#8B5CF6" name="Current CE Score" fillOpacity={0.6} />
                <Line type="monotone" dataKey="liftPercent" stroke="#F59E0B" strokeWidth={3} name="CE Lift %" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );

      case 'budget':
        return (
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
            <h4 className="text-lg font-semibold text-white mb-4">{chart.title}</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chart.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="budget" fill="#3B82F6" name="Budget ($M)" />
                <Bar dataKey="spent" fill="#F59E0B" name="Spent ($M)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'segments':
        return (
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
            <h4 className="text-lg font-semibold text-white mb-4">{chart.title}</h4>
            <ResponsiveContainer width="100%" height={350}>
              <BarChart data={chart.data} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis type="number" stroke="#9CA3AF" />
                <YAxis dataKey="name" type="category" stroke="#9CA3AF" width={80} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  formatter={(value, name) => [`${value}%`, name]}
                />
                <Legend />
                <Bar dataKey="Champions" stackId="a" fill="#10B981" name="Champions" />
                <Bar dataKey="Growers" stackId="a" fill="#3B82F6" name="Growers" />
                <Bar dataKey="Converters" stackId="a" fill="#8B5CF6" name="Converters" />
                <Bar dataKey="Maintainers" stackId="a" fill="#F59E0B" name="Maintainers" />
                <Bar dataKey="Defenders" stackId="a" fill="#EF4444" name="Defenders" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        );

      case 'comparison':
        return (
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
            <h4 className="text-lg font-semibold text-white mb-4">{chart.title}</h4>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chart.data}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis dataKey="name" stroke="#9CA3AF" />
                <YAxis stroke="#9CA3AF" />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', borderRadius: '8px' }}
                  formatter={(value, name) => {
                    if (name === 'rxLiftPercent' || name === 'ceLiftPercent') return [`${value}%`, name];
                    return [value, name];
                  }}
                />
                <Legend />
                <Area type="monotone" dataKey="rxLiftPercent" stackId="1" stroke="#10B981" fill="#10B981" fillOpacity={0.6} name="Rx Lift %" />
                <Area type="monotone" dataKey="ceLiftPercent" stackId="2" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.6} name="CE Score Lift %" />
                <Area type="monotone" dataKey="conversions" stackId="3" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.6} name="Conversions" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        );

      case 'table':
        return (
          <div className="bg-gray-800/50 p-4 rounded-xl border border-gray-700 mb-4">
            <h4 className="text-lg font-semibold text-white mb-4">{chart.title}</h4>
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
                  </tr>
                </thead>
                <tbody>
                  {chart.data.map((campaign: any) => (
                    <tr key={campaign.id} className="border-b border-gray-700/50">
                      <td className="p-3 text-white">{campaign.name}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          campaign.status === 'Live' 
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-gray-500/20 text-gray-400'
                        }`}>
                          {campaign.status}
                        </span>
                      </td>
                      <td className="p-3 text-green-400">+{campaign.rxLiftCurrent - campaign.rxLiftBaseline}</td>
                      <td className="p-3 text-purple-400">+{(campaign.engagementScoreCurrent - campaign.engagementScoreBaseline).toFixed(1)}</td>
                      <td className="p-3 text-white">${campaign.spent}M / ${campaign.budget}M</td>
                      <td className="p-3 text-white">{campaign.hcpReached.toLocaleString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: inputValue
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simulate AI processing delay
    setTimeout(() => {
      const { responseText, charts } = generateChartResponse(inputValue);
      
      const botMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot' as const,
        content: responseText || `I can help you analyze ${selectedBrand} campaign performance. Try asking about live campaigns, Rx lift, engagement, or budget utilization.`,
        charts: charts.length > 0 ? charts : undefined
      };

      setMessages(prev => [...prev, botMessage]);
      setIsTyping(false);
    }, 1000);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center pb-4 border-b border-gray-700 mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-white flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-blue-400" />
            {selectedBrand} Campaign Analytics
          </h2>
          <p className="text-sm text-gray-400 mt-1">Ask questions to see campaign performance visualizations</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">Active Campaigns</p>
          <p className="text-2xl font-bold text-blue-400">{brandCampaigns.filter(c => c.status === 'Live').length}</p>
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-3xl p-4 rounded-xl ${
                message.type === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-100 border border-gray-700'
              }`}>
                <div className="whitespace-pre-wrap">{message.content}</div>
                
                {/* Render charts if available */}
                {message.charts && (
                  <div className="mt-4 space-y-4">
                    {message.charts.map((chart, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.2 }}
                      >
                        {renderChart(chart)}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Typing indicator */}
        {isTyping && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start"
          >
            <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
              <span className="text-gray-400">Analyzing {selectedBrand} campaign data...</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="flex gap-2 items-end">
        <div className="flex-1 relative">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Ask about ${selectedBrand} campaign performance...`}
            className="w-full p-3 pr-12 bg-gray-800 border border-gray-700 rounded-xl text-white resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={1}
            style={{ minHeight: '44px', maxHeight: '120px' }}
          />
        </div>
        <button
          onClick={handleSendMessage}
          disabled={!inputValue.trim()}
          className="px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white rounded-xl transition-colors flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}