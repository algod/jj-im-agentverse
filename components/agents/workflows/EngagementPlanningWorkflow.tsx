'use client';

import React, { useState } from 'react';
import { TrendingUp, DollarSign, BarChart3, PieChart, Calendar, Download } from 'lucide-react';
import { AgentWorkflowLayoutDark as AgentWorkflowLayout, ModuleConfig } from './AgentWorkflowLayoutDark';
import { engagementPlanningWorkflow } from '@/lib/workflows/engagement-planning-workflow';
import { zsColors } from '@/lib/design-system/zs-colors';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, PieChart as RePieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadialBarChart, RadialBar, AreaChart, Area, ScatterChart, Scatter
} from 'recharts';
import * as XLSX from 'xlsx';

const moduleConfigs: Record<string, ModuleConfig> = {
  attribution: {
    id: 'attribution',
    name: 'Impact Attribution',
    icon: BarChart3,
    color: { primary: '#3B82F6', light: '#60A5FA', dark: '#2563EB' },
    description: 'Analyze historical channel performance by microsegment'
  },
  response: {
    id: 'response',
    name: 'Response Curves',
    icon: TrendingUp,
    color: { primary: '#8B5CF6', light: '#A78BFA', dark: '#7C3AED' },
    description: 'Generate response curves for channel × microsegment'
  },
  budgetOptimization: {
    id: 'budgetOptimization',
    name: 'Budget Optimization',
    icon: DollarSign,
    color: { primary: '#10B981', light: '#34D399', dark: '#059669' },
    description: 'I can help you adjust optimal spend levels for any tactic and optimize budget. Try queries like:\n\n• "Update optimal spend for Speaker Programs to 7M"\n• "Set Detailing spend to 5.2M"\n• "Change Display Ads to 2.1M"\n• "Set Detailing mROI to 2"\n• "Change Conferences mROI to 8"\n• "Run a digital only scenario"'
  },
  planning: {
    id: 'planning',
    name: 'Engagement Planning',
    icon: Calendar,
    color: { primary: '#EF4444', light: '#F87171', dark: '#DC2626' },
    description: 'Generate quarterly HCP-level engagement plans'
  }
};

interface EngagementPlanningWorkflowProps {
  workflow?: any;
  onWorkflowUpdate?: (workflow: any) => void;
  brandContext?: {
    therapeutic_area?: string;
    brand_name?: string;
    budget?: number;
  };
}

export function EngagementPlanningWorkflow({ workflow, onWorkflowUpdate, brandContext }: EngagementPlanningWorkflowProps) {
  // Use props if provided, otherwise fall back to defaults
  const [internalWorkflow, setInternalWorkflow] = useState(workflow || engagementPlanningWorkflow);
  const updateWorkflow = onWorkflowUpdate || setInternalWorkflow;
  const currentWorkflow = workflow || internalWorkflow;
  
  // State for response curves channel selection
  const [selectedChannel, setSelectedChannel] = useState('Detailing');
  
  // State for interactive mROI data
  const [mROIData, setMROIData] = useState<any>(null);
  
  // State for interactive engagement frequency data
  const [engagementData, setEngagementData] = useState<any>(null);
  
  // Function to update individual channel values and recalculate totals
  const updateChannelValue = (segment: string, channel: string, newValue: number) => {
    setEngagementData((prevData: any) => {
      if (!prevData) return null;
      
      const updatedData = { ...prevData };
      updatedData.engagementFrequency[segment].channels[channel] = newValue;
      
      // Recalculate total for the segment
      const channelValues = Object.values(updatedData.engagementFrequency[segment].channels) as number[];
      updatedData.engagementFrequency[segment].total = channelValues.reduce((sum, val) => sum + val, 0);
      
      return updatedData;
    });
  };

  // Function to generate mock HCP data and export to Excel
  const exportHCPRecommendations = () => {
    const currentEngagementData = engagementData?.engagementFrequency || {
      Champions: { total: 26, channels: { 'SF Calls': 6, 'Detailing': 6, 'Samples': 3, 'Speaker Programs': 2, 'Display Ads': 5, 'Medscape Alerts': 3, 'Doximity Alerts': 2, 'Medscape eDetails': 1, 'HQ Emails': 4, '3rd Party Emails': 2, 'Rep Triggered Emails': 2 }},
      Growers: { total: 23, channels: { 'SF Calls': 5, 'Detailing': 5, 'Samples': 3, 'Speaker Programs': 2, 'Display Ads': 4, 'Medscape Alerts': 3, 'Doximity Alerts': 2, 'Medscape eDetails': 1, 'HQ Emails': 3, '3rd Party Emails': 2, 'Rep Triggered Emails': 1 }},
      Converters: { total: 18, channels: { 'SF Calls': 4, 'Detailing': 4, 'Samples': 2, 'Speaker Programs': 1, 'Display Ads': 4, 'Medscape Alerts': 2, 'Doximity Alerts': 1, 'Medscape eDetails': 1, 'HQ Emails': 3, '3rd Party Emails': 1, 'Rep Triggered Emails': 1 }},
      Maintainers: { total: 13, channels: { 'SF Calls': 3, 'Detailing': 3, 'Samples': 2, 'Speaker Programs': 1, 'Display Ads': 3, 'Medscape Alerts': 2, 'Doximity Alerts': 1, 'Medscape eDetails': 1, 'HQ Emails': 2, '3rd Party Emails': 1, 'Rep Triggered Emails': 1 }},
      Defenders: { total: 9, channels: { 'SF Calls': 3, 'Detailing': 3, 'Samples': 1, 'Speaker Programs': 0, 'Display Ads': 3, 'Medscape Alerts': 1, 'Doximity Alerts': 0, 'Medscape eDetails': 0, 'HQ Emails': 2, '3rd Party Emails': 1, 'Rep Triggered Emails': 1 }}
    };

    // Generate mock HCP data (2,847 HCPs as shown in coverage metrics)
    const segments = ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'];
    const segmentDistribution = { Champions: 569, Growers: 711, Converters: 568, Maintainers: 569, Defenders: 430 }; // ~2,847 total
    
    const hcpData: any[] = [];
    let bmsIdCounter = 100000000;
    
    segments.forEach(segment => {
      const segmentChannels = currentEngagementData[segment as keyof typeof currentEngagementData].channels;
      const hcpCount = segmentDistribution[segment as keyof typeof segmentDistribution];
      
      for (let i = 0; i < hcpCount; i++) {
        const hcp: any = {
          'Pfizer ID': (bmsIdCounter + i).toString(),
          'HCP Name': `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'][i % 10]} ${String.fromCharCode(65 + (i % 26))}`,
          'Segment': segment,
          'Territory': `Territory ${Math.floor(i / 50) + 1}`,
          'Total Touches per Quarter': currentEngagementData[segment as keyof typeof currentEngagementData].total
        };
        
        // Add each channel as a separate column with recommended touches
        Object.entries(segmentChannels).forEach(([channel, touches]) => {
          hcp[`${channel} (Quarterly)`] = touches;
        });
        
        hcpData.push(hcp);
      }
      bmsIdCounter += hcpCount;
    });

    // Create Excel workbook
    const worksheet = XLSX.utils.json_to_sheet(hcpData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'HCP Channel Recommendations');

    // Auto-size columns
    const columnWidths = [
      { wch: 12 }, // Pfizer ID  
      { wch: 25 }, // HCP Name
      { wch: 12 }, // Segment
      { wch: 15 }, // Territory
      { wch: 15 }, // Total Touches
      { wch: 12 }, // SF Calls
      { wch: 12 }, // Detailing
      { wch: 10 }, // Samples
      { wch: 15 }, // Speaker Programs
      { wch: 15 }, // Display Ads
      { wch: 15 }, // Medscape Alerts
      { wch: 15 }, // Doximity Alerts
      { wch: 15 }, // Medscape eDetails
      { wch: 12 }, // HQ Emails
      { wch: 15 }, // 3rd Party Emails
      { wch: 18 }  // Rep Triggered Emails
    ];
    worksheet['!cols'] = columnWidths;

    // Generate filename with current date
    const currentDate = new Date().toISOString().split('T')[0];
    const filename = `HCP_Channel_Touchpoint_Recommendations_${currentDate}.xlsx`;

    XLSX.writeFile(workbook, filename);
  };

  // Function to calculate mROI based on spend
  const calculateMROI = (currentROI: number, currentSpend: number, newSpend: number): number => {
    // Simplified mROI calculation - diminishing returns curve
    const spendRatio = newSpend / currentSpend;
    const diminishingFactor = Math.pow(spendRatio, 0.7); // Diminishing returns
    return Math.round((currentROI * diminishingFactor) * 100) / 100;
  };

  // Function to handle spend adjustment
  const handleSpendAdjustment = (category: string, tacticIndex: number, newSpend: number) => {
    if (!mROIData) return;
    
    const updatedData = { ...mROIData };
    const tactic = updatedData.mROIByTactic[category][tacticIndex];
    
    // Calculate new mROI
    const newRecommended = calculateMROI(tactic.currentYear, tactic.currentSpend, newSpend);
    
    // Update the tactic
    updatedData.mROIByTactic[category][tacticIndex] = {
      ...tactic,
      optimalSpend: newSpend,
      recommended: newRecommended
    };
    
    // Recalculate totals
    let totalCurrentSpend = 0;
    let totalOptimalSpend = 0;
    
    Object.values(updatedData.mROIByTactic).forEach((tactics: any) => {
      tactics.forEach((tactic: any) => {
        totalCurrentSpend += tactic.currentSpend;
        totalOptimalSpend += tactic.optimalSpend;
      });
    });
    
    // Update total metrics
    updatedData.totalMetrics = {
      ...updatedData.totalMetrics,
      currentSpend: Math.round(totalCurrentSpend * 100) / 100,
      optimalSpend: Math.round(totalOptimalSpend * 100) / 100,
      // Calculate overall ROI based on weighted average
      optimalROI: Math.round(((updatedData.totalMetrics.currentROI * totalCurrentSpend) / totalOptimalSpend) * 100) / 100
    };
    
    setMROIData(updatedData);
  };

  // Function to calculate spend from target mROI (reverse calculation)
  const calculateSpendFromMROI = (currentROI: number, currentSpend: number, targetMROI: number): number => {
    // Reverse the diminishing returns calculation
    // targetMROI = currentROI * (newSpend/currentSpend)^0.7
    // (targetMROI / currentROI) = (newSpend/currentSpend)^0.7
    // (targetMROI / currentROI)^(1/0.7) = newSpend/currentSpend
    const ratio = Math.pow(targetMROI / currentROI, 1/0.7);
    const newSpend = currentSpend * ratio;
    return Math.round(newSpend * 100) / 100; // Round to 2 decimal places
  };

  // Function to run digital-only scenario
  const runDigitalOnlyScenario = () => {
    if (!mROIData) return;

    const updatedData = { ...mROIData };
    
    // Calculate total budget from all channels
    let totalBudget = 0;
    Object.values(updatedData.mROIByTactic).forEach((category: any) => {
      category.forEach((tactic: any) => {
        totalBudget += tactic.optimalSpend;
      });
    });

    // Set all personal channels to 0 spend and 0 mROI
    updatedData.mROIByTactic['HCP Personal'].forEach((tactic: any, index: number) => {
      updatedData.mROIByTactic['HCP Personal'][index] = {
        ...tactic,
        optimalSpend: 0,
        recommended: 0
      };
    });

    // Set all digital channels using the formula: optimal spend = current spend * (1 + LOG(current year mROI))
    updatedData.mROIByTactic['HCP Digital'].forEach((tactic: any, index: number) => {
      // Calculate optimal spend using: current spend * (1 + LOG(current year mROI))
      const logMROI = Math.log(tactic.currentYear);
      const optimalSpend = tactic.currentSpend * (1 + logMROI);
      
      updatedData.mROIByTactic['HCP Digital'][index] = {
        ...tactic,
        optimalSpend: Math.round(optimalSpend * 100) / 100,
        recommended: 1  // Set recommended mROI to 1
      };
    });

    // Recalculate totals
    let totalCurrentSpend = 0;
    let totalOptimalSpend = 0;
    
    Object.values(updatedData.mROIByTactic).forEach((category: any) => {
      category.forEach((tactic: any) => {
        totalCurrentSpend += tactic.currentSpend;
        totalOptimalSpend += tactic.optimalSpend;
      });
    });

    updatedData.totalMetrics = {
      ...updatedData.totalMetrics,
      currentSpend: Math.round(totalCurrentSpend * 100) / 100,
      optimalSpend: Math.round(totalOptimalSpend * 100) / 100,
      optimalROI: 1.0  // All digital channels set to mROI = 1
    };

    setMROIData(updatedData);
  };

  // Function to handle mROI adjustment
  const handleMROIAdjustment = (category: string, tacticIndex: number, targetMROI: number) => {
    if (!mROIData) return;
    
    const updatedData = { ...mROIData };
    const tactic = updatedData.mROIByTactic[category][tacticIndex];
    
    // Calculate new spend required for target mROI
    const newSpend = calculateSpendFromMROI(tactic.currentYear, tactic.currentSpend, targetMROI);
    
    // Update the tactic
    updatedData.mROIByTactic[category][tacticIndex] = {
      ...tactic,
      optimalSpend: newSpend,
      recommended: targetMROI,
      mROI: targetMROI
    };
    
    // Recalculate totals
    let totalCurrentSpend = 0;
    let totalOptimalSpend = 0;
    
    Object.values(updatedData.mROIByTactic).forEach((tactics: any) => {
      tactics.forEach((tactic: any) => {
        totalCurrentSpend += tactic.currentSpend;
        totalOptimalSpend += tactic.optimalSpend;
      });
    });
    
    // Update total metrics
    updatedData.totalMetrics = {
      ...updatedData.totalMetrics,
      currentSpend: Math.round(totalCurrentSpend * 100) / 100,
      optimalSpend: Math.round(totalOptimalSpend * 100) / 100,
      // Calculate overall ROI based on weighted average
      optimalROI: Math.round(((updatedData.totalMetrics.currentROI * totalCurrentSpend) / totalOptimalSpend) * 100) / 100
    };
    
    setMROIData(updatedData);
  };

  // Enhanced chat handler for budget optimization queries
  const handleBudgetOptimizationChat = (query: string) => {
    // Parse natural language queries for spend adjustments
    const lowerQuery = query.toLowerCase();
    
    // Check for digital-only scenario
    if (lowerQuery.includes('digital only') || lowerQuery.includes('run a digital only') || lowerQuery.includes('digital-only scenario')) {
      runDigitalOnlyScenario();
      return {
        type: 'success',
        message: `🚀 **Digital-Only Scenario Activated**\n\n**Changes Applied:**\n- Personal channels (Detailing, Samples, Speaker Programs, etc.) set to $0 spend, mROI = 0\n- Digital channels: Recommended mROI = 1, Optimal Spend calculated using formula\n- Formula: Optimal Spend = Current Spend × (1 + LOG(Current Year mROI))\n\n**New Digital Allocation (mROI = 1):**\n${mROIData ? mROIData.mROIByTactic['HCP Digital'].map((tactic: any) => 
          `• ${tactic.tactic}: $${tactic.optimalSpend}M (mROI: ${tactic.recommended})`
        ).join('\n') : 'Calculating...'}\n\n**Formula Applied:**\n- Personal Channels: $0 spend, mROI = 0\n- Digital Channels: Optimal Spend = Current Spend × (1 + LOG(Current Year mROI))\n- Digital mROI Target: 1.0 (all channels)\n- Total Budget: $${mROIData ? mROIData.totalMetrics.optimalSpend : 'X'}M\n\n✅ **Scenario Complete**: Digital-only budget calculated using (1 + LOG) transformation formula.`
      };
    }
    
    // Enhanced spend update patterns
    const spendPatterns = [
      // "update optimal spend for [tactic] to [amount]"
      /update\s+(?:optimal\s+)?spend\s+for\s+([^0-9]+?)\s+to\s+[\$]?(\d+(?:\.\d+)?)\s*m?/i,
      // "set [tactic] spend to [amount]"
      /set\s+([^0-9]+?)\s+spend\s+to\s+[\$]?(\d+(?:\.\d+)?)\s*m?/i,
      // "change [tactic] to [amount]"
      /change\s+([^0-9]+?)\s+to\s+[\$]?(\d+(?:\.\d+)?)\s*m?/i,
      // "[tactic] to [amount]" or "[tactic] spend [amount]"
      /^([a-z\s]+?)\s+(?:to|spend)\s+[\$]?(\d+(?:\.\d+)?)\s*m?$/i,
      // "adjust [tactic] [amount]"
      /adjust\s+([^0-9]+?)\s+[\$]?(\d+(?:\.\d+)?)\s*m?/i
    ];
    
    // Enhanced mROI patterns
    const mROIPatterns = [
      // "update mROI for [tactic] to [amount]"
      /update\s+mroi\s+for\s+([^0-9]+?)\s+to\s+[\$]?(\d+(?:\.\d+)?)/i,
      // "set [tactic] mROI to [amount]"
      /set\s+([^0-9]+?)\s+mroi\s+to\s+[\$]?(\d+(?:\.\d+)?)/i,
      // "change [tactic] mROI to [amount]"
      /change\s+([^0-9]+?)\s+mroi\s+to\s+[\$]?(\d+(?:\.\d+)?)/i,
      // "[tactic] mROI [amount]" - more flexible pattern
      /^([a-z\s]+?)\s+mroi\s+(?:to\s+)?[\$]?(\d+(?:\.\d+)?)$/i
    ];
    
    // Helper function for fuzzy tactic matching
    const findBestTacticMatch = (searchTerm: string) => {
      if (!mROIData) return null;
      
      const cleanSearchTerm = searchTerm.trim().toLowerCase().replace(/[^\w\s]/g, ' ');
      let bestMatch = null;
      let bestScore = 0;
      
      for (const [category, tactics] of Object.entries(mROIData.mROIByTactic)) {
        for (let i = 0; i < (tactics as any[]).length; i++) {
          const tactic = (tactics as any[])[i];
          const tacticName = tactic.tactic.toLowerCase().replace(/[^\w\s]/g, ' ');
          
          // Exact match
          if (tacticName.includes(cleanSearchTerm) || cleanSearchTerm.includes(tacticName)) {
            return { category, index: i, tactic, score: 1.0 };
          }
          
          // Partial word matching
          const searchWords = cleanSearchTerm.split(/\s+/);
          const tacticWords = tacticName.split(/\s+/);
          let matchedWords = 0;
          
          searchWords.forEach(searchWord => {
            if (tacticWords.some((tacticWord: string) => 
              tacticWord.includes(searchWord) || searchWord.includes(tacticWord)
            )) {
              matchedWords++;
            }
          });
          
          const score = matchedWords / Math.max(searchWords.length, tacticWords.length);
          if (score > bestScore && score > 0.3) {
            bestScore = score;
            bestMatch = { category, index: i, tactic, score };
          }
        }
      }
      
      return bestMatch;
    };
    
    // Check for spend adjustment patterns
    let tacticMatch = null;
    let newValue = null;
    let isSpendQuery = false;
    let isMROIQuery = false;
    
    // Check spend patterns
    for (const pattern of spendPatterns) {
      const match = lowerQuery.match(pattern);
      if (match) {
        const [, tacticName, value] = match;
        tacticMatch = findBestTacticMatch(tacticName.trim());
        newValue = parseFloat(value);
        isSpendQuery = true;
        break;
      }
    }
    
    // Check mROI patterns if no spend match found
    if (!tacticMatch) {
      for (const pattern of mROIPatterns) {
        const match = lowerQuery.match(pattern);
        if (match) {
          const [, tacticName, value] = match;
          tacticMatch = findBestTacticMatch(tacticName.trim());
          newValue = parseFloat(value);
          isMROIQuery = true;
          break;
        }
      }
    }
    
    // Execute the update if we found a match
    if (tacticMatch && newValue !== null) {
      const { category, index, tactic } = tacticMatch;
      const oldSpend = tactic.optimalSpend;
      const oldMROI = tactic.mROI;
      
      if (isSpendQuery) {
        handleSpendAdjustment(category, index, newValue);
        
        // Calculate impact
        const spendChange = newValue - oldSpend;
        const percentChange = ((newValue - oldSpend) / oldSpend * 100).toFixed(1);
        const budgetImpact = spendChange > 0 ? `+$${spendChange.toFixed(1)}M` : `-$${Math.abs(spendChange).toFixed(1)}M`;
        const percentChangeNum = parseFloat(percentChange);
        
        return {
          type: 'success',
          message: `✅ **Updated ${tactic.tactic} Spend**\n\n**Changes Made:**\n- Previous Spend: $${oldSpend}M\n- New Spend: $${newValue}M\n- Change: ${budgetImpact} (${percentChangeNum > 0 ? '+' : ''}${percentChange}%)\n\n**Impact Analysis:**\n- mROI automatically adjusted for diminishing returns\n- Total budget allocation rebalanced\n- ROI calculations updated across all metrics\n- Downstream impact on segment allocation updated\n\n${Math.abs(percentChangeNum) > 20 ? '⚠️ **Large Change Alert**: This is a significant adjustment that may impact overall strategy.' : '✅ **Optimal Range**: Change falls within recommended adjustment range.'}`,
          data: { 
            category, 
            index, 
            oldValue: oldSpend, 
            newValue, 
            change: spendChange,
            percentChange: percentChangeNum
          }
        };
      } else if (isMROIQuery) {
        // Use the proper mROI adjustment function that calculates spend correctly
        handleMROIAdjustment(category, index, newValue);
        
        // Calculate the new spend based on the mathematical relationship
        const newSpend = calculateSpendFromMROI(tactic.currentYear, tactic.currentSpend, newValue);
        const spendChange = newSpend - oldSpend;
        const spendChangePercent = ((newSpend - oldSpend) / oldSpend * 100).toFixed(1);
        
        return {
          type: 'success',
          message: `✅ **Updated ${tactic.tactic} mROI Target**\n\n**Changes Made:**\n- Previous mROI: $${oldMROI}\n- Target mROI: $${newValue}\n- Previous Spend: $${oldSpend}M\n- Adjusted Spend: $${newSpend}M\n- Spend Change: ${spendChange > 0 ? '+' : ''}$${spendChange.toFixed(1)}M (${spendChangePercent}%)\n\n**Impact Analysis:**\n- Spend automatically calculated using diminishing returns curve\n- Total budget allocation rebalanced\n- ROI calculations updated across all metrics\n- Downstream impact on segment allocation updated\n\n${Math.abs(parseFloat(spendChangePercent)) > 25 ? '⚠️ **Significant Impact**: This mROI target requires substantial spend adjustment.' : '✅ **Achievable Target**: mROI target is within optimal range.'}`,
          data: { 
            category, 
            index, 
            oldMROI, 
            newMROI: newValue, 
            oldSpend,
            newSpend,
            spendChange: spendChange.toFixed(1),
            percentChange: parseFloat(spendChangePercent)
          }
        };
      }
    }
    
    // Handle specific help queries only (not general spend/budget words)
    if (lowerQuery.includes('help') || lowerQuery.includes('what can') || lowerQuery.includes('how to') ||
        lowerQuery === 'budget' || lowerQuery === 'spend' || lowerQuery === 'allocation') {
      return {
        type: 'info',
        message: `💡 **Budget Optimization Assistant**\n\nI can help you adjust optimal spend levels and mROI targets for any tactic. Here are example queries:\n\n**Spend Adjustments:**\n• "Update optimal spend for Speaker Programs to 7M"\n• "Set Detailing spend to 5.2M"\n• "Change Display Ads to 2.1M"\n• "Adjust Samples 3.5M"\n\n**mROI Targets:**\n• "Update mROI for Speaker Programs to 2.5"\n• "Set Detailing mROI to 1.8"\n\n**Current Tactics Available:**\n${mROIData ? Object.entries(mROIData.mROIByTactic).map(([category, tactics]: [string, any]) => 
          `**${category}:**\n${tactics.map((t: any) => `  • ${t.tactic}: $${t.optimalSpend}M (mROI: ${t.mROI})`).join('\n')}`
        ).join('\n\n') : 'Loading tactics...'}\n\n**Tips:**\n- All calculations automatically adjust for diminishing returns\n- Total budget impact is calculated in real-time\n- Changes propagate to all downstream metrics`,
        data: null
      };
    }
    
    // Enhanced error handling with suggestions
    const possibleTactics = mROIData ? 
      Object.values(mROIData.mROIByTactic).flat().map((t: any) => t.tactic).slice(0, 5) : [];
    
    return {
      type: 'error',
      message: `❌ **Query Not Recognized**\n\nI couldn't understand your request. Please try one of these formats:\n\n**For Spend Changes:**\n• "Update [tactic name] to [amount]M"\n• "Set [tactic name] spend to [amount]M"\n\n**For mROI Targets:**\n• "Update mROI for [tactic name] to [value]"\n\n**Available Tactics:**\n${possibleTactics.length > 0 ? possibleTactics.map(t => `• ${t}`).join('\n') : 'Loading...'}\n\n**Example:** "Update Speaker Programs to 7M"`,
      data: null
    };
  };

  const generateModuleResults = async (moduleId: string) => {
    const results: Record<string, any> = {
      attribution: {
        channelPerformance: [
          // Personal Channels
          { channel: 'Detailing', category: 'Personal', impact: 36, roi: 100 },
          { channel: 'Samples', category: 'Personal', impact: 15, roi: 340 },
          { channel: 'Speaker Programs', category: 'Personal', impact: 12, roi: 29 },
          // Digital Channels
          { channel: 'Display Ads', category: 'Digital', impact: 8, roi: 250 },
          { channel: 'Medscape Alerts', category: 'Digital', impact: 6, roi: 180 },
          { channel: 'Doximity Alerts', category: 'Digital', impact: 5, roi: 165 },
          { channel: 'Medscape eDetails', category: 'Digital', impact: 4, roi: 145 },
          { channel: 'Doximity eDetails', category: 'Digital', impact: 4, roi: 140 },
          { channel: 'HQ Emails', category: 'Digital', impact: 3, roi: 171 },
          { channel: '3rd Party Emails', category: 'Digital', impact: 2, roi: 155 }
        ],
        segmentImpactable: [
          { segment: 'Champions', total: 85, personal: 50, digital: 35 },
          { segment: 'Growers', total: 78, personal: 46, digital: 32 },
          { segment: 'Converters', total: 70, personal: 42, digital: 28 },
          { segment: 'Maintainers', total: 60, personal: 36, digital: 24 },
          { segment: 'Defenders', total: 45, personal: 28, digital: 17 }
        ]
      },
      response: {
        // Channel-specific response curves based on impact attribution
        channelCurves: {
          'Detailing': {
            'Champions': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 18 },
                { calls: 2, response: 32 },
                { calls: 3, response: 44 },
                { calls: 4, response: 52 },
                { calls: 5, response: 58 },
                { calls: 6, response: 62 },
                { calls: 7, response: 64 },
                { calls: 8, response: 65 },
                { calls: 9, response: 66 },
                { calls: 10, response: 66.5 }
              ],
              currentPoint: { calls: 3, response: 44 },
              optimalPoint: { calls: 5, response: 58 }
            },
            'Growers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 15 },
                { calls: 2, response: 28 },
                { calls: 3, response: 38 },
                { calls: 4, response: 46 },
                { calls: 5, response: 52 },
                { calls: 6, response: 56 },
                { calls: 7, response: 58 },
                { calls: 8, response: 59 },
                { calls: 9, response: 60 },
                { calls: 10, response: 60.5 }
              ],
              currentPoint: { calls: 2, response: 28 },
              optimalPoint: { calls: 4, response: 46 }
            },
            'Converters': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 12 },
                { calls: 2, response: 22 },
                { calls: 3, response: 30 },
                { calls: 4, response: 36 },
                { calls: 5, response: 40 },
                { calls: 6, response: 43 },
                { calls: 7, response: 44 },
                { calls: 8, response: 45 },
                { calls: 9, response: 45.5 },
                { calls: 10, response: 46 }
              ],
              currentPoint: { calls: 2, response: 22 },
              optimalPoint: { calls: 4, response: 36 }
            },
            'Maintainers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 8 },
                { calls: 2, response: 15 },
                { calls: 3, response: 20 },
                { calls: 4, response: 24 },
                { calls: 5, response: 27 },
                { calls: 6, response: 29 },
                { calls: 7, response: 30 },
                { calls: 8, response: 31 },
                { calls: 9, response: 31.5 },
                { calls: 10, response: 32 }
              ],
              currentPoint: { calls: 2, response: 15 },
              optimalPoint: { calls: 4, response: 24 }
            },
            'Defenders': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 5 },
                { calls: 2, response: 9 },
                { calls: 3, response: 12 },
                { calls: 4, response: 14 },
                { calls: 5, response: 16 },
                { calls: 6, response: 17 },
                { calls: 7, response: 18 },
                { calls: 8, response: 18.5 },
                { calls: 9, response: 19 },
                { calls: 10, response: 19.5 }
              ],
              currentPoint: { calls: 2, response: 9 },
              optimalPoint: { calls: 3, response: 12 }
            }
          },
          'Samples': {
            'Champions': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 15 },
                { calls: 2, response: 26 },
                { calls: 3, response: 34 },
                { calls: 4, response: 40 },
                { calls: 5, response: 44 },
                { calls: 6, response: 47 },
                { calls: 7, response: 49 },
                { calls: 8, response: 50 },
                { calls: 9, response: 51 },
                { calls: 10, response: 51.5 }
              ],
              currentPoint: { calls: 2, response: 26 },
              optimalPoint: { calls: 4, response: 40 }
            },
            'Growers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 12 },
                { calls: 2, response: 22 },
                { calls: 3, response: 29 },
                { calls: 4, response: 34 },
                { calls: 5, response: 38 },
                { calls: 6, response: 41 },
                { calls: 7, response: 43 },
                { calls: 8, response: 44 },
                { calls: 9, response: 45 },
                { calls: 10, response: 45.5 }
              ],
              currentPoint: { calls: 2, response: 22 },
              optimalPoint: { calls: 3, response: 29 }
            },
            'Converters': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 8 },
                { calls: 2, response: 15 },
                { calls: 3, response: 20 },
                { calls: 4, response: 24 },
                { calls: 5, response: 27 },
                { calls: 6, response: 29 },
                { calls: 7, response: 30 },
                { calls: 8, response: 31 },
                { calls: 9, response: 31.5 },
                { calls: 10, response: 32 }
              ],
              currentPoint: { calls: 2, response: 15 },
              optimalPoint: { calls: 3, response: 20 }
            },
            'Maintainers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 5 },
                { calls: 2, response: 9 },
                { calls: 3, response: 12 },
                { calls: 4, response: 15 },
                { calls: 5, response: 17 },
                { calls: 6, response: 18 },
                { calls: 7, response: 19 },
                { calls: 8, response: 19.5 },
                { calls: 9, response: 20 },
                { calls: 10, response: 20.5 }
              ],
              currentPoint: { calls: 2, response: 9 },
              optimalPoint: { calls: 3, response: 12 }
            },
            'Defenders': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 3 },
                { calls: 2, response: 6 },
                { calls: 3, response: 8 },
                { calls: 4, response: 9 },
                { calls: 5, response: 10 },
                { calls: 6, response: 11 },
                { calls: 7, response: 11.5 },
                { calls: 8, response: 12 },
                { calls: 9, response: 12.5 },
                { calls: 10, response: 13 }
              ],
              currentPoint: { calls: 2, response: 6 },
              optimalPoint: { calls: 3, response: 8 }
            }
          },
          'Speaker Programs': {
            'Champions': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 8 },
                { calls: 2, response: 14 },
                { calls: 3, response: 19 },
                { calls: 4, response: 22 },
                { calls: 5, response: 25 },
                { calls: 6, response: 27 },
                { calls: 7, response: 28 },
                { calls: 8, response: 29 },
                { calls: 9, response: 29.5 },
                { calls: 10, response: 30 }
              ],
              currentPoint: { calls: 1, response: 8 },
              optimalPoint: { calls: 3, response: 19 }
            },
            'Growers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 6 },
                { calls: 2, response: 11 },
                { calls: 3, response: 15 },
                { calls: 4, response: 18 },
                { calls: 5, response: 20 },
                { calls: 6, response: 22 },
                { calls: 7, response: 23 },
                { calls: 8, response: 24 },
                { calls: 9, response: 24.5 },
                { calls: 10, response: 25 }
              ],
              currentPoint: { calls: 1, response: 6 },
              optimalPoint: { calls: 2, response: 11 }
            },
            'Converters': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 4 },
                { calls: 2, response: 7 },
                { calls: 3, response: 10 },
                { calls: 4, response: 12 },
                { calls: 5, response: 13 },
                { calls: 6, response: 14 },
                { calls: 7, response: 15 },
                { calls: 8, response: 15.5 },
                { calls: 9, response: 16 },
                { calls: 10, response: 16.5 }
              ],
              currentPoint: { calls: 1, response: 4 },
              optimalPoint: { calls: 2, response: 7 }
            },
            'Maintainers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 2 },
                { calls: 2, response: 4 },
                { calls: 3, response: 5 },
                { calls: 4, response: 6 },
                { calls: 5, response: 7 },
                { calls: 6, response: 7.5 },
                { calls: 7, response: 8 },
                { calls: 8, response: 8.5 },
                { calls: 9, response: 9 },
                { calls: 10, response: 9.5 }
              ],
              currentPoint: { calls: 1, response: 2 },
              optimalPoint: { calls: 2, response: 4 }
            },
            'Defenders': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 1 },
                { calls: 2, response: 2 },
                { calls: 3, response: 3 },
                { calls: 4, response: 3.5 },
                { calls: 5, response: 4 },
                { calls: 6, response: 4.5 },
                { calls: 7, response: 5 },
                { calls: 8, response: 5.2 },
                { calls: 9, response: 5.4 },
                { calls: 10, response: 5.6 }
              ],
              currentPoint: { calls: 1, response: 1 },
              optimalPoint: { calls: 2, response: 2 }
            }
          },
          'Display Ads': {
            'Champions': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 6 },
                { calls: 2, response: 11 },
                { calls: 3, response: 15 },
                { calls: 4, response: 18 },
                { calls: 5, response: 20 },
                { calls: 6, response: 22 },
                { calls: 7, response: 23 },
                { calls: 8, response: 24 },
                { calls: 9, response: 24.5 },
                { calls: 10, response: 25 }
              ],
              currentPoint: { calls: 2, response: 11 },
              optimalPoint: { calls: 4, response: 18 }
            },
            'Growers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 5 },
                { calls: 2, response: 9 },
                { calls: 3, response: 12 },
                { calls: 4, response: 14 },
                { calls: 5, response: 16 },
                { calls: 6, response: 17 },
                { calls: 7, response: 18 },
                { calls: 8, response: 19 },
                { calls: 9, response: 19.5 },
                { calls: 10, response: 20 }
              ],
              currentPoint: { calls: 2, response: 9 },
              optimalPoint: { calls: 3, response: 12 }
            },
            'Converters': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 3 },
                { calls: 2, response: 6 },
                { calls: 3, response: 8 },
                { calls: 4, response: 9 },
                { calls: 5, response: 10 },
                { calls: 6, response: 11 },
                { calls: 7, response: 11.5 },
                { calls: 8, response: 12 },
                { calls: 9, response: 12.3 },
                { calls: 10, response: 12.6 }
              ],
              currentPoint: { calls: 2, response: 6 },
              optimalPoint: { calls: 3, response: 8 }
            },
            'Maintainers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 2 },
                { calls: 2, response: 3 },
                { calls: 3, response: 4 },
                { calls: 4, response: 5 },
                { calls: 5, response: 5.5 },
                { calls: 6, response: 6 },
                { calls: 7, response: 6.5 },
                { calls: 8, response: 7 },
                { calls: 9, response: 7.2 },
                { calls: 10, response: 7.4 }
              ],
              currentPoint: { calls: 2, response: 3 },
              optimalPoint: { calls: 3, response: 4 }
            },
            'Defenders': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 1 },
                { calls: 2, response: 1.5 },
                { calls: 3, response: 2 },
                { calls: 4, response: 2.5 },
                { calls: 5, response: 3 },
                { calls: 6, response: 3.2 },
                { calls: 7, response: 3.4 },
                { calls: 8, response: 3.6 },
                { calls: 9, response: 3.8 },
                { calls: 10, response: 4 }
              ],
              currentPoint: { calls: 2, response: 1.5 },
              optimalPoint: { calls: 3, response: 2 }
            }
          },
          'Medscape Alerts': {
            'Champions': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 4 },
                { calls: 2, response: 7 },
                { calls: 3, response: 10 },
                { calls: 4, response: 12 },
                { calls: 5, response: 13 },
                { calls: 6, response: 14 },
                { calls: 7, response: 15 },
                { calls: 8, response: 15.5 },
                { calls: 9, response: 16 },
                { calls: 10, response: 16.5 }
              ],
              currentPoint: { calls: 2, response: 7 },
              optimalPoint: { calls: 3, response: 10 }
            },
            'Growers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 3 },
                { calls: 2, response: 5 },
                { calls: 3, response: 7 },
                { calls: 4, response: 8 },
                { calls: 5, response: 9 },
                { calls: 6, response: 10 },
                { calls: 7, response: 10.5 },
                { calls: 8, response: 11 },
                { calls: 9, response: 11.3 },
                { calls: 10, response: 11.6 }
              ],
              currentPoint: { calls: 2, response: 5 },
              optimalPoint: { calls: 3, response: 7 }
            },
            'Converters': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 2 },
                { calls: 2, response: 3 },
                { calls: 3, response: 4 },
                { calls: 4, response: 5 },
                { calls: 5, response: 5.5 },
                { calls: 6, response: 6 },
                { calls: 7, response: 6.3 },
                { calls: 8, response: 6.6 },
                { calls: 9, response: 6.8 },
                { calls: 10, response: 7 }
              ],
              currentPoint: { calls: 2, response: 3 },
              optimalPoint: { calls: 3, response: 4 }
            },
            'Maintainers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 1 },
                { calls: 2, response: 2 },
                { calls: 3, response: 2.5 },
                { calls: 4, response: 3 },
                { calls: 5, response: 3.3 },
                { calls: 6, response: 3.6 },
                { calls: 7, response: 3.8 },
                { calls: 8, response: 4 },
                { calls: 9, response: 4.1 },
                { calls: 10, response: 4.2 }
              ],
              currentPoint: { calls: 2, response: 2 },
              optimalPoint: { calls: 3, response: 2.5 }
            },
            'Defenders': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 0.5 },
                { calls: 2, response: 1 },
                { calls: 3, response: 1.3 },
                { calls: 4, response: 1.6 },
                { calls: 5, response: 1.8 },
                { calls: 6, response: 2 },
                { calls: 7, response: 2.1 },
                { calls: 8, response: 2.2 },
                { calls: 9, response: 2.3 },
                { calls: 10, response: 2.4 }
              ],
              currentPoint: { calls: 2, response: 1 },
              optimalPoint: { calls: 3, response: 1.3 }
            }
          },
          'HQ Emails': {
            'Champions': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 3 },
                { calls: 2, response: 5 },
                { calls: 3, response: 7 },
                { calls: 4, response: 8 },
                { calls: 5, response: 9 },
                { calls: 6, response: 10 },
                { calls: 7, response: 10.5 },
                { calls: 8, response: 11 },
                { calls: 9, response: 11.3 },
                { calls: 10, response: 11.6 }
              ],
              currentPoint: { calls: 3, response: 7 },
              optimalPoint: { calls: 5, response: 9 }
            },
            'Growers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 2 },
                { calls: 2, response: 4 },
                { calls: 3, response: 5 },
                { calls: 4, response: 6 },
                { calls: 5, response: 7 },
                { calls: 6, response: 7.5 },
                { calls: 7, response: 8 },
                { calls: 8, response: 8.3 },
                { calls: 9, response: 8.6 },
                { calls: 10, response: 8.9 }
              ],
              currentPoint: { calls: 3, response: 5 },
              optimalPoint: { calls: 4, response: 6 }
            },
            'Converters': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 1 },
                { calls: 2, response: 2 },
                { calls: 3, response: 3 },
                { calls: 4, response: 3.5 },
                { calls: 5, response: 4 },
                { calls: 6, response: 4.3 },
                { calls: 7, response: 4.6 },
                { calls: 8, response: 4.8 },
                { calls: 9, response: 5 },
                { calls: 10, response: 5.2 }
              ],
              currentPoint: { calls: 3, response: 3 },
              optimalPoint: { calls: 4, response: 3.5 }
            },
            'Maintainers': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 0.5 },
                { calls: 2, response: 1 },
                { calls: 3, response: 1.5 },
                { calls: 4, response: 2 },
                { calls: 5, response: 2.3 },
                { calls: 6, response: 2.6 },
                { calls: 7, response: 2.8 },
                { calls: 8, response: 3 },
                { calls: 9, response: 3.1 },
                { calls: 10, response: 3.2 }
              ],
              currentPoint: { calls: 3, response: 1.5 },
              optimalPoint: { calls: 4, response: 2 }
            },
            'Defenders': {
              curve: [
                { calls: 0, response: 0 },
                { calls: 1, response: 0.3 },
                { calls: 2, response: 0.6 },
                { calls: 3, response: 0.8 },
                { calls: 4, response: 1 },
                { calls: 5, response: 1.2 },
                { calls: 6, response: 1.3 },
                { calls: 7, response: 1.4 },
                { calls: 8, response: 1.5 },
                { calls: 9, response: 1.6 },
                { calls: 10, response: 1.7 }
              ],
              currentPoint: { calls: 3, response: 0.8 },
              optimalPoint: { calls: 4, response: 1 }
            }
          }
        },
        relativeResponsiveness: {
          marketPotential: [
            { segment: 'Champions', label: 'Q5', value: 131 },
            { segment: 'Champions', label: 'Q4', value: 135 },
            { segment: 'Champions', label: 'Q3', value: 98 },
            { segment: 'Champions', label: 'Q2', value: 80 },
            { segment: 'Champions', label: 'Q1', value: 56 },
            { segment: 'Growers', label: 'Q5', value: 125 },
            { segment: 'Growers', label: 'Q4', value: 128 },
            { segment: 'Growers', label: 'Q3', value: 95 },
            { segment: 'Growers', label: 'Q2', value: 78 },
            { segment: 'Growers', label: 'Q1', value: 54 },
            { segment: 'Converters', label: 'Q5', value: 118 },
            { segment: 'Converters', label: 'Q4', value: 120 },
            { segment: 'Converters', label: 'Q3', value: 92 },
            { segment: 'Converters', label: 'Q2', value: 75 },
            { segment: 'Converters', label: 'Q1', value: 52 },
            { segment: 'Maintainers', label: 'Q5', value: 110 },
            { segment: 'Maintainers', label: 'Q4', value: 112 },
            { segment: 'Maintainers', label: 'Q3', value: 88 },
            { segment: 'Maintainers', label: 'Q2', value: 72 },
            { segment: 'Maintainers', label: 'Q1', value: 50 },
            { segment: 'Defenders', label: 'Q5', value: 95 },
            { segment: 'Defenders', label: 'Q4', value: 98 },
            { segment: 'Defenders', label: 'Q3', value: 82 },
            { segment: 'Defenders', label: 'Q2', value: 68 },
            { segment: 'Defenders', label: 'Q1', value: 48 }
          ],
          specialty: [
            { segment: 'Champions', label: 'CARD', value: 139 },
            { segment: 'Champions', label: 'PCP', value: 90 },
            { segment: 'Champions', label: 'OTHER', value: 89 },
            { segment: 'Champions', label: 'MIDLEV', value: 83 },
            { segment: 'Growers', label: 'CARD', value: 132 },
            { segment: 'Growers', label: 'PCP', value: 88 },
            { segment: 'Growers', label: 'OTHER', value: 87 },
            { segment: 'Growers', label: 'MIDLEV', value: 81 },
            { segment: 'Converters', label: 'CARD', value: 125 },
            { segment: 'Converters', label: 'PCP', value: 85 },
            { segment: 'Converters', label: 'OTHER', value: 84 },
            { segment: 'Converters', label: 'MIDLEV', value: 78 },
            { segment: 'Maintainers', label: 'CARD', value: 115 },
            { segment: 'Maintainers', label: 'PCP', value: 82 },
            { segment: 'Maintainers', label: 'OTHER', value: 81 },
            { segment: 'Maintainers', label: 'MIDLEV', value: 75 },
            { segment: 'Defenders', label: 'CARD', value: 98 },
            { segment: 'Defenders', label: 'PCP', value: 75 },
            { segment: 'Defenders', label: 'OTHER', value: 74 },
            { segment: 'Defenders', label: 'MIDLEV', value: 70 }
          ]
        },
        segmentCurves: {
          'Champions': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 15 },
              { calls: 2, response: 28 },
              { calls: 3, response: 38 },
              { calls: 4, response: 46 },
              { calls: 5, response: 52 },
              { calls: 6, response: 56 },
              { calls: 7, response: 59 },
              { calls: 8, response: 61 },
              { calls: 9, response: 62 },
              { calls: 10, response: 62.5 }
            ],
            currentPoint: { calls: 4, response: 46 },
            optimalPoint: { calls: 6, response: 56 }
          },
          'Growers': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 12 },
              { calls: 2, response: 23 },
              { calls: 3, response: 32 },
              { calls: 4, response: 39 },
              { calls: 5, response: 45 },
              { calls: 6, response: 49 },
              { calls: 7, response: 52 },
              { calls: 8, response: 54 },
              { calls: 9, response: 55 },
              { calls: 10, response: 55.5 }
            ],
            currentPoint: { calls: 3, response: 32 },
            optimalPoint: { calls: 5, response: 45 }
          },
          'Converters': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 10 },
              { calls: 2, response: 19 },
              { calls: 3, response: 27 },
              { calls: 4, response: 33 },
              { calls: 5, response: 38 },
              { calls: 6, response: 42 },
              { calls: 7, response: 44 },
              { calls: 8, response: 46 },
              { calls: 9, response: 47 },
              { calls: 10, response: 47.5 }
            ],
            currentPoint: { calls: 3, response: 27 },
            optimalPoint: { calls: 5, response: 38 }
          },
          'Maintainers': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 8 },
              { calls: 2, response: 15 },
              { calls: 3, response: 21 },
              { calls: 4, response: 26 },
              { calls: 5, response: 30 },
              { calls: 6, response: 33 },
              { calls: 7, response: 35 },
              { calls: 8, response: 36 },
              { calls: 9, response: 37 },
              { calls: 10, response: 37.5 }
            ],
            currentPoint: { calls: 2, response: 15 },
            optimalPoint: { calls: 4, response: 26 }
          },
          'Defenders': {
            curve: [
              { calls: 0, response: 0 },
              { calls: 1, response: 5 },
              { calls: 2, response: 10 },
              { calls: 3, response: 14 },
              { calls: 4, response: 17 },
              { calls: 5, response: 20 },
              { calls: 6, response: 22 },
              { calls: 7, response: 23 },
              { calls: 8, response: 24 },
              { calls: 9, response: 24.5 },
              { calls: 10, response: 25 }
            ],
            currentPoint: { calls: 2, response: 10 },
            optimalPoint: { calls: 3, response: 14 }
          }
        }
      },
      budgetOptimization: {
        channelOptimization: [
          // Personal Channels
          { channel: 'Detailing', category: 'Personal', salesImpact: 30, roi: 150, optimalChange: 'no_change', guidance: 'Leverage response curves to adjust targeting tiers / call guidance' },
          { channel: 'Samples', category: 'Personal', salesImpact: 15, roi: 350, optimalChange: 'increase', optimalAmount: 3.6, guidance: 'Adjust territory allocations and HCP guidance to reflect 1 unit per expected patient' },
          { channel: 'Speaker Programs', category: 'Personal', salesImpact: 12, roi: 20, optimalChange: 'decrease', optimalAmount: -0.5, guidance: 'Focus on high volume non-writers who would benefit from hearing from thought leaders' },
          // Digital Channels
          { channel: 'Display Ads', category: 'Digital', salesImpact: 8, roi: 250, optimalChange: 'increase', optimalAmount: 0.5, guidance: 'Increase display advertising in EHR and professional platforms' },
          { channel: 'Medscape Alerts', category: 'Digital', salesImpact: 6, roi: 180, optimalChange: 'increase', optimalAmount: 0.3, guidance: 'Target specialty-specific alert campaigns' },
          { channel: 'Doximity Alerts', category: 'Digital', salesImpact: 5, roi: 165, optimalChange: 'no_change', guidance: 'Maintain current targeting strategy' },
          { channel: 'Medscape eDetails', category: 'Digital', salesImpact: 4, roi: 145, optimalChange: 'increase', optimalAmount: 0.2, guidance: 'Expand eDetail content library for key specialties' },
          { channel: 'Doximity eDetails', category: 'Digital', salesImpact: 4, roi: 140, optimalChange: 'no_change', guidance: 'Continue current program with existing content' },
          { channel: 'HQ Emails', category: 'Digital', salesImpact: 3, roi: 171, optimalChange: 'increase', optimalAmount: 0.4, guidance: 'Increase the number of predictive triggers and campaigns' },
          { channel: '3rd Party Emails', category: 'Digital', salesImpact: 2, roi: 155, optimalChange: 'no_change', guidance: 'Maintain partnerships with medical associations' }
        ],
        mROIByTactic: {
          'HCP Personal': [
            { tactic: 'Detailing (24 Calls)', category: 'HCP Personal', currentSpend: 6.32, current1Y: 2.4, currentYear: 1.72, recommended: 1.83, optimalSpend: 9.04 },
            { tactic: 'Samples', category: 'HCP Personal', currentSpend: 4.20, current1Y: 3.5, currentYear: 3.40, recommended: 3.60, optimalSpend: 7.80 },
            { tactic: 'Speaker Programs', category: 'HCP Personal', currentSpend: 6.12, current1Y: 0.1, currentYear: 0.09, recommended: -0.10, optimalSpend: 5.60 },
            { tactic: 'Conferences', category: 'HCP Personal', currentSpend: 0.1, current1Y: 10.1, currentYear: 8.75, recommended: 10.00, optimalSpend: 1.10 },
            { tactic: 'Product Theater', category: 'HCP Personal', currentSpend: 2.17, current1Y: 10.1, currentYear: 8.75, recommended: 10.00, optimalSpend: 2.60 }
          ],
          'HCP Digital': [
            { tactic: 'Display Ads', category: 'HCP Digital', currentSpend: 0.42, current1Y: 5.2, currentYear: 2.50, recommended: 2.80, optimalSpend: 0.92 },
            { tactic: 'Medscape Alerts', category: 'HCP Digital', currentSpend: 0.35, current1Y: 4.8, currentYear: 1.80, recommended: 2.10, optimalSpend: 0.65 },
            { tactic: 'Doximity Alerts', category: 'HCP Digital', currentSpend: 0.30, current1Y: 4.5, currentYear: 1.65, recommended: 1.65, optimalSpend: 0.30 },
            { tactic: 'Medscape eDetails', category: 'HCP Digital', currentSpend: 0.25, current1Y: 4.2, currentYear: 1.45, recommended: 1.65, optimalSpend: 0.45 },
            { tactic: 'Doximity eDetails', category: 'HCP Digital', currentSpend: 0.22, current1Y: 4.0, currentYear: 1.40, recommended: 1.40, optimalSpend: 0.22 },
            { tactic: 'HQ Emails', category: 'HCP Digital', currentSpend: 0.18, current1Y: 3.8, currentYear: 1.71, recommended: 2.11, optimalSpend: 0.58 },
            { tactic: '3rd Party Emails', category: 'HCP Digital', currentSpend: 0.15, current1Y: 3.5, currentYear: 1.55, recommended: 1.55, optimalSpend: 0.15 },
            { tactic: 'Paid Search', category: 'HCP Digital', currentSpend: 0.07, current1Y: 15.8, currentYear: 2.57, recommended: 1.93, optimalSpend: 0.10 },
            { tactic: 'Web Sessions', category: 'HCP Digital', currentSpend: 0.08, current1Y: 8.9, currentYear: 1.10, recommended: 1.81, optimalSpend: 0.12 }
          ]
        },
        totalMetrics: {
          currentSpend: 15.34,
          optimalSpend: 17.22,
          currentROI: 2.8,
          optimalROI: 3.5
        }
      },
      planning: {
        quarterlyPlan: [
          { quarter: 'Q1', personal: 3200, digital: 2000 },
          { quarter: 'Q2', personal: 3500, digital: 2200 },
          { quarter: 'Q3', personal: 3300, digital: 2100 },
          { quarter: 'Q4', personal: 3700, digital: 2300 }
        ],
        channelBreakdown: {
          personal: {
            'Detailing': 45,
            'Samples': 30,
            'Speaker Programs': 25
          },
          digital: {
            'Display Ads': 20,
            'Medscape Alerts': 15,
            'Doximity Alerts': 12,
            'Medscape eDetails': 10,
            'Doximity eDetails': 10,
            'HQ Emails': 18,
            '3rd Party Emails': 15
          }
        },
        engagementFrequency: {
          Champions: { 
            total: 26,
            channels: {
              'SF Calls': 6,
              'Detailing': 6,
              'Samples': 3,
              'Speaker Programs': 2,
              'Display Ads': 5,
              'Medscape Alerts': 3,
              'Doximity Alerts': 2,
              'Medscape eDetails': 1,
              'HQ Emails': 4,
              '3rd Party Emails': 2,
              'Rep Triggered Emails': 2
            }
          },
          Growers: { 
            total: 23,
            channels: {
              'SF Calls': 5,
              'Detailing': 5,
              'Samples': 3,
              'Speaker Programs': 2,
              'Display Ads': 4,
              'Medscape Alerts': 3,
              'Doximity Alerts': 2,
              'Medscape eDetails': 1,
              'HQ Emails': 3,
              '3rd Party Emails': 2,
              'Rep Triggered Emails': 1
            }
          },
          Converters: { 
            total: 18,
            channels: {
              'SF Calls': 4,
              'Detailing': 4,
              'Samples': 2,
              'Speaker Programs': 1,
              'Display Ads': 4,
              'Medscape Alerts': 2,
              'Doximity Alerts': 1,
              'Medscape eDetails': 1,
              'HQ Emails': 3,
              '3rd Party Emails': 1,
              'Rep Triggered Emails': 1
            }
          },
          Maintainers: { 
            total: 13,
            channels: {
              'SF Calls': 3,
              'Detailing': 3,
              'Samples': 2,
              'Speaker Programs': 1,
              'Display Ads': 3,
              'Medscape Alerts': 2,
              'Doximity Alerts': 1,
              'Medscape eDetails': 1,
              'HQ Emails': 2,
              '3rd Party Emails': 1,
              'Rep Triggered Emails': 1
            }
          },
          Defenders: { 
            total: 9,
            channels: {
              'SF Calls': 3,
              'Detailing': 3,
              'Samples': 1,
              'Speaker Programs': 0,
              'Display Ads': 3,
              'Medscape Alerts': 1,
              'Doximity Alerts': 0,
              'Medscape eDetails': 0,
              'HQ Emails': 2,
              '3rd Party Emails': 1,
              'Rep Triggered Emails': 1
            }
          }
        },
        coverage: {
          total_hcps: 2847,
          covered: 2476,
          coverage_rate: 87
        }
      }
    };

    // Initialize engagement data for planning module
    if (moduleId === 'planning' && !engagementData) {
      setEngagementData(results[moduleId]);
    }

    // Return a Promise to match the expected async behavior
    return Promise.resolve(results[moduleId]);
  };

  const renderModuleVisualization = (moduleId: string, results: any) => {
    if (!results) return null;

    switch (moduleId) {
      case 'attribution':
        return (
          <div className="space-y-6">
            {/* Marketing Mix Header */}
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
              <h4 className="text-sm font-semibold mb-1" style={{ color: '#1a1a1a' }}>
                What is Marketing Mix?
              </h4>
              <p className="text-xs" style={{ color: '#4a4a4a' }}>
                HCP channel impact assessment and budget optimization
              </p>
            </div>

            {/* Channel Performance Table */}
            <div>
              <div className="grid grid-cols-3 gap-4 mb-3">
                <div className="text-xs font-medium" style={{ color: '#4a4a4a' }}>Channel</div>
                <div className="text-xs font-medium text-center" style={{ color: '#4a4a4a' }}>Sales & Marketing Impact</div>
                <div className="text-xs font-medium text-center" style={{ color: '#4a4a4a' }}>Return on Investment</div>
              </div>
              
              <div className="space-y-2">
                {results.channelPerformance.map((channel: any, idx: number) => (
                  <div key={idx} className="grid grid-cols-3 gap-4 items-center">
                    {/* Channel Name with Category */}
                    <div className="text-xs" style={{ color: '#1a1a1a' }}>
                      <span className="inline-block px-1.5 py-0.5 rounded text-xs mr-2" style={{
                        backgroundColor: channel.category === 'Personal' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                        color: channel.category === 'Personal' ? '#A78BFA' : '#34D399',
                        fontSize: '10px'
                      }}>
                        {channel.category}
                      </span>
                      {channel.channel}
                    </div>
                    
                    {/* Sales & Marketing Impact Bar */}
                    <div className="relative">
                      <div className="h-5 bg-gray-200 rounded overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.abs(channel.impact)}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.1 }}
                          className="h-full"
                          style={{ 
                            backgroundColor: channel.impact >= 0 ? '#3B82F6' : '#EF4444',
                            boxShadow: '0 0 10px rgba(59, 130, 246, 0.3)'
                          }}
                        />
                      </div>
                      <span className="absolute right-2 top-0 h-5 flex items-center text-xs font-medium" 
                        style={{ color: '#374151', fontWeight: '600' }}>
                        {channel.impact}%
                      </span>
                    </div>
                    
                    {/* ROI Bar */}
                    <div className="relative">
                      <div className="h-5 bg-gray-200 rounded overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(Math.abs(channel.roi) / 5, 100)}%` }}
                          transition={{ duration: 0.8, delay: idx * 0.1 + 0.05 }}
                          className="h-full"
                          style={{ 
                            backgroundColor: channel.roi >= 0 ? '#10B981' : '#EF4444',
                            boxShadow: '0 0 10px rgba(16, 185, 129, 0.3)'
                          }}
                        />
                      </div>
                      <span className="absolute right-2 top-0 h-5 flex items-center text-xs font-medium" 
                        style={{ color: '#374151', fontWeight: '600' }}>
                        {channel.roi}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            {/* Segment Level Impactable */}
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: '#1a1a1a' }}>
                Segment Level Impactable
              </h4>
              <div className="grid grid-cols-4 gap-2 mb-2">
                <div className="text-xs font-medium" style={{ color: '#4a4a4a' }}>Segment</div>
                <div className="text-xs font-medium text-center" style={{ color: '#4a4a4a' }}>Total Impactable %</div>
                <div className="text-xs font-medium text-center" style={{ color: '#4a4a4a' }}>Personal Impactable %</div>
                <div className="text-xs font-medium text-center" style={{ color: '#4a4a4a' }}>Digital Impactable %</div>
              </div>
              <div className="space-y-2">
                {results.segmentImpactable.map((seg: any) => (
                  <div key={seg.segment} className="grid grid-cols-4 gap-2 p-2 rounded" 
                    style={{ backgroundColor: 'rgba(255, 255, 255, 0.9)' }}>
                    <span className="text-xs font-semibold" style={{ color: '#1a1a1a' }}>{seg.segment}</span>
                    <div className="text-center">
                      <div className="inline-block px-2 py-1 rounded" style={{ 
                        backgroundColor: 'rgba(59, 130, 246, 0.15)',
                        border: '1px solid rgba(59, 130, 246, 0.3)'
                      }}>
                        <span className="text-xs font-bold" style={{ color: '#60A5FA' }}>
                          {seg.total}%
                        </span>
                      </div>
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-medium" style={{ color: '#A78BFA' }}>
                        {seg.personal}%
                      </span>
                    </div>
                    <div className="text-center">
                      <span className="text-xs font-medium" style={{ color: '#34D399' }}>
                        {seg.digital}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 rounded-lg text-center" 
                style={{ backgroundColor: 'rgba(59, 130, 246, 0.1)', border: '1px solid rgba(59, 130, 246, 0.3)' }}>
                <p className="text-lg font-bold" style={{ color: '#3B82F6' }}>
                  85%
                </p>
                <p className="text-xs" style={{ color: '#4a4a4a' }}>
                  Estimated incremental sales from Field + Marketing Tactics
                </p>
              </div>
              <div className="p-3 rounded-lg text-center" 
                style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                <p className="text-lg font-bold" style={{ color: '#10B981' }}>
                  70%
                </p>
                <p className="text-xs" style={{ color: '#4a4a4a' }}>
                  Sales in the absence of promotion
                </p>
              </div>
            </div>
          </div>
        );

      case 'response':
        // Prepare segment colors
        const segmentColors: Record<string, string> = {
          'Champions': '#2563EB',    // Darkest blue - highest decile
          'Growers': '#3B82F6',       // Dark blue - high decile
          'Converters': '#60A5FA',    // Medium blue - medium decile
          'Maintainers': '#93BBFC',   // Light blue - low decile
          'Defenders': '#BFDBFE'      // Lightest blue - very low decile
        };

        // Get unique segments
        const segments = ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'];

        // Get channel-specific curves
        const channelCurves = results.channelCurves[selectedChannel] || results.channelCurves['Detailing'];
        
        // Prepare combined data for all curves with operating point flags
        const chartData = [];
        const operatingPointsMap: Record<string, { calls: number, response: number }> = {};
        
        // Store operating points for each segment
        Object.entries(channelCurves).forEach(([segment, data]: [string, any]) => {
          operatingPointsMap[segment] = data.currentPoint;
        });
        
        // Build chart data
        for (let calls = 0; calls <= 10; calls++) {
          const dataPoint: any = { calls };
          Object.entries(channelCurves).forEach(([segment, segData]: [string, any]) => {
            const curvePoint = segData.curve.find((p: any) => p.calls === calls);
            dataPoint[segment] = curvePoint ? curvePoint.response : 0;
            // Mark if this is an operating point
            dataPoint[`${segment}_isOperating`] = operatingPointsMap[segment].calls === calls;
          });
          chartData.push(dataPoint);
        }

        // Custom dot component for operating points
        const renderCustomDot = (segment: string) => {
          const CustomDot = (props: any) => {
          const { cx, cy, payload } = props;
          const isOperatingPoint = payload[`${segment}_isOperating`];
          
          if (!isOperatingPoint) return <></>;
          
          return (
            <g>
              {/* Outer ring for visibility */}
              <circle 
                cx={cx} 
                cy={cy} 
                r={8} 
                fill="#92400E" 
                fillOpacity={0.3}
                stroke="#92400E"
                strokeWidth={1}
              />
              {/* Inner dot */}
              <circle 
                cx={cx} 
                cy={cy} 
                r={5} 
                fill="#92400E"
                stroke="#ffffff"
                strokeWidth={1.5}
              />
            </g>
          );
        };
          CustomDot.displayName = `CustomDot-${segment}`;
          return CustomDot as any;
        };

        // Get available channels from attribution data
        const channelOptions = ['Detailing', 'Samples', 'Speaker Programs', 'Display Ads', 'Medscape Alerts', 'Doximity Alerts', 'Medscape eDetails', 'Doximity eDetails', 'HQ Emails', '3rd Party Emails'];

        return (
          <div className="space-y-6">
            {/* Channel Selection Dropdown */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)' }}>
              <div className="mb-4">
                <label className="text-sm font-semibold mb-2 block" style={{ color: '#1a1a1a' }}>
                  Select Channel for Response Curves
                </label>
                <select 
                  value={selectedChannel} 
                  onChange={(e) => setSelectedChannel(e.target.value)}
                  className="w-48 px-3 py-2 rounded-lg text-sm text-white bg-gray-700 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {channelOptions.map(channel => (
                    <option key={channel} value={channel}>{channel}</option>
                  ))}
                </select>
              </div>
            </div>
            
            {/* Top Section - Full Width Sales Response Curves */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)' }}>
              <div className="mb-4">
                <h4 className="text-sm font-semibold mb-1" style={{ color: '#1a1a1a' }}>
                  Segment-Level Response Curves - {selectedChannel}
                </h4>
                <p className="text-xs" style={{ color: '#4a4a4a' }}>
                  Showing diminishing returns across customer segments for {selectedChannel} • Brown dots indicate current operating points
                </p>
              </div>
              
              <ResponsiveContainer width="100%" height={320}>
                <LineChart data={chartData} margin={{ top: 20, right: 50, left: 50, bottom: 50 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.3} />
                  <XAxis 
                    dataKey="calls"
                    label={{ 
                      value: 'Number of Touches (Calls/Emails/Digital)', 
                      position: 'insideBottom', 
                      offset: -10, 
                      style: { fill: '#374151', fontWeight: '500', fontSize: 12 } 
                    }}
                    tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }}
                    domain={[0, 10]}
                    ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]}
                  />
                  <YAxis 
                    label={{ 
                      value: 'Sales Response (%)', 
                      angle: -90, 
                      position: 'insideLeft', 
                      style: { fill: '#374151', fontWeight: '500', fontSize: 12 } 
                    }}
                    tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }}
                    domain={[0, 70]}
                    ticks={[0, 10, 20, 30, 40, 50, 60, 70]}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1a1a1a', 
                      border: '1px solid #374151', 
                      borderRadius: '6px',
                      padding: '8px 12px'
                    }}
                    labelStyle={{ color: '#9CA3AF', fontSize: 11, marginBottom: 4 }}
                    formatter={(value: any, name: string) => {
                      if (typeof value === 'number' && !name.includes('_isOperating')) {
                        return [`${value.toFixed(1)}%`, name];
                      }
                      return null;
                    }}
                    labelFormatter={(value: any) => `${value} touches`}
                  />
                  <Legend 
                    wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
                    iconType="line"
                  />
                  
                  {/* Draw curves for each segment with operating points */}
                  {segments.map(segment => (
                    <Line
                      key={segment}
                      type="monotone"
                      dataKey={segment}
                      stroke={segmentColors[segment]}
                      strokeWidth={2.5}
                      dot={renderCustomDot(segment)}
                      name={segment}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>

              <div className="flex items-center justify-between mt-4 px-4">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#92400E' }} />
                  <span className="text-xs" style={{ color: '#4a4a4a' }}>Current Operating Points</span>
                </div>
                <div className="text-xs" style={{ color: '#4a4a4a' }}>
                  Curves show diminishing returns as engagement frequency increases
                </div>
              </div>
            </div>

            {/* Bottom Section - Segment Responsiveness by Channel */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(255, 255, 255, 0.8)' }}>
              <h4 className="text-sm font-semibold mb-3" style={{ color: '#1a1a1a' }}>
                Relative Channel Responsiveness by Segment
              </h4>
              
              <p className="text-xs mb-4" style={{ color: '#4a4a4a' }}>
                Values show how each segment responds to different channels relative to the average (100% = average response)
              </p>

              {/* Channel Responsiveness Table - HCP vs Consumer */}
              <div className="space-y-4">
                <h5 className="text-sm font-semibold mb-3" style={{ color: '#1a1a1a' }}>
                  Relative Channel Responsiveness by Segment
                </h5>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-2 px-3 text-xs font-medium" style={{ color: '#4a4a4a' }}>Segment</th>
                        <th className="text-center py-2 px-3" style={{ color: '#A78BFA' }}>
                          <div className="text-xs font-semibold">Personal Channels</div>
                          <div className="text-xs font-normal mt-1" style={{ color: '#6B7280' }}>
                            (Detailing, Samples, Speaker Programs)
                          </div>
                        </th>
                        <th className="text-center py-2 px-3" style={{ color: '#34D399' }}>
                          <div className="text-xs font-semibold">Digital Channels</div>
                          <div className="text-xs font-normal mt-1" style={{ color: '#6B7280' }}>
                            (Display Ads, Medscape/Doximity Alerts & eDetails,<br />HQ Emails, 3rd Party Emails)
                          </div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {segments.map(segment => (
                        <tr key={segment} className="border-b border-gray-100">
                          <td className="py-3 px-3 text-sm font-medium" style={{ color: '#1a1a1a' }}>
                            {segment}
                          </td>
                          <td className="text-center py-3 px-3">
                            <div className="inline-block px-4 py-2 rounded-lg" style={{ 
                              backgroundColor: 'rgba(139, 92, 246, 0.15)',
                              border: '1px solid rgba(139, 92, 246, 0.3)'
                            }}>
                              <div className="text-lg font-bold" style={{ color: '#A78BFA' }}>
                                {segment === 'Champions' ? '125%' : 
                                 segment === 'Growers' ? '118%' :
                                 segment === 'Converters' ? '110%' :
                                 segment === 'Maintainers' ? '95%' : '82%'}
                              </div>
                              <div className="text-xs mt-1" style={{ color: '#4a4a4a' }}>
                                Personal Response Index
                              </div>
                            </div>
                          </td>
                          <td className="text-center py-3 px-3">
                            <div className="inline-block px-4 py-2 rounded-lg" style={{ 
                              backgroundColor: 'rgba(16, 185, 129, 0.15)',
                              border: '1px solid rgba(16, 185, 129, 0.3)'
                            }}>
                              <div className="text-lg font-bold" style={{ color: '#34D399' }}>
                                {segment === 'Champions' ? '85%' : 
                                 segment === 'Growers' ? '82%' :
                                 segment === 'Converters' ? '78%' :
                                 segment === 'Maintainers' ? '70%' : '62%'}
                              </div>
                              <div className="text-xs mt-1" style={{ color: '#4a4a4a' }}>
                                Digital Response Index
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-gray-300">
                <p className="text-xs" style={{ color: '#4a4a4a' }}>
                  <strong>Interpretation:</strong> Champions and Growers show highest responsiveness to Personal channels (125% and 118% respectively). 
                  Digital channels show more uniform response across segments but with lower overall impact (62-85% range).
                </p>
              </div>
            </div>
          </div>
        );

      case 'budgetOptimization':
        // Initialize mROI data if not already set
        if (!mROIData) {
          setMROIData(results);
        }
        const currentResults = mROIData || results;
        
        return (
          <div className="space-y-6">
            {/* Header */}
            <div className="p-4 rounded-lg" style={{ backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
              <h3 className="text-lg font-semibold mb-2" style={{ color: '#1a1a1a' }}>
                Budget Optimization Results
              </h3>
              <p className="text-sm" style={{ color: '#4a4a4a' }}>
                The resulting impacts are used to inform the channel budgets, along with channel guidance, that will help the brand to achieve its objectives
              </p>
            </div>

            {/* Channel Optimization Table */}
            <div>
              <div className="grid grid-cols-4 gap-4 mb-2">
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#4a4a4a' }}>Sales Impact</h5>
                </div>
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#4a4a4a' }}>Return on Investment</h5>
                </div>
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#4a4a4a' }}>Optimal Mix</h5>
                </div>
                <div>
                  <h5 className="text-xs font-semibold" style={{ color: '#4a4a4a' }}>Guidance</h5>
                </div>
              </div>
              
              {results.channelOptimization.map((channel: any, idx: number) => (
                <div key={idx} className="grid grid-cols-4 gap-4 py-2 border-b border-gray-200">
                  {/* Sales Impact */}
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <div className="relative" style={{ width: `${channel.salesImpact}%`, height: '20px', backgroundColor: '#E5E7EB' }}>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-xs text-gray-800 font-medium">{channel.salesImpact}</span>
                          </div>
                        </div>
                        <span className="text-xs" style={{ color: '#4a4a4a' }}>– 
                          <span className="inline-block px-1 py-0.5 rounded text-xs mr-1" style={{
                            backgroundColor: channel.category === 'Personal' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(16, 185, 129, 0.2)',
                            color: channel.category === 'Personal' ? '#A78BFA' : '#34D399',
                            fontSize: '9px'
                          }}>
                            {channel.category}
                          </span>
                          {channel.channel}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  {/* ROI */}
                  <div className="flex items-center gap-2">
                    <div className="relative" style={{ 
                      width: '60px', 
                      height: '20px', 
                      backgroundColor: channel.roi < 0 ? '#FEE2E2' : '#E5E7EB'
                    }}>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-medium" style={{ 
                          color: channel.roi < 0 ? '#DC2626' : '#374151'
                        }}>{channel.roi}%</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Optimal Mix */}
                  <div className="flex items-center">
                    {channel.optimalChange === 'no_change' ? (
                      <div className="px-3 py-1 rounded" style={{ backgroundColor: '#FCD34D', color: '#92400E' }}>
                        <span className="text-xs font-medium">No Change</span>
                      </div>
                    ) : channel.optimalChange === 'increase' ? (
                      <div className="px-3 py-1 rounded" style={{ backgroundColor: '#10B981', color: '#ffffff' }}>
                        <span className="text-xs font-medium">+${channel.optimalAmount}M</span>
                      </div>
                    ) : (
                      <div className="px-3 py-1 rounded" style={{ backgroundColor: '#991B1B', color: '#ffffff' }}>
                        <span className="text-xs font-medium">${channel.optimalAmount}M</span>
                      </div>
                    )}
                  </div>
                  
                  {/* Guidance */}
                  <div>
                    <p className="text-xs" style={{ color: '#2d2d2d' }}>• {channel.guidance}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* mROI by Tactic Table */}
            <div>
              <h4 className="text-sm font-semibold mb-3" style={{ color: '#1a1a1a' }}>
                Recommended mROI and optimal spend levels by tactic
              </h4>
              
              {Object.entries(currentResults.mROIByTactic).map(([category, tactics]: [string, any]) => (
                <div key={category} className="mb-4">
                  <h5 className="text-xs font-semibold mb-2" style={{ color: '#059669' }}>{category.toUpperCase()}</h5>
                  <div className="overflow-x-auto">
                    <table className="w-full text-xs">
                      <thead>
                        <tr className="border-b border-gray-200">
                          <th className="text-left py-2" style={{ color: '#4a4a4a' }}>Category</th>
                          <th className="text-left py-2" style={{ color: '#4a4a4a' }}>Tactic</th>
                          <th className="text-right py-2" style={{ color: '#4a4a4a' }}>Current Spend<br />(Avg &apos;20-24: $M)</th>
                          <th className="text-right py-2" style={{ color: '#4a4a4a' }}>Current<br />1Y mROI</th>
                          <th className="text-right py-2" style={{ color: '#4a4a4a' }}>Current<br />Year mROI</th>
                          <th className="text-right py-2" style={{ color: '#4a4a4a' }}>Recommended<br />mROI</th>
                          <th className="text-right py-2" style={{ color: '#4a4a4a' }}>Optimal<br />Spend</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tactics.map((tactic: any, idx: number) => (
                          <tr key={idx} className="border-b border-gray-100">
                            <td className="py-2" style={{ color: '#2d2d2d' }}>{tactic.category}</td>
                            <td className="py-2" style={{ color: '#2d2d2d' }}>{tactic.tactic}</td>
                            <td className="text-right py-2" style={{ color: '#2d2d2d' }}>${tactic.currentSpend}M</td>
                            <td className="text-right py-2" style={{ color: '#2d2d2d' }}>{tactic.current1Y}</td>
                            <td className="text-right py-2" style={{ color: '#2d2d2d' }}>{tactic.currentYear}</td>
                            <td className="text-right py-2 font-medium" style={{ 
                              color: tactic.recommended > tactic.currentYear ? '#10B981' : tactic.recommended < 0 ? '#EF4444' : '#FCD34D'
                            }}>
                              {tactic.recommended}
                            </td>
                            <td className="text-right py-2 font-medium">
                              <div className="flex items-center justify-end gap-1">
                                <span className="text-gray-600">$</span>
                                <input
                                  type="number"
                                  step="0.1"
                                  value={tactic.optimalSpend}
                                  onChange={(e) => handleSpendAdjustment(category, idx, parseFloat(e.target.value) || 0)}
                                  className="w-16 px-1 py-0.5 text-xs text-right bg-white border border-gray-300 rounded text-gray-900 focus:outline-none focus:ring-1 focus:ring-blue-500"
                                  style={{ 
                                    color: tactic.optimalSpend > tactic.currentSpend ? '#10B981' : tactic.optimalSpend < tactic.currentSpend ? '#EF4444' : '#FCD34D'
                                  }}
                                />
                                <span className="text-gray-600 text-xs">M</span>
                                <span className="ml-1 text-sm font-bold" style={{ 
                                  color: tactic.optimalSpend > tactic.currentSpend ? '#10B981' : tactic.optimalSpend < tactic.currentSpend ? '#EF4444' : '#6B7280'
                                }}>
                                  {tactic.optimalSpend > tactic.currentSpend ? '▲' : tactic.optimalSpend < tactic.currentSpend ? '▼' : '━'}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
              
              {/* Total Metrics */}
              <div className="mt-4 pt-4 border-t border-gray-200 grid grid-cols-2 gap-4">
                <div className="text-center">
                  <p className="text-xs" style={{ color: '#4a4a4a' }}>Total Budget</p>
                  <p className="text-lg font-bold" style={{ color: '#10B981' }}>
                    ${currentResults.totalMetrics.currentSpend}M → ${currentResults.totalMetrics.optimalSpend}M
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs" style={{ color: '#4a4a4a' }}>Overall ROI</p>
                  <p className="text-lg font-bold" style={{ color: '#10B981' }}>
                    {currentResults.totalMetrics.currentROI}x → {currentResults.totalMetrics.optimalROI}x
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      case 'planning':
        return (
          <div className="space-y-6">
            <div>
              <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                Quarterly Engagement Plan
              </h4>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={results.quarterlyPlan}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="quarter" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="personal" fill="#A78BFA" name="Personal Channels" />
                  <Bar dataKey="digital" fill="#34D399" name="Digital Channels" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Channel Breakdown */}
            {results.channelBreakdown && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                    Personal Channel Mix
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(results.channelBreakdown.personal).map(([channel, percentage]: [string, any]) => (
                      <div key={channel} className="flex items-center justify-between">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>{channel}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full transition-all duration-500"
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: '#A78BFA'
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium" style={{ color: '#A78BFA' }}>
                            {percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                    Digital Channel Mix
                  </h4>
                  <div className="space-y-2">
                    {Object.entries(results.channelBreakdown.digital).map(([channel, percentage]: [string, any]) => (
                      <div key={channel} className="flex items-center justify-between">
                        <span className="text-xs" style={{ color: zsColors.neutral.gray }}>{channel}</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full transition-all duration-500"
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: '#34D399'
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium" style={{ color: '#34D399' }}>
                            {percentage}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium" style={{ color: zsColors.neutral.darkGray }}>
                    Engagement Frequency by Segment
                  </h4>
                  <button
                    onClick={exportHCPRecommendations}
                    className="flex items-center gap-2 px-3 py-1.5 bg-cyan-600 text-white rounded-lg hover:bg-cyan-500 transition-colors text-sm"
                  >
                    <Download className="w-4 h-4" />
                    Download HCP Excel
                  </button>
                </div>
                <div className="space-y-4">
                  {Object.entries((engagementData?.engagementFrequency || results.engagementFrequency)).map(([segment, data]: [string, any]) => (
                    <div key={segment} className="border rounded-lg p-3" 
                         style={{ backgroundColor: `${moduleConfigs.planning.color.primary}05`, borderColor: `${moduleConfigs.planning.color.primary}20` }}>
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-sm" style={{ color: zsColors.neutral.darkGray }}>{segment}</span>
                        <span className="font-bold text-sm" style={{ color: moduleConfigs.planning.color.primary }}>
                          {data.total} touches/qtr
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs">
                        {Object.entries(data.channels).map(([channel, touches]: [string, any]) => (
                          <div key={channel} className="flex justify-between items-center">
                            <span style={{ color: zsColors.neutral.gray }} className="truncate pr-1 text-xs">
                              {channel}:
                            </span>
                            <input
                              type="number"
                              min="0"
                              max="20"
                              value={touches}
                              onChange={(e) => updateChannelValue(segment, channel, parseInt(e.target.value) || 0)}
                              className="w-12 px-1 py-0.5 text-xs text-center rounded border"
                              style={{ 
                                backgroundColor: 'white',
                                borderColor: moduleConfigs.planning.color.primary + '40',
                                color: moduleConfigs.planning.color.primary
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-medium mb-3" style={{ color: zsColors.neutral.darkGray }}>
                  Coverage Metrics
                </h4>
                <div className="text-center p-4 rounded-lg" 
                  style={{ backgroundColor: `${moduleConfigs.planning.color.primary}10` }}>
                  <p className="text-2xl font-bold" style={{ color: moduleConfigs.planning.color.primary }}>
                    {results.coverage.coverage_rate}%
                  </p>
                  <p className="text-xs" style={{ color: zsColors.neutral.gray }}>
                    {results.coverage.covered} of {results.coverage.total_hcps} HCPs
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AgentWorkflowLayout
      workflow={currentWorkflow}
      onWorkflowUpdate={updateWorkflow}
      agentName="MMx"
      agentIcon={TrendingUp}
      agentColor={{ primary: '#34d399', light: '#6ee7b7', dark: '#10b981' }}
      moduleConfigs={moduleConfigs}
      brandContext={brandContext}
      renderModuleVisualization={renderModuleVisualization}
      generateModuleResults={generateModuleResults}
      customWorkflowContext={{ 
        handleBudgetOptimizationChat,
        mROIData
      }}
      hideHeader={true}
    />
  );
}