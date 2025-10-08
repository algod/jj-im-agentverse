'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield, Search, Settings, CheckCircle2, XCircle, 
  MessageSquare, Send, Clock, Users, AlertTriangle,
  Filter, Download, Upload, BarChart3, User,
  Phone, Mail, Globe, Smartphone, Monitor, Target,
  Calendar, ChevronLeft, ChevronRight, DollarSign
} from 'lucide-react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { AgentHeader } from '@/components/ui/AgentHeader';
import * as XLSX from 'xlsx';

// Channel definitions with icons and descriptions
const channels = [
  { id: 'sf-calls', name: 'SF Calls', icon: Phone, description: 'Sales force face-to-face calls' },
  { id: 'rep-emails', name: 'Rep Triggered Emails', icon: Mail, description: 'Representative triggered email campaigns' },
  { id: 'hq-emails', name: 'HQ Emails', icon: Globe, description: 'Headquarters managed email campaigns' },
  { id: 'medscape-alerts', name: 'Medscape Brand Alerts', icon: AlertTriangle, description: 'Medscape branded alert notifications' },
  { id: 'medscape-banners', name: 'Medscape Banners', icon: Monitor, description: 'Medscape banner advertisements' },
  { id: 'doximity-alerts', name: 'Doximity Brand Alerts', icon: AlertTriangle, description: 'Doximity branded alert notifications' },
  { id: 'doximity-emails', name: 'Doximity Emails', icon: Mail, description: 'Doximity email campaigns' },
  { id: 'haymarket-banners', name: 'Haymarket Banner Ads', icon: Monitor, description: 'Haymarket banner advertisements' },
  { id: 'pulsepoint-banners', name: 'Pulsepoint Banner Ads', icon: Target, description: 'Pulsepoint banner advertisements' }
];

// Content categories
const contentCategories = [
  'Efficacy', 'Safety', 'Patient Resources', 'Mechanism of Action', 
  'Clinical Data', 'Real World Evidence', 'Dosing & Administration', 
  'Adverse Events', 'Drug Interactions', 'Contraindications'
];

// Customer segments
const segments = ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'];

// Engagement Planning frequency recommendations (baseline from engagement planning module)
const baselineFrequency = {
  'Champions': { total: 26, channels: { 'sf-calls': 6, 'rep-emails': 2, 'hq-emails': 4, 'medscape-alerts': 3, 'medscape-banners': 5, 'doximity-alerts': 2, 'doximity-emails': 2, 'haymarket-banners': 1, 'pulsepoint-banners': 1 }},
  'Growers': { total: 23, channels: { 'sf-calls': 5, 'rep-emails': 1, 'hq-emails': 3, 'medscape-alerts': 3, 'medscape-banners': 4, 'doximity-alerts': 2, 'doximity-emails': 2, 'haymarket-banners': 2, 'pulsepoint-banners': 1 }},
  'Converters': { total: 18, channels: { 'sf-calls': 4, 'rep-emails': 1, 'hq-emails': 3, 'medscape-alerts': 2, 'medscape-banners': 4, 'doximity-alerts': 1, 'doximity-emails': 1, 'haymarket-banners': 1, 'pulsepoint-banners': 1 }},
  'Maintainers': { total: 13, channels: { 'sf-calls': 3, 'rep-emails': 1, 'hq-emails': 2, 'medscape-alerts': 2, 'medscape-banners': 3, 'doximity-alerts': 1, 'doximity-emails': 1, 'haymarket-banners': 0, 'pulsepoint-banners': 0 }},
  'Defenders': { total: 9, channels: { 'sf-calls': 3, 'rep-emails': 1, 'hq-emails': 2, 'medscape-alerts': 1, 'medscape-banners': 3, 'doximity-alerts': 0, 'doximity-emails': 0, 'haymarket-banners': 0, 'pulsepoint-banners': 0 }}
};

// Cost per touchpoint by channel (in dollars)
const channelCosts = {
  'sf-calls': 45.00,
  'rep-emails': 2.50,
  'hq-emails': 1.75,
  'medscape-alerts': 8.50,
  'medscape-banners': 12.00,
  'doximity-alerts': 9.25,
  'doximity-emails': 3.75,
  'haymarket-banners': 15.50,
  'pulsepoint-banners': 14.25
};

// Segment distribution (HCP counts)
const segmentDistribution = {
  'Champions': 569,
  'Growers': 711, 
  'Converters': 568,
  'Maintainers': 569,
  'Defenders': 430
};

// Mock HCP data
const generateMockHCPs = () => {
  return Array.from({ length: 12000 }, (_, i) => ({
    id: `HCP_${i + 1}`,
    bmsId: (100000000 + i).toString(),
    name: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'][i % 10]} ${String.fromCharCode(65 + (i % 26))}`,
    segment: segments[i % segments.length],
    territory: `Territory ${Math.floor(i / 100) + 1}`,
    specialty: ['Oncology', 'Cardiology', 'Neurology', 'Endocrinology', 'Rheumatology'][i % 5]
  }));
};

const mockHCPs = generateMockHCPs();

// Type definitions
type GuardrailRule = {
  max: number;
  allowedContent: string[];
};

type SegmentGuardrails = {
  [channelId: string]: GuardrailRule;
};

type GuardrailsConfig = {
  [segmentName: string]: SegmentGuardrails;
};

// Default guardrail settings by segment (aligned with engagement planning baseline)
const defaultGuardrails: GuardrailsConfig = {
  'Champions': {
    'sf-calls': { max: 6, allowedContent: ['Efficacy', 'Clinical Data', 'Real World Evidence'] },
    'rep-emails': { max: 2, allowedContent: ['Efficacy', 'Safety', 'Patient Resources'] },
    'hq-emails': { max: 4, allowedContent: ['Clinical Data', 'Real World Evidence'] },
    'medscape-alerts': { max: 3, allowedContent: ['Efficacy', 'Clinical Data'] },
    'medscape-banners': { max: 5, allowedContent: ['Efficacy', 'Mechanism of Action'] },
    'doximity-alerts': { max: 2, allowedContent: ['Clinical Data', 'Real World Evidence'] },
    'doximity-emails': { max: 2, allowedContent: ['Efficacy', 'Safety'] },
    'haymarket-banners': { max: 1, allowedContent: ['Efficacy', 'Clinical Data'] },
    'pulsepoint-banners': { max: 1, allowedContent: ['Efficacy', 'Mechanism of Action'] }
  },
  'Growers': {
    'sf-calls': { max: 5, allowedContent: ['Efficacy', 'Safety', 'Patient Resources'] },
    'rep-emails': { max: 1, allowedContent: ['Efficacy', 'Safety', 'Patient Resources'] },
    'hq-emails': { max: 3, allowedContent: ['Safety', 'Patient Resources'] },
    'medscape-alerts': { max: 3, allowedContent: ['Efficacy', 'Safety'] },
    'medscape-banners': { max: 4, allowedContent: ['Efficacy', 'Safety'] },
    'doximity-alerts': { max: 2, allowedContent: ['Safety', 'Patient Resources'] },
    'doximity-emails': { max: 2, allowedContent: ['Efficacy', 'Safety'] },
    'haymarket-banners': { max: 2, allowedContent: ['Safety', 'Patient Resources'] },
    'pulsepoint-banners': { max: 1, allowedContent: ['Efficacy', 'Safety'] }
  },
  'Converters': {
    'sf-calls': { max: 4, allowedContent: ['Efficacy', 'Safety'] },
    'rep-emails': { max: 1, allowedContent: ['Safety', 'Patient Resources'] },
    'hq-emails': { max: 3, allowedContent: ['Safety', 'Patient Resources'] },
    'medscape-alerts': { max: 2, allowedContent: ['Safety'] },
    'medscape-banners': { max: 4, allowedContent: ['Safety', 'Patient Resources'] },
    'doximity-alerts': { max: 1, allowedContent: ['Safety'] },
    'doximity-emails': { max: 1, allowedContent: ['Safety', 'Patient Resources'] },
    'haymarket-banners': { max: 1, allowedContent: ['Safety'] },
    'pulsepoint-banners': { max: 1, allowedContent: ['Safety'] }
  },
  'Maintainers': {
    'sf-calls': { max: 3, allowedContent: ['Safety', 'Patient Resources'] },
    'rep-emails': { max: 1, allowedContent: ['Safety', 'Patient Resources'] },
    'hq-emails': { max: 2, allowedContent: ['Patient Resources'] },
    'medscape-alerts': { max: 2, allowedContent: ['Safety'] },
    'medscape-banners': { max: 3, allowedContent: ['Safety'] },
    'doximity-alerts': { max: 1, allowedContent: ['Safety'] },
    'doximity-emails': { max: 1, allowedContent: ['Patient Resources'] },
    'haymarket-banners': { max: 0, allowedContent: [] },
    'pulsepoint-banners': { max: 0, allowedContent: [] }
  },
  'Defenders': {
    'sf-calls': { max: 3, allowedContent: ['Safety'] },
    'rep-emails': { max: 1, allowedContent: ['Safety'] },
    'hq-emails': { max: 2, allowedContent: ['Safety'] },
    'medscape-alerts': { max: 1, allowedContent: ['Safety'] },
    'medscape-banners': { max: 3, allowedContent: ['Safety'] },
    'doximity-alerts': { max: 0, allowedContent: [] },
    'doximity-emails': { max: 0, allowedContent: [] },
    'haymarket-banners': { max: 0, allowedContent: [] },
    'pulsepoint-banners': { max: 0, allowedContent: [] }
  }
};

export default function GuardrailsPage() {
  const [guardrails, setGuardrails] = useState(defaultGuardrails);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [selectedHCP, setSelectedHCP] = useState<string | null>(null);
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<Array<{id: string, message: string, type: 'user' | 'system', timestamp: Date}>>([
    {
      id: '1',
      message: 'Welcome to Guardrails Chat! You can set rules using natural language. For example: "Growers should not get more than 4 emails per quarter and content allowed is Efficacy, Safety, Patient Resources, only."',
      type: 'system',
      timestamp: new Date()
    }
  ]);
  const [isApproved, setIsApproved] = useState(false);
  
  // Omnichannel guardrails state
  const [omniGuardrails, setOmniGuardrails] = useState({
    hqEmailGap: 7,
    rtEmailGap: 14,
    hqRtEmailGap: 7,
    docNewsGap: 7,
    doximityVideoGap: 7,
    callGap: 7
  });
  
  // Blackout dates state
  const [blackoutDates, setBlackoutDates] = useState<Date[]>([]);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const filteredHCPs = mockHCPs.filter(hcp => 
    hcp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    hcp.bmsId.includes(searchTerm)
  );

  const handleChatSubmit = () => {
    if (!chatInput.trim()) return;

    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      message: chatInput,
      type: 'user' as const,
      timestamp: new Date()
    };

    // Parse natural language input
    const systemResponse = parseGuardrailCommand(chatInput);
    
    const systemMessage = {
      id: (Date.now() + 1).toString(),
      message: systemResponse,
      type: 'system' as const,
      timestamp: new Date()
    };

    setChatHistory(prev => [...prev, userMessage, systemMessage]);
    setChatInput('');
  };

  const parseGuardrailCommand = (command: string): string => {
    const lowerCommand = command.toLowerCase();
    
    // Extract segment
    const segmentMatch = segments.find(seg => lowerCommand.includes(seg.toLowerCase()));
    if (!segmentMatch) {
      return "I couldn't identify a customer segment. Please specify Champions, Growers, Converters, Maintainers, or Defenders.";
    }

    let response = `✓ Guardrail updated for ${segmentMatch}:\n`;
    let hasUpdate = false;

    // Handle "X emails per quarter" - more flexible parsing
    const emailMatch = lowerCommand.match(/(?:not\s+get\s+more\s+than\s+|maximum\s+|max\s+)?(\d+)\s*emails?\s*(?:per\s+quarter)?/);
    if (emailMatch || lowerCommand.includes('email')) {
      const emailLimit = emailMatch ? parseInt(emailMatch[1]) : 0;
      
      // Update all email-related channels
      ['rep-emails', 'hq-emails', 'doximity-emails'].forEach(channel => {
        if (guardrails[segmentMatch]?.[channel]) {
          setGuardrails(prev => ({
            ...prev,
            [segmentMatch]: {
              ...prev[segmentMatch],
              [channel]: {
                ...prev[segmentMatch]![channel],
                max: emailLimit
              }
            }
          }));
        }
      });
      response += `- Email channels limited to ${emailLimit} per quarter\n`;
      hasUpdate = true;
    }

    // Handle "X SF calls" - more flexible parsing
    const callMatch = lowerCommand.match(/(?:maximum\s+|max\s+)?(\d+)\s*(?:sf\s+)?calls?/);
    if (callMatch || lowerCommand.includes('call')) {
      const callLimit = callMatch ? parseInt(callMatch[1]) : 0;
      setGuardrails(prev => ({
        ...prev,
        [segmentMatch]: {
          ...prev[segmentMatch],
          'sf-calls': {
            ...prev[segmentMatch]!['sf-calls'],
            max: callLimit
          }
        }
      }));
      response += `- SF calls limited to ${callLimit} per quarter\n`;
      hasUpdate = true;
    }

    // Extract content types - handle "only" modifier
    const mentionedContent = contentCategories.filter(content => 
      lowerCommand.includes(content.toLowerCase())
    );
    
    // Check for content restrictions (when "only" is mentioned)
    const hasOnlyModifier = lowerCommand.includes('only') || lowerCommand.includes('can receive');
    
    if (mentionedContent.length > 0) {
      if (hasOnlyModifier) {
        // Apply content restriction to ALL channels for this segment
        setGuardrails(prev => ({
          ...prev,
          [segmentMatch]: {
            ...Object.keys(prev[segmentMatch] || {}).reduce((acc, channelId) => ({
              ...acc,
              [channelId]: {
                ...prev[segmentMatch]![channelId],
                allowedContent: mentionedContent
              }
            }), {})
          }
        }));
        response += `- Content restricted to: ${mentionedContent.join(', ')} (applies to all channels)\n`;
      } else {
        // Apply content to specific channels mentioned
        const channelsToUpdate: string[] = [];
        if (lowerCommand.includes('sf') || lowerCommand.includes('call')) {
          channelsToUpdate.push('sf-calls');
        }
        if (lowerCommand.includes('email')) {
          channelsToUpdate.push('rep-emails', 'hq-emails', 'doximity-emails');
        }
        
        if (channelsToUpdate.length > 0) {
          setGuardrails(prev => ({
            ...prev,
            [segmentMatch]: {
              ...prev[segmentMatch],
              ...channelsToUpdate.reduce((acc, channelId) => {
                if (prev[segmentMatch]?.[channelId]) {
                  acc[channelId] = {
                    ...prev[segmentMatch]![channelId],
                    allowedContent: mentionedContent
                  };
                }
                return acc;
              }, {} as any)
            }
          }));
          response += `- Content for affected channels: ${mentionedContent.join(', ')}\n`;
        } else {
          response += `- Content identified: ${mentionedContent.join(', ')}\n`;
        }
      }
      hasUpdate = true;
    }

    if (!hasUpdate) {
      return "I couldn't identify specific constraints to update. Please try phrases like 'X emails per quarter' or 'maximum X calls' with content types.";
    }

    return response;
  };

  const updateGuardrail = (segment: string, channel: string, field: 'max' | 'allowedContent', value: number | string[]) => {
    setGuardrails(prev => ({
      ...prev,
      [segment]: {
        ...prev[segment],
        [channel]: {
          ...prev[segment][channel],
          [field]: value
        }
      }
    }));
  };

  const handleApproval = () => {
    setIsApproved(true);
    // Here you would typically send the guardrails to the next system
  };

  // Calendar helper functions
  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isDateBlackedOut = (date: Date) => {
    return blackoutDates.some(blackoutDate => 
      blackoutDate.getFullYear() === date.getFullYear() &&
      blackoutDate.getMonth() === date.getMonth() &&
      blackoutDate.getDate() === date.getDate()
    );
  };

  const toggleBlackoutDate = (date: Date) => {
    if (isDateBlackedOut(date)) {
      setBlackoutDates(prev => prev.filter(blackoutDate => 
        !(blackoutDate.getFullYear() === date.getFullYear() &&
          blackoutDate.getMonth() === date.getMonth() &&
          blackoutDate.getDate() === date.getDate())
      ));
    } else {
      setBlackoutDates(prev => [...prev, date]);
    }
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentMonth(prev => {
      const newMonth = new Date(prev);
      if (direction === 'prev') {
        newMonth.setMonth(newMonth.getMonth() - 1);
      } else {
        newMonth.setMonth(newMonth.getMonth() + 1);
      }
      return newMonth;
    });
  };

  // Calculate budget impact
  const calculateBudgetImpact = () => {
    let baselineBudget = 0;
    let guardrailBudget = 0;
    const impactBySegment: any = {};
    const impactByChannel: any = {};

    segments.forEach(segment => {
      const hcpCount = segmentDistribution[segment as keyof typeof segmentDistribution];
      const baselineChannels = baselineFrequency[segment as keyof typeof baselineFrequency].channels;
      const guardrailChannels = guardrails[segment] || {};

      impactBySegment[segment] = {
        baseline: 0,
        guardrail: 0,
        change: 0,
        changePercent: 0,
        hcpCount
      };

      channels.forEach(channel => {
        const channelId = channel.id;
        const cost = channelCosts[channelId as keyof typeof channelCosts] || 0;
        const baselineFreq = baselineChannels[channelId as keyof typeof baselineChannels] || 0;
        const guardrailFreq = guardrailChannels[channelId]?.max || 0;

        const baselineChannelCost = baselineFreq * cost * hcpCount;
        const guardrailChannelCost = guardrailFreq * cost * hcpCount;

        baselineBudget += baselineChannelCost;
        guardrailBudget += guardrailChannelCost;

        impactBySegment[segment].baseline += baselineChannelCost;
        impactBySegment[segment].guardrail += guardrailChannelCost;

        if (!impactByChannel[channelId]) {
          impactByChannel[channelId] = {
            baseline: 0,
            guardrail: 0,
            change: 0,
            changePercent: 0
          };
        }

        impactByChannel[channelId].baseline += baselineChannelCost;
        impactByChannel[channelId].guardrail += guardrailChannelCost;
      });

      impactBySegment[segment].change = impactBySegment[segment].guardrail - impactBySegment[segment].baseline;
      impactBySegment[segment].changePercent = impactBySegment[segment].baseline > 0 
        ? (impactBySegment[segment].change / impactBySegment[segment].baseline) * 100 
        : 0;
    });

    // Calculate channel impacts
    Object.keys(impactByChannel).forEach(channelId => {
      const channel = impactByChannel[channelId];
      channel.change = channel.guardrail - channel.baseline;
      channel.changePercent = channel.baseline > 0 ? (channel.change / channel.baseline) * 100 : 0;
    });

    const totalChange = guardrailBudget - baselineBudget;
    const totalChangePercent = baselineBudget > 0 ? (totalChange / baselineBudget) * 100 : 0;

    return {
      baselineBudget,
      guardrailBudget,
      totalChange,
      totalChangePercent,
      impactBySegment,
      impactByChannel,
      hasWarning: Math.abs(totalChangePercent) > 10
    };
  };

  const budgetImpact = calculateBudgetImpact();

  // Export HCP-level guardrails to Excel
  const exportHCPGuardrails = () => {
    const hcpGuardrailsData = mockHCPs.map(hcp => {
      const segmentGuardrails = guardrails[hcp.segment] || {};
      
      // Create the base HCP data
      const hcpData: any = {
        'Pfizer ID': hcp.bmsId,
        'HCP Name': hcp.name,
        'Segment': hcp.segment,
        'Territory': hcp.territory,
        'Specialty': hcp.specialty
      };

      // Add channel limits
      channels.forEach(channel => {
        const channelRule = segmentGuardrails[channel.id];
        hcpData[`${channel.name} - Max per Quarter`] = channelRule?.max || 0;
        hcpData[`${channel.name} - Allowed Content`] = channelRule?.allowedContent?.join(', ') || 'None';
      });

      // Add omnichannel guardrails (timing constraints)
      hcpData['HQ Email Gap (Days)'] = omniGuardrails.hqEmailGap;
      hcpData['RT Email Gap (Days)'] = omniGuardrails.rtEmailGap;
      hcpData['HQ-RT Email Gap (Days)'] = omniGuardrails.hqRtEmailGap;
      hcpData['DocNews Gap (Days)'] = omniGuardrails.docNewsGap;
      hcpData['Doximity Video Gap (Days)'] = omniGuardrails.doximityVideoGap;
      hcpData['Call Gap (Days)'] = omniGuardrails.callGap;

      // Add blackout dates (as formatted string)
      const blackoutDateStrings = blackoutDates.map(date => 
        date.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' })
      );
      hcpData['Blackout Dates'] = blackoutDateStrings.join('; ');
      hcpData['Blackout Dates Count'] = blackoutDates.length;

      return hcpData;
    });

    // Create Excel workbook
    const worksheet = XLSX.utils.json_to_sheet(hcpGuardrailsData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'HCP Guardrails');

    // Auto-size columns
    const columnWidths = [
      { wch: 12 }, // Pfizer ID
      { wch: 25 }, // HCP Name
      { wch: 12 }, // Segment
      { wch: 15 }, // Territory
      { wch: 15 }, // Specialty
      // Channel limits (max per quarter)
      { wch: 15 }, // SF Calls Max
      { wch: 25 }, // SF Calls Content
      { wch: 15 }, // Rep Emails Max
      { wch: 25 }, // Rep Emails Content
      { wch: 15 }, // HQ Emails Max
      { wch: 25 }, // HQ Emails Content
      { wch: 18 }, // Medscape Alerts Max
      { wch: 30 }, // Medscape Alerts Content
      { wch: 18 }, // Medscape Banners Max
      { wch: 30 }, // Medscape Banners Content
      { wch: 18 }, // Doximity Alerts Max
      { wch: 30 }, // Doximity Alerts Content
      { wch: 16 }, // Doximity Emails Max
      { wch: 30 }, // Doximity Emails Content
      { wch: 18 }, // Haymarket Banners Max
      { wch: 30 }, // Haymarket Banners Content
      { wch: 18 }, // Pulsepoint Banners Max
      { wch: 30 }, // Pulsepoint Banners Content
      // Timing constraints
      { wch: 18 }, // HQ Email Gap
      { wch: 16 }, // RT Email Gap
      { wch: 20 }, // HQ-RT Email Gap
      { wch: 16 }, // DocNews Gap
      { wch: 20 }, // Doximity Video Gap
      { wch: 12 }, // Call Gap
      // Blackout dates
      { wch: 40 }, // Blackout Dates
      { wch: 18 }  // Blackout Dates Count
    ];
    worksheet['!cols'] = columnWidths;

    // Generate filename with current date
    const currentDate = new Date().toISOString().split('T')[0];
    const filename = `HCP_Guardrails_${currentDate}.xlsx`;

    XLSX.writeFile(workbook, filename);
  };

  return (
    <DarkThemeWrapper>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
        {/* Agent Header */}
        <AgentHeader agentName="Guardrails" agentIcon={Shield} agentColor="#ef4444" />
        
        {/* Additional Action Bar */}
        <div className="bg-white/90 backdrop-blur-xl border-b border-gray-200 pt-20">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                  <Clock className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-gray-800">Q1 2024</span>
                </div>
                <p className="text-gray-600">4C Compliance Controls - Channel × Content Limits</p>
              </div>
              
              <div className="flex items-center gap-4">
                <button 
                  onClick={exportHCPGuardrails}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-black rounded-lg hover:bg-blue-500 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Download HCP Guardrails
                </button>
                {isApproved ? (
                  <div className="flex items-center gap-2 px-4 py-2 bg-green-600 text-black rounded-lg">
                    <CheckCircle2 className="w-4 h-4" />
                    Approved
                  </div>
                ) : (
                  <button 
                    onClick={handleApproval}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-black rounded-lg hover:bg-red-500 transition-colors"
                  >
                    <Shield className="w-4 h-4" />
                    Approve & Move Forward
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Budget Impact Summary */}
          <div className={`mb-8 p-6 rounded-xl backdrop-blur-sm border ${
            budgetImpact.hasWarning 
              ? 'bg-red-900/20 border-red-500/50' 
              : budgetImpact.totalChangePercent > 0 
              ? 'bg-yellow-900/20 border-yellow-500/50' 
              : 'bg-green-900/20 border-green-500/50'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <DollarSign className={`w-6 h-6 ${
                  budgetImpact.hasWarning ? 'text-red-400' : 'text-cyan-400'
                }`} />
                <div>
                  <h3 className="text-lg font-semibold text-black">Budget Impact Summary</h3>
                  <p className="text-sm text-gray-600">vs. Engagement Planning Recommendations</p>
                </div>
              </div>
              {budgetImpact.hasWarning && (
                <div className="flex items-center gap-2 px-3 py-2 bg-red-600/20 border border-red-500/50 rounded-lg">
                  <AlertTriangle className="w-4 h-4 text-red-400" />
                  <span className="text-sm text-red-300 font-medium">Budget Warning</span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-4 gap-6 mb-6">
              <div className="bg-white/90 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Baseline Budget</div>
                <div className="text-xl font-bold text-black">
                  ${budgetImpact.baselineBudget.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">From Engagement Planning</div>
              </div>
              
              <div className="bg-white/90 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Guardrail Budget</div>
                <div className="text-xl font-bold text-black">
                  ${budgetImpact.guardrailBudget.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">With Current Limits</div>
              </div>
              
              <div className="bg-white/90 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Budget Change</div>
                <div className={`text-xl font-bold ${
                  budgetImpact.totalChange > 0 ? 'text-red-400' : 'text-green-400'
                }`}>
                  {budgetImpact.totalChange > 0 ? '+' : ''}${budgetImpact.totalChange.toLocaleString()}
                </div>
                <div className="text-xs text-gray-500">Difference</div>
              </div>
              
              <div className="bg-white/90 p-4 rounded-lg">
                <div className="text-sm text-gray-600 mb-1">Percent Change</div>
                <div className={`text-xl font-bold ${
                  budgetImpact.totalChangePercent > 10 ? 'text-red-400' : 
                  budgetImpact.totalChangePercent > 0 ? 'text-yellow-400' : 'text-green-400'
                }`}>
                  {budgetImpact.totalChangePercent > 0 ? '+' : ''}{budgetImpact.totalChangePercent.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-500">vs. Baseline</div>
              </div>
            </div>

            {/* Segment Impact Breakdown */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-800 mb-3">Impact by Segment</h4>
              <div className="grid grid-cols-5 gap-3">
                {segments.map(segment => {
                  const impact = budgetImpact.impactBySegment[segment];
                  const isWarning = Math.abs(impact.changePercent) > 10;
                  
                  return (
                    <div key={segment} className={`p-3 rounded-lg border ${
                      isWarning ? 'bg-red-900/20 border-red-500/30' : 'bg-white/90 border-gray-300'
                    }`}>
                      <div className="text-xs text-gray-600 mb-1">{segment}</div>
                      <div className={`text-sm font-bold ${
                        impact.changePercent > 10 ? 'text-red-400' : 
                        impact.changePercent > 0 ? 'text-yellow-400' : 'text-green-400'
                      }`}>
                        {impact.changePercent > 0 ? '+' : ''}{impact.changePercent.toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">
                        {impact.change > 0 ? '+' : ''}${Math.abs(impact.change).toLocaleString()}
                      </div>
                      {isWarning && (
                        <AlertTriangle className="w-3 h-3 text-red-400 mt-1" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Channel Impact Breakdown */}
            <div className="mb-6">
              <h4 className="text-md font-medium text-gray-800 mb-3">Impact by Channel</h4>
              <div className="grid grid-cols-3 gap-4">
                {channels.map(channel => {
                  const impact = budgetImpact.impactByChannel[channel.id];
                  const isWarning = Math.abs(impact?.changePercent || 0) > 10;
                  
                  return (
                    <div key={channel.id} className={`p-4 rounded-lg border ${
                      isWarning ? 'bg-red-900/20 border-red-500/30' : 'bg-white/90 border-gray-300'
                    }`}>
                      <div className="flex items-center gap-2 mb-2">
                        <channel.icon className="w-4 h-4 text-gray-600" />
                        <div className="text-sm text-gray-800 font-medium">{channel.name}</div>
                        {isWarning && <AlertTriangle className="w-3 h-3 text-red-400" />}
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Baseline</span>
                          <span className="text-gray-800">${(impact?.baseline || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-gray-500">Guardrail</span>
                          <span className="text-gray-800">${(impact?.guardrail || 0).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-xs pt-1 border-t border-gray-700">
                          <span className="text-gray-600">Change</span>
                          <span className={`font-medium ${
                            (impact?.changePercent || 0) > 10 ? 'text-red-400' : 
                            (impact?.changePercent || 0) > 0 ? 'text-yellow-400' : 'text-green-400'
                          }`}>
                            {(impact?.changePercent || 0) > 0 ? '+' : ''}{(impact?.changePercent || 0).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      
                      <div className="text-xs text-gray-500 mt-2">
                        ${channelCosts[channel.id as keyof typeof channelCosts] || 0}/touch
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {budgetImpact.hasWarning && (
              <div className="bg-red-900/30 border border-red-500/50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5" />
                  <div>
                    <div className="text-sm font-medium text-red-300 mb-1">Budget Warning</div>
                    <div className="text-xs text-red-200">
                      Current guardrail settings result in a budget change of {budgetImpact.totalChangePercent.toFixed(1)}%, 
                      which exceeds the 10% threshold compared to Engagement Planning recommendations.
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-8">
            
            {/* Left Column: Segment-Level Guardrails */}
            <div className="col-span-2 space-y-6">
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-300">
                <h3 className="text-lg font-semibold text-black mb-6">Segment-Level Guardrails</h3>
                
                {segments.map((segment) => (
                  <motion.div
                    key={segment}
                    className={`mb-6 p-4 rounded-lg border transition-all duration-300 cursor-pointer ${
                      selectedSegment === segment 
                        ? 'bg-red-900/20 border-red-500/50' 
                        : 'bg-gray-50 border-gray-300 hover:border-gray-600/50'
                    }`}
                    onClick={() => setSelectedSegment(selectedSegment === segment ? null : segment)}
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-semibold text-black">{segment}</h4>
                      <div className="text-sm text-gray-600">
                        {Object.values(guardrails[segment] || {}).reduce((sum, rule) => sum + (rule?.max || 0), 0)} total touches/quarter
                      </div>
                    </div>
                    
                    <AnimatePresence>
                      {selectedSegment === segment && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-4"
                        >
                          {channels.map((channel) => (
                            <div key={channel.id} className="bg-gray-800/50 p-3 rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <channel.icon className="w-4 h-4 text-gray-600" />
                                  <span className="text-sm font-medium text-black">{channel.name}</span>
                                </div>
                                <input
                                  type="number"
                                  min="0"
                                  max="10"
                                  value={guardrails[segment]?.[channel.id]?.max || 0}
                                  onChange={(e) => updateGuardrail(segment, channel.id, 'max', parseInt(e.target.value))}
                                  onClick={(e) => e.stopPropagation()} // Prevent auto-minimizing
                                  className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                                />
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {contentCategories.map((content) => (
                                  <button
                                    key={content}
                                    onClick={(e) => {
                                      e.stopPropagation(); // Prevent auto-minimizing
                                      const current = guardrails[segment]?.[channel.id]?.allowedContent || [];
                                      const updated = current.includes(content)
                                        ? current.filter(c => c !== content)
                                        : [...current, content];
                                      updateGuardrail(segment, channel.id, 'allowedContent', updated);
                                    }}
                                    className={`px-2 py-1 text-xs rounded transition-colors ${
                                      guardrails[segment]?.[channel.id]?.allowedContent?.includes(content)
                                        ? 'bg-red-600 text-black'
                                        : 'bg-gray-200 text-gray-800 hover:bg-gray-600'
                                    }`}
                                  >
                                    {content}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </div>

              {/* HCP Search and Overrides */}
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-300">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-black">HCP-Level Overrides</h3>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="text"
                      placeholder="Search by HCP name or Pfizer ID..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10 pr-4 py-2 bg-gray-200 text-black rounded-lg w-80"
                    />
                  </div>
                </div>
                
                {searchTerm && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {filteredHCPs.slice(0, 20).map((hcp) => (
                      <div
                        key={hcp.id}
                        className="p-3 bg-gray-50 rounded-lg border border-gray-300 hover:border-gray-600/50 transition-all duration-200 cursor-pointer"
                        onClick={() => setSelectedHCP(hcp.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium text-black">{hcp.name}</div>
                            <div className="text-sm text-gray-600">
                              Pfizer ID: {hcp.bmsId} | {hcp.segment} | {hcp.specialty}
                            </div>
                          </div>
                          <div className="text-sm text-red-400">Override Rules</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Other Omnichannel Guardrails */}
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-300">
                <h3 className="text-lg font-semibold text-black mb-6">Other Omnichannel Guardrails</h3>
                
                {/* Timing Constraints */}
                <div className="space-y-4 mb-8">
                  <h4 className="text-md font-medium text-gray-800 mb-4">Minimum Gap Between Touchpoints (Days)</h4>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-800">HQ Email → HQ Email</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={omniGuardrails.hqEmailGap}
                          onChange={(e) => setOmniGuardrails(prev => ({ ...prev, hqEmailGap: parseInt(e.target.value) || 1 }))}
                          className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-800">RT Email → RT Email</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={omniGuardrails.rtEmailGap}
                          onChange={(e) => setOmniGuardrails(prev => ({ ...prev, rtEmailGap: parseInt(e.target.value) || 1 }))}
                          className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-800">HQ Email → RT Email</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={omniGuardrails.hqRtEmailGap}
                          onChange={(e) => setOmniGuardrails(prev => ({ ...prev, hqRtEmailGap: parseInt(e.target.value) || 1 }))}
                          className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-800">DocNews → DocNews</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={omniGuardrails.docNewsGap}
                          onChange={(e) => setOmniGuardrails(prev => ({ ...prev, docNewsGap: parseInt(e.target.value) || 1 }))}
                          className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-800">Doximity Video → Doximity Video</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={omniGuardrails.doximityVideoGap}
                          onChange={(e) => setOmniGuardrails(prev => ({ ...prev, doximityVideoGap: parseInt(e.target.value) || 1 }))}
                          className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                        />
                      </div>
                    </div>
                    
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-800">Call → Call</span>
                        <input
                          type="number"
                          min="1"
                          max="30"
                          value={omniGuardrails.callGap}
                          onChange={(e) => setOmniGuardrails(prev => ({ ...prev, callGap: parseInt(e.target.value) || 1 }))}
                          className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Blackout Calendar */}
                <div>
                  <h4 className="text-md font-medium text-gray-800 mb-4">Blackout Dates (No Deployment)</h4>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    {/* Calendar Header */}
                    <div className="flex items-center justify-between mb-4">
                      <button
                        onClick={() => navigateMonth('prev')}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        <ChevronLeft className="w-5 h-5 text-gray-600" />
                      </button>
                      <h5 className="text-black font-medium">
                        {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                      </h5>
                      <button
                        onClick={() => navigateMonth('next')}
                        className="p-1 hover:bg-gray-200 rounded"
                      >
                        <ChevronRight className="w-5 h-5 text-gray-600" />
                      </button>
                    </div>
                    
                    {/* Calendar Grid */}
                    <div className="grid grid-cols-7 gap-1 mb-2">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="text-xs text-gray-600 text-center py-2">
                          {day}
                        </div>
                      ))}
                    </div>
                    
                    <div className="grid grid-cols-7 gap-1">
                      {/* Empty cells for days before month starts */}
                      {Array.from({ length: getFirstDayOfMonth(currentMonth) }).map((_, index) => (
                        <div key={`empty-${index}`} className="h-8"></div>
                      ))}
                      
                      {/* Days of the month */}
                      {Array.from({ length: getDaysInMonth(currentMonth) }).map((_, index) => {
                        const day = index + 1;
                        const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
                        const isBlackedOut = isDateBlackedOut(date);
                        
                        return (
                          <button
                            key={day}
                            onClick={() => toggleBlackoutDate(date)}
                            className={`h-8 w-8 text-xs rounded transition-colors ${
                              isBlackedOut
                                ? 'bg-red-600 text-black'
                                : 'bg-gray-200 text-gray-800 hover:bg-gray-600'
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                    
                    <div className="mt-3 text-xs text-gray-600">
                      <span className="inline-block w-3 h-3 bg-red-600 rounded mr-2"></span>
                      Blackout dates: {blackoutDates.length} selected
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Chat Interface */}
            <div className="bg-white/90 rounded-xl backdrop-blur-sm border border-gray-300 flex flex-col h-fit">
              <div className="p-4 border-b border-gray-300">
                <div className="flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-red-400" />
                  <h3 className="text-lg font-semibold text-black">Guardrails Chat</h3>
                </div>
                <p className="text-sm text-gray-600 mt-1">Set rules using natural language</p>
              </div>
              
              <div className="flex-1 p-4 space-y-4 max-h-96 overflow-y-auto">
                {chatHistory.map((chat) => (
                  <div
                    key={chat.id}
                    className={`p-3 rounded-lg ${
                      chat.type === 'user' 
                        ? 'bg-red-600/20 border border-red-500/30 ml-8' 
                        : 'bg-gray-200/50 border border-gray-600/30 mr-8'
                    }`}
                  >
                    <div className={`text-sm ${chat.type === 'user' ? 'text-red-200' : 'text-gray-200'}`}>
                      {chat.message}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {chat.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 border-t border-gray-300">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g., Growers should not get more than 4 emails..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleChatSubmit()}
                    className="flex-1 px-3 py-2 bg-gray-200 text-black rounded-lg text-sm"
                  />
                  <button
                    onClick={handleChatSubmit}
                    className="px-3 py-2 bg-red-600 text-black rounded-lg hover:bg-red-500 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="mt-4 text-xs text-gray-500">
                  <div className="font-medium mb-1">Example commands:</div>
                  <div>&quot;Growers should not get more than 4 emails per quarter&quot;</div>
                  <div>&quot;Champions can receive Efficacy and Safety content only&quot;</div>
                  <div>&quot;Defenders maximum 2 SF calls with Safety content&quot;</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DarkThemeWrapper>
  );
}