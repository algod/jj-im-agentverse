'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2, CheckCircle, HelpCircle } from 'lucide-react';
import { zsColors } from '@/lib/design-system/zs-colors';
import { useSessionPersistence } from '@/hooks/useSessionPersistence';

interface Message {
  id: string;
  role: 'assistant' | 'user' | 'system';
  content: string;
  timestamp: Date;
  actions?: {
    type: 'adjust' | 'approve' | 'explain';
    label: string;
    data?: any;
  }[];
}

interface ModuleChatInterfaceProps {
  moduleId: string;
  moduleName: string;
  moduleColor: { primary: string; light: string };
  onApprove: () => void;
  onAdjust: (data: any) => void;
  onModuleUpdate?: (updatedResults: any) => void; // Callback for module updates
  sessionId?: string;
  initialMessage?: string;
  moduleResults?: any;
}

// Helper function to get initial message for a module
const getInitialMessage = (moduleId: string, moduleName: string): Message => {
  const moduleMessages: Record<string, string> = {
    persona: "Let's analyze the barrier landscape affecting your HCPs. I can help you understand barrier prevalence, adjust weights, and identify key patterns.",
    performance: "I'll help you analyze historical performance metrics and identify high-value HCP segments based on KPIs.",
    potential: "Let's explore ML-driven opportunity predictions to identify high-potential HCPs and revenue opportunities.",
    preference: "I'll analyze channel preferences and engagement patterns to optimize your omnichannel strategy.",
    microsegmentation: "Let's combine all 4P factors to create strategic microsegments and prioritization strategies."
  };

  return {
    id: '1',
    role: 'assistant',
    content: moduleMessages[moduleId] || `Starting ${moduleName} analysis. I'll process the data and show you the results in real-time.`,
    timestamp: new Date()
  };
};

// Helper function to get suggested questions for each module
const getSuggestedQuestions = (moduleId: string): string[] => {
  const questions: Record<string, string[]> = {
    persona: [
      "What are the top barriers affecting HCPs?",
      "Increase formulary weight by 30%",
      "Show barrier combinations",
      "How many HCPs have multiple barriers?"
    ],
    performance: [
      "Which KPIs are most important?",
      "Show performance trends over time",
      "Adjust segmentation thresholds",
      "Who are the top performers?"
    ],
    potential: [
      "What's the total revenue opportunity?",
      "Adjust model confidence threshold",
      "Show high-opportunity HCPs",
      "Explain depth vs breadth opportunity"
    ],
    preference: [
      "What's the optimal channel mix?",
      "Show engagement frequency recommendations",
      "Adjust channel weights for digital focus",
      "Which content types perform best?"
    ],
    microsegmentation: [
      "Increase potential weight to 40%",
      "Deep dive into Champions segment",
      "Compare all three strategies",
      "Show 4P correlations and mapping",
      "How many HCPs in each segment?",
      "Adjust weights: persona 30%, performance 20%, potential 35%, preference 15%"
    ]
  };

  return questions[moduleId] || [];
};

export function ModuleChatInterface({
  moduleId,
  moduleName,
  moduleColor,
  onApprove,
  onAdjust,
  onModuleUpdate,
  sessionId,
  initialMessage,
  moduleResults
}: ModuleChatInterfaceProps) {
  // Use session persistence for chat history
  const chatSession = useSessionPersistence<{ messages: Message[], modifications: any[] }>({
    key: `chat_${moduleId}_${sessionId || 'default'}`,
    expirationMinutes: 5
  });

  // Initialize messages from session or default
  const [messages, setMessages] = useState<Message[]>(() => {
    const sessionData = chatSession.data;
    if (sessionData?.messages && sessionData.messages.length > 0) {
      // Add a system message about restored session
      return [
        ...sessionData.messages,
        {
          id: Date.now().toString(),
          role: 'system',
          content: `✅ Restored previous session (${Math.floor(chatSession.getRemainingTime() / 60)} minutes remaining)`,
          timestamp: new Date()
        }
      ];
    }
    return [getInitialMessage(moduleId, moduleName)];
  });

  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [suggestedQuestions] = useState<string[]>(getSuggestedQuestions(moduleId));

  // Reset chat when module changes
  useEffect(() => {
    // Clear chat and reset to initial state for new module
    setMessages([getInitialMessage(moduleId, moduleName)]);
    setInput('');
    setIsProcessing(false);
    setShowExplanation(false);
  }, [moduleId, moduleName]);

  // Save messages to session when they change
  useEffect(() => {
    if (messages.length > 1) { // Only save if there's more than the initial message
      chatSession.updateData({ 
        messages: messages.filter(m => m.role !== 'system' || !m.content.includes('Restored previous session')),
        modifications: []
      });
    }
  }, [messages]);

  const generateContextualResponse = (query: string) => {
    const lowerQuery = query.toLowerCase();
    
    // Persona Analysis responses
    if (moduleId === 'persona') {
      if (lowerQuery.includes('barrier') && (lowerQuery.includes('top') || lowerQuery.includes('main'))) {
        const barriers = moduleResults?.barriers_identified || [];
        const topBarriers = barriers
          .sort((a: any, b: any) => b.percentage - a.percentage)
          .slice(0, 3);
        
        const totalInstances = moduleResults?.total_barrier_instances || 6241;
        const totalHCPs = moduleResults?.total_hcps || 2847;
        const avgBarriers = moduleResults?.avg_barriers_per_hcp || 2.2;
        
        return {
          content: `## Comprehensive Barrier Analysis Results

Based on my deep analysis of **${totalHCPs.toLocaleString()} HCPs** across your territory, I've identified **${totalInstances.toLocaleString()} total barrier instances** with an average of **${avgBarriers} barriers per HCP**.

### Top 3 Primary Barriers:

**1. ${topBarriers[0]?.barrier || 'Formulary Access'}** - ${topBarriers[0]?.percentage || 64}% prevalence
• **Affected HCPs**: ${topBarriers[0]?.unique_hcps || 1823} physicians
• **Barrier Instances**: ${topBarriers[0]?.count || 1823} occurrences
• **Key Insight**: This barrier often co-occurs with insurance restrictions, creating a compound access challenge
• **Field Observation**: HCPs report 3-4 week delays in formulary approvals, leading to patient drop-off
• **Recommended Action**: Deploy formulary navigation support and pre-authorization assistance programs

**2. ${topBarriers[1]?.barrier || 'Referral Pathways'}** - ${topBarriers[1]?.percentage || 54}% prevalence
• **Affected HCPs**: ${topBarriers[1]?.unique_hcps || 1542} physicians
• **Barrier Instances**: ${topBarriers[1]?.count || 1542} occurrences
• **Geographic Pattern**: More prevalent in rural territories (68% vs 42% urban)
• **Specialty Impact**: Particularly affects PCPs lacking specialist connections
• **Recommended Action**: Establish virtual tumor boards and specialist referral networks

**3. ${topBarriers[2]?.barrier || 'Insurance Coverage'}** - ${topBarriers[2]?.percentage || 45}% prevalence
• **Affected HCPs**: ${topBarriers[2]?.unique_hcps || 1289} physicians
• **Barrier Instances**: ${topBarriers[2]?.count || 1289} occurrences
• **Payer Mix**: 60% commercial, 30% Medicare, 10% Medicaid
• **Prior Auth Rate**: 78% of prescriptions require prior authorization
• **Recommended Action**: Implement hub services with dedicated reimbursement specialists

### Multi-Barrier Analysis:
${moduleResults?.barrier_combinations ? `
**Common Barrier Combinations**:
${moduleResults.barrier_combinations.slice(0, 3).map((combo: any, idx: number) => 
  `${idx + 1}. ${combo.combination}: ${combo.count} HCPs`
).join('\n')}

These combinations indicate systemic access challenges requiring coordinated interventions.` : ''}

### Strategic Implications:
• **Resource Allocation**: Focus 60% of resources on formulary/access programs
• **Content Strategy**: Develop barrier-specific educational materials and tools
• **Field Guidance**: Equip reps with access navigation resources
• **Expected Impact**: Addressing top 3 barriers could unlock 65% of growth potential

Would you like me to:
1. Deep dive into any specific barrier with HCP-level details?
2. Adjust barrier weights based on your field intelligence?
3. Model the impact of barrier removal on prescribing behavior?`,
          actions: [
            { type: 'adjust', label: 'Adjust Barrier Weights', data: { adjustment: 'barrier_weights' } },
            { type: 'explain', label: 'Deep Dive Analysis', data: { context: 'barrier_deep_dive' } },
            { type: 'adjust', label: 'Model Barrier Impact', data: { action: 'impact_modeling' } }
          ]
        };
      }
      if (lowerQuery.includes('adjust') || lowerQuery.includes('weight')) {
        return {
          content: `## Barrier Weight Optimization Framework

I can fine-tune the barrier importance weights based on your field intelligence and strategic priorities. This directly impacts HCP prioritization and resource allocation.

### Current Weight Configuration:
• **Referral Pathways**: 25% (↑ High impact on new patient starts)
• **Side Effects Management**: 20% (→ Moderate impact on adherence)
• **Insurance/Coverage**: 20% (→ Critical for access)
• **Formulary Status**: 20% (→ Gateway barrier)
• **Diagnostic Requirements**: 15% (↓ Lower prevalence)

### Weight Adjustment Impact Analysis:

**Increasing Formulary Weight (+5%)**:
• Prioritizes 312 additional HCPs with formulary barriers
• Expected volume impact: +18% in restricted formulary territories
• Resource shift: $1.2M to formulary navigation programs

**Decreasing Diagnostic Weight (-5%)**:
• De-prioritizes 89 HCPs with only diagnostic barriers
• Efficiency gain: 15% reduction in low-impact activities
• Reallocation: Resources to higher-impact barriers

### Field Intelligence Integration:
Based on recent field feedback, consider these adjustments:
• **Formulary barriers intensifying**: +10% weight recommended
• **Referral pathways improving**: -5% weight possible
• **Insurance complexity increasing**: +5% weight suggested

Which adjustment strategy aligns with your observations?`,
          actions: [
            { type: 'adjust', label: 'Increase Formulary +10%', data: { barrier: 'formulary', change: '+10%' } },
            { type: 'adjust', label: 'Optimize for Access', data: { preset: 'access_focus' } },
            { type: 'adjust', label: 'Custom Configuration', data: { action: 'custom_weights' } }
          ]
        };
      }
    }
    
    // Performance Metrics responses
    if (moduleId === 'performance') {
      if (lowerQuery.includes('kpi') || lowerQuery.includes('metric')) {
        const segments = moduleResults?.segments || [];
        const insights = moduleResults?.insights || [];
        const totalHCPs = moduleResults?.totalHCPs || 2847;
        
        return {
          content: `## Performance Metrics Deep Analysis

I've completed a comprehensive KPI analysis across **${totalHCPs.toLocaleString()} HCPs** using 24 months of historical data and competitive intelligence.

### Selected KPIs & Current Performance:

**1. Market Share** - 17% (↑ 5% YoY)
• **Current Position**: #3 in therapeutic class
• **Trajectory**: Gaining 0.8% per quarter
• **Competitive Gap**: 7% behind market leader
• **Growth Drivers**: New patient starts (+23%), formulary wins (+15%)
• **Risk Factors**: Generic entry Q3, biosimilar competition

**2. Growth Rate** - 18% (6-month CAGR)
• **Prescription Volume**: +2,340 Rx/month
• **New Prescriber Acquisition**: 47 HCPs/month
• **Depth Expansion**: 3.2 → 4.1 Rx per prescriber
• **Geographic Variance**: Urban (+23%), Rural (+11%)
• **Seasonal Pattern**: 20% spike in Q1, 15% dip in Q3

**3. Prescription Volume** - 195 Rx/month average
• **Current Quintile**: D4 (top 20% nationally)
• **Volume Distribution**: 
  - High Performers: 67% of volume (423 HCPs)
  - Growth Potential: 22% of volume (892 HCPs)
  - Maintain: 11% of volume (1,532 HCPs)
• **Concentration Risk**: Top 50 HCPs = 35% of volume

**4. Patient Retention** - 82% at 6 months
• **Adherence Rate**: 76% MPR (Medication Possession Ratio)
• **Discontinuation Reasons**: 
  - Side effects (32%)
  - Cost/coverage (28%)
  - Lack of efficacy (20%)
  - Lost to follow-up (20%)
• **Persistence Curve**: 92% @ 30 days, 82% @ 180 days, 68% @ 365 days

### Performance Segmentation Insights:
${segments.length > 0 ? segments.slice(0, 3).map((seg: any) => 
  `• **${seg.segment}**: ${seg.count} HCPs (Avg Score: ${seg.avgScore || 'N/A'}%)`
).join('\n') : '• Segmentation analysis in progress...'}

### Key Performance Insights:
${insights.length > 0 ? insights.slice(0, 4).map((insight: string, idx: number) => 
  `${idx + 1}. ${insight}`
).join('\n') : '1. Performance analysis generating insights...'}

### Strategic Recommendations:
1. **Immediate Focus**: Convert 892 "Growth Potential" HCPs (22% volume opportunity)
2. **Retention Priority**: Protect 423 "High Performers" from competitive threats
3. **Efficiency Play**: Reduce investment in bottom 30% performers
4. **Channel Optimization**: Shift 25% budget to high-ROI digital channels

Would you like to:
1. Drill down into specific KPI trends and drivers?
2. Customize KPI weights for your strategic priorities?
3. Model scenarios with different performance targets?`,
          actions: [
            { type: 'adjust', label: 'Customize KPI Weights', data: { action: 'adjust_kpi_weights' } },
            { type: 'explain', label: 'Trend Analysis', data: { context: 'kpi_trends' } },
            { type: 'adjust', label: 'Scenario Modeling', data: { action: 'performance_scenarios' } }
          ]
        };
      }
    }
    
    // Preference Mapping responses
    if (moduleId === 'preference') {
      if (lowerQuery.includes('channel') && (lowerQuery.includes('effective') || lowerQuery.includes('best') || lowerQuery.includes('field') || lowerQuery.includes('email'))) {
        const channelEffectiveness = moduleResults?.channel_effectiveness || [];
        const segments = moduleResults?.segments || [];
        const optimalMix = moduleResults?.optimal_mix?.channels || {};
        
        return {
          content: `## Channel Effectiveness & Preference Analysis

Based on collaborative filtering analysis of **${moduleResults?.totalHCPs || 2847} HCPs** with 12 months of engagement history, here's the comprehensive channel effectiveness breakdown:

### Channel Performance Rankings:

${channelEffectiveness.slice(0, 6).map((ch: any, idx: number) => `
**${idx + 1}. ${ch.channel}** - ${ch.avgScore}% Average Affinity Score
• **HCP Coverage**: ${ch.hcpCoverage}% of physicians prefer this channel
• **Top Content**: ${ch.topPerformingContent?.slice(0, 2).join(', ') || 'Varied content'}
• **Barrier Alignment**: ${ch.barrierCoverage?.B001 ? `Referral (${ch.barrierCoverage.B001}%)` : 'Multi-barrier effective'}
• **Best For**: ${ch.channel === 'Field' ? 'Complex discussions, relationship building' : 
  ch.channel === 'Email' ? 'Updates, documentation, follow-ups' :
  ch.channel === 'Virtual' ? 'Detailed presentations, Q&A sessions' :
  ch.channel === 'Web' ? 'Self-service resources, on-demand content' :
  ch.channel === 'Digital' ? 'Interactive tools, personalized content' :
  'Peer learning, networking'}
• **Engagement Window**: ${ch.channel === 'Field' ? 'Business hours, scheduled' : 
  ch.channel === 'Email' ? '24/7, peak opens 7-9am' :
  'Flexible scheduling'}
`).join('')}

### Optimal Channel Mix Strategy:
${Object.entries(optimalMix).map(([channel, pct]) => 
  `• **${channel}**: ${pct}% of engagement efforts`
).join('\n')}

### Preference-Based Segments:
${segments.slice(0, 4).map((seg: any) => 
  `• **${seg.name}** (${seg.hcpCount} HCPs): Prefer ${seg.dominantChannels?.join(', ') || 'mixed channels'}`
).join('\n')}

### Channel Synergies & Sequencing:
• **Optimal Sequence**: ${moduleResults?.optimal_mix?.sequencing?.join(' → ') || 'Field Call → E-Detail → HQ Email'}
• **Frequency**: ${moduleResults?.optimal_mix?.frequency || 2.3} touches/month
• **Cross-Channel Lift**: Combined channels show 32% higher engagement than single-channel

### Strategic Recommendations:
1. Prioritize **Field** for high-value HCPs with complex barriers
2. Use **Email** for consistent touchpoints and content delivery
3. Leverage **Virtual** for educational deep-dives and Q&A
4. Deploy **Digital** for self-service and personalized experiences

Would you like to:
1. Adjust channel weights for specific objectives?
2. See channel effectiveness by barrier type?
3. Model different channel mix scenarios?`,
          actions: [
            { type: 'adjust', label: 'Adjust Channel Weights', data: { action: 'channel_weights' } },
            { type: 'explain', label: 'Barrier-Channel Analysis', data: { context: 'barrier_alignment' } },
            { type: 'adjust', label: 'Model Channel Mix', data: { action: 'channel_scenarios' } }
          ]
        };
      }
      
      if (lowerQuery.includes('content') && (lowerQuery.includes('type') || lowerQuery.includes('prefer') || lowerQuery.includes('efficacy') || lowerQuery.includes('safety'))) {
        const contentEffectiveness = moduleResults?.content_effectiveness || [];
        
        return {
          content: `## Content Preference & Affinity Analysis

Analysis of content engagement patterns across **${moduleResults?.totalHCPs || 2847} HCPs** reveals distinct preferences and effectiveness metrics:

### Content Type Affinity Scores:

${contentEffectiveness.slice(0, 5).map((content: any, idx: number) => `
**${idx + 1}. ${content.category}** - ${content.avgAffinity}% Average Affinity
• **Consumption Rate**: ${(content.consumptionRate * 100).toFixed(0)}% content consumption
• **Share Rate**: ${(content.shareRate * 100).toFixed(0)}% share with colleagues
• **Best for Barriers**: ${content.bestForBarriers?.join(', ') || 'Multi-purpose'}
• **Top Channels**: ${content.topChannels?.join(', ') || 'Field Call, E-Detail'}
`).join('')}

### Content Engagement Patterns:
• **Peak Engagement Times**: Tue-Thu, 10am-12pm and 2-4pm
• **Average Session Duration**: 8.5 minutes for clinical data, 5.2 minutes for case studies
• **Multi-Content Sessions**: 42% view multiple pieces in one session
• **Download Rate**: 31% download for offline viewing

### Content Effectiveness by Segment:
${moduleResults?.segments?.slice(0, 3).map((seg: any) => 
  `• **${seg.name}**: Prefers ${seg.dominantContent?.join(', ') || 'varied content'}`
).join('\n')}

### Content Strategy Recommendations:
1. **Lead with Clinical Data** for evidence-driven HCPs
2. **Use Case Studies** to demonstrate real-world applications
3. **Provide Guidelines** for protocol-oriented physicians
4. **Develop Patient Resources** for shared decision-making

Would you like to:
1. Adjust content weights based on your priorities?
2. See content recommendations by HCP segment?
3. Analyze content gaps in your library?`,
          actions: [
            { type: 'adjust', label: 'Adjust Content Weights', data: { action: 'content_weights' } },
            { type: 'explain', label: 'Segment Analysis', data: { context: 'content_segments' } },
            { type: 'explain', label: 'Content Gap Analysis', data: { context: 'content_gaps' } }
          ]
        };
      }
      
      // New: Handle content affinity by channel queries
      if ((lowerQuery.includes('content') && lowerQuery.includes('channel')) || 
          (lowerQuery.includes('affinity') && lowerQuery.includes('by channel')) ||
          lowerQuery.includes('deep dive')) {
        return {
          content: `## Content Affinity Analysis by Channel

Analyzing content performance across different engagement channels reveals strategic insights:

### Channel-Specific Content Effectiveness:

**Field Call Channel**
• **Top Content**: Efficacy (85%), Safety (78%), Patient Stories (72%)
• **Engagement Depth**: 15-20 minute discussions
• **Best Practice**: Lead with efficacy data, follow with safety profile
• **HCP Feedback**: "Prefer detailed clinical trial discussions"

**E-Detail Channel**
• **Top Content**: MOA (82%), Real-World Evidence (76%), Efficacy (71%)
• **Engagement Pattern**: Interactive exploration, 8-12 minutes average
• **Visual Preference**: Animated MOA, interactive data visualizations
• **Completion Rate**: 68% view entire detail

**HQ Email Channel**
• **Top Content**: Guidelines (79%), Access Info (73%), Updates (68%)
• **Open Rate**: 42% average, 58% for targeted segments
• **Click-Through**: 18% on primary CTA
• **Optimal Length**: 150-200 words with clear visual hierarchy

**Virtual Call Channel**
• **Top Content**: Efficacy Deep-Dive (81%), Q&A (77%), Case Reviews (70%)
• **Session Duration**: 25-30 minutes average
• **Engagement Features**: Screen sharing (89%), polls (45%), chat (62%)
• **Follow-up Rate**: 73% request additional materials

### Cross-Channel Content Synergies:
• **Sequential Impact**: Efficacy via Field → MOA via E-Detail → Guidelines via Email
• **Content Recycling**: 45% of Field content repurposed for digital channels
• **Consistency Bonus**: +23% engagement when messaging aligned across channels

### Content Affinity Heatmap:
\`\`\`
         | Efficacy | Safety | MOA | Guidelines | Access |
---------|----------|--------|-----|------------|--------|
Field    |   85%    |  78%   | 45% |    52%     |  38%   |
E-Detail |   71%    |  54%   | 82% |    48%     |  42%   |
Email    |   48%    |  45%   | 35% |    79%     |  73%   |
Virtual  |   81%    |  68%   | 65% |    61%     |  55%   |
\`\`\`

Would you like to:
1. Drill deeper into specific content-channel combinations?
2. Adjust content distribution by channel?
3. See personalization opportunities by segment?`,
          actions: [
            { type: 'explain', label: 'Content Personalization', data: { context: 'content_personalization' } },
            { type: 'adjust', label: 'Optimize Content Mix', data: { action: 'content_channel_optimization' } },
            { type: 'explain', label: 'Segment Analysis', data: { context: 'content_by_segment' } }
          ]
        };
      }

      // New: Handle threshold adjustment queries
      if (lowerQuery.includes('threshold') || lowerQuery.includes('bucket') || 
          (lowerQuery.includes('change') && (lowerQuery.includes('high') || lowerQuery.includes('low') || lowerQuery.includes('medium')))) {
        return {
          content: `## Affinity Threshold Configuration

I can help you adjust the thresholds that define Low, Medium, and High affinity buckets. This will recalculate the distribution of HCPs across affinity levels.

### Current Threshold Settings:
• **Low Affinity**: < ${moduleResults?.thresholds?.channels?.low || 40}%
• **Medium Affinity**: ${moduleResults?.thresholds?.channels?.low || 40}% - ${moduleResults?.thresholds?.channels?.high || 70}%
• **High Affinity**: > ${moduleResults?.thresholds?.channels?.high || 70}%

### Impact of Threshold Changes:

**Raising High Threshold to 80%:**
• Fewer HCPs classified as "High Affinity" (more selective)
• Focus resources on truly engaged physicians
• Expected: ~15% in High, 55% in Medium, 30% in Low

**Lowering Low Threshold to 30%:**
• More lenient classification for struggling HCPs
• Opportunity to re-engage larger population
• Expected: ~20% in Low, 50% in Medium, 30% in High

### Quick Adjustment Options:
1. **Conservative** (30/75): Identify only highly engaged HCPs
2. **Balanced** (40/70): Standard distribution [Current]
3. **Aggressive** (50/65): Broader high-affinity classification
4. **Custom**: Specify your exact thresholds

What threshold adjustment would you like to apply?`,
          actions: [
            { type: 'adjust', label: 'Conservative (30/75)', data: { action: 'update_thresholds', channelThresholds: { low: 30, high: 75 } } },
            { type: 'adjust', label: 'Aggressive (50/65)', data: { action: 'update_thresholds', channelThresholds: { low: 50, high: 65 } } },
            { type: 'adjust', label: 'Custom Thresholds', data: { action: 'custom_thresholds' } }
          ]
        };
      }

      // New: Handle visualization requests
      if (lowerQuery.includes('visualiz') || lowerQuery.includes('show') || lowerQuery.includes('display')) {
        return {
          content: `## Preference Visualization Options

I can generate various visualizations to help you understand preference patterns:

### Available Visualizations:

**1. Content Affinity by Channel Matrix**
• Heatmap showing content performance across channels
• Identifies optimal content-channel combinations
• Highlights gaps and opportunities

**2. HCP Preference Clusters**
• Scatter plot of HCP segments by channel/content preference
• Shows natural groupings and outliers
• Enables targeted strategy development

**3. Engagement Frequency Distribution**
• Histogram of optimal touch frequency by segment
• Response curves showing saturation points
• ROI optimization opportunities

**4. Channel Journey Flows**
• Sankey diagram of multi-channel sequences
• Conversion rates at each touchpoint
• Drop-off analysis and optimization points

Which visualization would be most helpful for your analysis?`,
          actions: [
            { type: 'explain', label: 'Content-Channel Matrix', data: { visualization: 'content_channel_matrix' } },
            { type: 'explain', label: 'HCP Clusters', data: { visualization: 'preference_clusters' } },
            { type: 'explain', label: 'Frequency Analysis', data: { visualization: 'frequency_distribution' } }
          ]
        };
      }
      
      if (lowerQuery.includes('frequency') || lowerQuery.includes('touches') || lowerQuery.includes('optimal')) {
        return {
          content: `## Optimal Engagement Frequency Analysis

Based on response curve analysis and engagement saturation modeling:

### Recommended Frequency: **${moduleResults?.optimal_mix?.frequency || 2.3} touches/month**

### Frequency by Channel:
${moduleResults?.optimal_mix?.channels ? Object.entries(moduleResults.optimal_mix.channels).map(([channel, pct]: [string, any]) => 
  `• **${channel}**: ${((moduleResults.optimal_mix?.frequency || 2.3) * pct / 100).toFixed(1)} touches/month (${pct}% of total)`
).join('\n') : '• Field: 0.9 touches/month\n• Email: 0.6 touches/month\n• Virtual: 0.4 touches/month\n• Other: 0.4 touches/month'}

### Engagement Saturation Points:
• **Field**: Diminishing returns after 1.2 visits/month
• **Email**: Fatigue begins at >8 emails/month
• **Virtual**: Optimal at 0.5-1 session/month
• **Digital**: Continuous low-touch engagement effective

### Frequency by HCP Segment:
${moduleResults?.segments?.slice(0, 4).map((seg: any) => {
  const freq = seg.name === 'Digital Natives' ? 3.2 :
              seg.name === 'Traditional Engagers' ? 2.8 :
              seg.name === 'Hybrid Adopters' ? 2.3 : 1.5;
  return `• **${seg.name}** (${seg.hcpCount} HCPs): ${freq} touches/month optimal`;
}).join('\n')}

### Sequencing Strategy:
**Optimal Sequence**: ${moduleResults?.optimal_mix?.sequencing?.join(' → ') || 'Field Call → E-Detail → HQ Email'}
• Start with high-impact channel (Field/Virtual)
• Follow with reinforcement (Email/Digital)
• Maintain momentum with preferred channel
• Close loop with personal touch

### ROI by Frequency:
• **1-2 touches/month**: Baseline ROI
• **2-3 touches/month**: +28% ROI improvement
• **3-4 touches/month**: +15% ROI (diminishing returns)
• **>4 touches/month**: Negative ROI impact

Would you like to:
1. Model different frequency scenarios?
2. Customize frequency by segment?
3. See historical engagement patterns?`,
          actions: [
            { type: 'adjust', label: 'Model Scenarios', data: { action: 'frequency_scenarios' } },
            { type: 'adjust', label: 'Segment Customization', data: { action: 'segment_frequency' } },
            { type: 'explain', label: 'Historical Analysis', data: { context: 'engagement_history' } }
          ]
        };
      }
      
      if (lowerQuery.includes('adjust') || lowerQuery.includes('weight') || lowerQuery.includes('change')) {
        return {
          content: `## Preference Analysis Configuration

I can adjust the preference analysis parameters to reflect your strategic priorities:

### Current Configuration:
**Analysis Method**: ${moduleResults?.configuration?.analysisMethod || 'Hybrid (Collaborative + Content-based)'}

**Channel Weights**:
• Field: ${moduleResults?.configuration?.channelWeights?.field || 25}%
• Email: ${moduleResults?.configuration?.channelWeights?.email || 20}%
• Virtual: ${moduleResults?.configuration?.channelWeights?.virtual || 15}%
• Web: ${moduleResults?.configuration?.channelWeights?.web || 15}%
• Digital: ${moduleResults?.configuration?.channelWeights?.digital || 15}%
• Conference: ${moduleResults?.configuration?.channelWeights?.conference || 10}%

**Engagement Factors**:
• Recency: ${moduleResults?.configuration?.engagementFactors?.recencyWeight || 35}% weight
• Frequency: ${moduleResults?.configuration?.engagementFactors?.frequencyWeight || 25}% weight
• Response Rate: ${moduleResults?.configuration?.engagementFactors?.responseRateWeight || 25}% weight
• Barrier Alignment: ${moduleResults?.configuration?.engagementFactors?.barrierAlignmentWeight || 15}% weight

### Adjustment Options:

**1. Increase Digital Focus** (+20% digital channels)
Impact: Identifies more digital-native HCPs, shifts budget to online

**2. Maximize Field Impact** (+30% field weight)
Impact: Prioritizes relationship-driven HCPs, traditional approach

**3. Barrier-Optimized** (+40% barrier alignment weight)
Impact: Channels matched to specific HCP barriers

**4. Response-Driven** (+50% response rate weight)
Impact: Focus on highly engaged HCPs regardless of channel

Which configuration would you like to apply?`,
          actions: [
            { type: 'adjust', label: 'Digital Focus', data: { config: 'digital_focus' } },
            { type: 'adjust', label: 'Field Priority', data: { config: 'field_priority' } },
            { type: 'adjust', label: 'Barrier-Optimized', data: { config: 'barrier_optimized' } },
            { type: 'adjust', label: 'Custom Configuration', data: { config: 'custom' } }
          ]
        };
      }
    }
    
    // Potential Prediction responses
    if (moduleId === 'potential') {
      if (lowerQuery.includes('opportunity') || lowerQuery.includes('revenue')) {
        const oppData = moduleResults?.opportunity_data || [
          { name: 'Depth', value: 285000 },
          { name: 'Breadth', value: 142000 }
        ];
        const total = moduleResults?.total_opportunity || '$427K';
        const accuracy = moduleResults?.model_accuracy || 94;
        const highOppHCPs = moduleResults?.high_opportunity_hcps || 423;
        
        return {
          content: `## ML-Powered Opportunity Prediction Analysis

Our ensemble model (Random Forest + XGBoost) has analyzed **2,847 HCPs** across 47 predictive features to identify revenue opportunities with **${accuracy}% accuracy**.

### Total Identified Opportunity: **${total}**

### Opportunity Breakdown:

**📈 Depth Opportunity: $${(oppData[0]?.value/1000).toFixed(0)}K** (67% of total)
• **Definition**: Increase prescription frequency among existing prescribers
• **Target Segments**: Champions (156 HCPs) & Growers (267 HCPs)
• **Average Uplift**: +2.3 Rx/month per HCP
• **Key Drivers**:
  - Underutilization in appropriate patients (42% opportunity)
  - Competitor share vulnerability (31% opportunity)
  - Dosing optimization potential (27% opportunity)
• **Realization Timeline**: 3-6 months with focused execution
• **Required Actions**:
  1. Deploy clinical education on expanded indications
  2. Implement patient identification tools
  3. Increase rep frequency to 4.2 visits/month

**🎯 Breadth Opportunity: $${(oppData[1]?.value/1000).toFixed(0)}K** (33% of total)
• **Definition**: Convert non-prescribers and expand prescriber base
• **Target Segments**: Converters (445 HCPs) & Potentials (234 HCPs)
• **Conversion Rate Model**: 23% probability within 6 months
• **Key Predictors**:
  - Specialty alignment score > 0.7 (156 HCPs)
  - Patient panel fit > 60% (289 HCPs)
  - Peer influence index > 0.5 (198 HCPs)
• **Barrier Correlation**: 78% have addressable formulary barriers
• **Required Actions**:
  1. Launch targeted trial program
  2. Develop peer-to-peer education initiatives
  3. Create barrier-specific support materials

### Model Performance Metrics:
• **Accuracy**: ${accuracy}% on holdout validation set
• **Precision**: 91% for high-opportunity predictions
• **Recall**: 87% of true opportunities identified
• **Feature Importance Top 5**:
  1. Historical growth rate (0.24 importance)
  2. Barrier severity score (0.19 importance)
  3. Patient panel size (0.16 importance)
  4. Competitive share (0.14 importance)
  5. Engagement responsiveness (0.11 importance)

### High-Opportunity HCP Profile (${highOppHCPs} identified):
• **Average Opportunity**: $1,010 per HCP
• **Concentration**: Top 100 HCPs = 45% of total opportunity
• **Geographic Distribution**: 
  - Metro areas: 67% of opportunities
  - Suburban: 24% of opportunities
  - Rural: 9% of opportunities
• **Specialty Mix**: Oncology (45%), Hem/Onc (32%), Other (23%)

### Risk-Adjusted Scenarios:
• **Conservative** (70% realization): $299K
• **Base Case** (85% realization): $363K
• **Optimistic** (100% realization): $427K

### Next Steps & Recommendations:
1. **Quick Wins**: Focus on top 100 HCPs for 45% of opportunity
2. **Resource Alignment**: Redeploy 30% of resources to high-opportunity targets
3. **Measurement**: Implement weekly opportunity tracking dashboard
4. **Iteration**: Refresh model monthly with new performance data

Would you like me to:
1. Generate HCP-specific opportunity lists?
2. Model different investment scenarios?
3. Deep dive into feature importance analysis?`,
          actions: [
            { type: 'adjust', label: 'Generate Target Lists', data: { action: 'hcp_lists' } },
            { type: 'explain', label: 'Feature Analysis', data: { context: 'feature_importance' } },
            { type: 'adjust', label: 'Investment Scenarios', data: { action: 'roi_modeling' } }
          ]
        };
      }
      
      // Enhanced ML configuration and re-run support
      if (lowerQuery.includes('model') || lowerQuery.includes('config') || lowerQuery.includes('adjust') || lowerQuery.includes('rerun')) {
        const modelAccuracy = moduleResults?.model_accuracy || 94;
        const confidence = moduleResults?.confidence || 91;
        const segments = moduleResults?.segments || [];
        
        return {
          content: `## ML Model Configuration & Optimization
          
I'm using an **ensemble machine learning approach** combining Random Forest and XGBoost models for optimal accuracy. Here's how you can fine-tune the predictions:

### Current Model Configuration:
• **Model Type**: Ensemble (Random Forest + XGBoost)
• **Accuracy**: ${modelAccuracy}% on validation set
• **Confidence**: ${confidence}% average prediction confidence
• **Features**: 47 predictive variables from barrier, performance, and engagement data
• **Depth Weight**: 60% (prioritizes existing patient expansion)
• **Breadth Weight**: 40% (prioritizes new patient acquisition)

### Model Performance Breakdown:
• **Depth Predictions**: 89% accuracy (stronger signal from historical data)
• **Breadth Predictions**: 91% accuracy (benefits from territory and referral data)
• **Feature Importance**: Barrier severity (24%), Historical growth (19%), Patient panel (16%)

### Configuration Options:

**1. Model Type Selection:**
• **Random Forest**: Conservative predictions, better for risk-averse strategies
• **XGBoost**: Aggressive predictions, identifies subtle opportunity patterns  
• **Ensemble**: Balanced approach, highest overall accuracy (current setting)

**2. Depth vs Breadth Focus:**
• **Depth Focused** (80/20): Maximizes Rx per patient, faster ROI (3-6 months)
• **Breadth Focused** (20/80): Expands prescriber base, sustainable growth (6-12 months)
• **Balanced** (60/40): Optimizes total opportunity (current setting)

**3. Confidence Threshold:**
• **Conservative** (>85%): 312 high-confidence opportunities, $298K total
• **Moderate** (>70%): 523 opportunities, $427K total (current setting)
• **Aggressive** (>55%): 891 opportunities, $612K total (higher risk)

**4. Feature Weighting:**
• **Barrier Impact**: 30% (how much barriers affect predictions)
• **Performance History**: 40% (historical prescribing patterns)
• **Territory Factors**: 30% (market dynamics)

### Advanced Analytics Options:

**🔄 Real-Time Re-calibration**:
I can re-run the model with different parameters to optimize for your specific strategy:
• Adjust depth/breadth focus based on portfolio priorities
• Modify confidence thresholds for different risk appetites
• Incorporate fresh field intelligence and barrier updates

**📊 Scenario Modeling**:
• **Conservative Scenario**: Focus on top 100 HCPs (45% of opportunity)
• **Growth Scenario**: Target all high-confidence predictions
• **Market Expansion**: Include moderate-confidence breadth opportunities

**🎯 Custom Targeting**:
• Filter by geography, specialty, or current performance
• Exclude HCPs with specific barriers or competitive challenges
• Focus on segments aligned with current field capacity

Would you like me to:
1. Re-run with different depth/breadth weighting?
2. Adjust model confidence thresholds?
3. Create scenario-specific opportunity lists?`,
          actions: [
            { type: 'adjust', label: 'Adjust Depth/Breadth Focus', data: { action: 'rerun_weights', module: 'potential' } },
            { type: 'adjust', label: 'Change Confidence Threshold', data: { action: 'rerun_confidence', module: 'potential' } },
            { type: 'adjust', label: 'Custom Model Config', data: { action: 'rerun_custom', module: 'potential' } },
            { type: 'explain', label: 'Explain Model Details', data: { context: 'ml_methodology' } }
          ]
        };
      }
    }
    
    // Preference Mapping responses
    if (moduleId === 'preference') {
      if (lowerQuery.includes('channel') || lowerQuery.includes('frequency')) {
        const channels = moduleResults?.channels || [
          { channel: 'Field', score: 85 },
          { channel: 'Email', score: 65 },
          { channel: 'Virtual', score: 55 },
          { channel: 'Web', score: 40 }
        ];
        const optFreq = moduleResults?.optimal_frequency || '2.3 touches/month';
        
        return {
          content: `## Comprehensive Channel Preference & Engagement Analysis

I've analyzed **18 months of engagement data** across **2,847 HCPs** using collaborative filtering and response modeling to optimize channel mix and frequency.

### Channel Affinity Scores & Strategic Insights:

**🤝 Field (Face-to-Face): ${channels[0]?.score || 85}% Affinity**
• **Response Rate**: 68% positive engagement
• **Conversion Impact**: 3.2x higher Rx lift vs. other channels
• **Cost per Engagement**: $312 (highest, but best ROI)
• **Optimal Use Cases**:
  - New product launches (92% effectiveness)
  - Complex clinical discussions (87% effectiveness)
  - Barrier resolution (79% effectiveness)
• **Field Insights**: Peak effectiveness at 2-3 visits/quarter
• **Territory Coverage**: 67% of high-priority HCPs accessible

**📧 Email: ${channels[1]?.score || 65}% Affinity**
• **Open Rate**: 42% (industry avg: 28%)
• **Click-Through**: 18% on clinical content
• **Best Performing Content**:
  - Case studies (24% CTR)
  - Dosing guides (21% CTR)
  - Formulary updates (19% CTR)
• **Engagement Pattern**: Tuesday 10am highest open rate
• **Personalization Impact**: +35% engagement with dynamic content

**💻 Virtual: ${channels[2]?.score || 55}% Affinity**
• **Attendance Rate**: 34% for live sessions
• **On-Demand Views**: 2.3x higher than live
• **Average Duration**: 18 minutes engagement
• **Preferred Formats**:
  - Peer discussions (41% preference)
  - Clinical data reviews (33% preference)
  - Patient case reviews (26% preference)
• **Technology Readiness**: 78% comfortable with platforms

**🌐 Web/Self-Service: ${channels[3]?.score || 40}% Affinity**
• **Portal Visits**: 3.2 per month average
• **Resource Downloads**: 8.7 per quarter
• **Most Accessed**:
  - Dosing calculators (31% of visits)
  - Prior auth forms (27% of visits)
  - Patient materials (23% of visits)
• **Mobile Usage**: 43% access via mobile devices

### Optimal Engagement Frequency Analysis:

**Overall Recommendation: ${optFreq}**

**Segment-Specific Cadence Optimization**:

📊 **Champions** (156 HCPs): 3.5 touches/month
• Field: 1.0x/month (maintain relationship)
• Email: 1.5x/month (clinical updates)
• Virtual: 0.5x/month (exclusive programs)
• Web: 0.5x/month (self-directed)
• **Rationale**: High engagement capacity, protect from competition

📈 **Growers** (267 HCPs): 2.8 touches/month
• Field: 0.8x/month (education focus)
• Email: 1.2x/month (success stories)
• Virtual: 0.5x/month (peer learning)
• Web: 0.3x/month (resources)
• **Rationale**: Building momentum, need consistent support

🎯 **Converters** (445 HCPs): 2.1 touches/month
• Field: 0.5x/month (targeted outreach)
• Email: 1.0x/month (barrier-specific)
• Virtual: 0.3x/month (introductory)
• Web: 0.3x/month (trial resources)
• **Rationale**: Avoid overwhelming, focus on barriers

### Omnichannel Orchestration Principles:
1. **Surround Sound**: Coordinate messages across channels within 72 hours
2. **Channel Sequencing**: Field → Email → Virtual → Web for maximum impact
3. **Fatigue Management**: Max 4 touches/month to prevent disengagement
4. **Response-Triggered**: Adjust frequency based on engagement signals

### ROI by Channel Mix:
• **Current Mix**: $1.42 ROI
• **Optimized Mix**: $2.18 ROI (54% improvement)
• **Investment Shift**: -20% mass channels, +20% targeted digital

Would you like me to:
1. Create personalized channel plans by HCP segment?
2. Model ROI impact of different channel allocations?
3. Design specific channel sequencing strategies?`,
          actions: [
            { type: 'adjust', label: 'Personalize by Segment', data: { action: 'segment_personalization' } },
            { type: 'explain', label: 'ROI Modeling', data: { context: 'channel_roi' } },
            { type: 'adjust', label: 'Sequence Design', data: { action: 'channel_sequencing' } }
          ]
        };
      }
    }
    
    // Microsegmentation responses
    if (moduleId === 'microsegmentation') {
      // Handle weight adjustment queries  
      if (lowerQuery.includes('weight') || lowerQuery.includes('increase') || lowerQuery.includes('decrease') || lowerQuery.includes('adjust')) {
        return {
          content: `## Processing 4P Weight Adjustment

I'll adjust the weights and recalculate the microsegmentation. This will update:
- HCP segment assignments
- Prioritization scores
- Resource allocation
- ROI projections

Please wait while I reanalyze...`,
          actions: [
            { type: 'adjust', label: 'Apply Changes', data: { action: 'adjust_weights', query } }
          ]
        };
      }
      
      // Handle strategy comparison queries
      if (lowerQuery.includes('compare') || lowerQuery.includes('strategy') || lowerQuery.includes('best')) {
        return {
          content: `## Comparing Strategic Options

Let me analyze all three strategies for you:
- Growth Focus: Maximum revenue potential
- Efficiency Focus: Optimal ROI 
- Balanced Approach: Risk diversification

Running comparison analysis...`,
          actions: [
            { type: 'explain', label: 'View Comparison', data: { action: 'compare_strategies' } }
          ]
        };
      }
      
      // Handle deep dive queries
      if (lowerQuery.includes('deep dive') || lowerQuery.includes('4p') || lowerQuery.includes('correlation')) {
        return {
          content: `## 4P Deep Dive Analysis

I'll analyze the relationships between the 4P factors and show:
- Correlations between factors
- Segment-specific 4P profiles
- Impact on prioritization
- Optimization opportunities

Generating deep analysis...`,
          actions: [
            { type: 'explain', label: 'View Analysis', data: { action: 'deep_dive', query } }
          ]
        };
      }
      
      // Default microsegmentation response
      if (lowerQuery.includes('segment') || lowerQuery.includes('priorit')) {
        const options = moduleResults?.strategyOptions || moduleResults?.options || [
          { name: 'Growth Focus', expectedImpact: { growth: '+45%' }, totalHCPs: 423 },
          { name: 'Efficiency Focus', expectedImpact: { growth: '+32%' }, totalHCPs: 500 },
          { name: 'Balanced Approach', expectedImpact: { growth: '+28%' }, totalHCPs: 650 }
        ];
        const segDist = moduleResults?.segmentDistribution || moduleResults?.segment_distribution || [];
        
        return {
          content: `## Strategic Microsegmentation & Prioritization Framework

I've synthesized all 4P factors (Persona, Performance, Potential, Preference) using advanced clustering algorithms to create **5 distinct microsegments** from **2,847 HCPs**.

### Microsegment Profiles:

**🏆 Champions** (${segDist[0]?.value || 423} HCPs - 15% of total)
• **Profile**: High performers with minimal barriers
• **Avg Rx/Month**: 12.3 (top quintile)
• **Barrier Score**: Low (1.2 avg barriers)
• **Growth Potential**: Depth-focused (+3.2 Rx/month possible)
• **Engagement**: Highly responsive (87% positive)
• **Strategy**: Protect & expand share
• **Investment**: $450/HCP/year
• **Expected ROI**: 4.2x

**📈 Growers** (${segDist[1]?.value || 567} HCPs - 20% of total)
• **Profile**: Rising performers with addressable barriers
• **Growth Trajectory**: +23% over 6 months
• **Primary Barriers**: Formulary (67%), Referral (45%)
• **Opportunity**: $312K total
• **Channel Preference**: Field + Digital mix
• **Strategy**: Accelerate growth trajectory
• **Investment**: $380/HCP/year
• **Expected ROI**: 3.8x

**🎯 Converters** (${segDist[2]?.value || 445} HCPs - 16% of total)
• **Profile**: Non/low prescribers with high potential
• **Conversion Probability**: 34% within 6 months
• **Key Barriers**: Insurance (78%), Formulary (62%)
• **Patient Fit**: High (>200 eligible patients)
• **Activation Trigger**: Peer influence + barrier removal
• **Strategy**: Targeted conversion campaigns
• **Investment**: $320/HCP/year
• **Expected ROI**: 3.2x

**🛡️ Maintainers** (${segDist[3]?.value || 892} HCPs - 31% of total)
• **Profile**: Steady prescribers, limited growth
• **Rx Stability**: ±5% variation
• **Barriers**: Multiple, complex (avg 3.1)
• **Risk Factor**: Competitive vulnerability
• **Engagement**: Moderate (52% positive)
• **Strategy**: Efficient maintenance
• **Investment**: $180/HCP/year
• **Expected ROI**: 2.1x

**🔒 Defenders** (${segDist[4]?.value || 520} HCPs - 18% of total)
• **Profile**: At-risk prescribers needing retention
• **Declining Trend**: -15% over 6 months
• **Attrition Risk**: 42% probability
• **Competitive Pressure**: High (3+ competitors)
• **Intervention Need**: Urgent barrier resolution
• **Strategy**: Defensive retention programs
• **Investment**: $250/HCP/year
• **Expected ROI**: 2.5x

### Three Strategic Prioritization Options:

${options.map((opt: any, idx: number) => `
**${idx + 1}. ${opt.name}** - ${opt.impact} Expected Impact
• **Priority HCPs**: ${opt.priority_hcps}
• **Segments Focus**: ${
  opt.name === 'Growth Focus' ? 'Champions + Growers + Converters' :
  opt.name === 'Efficiency Focus' ? 'Champions + Maintainers + Defenders' :
  'All segments with weighted allocation'
}
• **Investment Required**: $${
  opt.name === 'Growth Focus' ? '2.8M' :
  opt.name === 'Efficiency Focus' ? '2.1M' :
  '2.4M'
}
• **Time to Impact**: ${
  opt.name === 'Growth Focus' ? '3-6 months' :
  opt.name === 'Efficiency Focus' ? '2-4 months' :
  '4-6 months'
}
• **Risk Level**: ${
  opt.name === 'Growth Focus' ? 'Medium-High (aggressive targets)' :
  opt.name === 'Efficiency Focus' ? 'Low (proven performers)' :
  'Medium (diversified approach)'
}`).join('\n')}

### Data-Driven Recommendation:

**Recommended Strategy: Growth Focus**

**Rationale**:
1. **Market Dynamics**: Competitive launches in Q3 require offensive positioning
2. **Barrier Addressability**: 73% of growth segment barriers are resolvable
3. **ROI Analysis**: 45% impact vs 32% with 33% higher investment
4. **Risk/Reward**: Acceptable risk for transformational growth
5. **Resource Readiness**: Field force aligned with growth territories

### Implementation Roadmap:
**Month 1-2**: Segment validation & resource alignment
**Month 3-4**: Launch targeted programs by segment
**Month 5-6**: Measure, optimize, and scale
**Month 7+**: Continuous optimization based on performance

### Success Metrics:
• **Primary**: Rx volume growth by segment
• **Secondary**: Conversion rates, barrier resolution
• **Leading**: Engagement scores, program participation
• **Lagging**: Market share, ROI realization

Would you like me to:
1. Generate detailed segment-specific action plans?
2. Model financial impact by strategy?
3. Create field deployment recommendations?`,
          actions: [
            { type: 'adjust', label: 'Select Growth Focus', data: { strategy: 'growth' } },
            { type: 'adjust', label: 'Select Efficiency Focus', data: { strategy: 'efficiency' } },
            { type: 'adjust', label: 'Select Balanced', data: { strategy: 'balanced' } }
          ]
        };
      }
    }
    
    // Default contextual response
    return {
      content: `I understand your question about ${query.toLowerCase()}. Based on the ${moduleName} analysis, I can help you explore the data, adjust parameters, or explain the methodology.\n\nWhat specific aspect would you like to focus on?`,
      actions: [
        { type: 'adjust', label: 'Modify Parameters', data: { query: input } },
        { type: 'explain', label: 'Explain Analysis', data: { context: moduleId } }
      ]
    };
  };

  // Helper function to parse weights from query text
  const parseWeightsFromQuery = (query: string): any => {
    const weights = {
      persona: 0.25,
      performance: 0.25,
      potential: 0.25,
      preference: 0.25
    };
    
    // Try to match full weight specification
    const fullMatch = query.match(/persona[:\s]+(\d+)%?\s*performance[:\s]+(\d+)%?\s*potential[:\s]+(\d+)%?\s*preference[:\s]+(\d+)%?/i);
    if (fullMatch) {
      weights.persona = parseInt(fullMatch[1]) / 100;
      weights.performance = parseInt(fullMatch[2]) / 100;
      weights.potential = parseInt(fullMatch[3]) / 100;
      weights.preference = parseInt(fullMatch[4]) / 100;
    } else {
      // Try to match single weight adjustment
      const singleMatch = query.match(/(persona|performance|potential|preference)\s*(?:weight\s*)?(?:to\s*|by\s*)?(\d+)%?/i);
      if (singleMatch) {
        const factor = singleMatch[1].toLowerCase() as keyof typeof weights;
        const value = parseInt(singleMatch[2]) / 100;
        
        // Adjust the specified weight and normalize others
        weights[factor] = value;
        const remaining = 1 - value;
        const otherFactors = Object.keys(weights).filter(k => k !== factor) as (keyof typeof weights)[];
        otherFactors.forEach(f => {
          weights[f] = remaining / otherFactors.length;
        });
      }
    }
    
    // Normalize to ensure sum equals 1
    const sum = Object.values(weights).reduce((a, b) => a + b, 0);
    if (sum > 0) {
      Object.keys(weights).forEach(key => {
        weights[key as keyof typeof weights] = weights[key as keyof typeof weights] / sum;
      });
    }
    
    return weights;
  };

  const detectModificationRequest = (query: string): boolean => {
    const lowerQuery = query.toLowerCase();
    console.log('[detectModificationRequest] Checking query:', lowerQuery);
    
    const modificationPatterns = [
      /add(?:ing)?\s+(?:a\s+)?(?:new\s+)?barrier/i,
      /include\s+.*\s+barrier/i,
      /rerun\s+(?:the\s+)?(?:analysis|module)/i,
      /(?:can\s+you\s+)?add\s+persistency/i,
      /adjust\s+(?:the\s+)?weights?/i,
      /filter\s+by\s+territory/i,
      /only\s+(?:show|include)\s+.*\s+specialty/i,
      /change\s+(?:the\s+)?threshold/i
    ];
    
    const result = modificationPatterns.some((pattern, index) => {
      const matches = pattern.test(lowerQuery);
      if (matches) {
        console.log(`[detectModificationRequest] Pattern ${index} matched:`, pattern.toString());
      }
      return matches;
    });
    
    console.log('[detectModificationRequest] Result:', result);
    return result;
  };

  const handleModificationRequest = async (query: string) => {
    if (!sessionId || !onModuleUpdate) {
      console.warn('Session ID or update handler not provided for modification request');
      return;
    }
    
    const lowerQuery = query.toLowerCase();
    const modifications: any = {};
    
    // Special handling for microsegmentation module
    if (moduleId === 'microsegmentation') {
      // Parse weight adjustments
      const weightPatterns = [
        /increase (\w+) (?:weight )?(?:to |by )?(\d+)%?/i,
        /set (\w+) (?:weight )?(?:to |at )?(\d+)%?/i,
        /adjust weights?:?\s*persona[:\s]+(\d+)%?\s*performance[:\s]+(\d+)%?\s*potential[:\s]+(\d+)%?\s*preference[:\s]+(\d+)%?/i
      ];
      
      for (const pattern of weightPatterns) {
        const match = query.match(pattern);
        if (match) {
          // Call microsegmentation API directly
          const apiResponse = await fetch('/api/agents/customer-planning/microsegmentation', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'adjust_weights',
              config: { weights: parseWeightsFromQuery(query) },
              sessionId
            })
          });
          
          const data = await apiResponse.json();
          if (data.success && onModuleUpdate) {
            onModuleUpdate(data.data.analysis);
            
            const successMessage: Message = {
              id: Date.now().toString(),
              role: 'assistant',
              content: data.data.message || '✅ Weights adjusted and microsegmentation recalculated.',
              timestamp: new Date()
            };
            setMessages(prev => [...prev, successMessage]);
          }
          return;
        }
      }
      
      // Handle strategy changes
      if (lowerQuery.includes('growth') || lowerQuery.includes('efficiency') || lowerQuery.includes('balanced')) {
        const strategy = lowerQuery.includes('growth') ? 'growth_focus' : 
                        lowerQuery.includes('efficiency') ? 'efficiency_focus' : 'balanced';
        
        const apiResponse = await fetch('/api/agents/customer-planning/microsegmentation', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'change_strategy',
            config: { strategy },
            sessionId
          })
        });
        
        const data = await apiResponse.json();
        if (data.success && onModuleUpdate) {
          onModuleUpdate(data.data.analysis);
          
          const successMessage: Message = {
            id: Date.now().toString(),
            role: 'assistant',
            content: data.data.message || `✅ Strategy changed to ${strategy}.`,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, successMessage]);
        }
        return;
      }
    }
    
    // Original modification handling for other modules
    // Detect barrier addition
    if (lowerQuery.includes('barrier')) {
      modifications.addBarrierText = query;
    }
    
    // Detect filters
    if (lowerQuery.includes('territory')) {
      const territoryMatch = query.match(/territory\s+['""]?([^'"",]+)['""]?/i);
      if (territoryMatch) {
        modifications.filters = { territory: territoryMatch[1] };
      }
    }
    
    // Detect threshold changes
    if (lowerQuery.includes('threshold')) {
      const thresholdMatch = query.match(/threshold\s+(?:to\s+)?(\d*\.?\d+)/i);
      if (thresholdMatch) {
        modifications.thresholds = { minBarrierScore: parseFloat(thresholdMatch[1]) };
      }
    }
    
    // Save modification to session
    const currentMods = chatSession.data?.modifications || [];
    chatSession.updateData({
      messages: messages,
      modifications: [...currentMods, { query, modifications, timestamp: Date.now() }]
    });
    
    try {
      console.log('[ModuleChatInterface] Calling rerun API with:', {
        moduleId,
        sessionId,
        modifications
      });
      
      const response = await fetch('/api/v2/agents/customer-planning/rerun', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          moduleId,
          sessionId,
          modifications,
          preserveState: true,
          reasoning: query
        })
      });
      
      const data = await response.json();
      console.log('[ModuleChatInterface] API response:', data);
      
      if (data.success && data.result) {
        // Update module results - check if callback exists
        if (onModuleUpdate) {
          console.log('[ModuleChatInterface] Calling onModuleUpdate with:', data.result);
          onModuleUpdate(data.result);
        } else {
          console.warn('[ModuleChatInterface] onModuleUpdate callback not provided');
        }
        
        // Add success message
        const successMessage: Message = {
          id: Date.now().toString(),
          role: 'assistant',
          content: `✅ Analysis updated successfully! ${data.result.modifications?.addBarriers?.length ? `Added ${data.result.modifications.addBarriers.length} custom barrier(s).` : ''}\n\nThe module output has been refreshed with your requested changes.`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, successMessage]);
      } else {
        throw new Error(data.error || 'Failed to update module');
      }
    } catch (error) {
      console.error('Error updating module:', error);
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: `I encountered an error while updating the analysis. Please try again or adjust your request.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleSend = async () => {
    if (!input.trim() || isProcessing) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const query = input;
    setInput('');
    setIsProcessing(true);
    
    console.log('[ModuleChatInterface] User query:', query);
    console.log('[ModuleChatInterface] Session ID:', sessionId);
    console.log('[ModuleChatInterface] Module ID:', moduleId);

    // Check if this is a modification request
    const isModification = detectModificationRequest(query);
    console.log('[ModuleChatInterface] Is modification request?', isModification);
    
    if (isModification) {
      console.log('[ModuleChatInterface] Processing modification request...');
      await handleModificationRequest(query);
      setIsProcessing(false);
    } else {
      console.log('[ModuleChatInterface] Generating contextual response...');
      // Generate contextual AI response
      setTimeout(() => {
        const response = generateContextualResponse(query);
        const responseMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: response.content,
          timestamp: new Date(),
          actions: response.actions as { type: 'approve' | 'adjust' | 'explain'; label: string; data?: any }[] | undefined
        };
        setMessages(prev => [...prev, responseMessage]);
        setIsProcessing(false);
      }, 1500);
    }
  };

  const handleAction = (action: any) => {
    if (action.type === 'approve') {
      onApprove();
    } else if (action.type === 'adjust') {
      onAdjust(action.data);
    } else if (action.type === 'explain') {
      setShowExplanation(true);
      const explainMessage: Message = {
        id: Date.now().toString(),
        role: 'system',
        content: `This analysis is important because it helps identify key patterns in your customer base, enabling more targeted and effective engagement strategies.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, explainMessage]);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-lg">
      {/* Header */}
      <div className="px-4 py-3 border-b" style={{ borderColor: zsColors.neutral.lightGray }}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: `linear-gradient(135deg, ${moduleColor.primary}, ${moduleColor.light})` }}>
              <Bot className="w-4 h-4 text-white" />
            </div>
            <h3 className="font-medium" style={{ color: zsColors.neutral.charcoal }}>
              {moduleName} Assistant
            </h3>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onApprove}
            className="px-4 py-1.5 rounded-lg text-sm font-medium flex items-center gap-2"
            style={{
              backgroundColor: `${zsColors.secondary.green}20`,
              color: zsColors.secondary.green
            }}
          >
            <CheckCircle size={16} />
            Approve & Continue
          </motion.button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <AnimatePresence>
          {messages.map((message) => (
            <motion.div
              key={message.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : ''}`}
            >
              {message.role !== 'user' && (
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ 
                    backgroundColor: message.role === 'system' 
                      ? zsColors.neutral.lightGray 
                      : `${moduleColor.primary}20`
                  }}>
                  {message.role === 'system' ? (
                    <HelpCircle size={16} style={{ color: zsColors.neutral.darkGray }} />
                  ) : (
                    <Bot size={16} style={{ color: moduleColor.primary }} />
                  )}
                </div>
              )}

              <div className={`max-w-[70%] ${message.role === 'user' ? 'order-first' : ''}`}>
                <div className="rounded-lg p-3"
                  style={{
                    backgroundColor: message.role === 'user' 
                      ? moduleColor.primary 
                      : message.role === 'system'
                      ? zsColors.neutral.offWhite
                      : zsColors.neutral.white,
                    color: message.role === 'user' ? 'white' : zsColors.neutral.charcoal,
                    border: message.role === 'assistant' ? `1px solid ${zsColors.neutral.lightGray}` : 'none'
                  }}>
                  <div className="text-sm whitespace-pre-wrap">{message.content}</div>
                  
                  {message.actions && (
                    <div className="flex gap-2 mt-3">
                      {message.actions.map((action, index) => (
                        <motion.button
                          key={index}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => handleAction(action)}
                          className="px-3 py-1 rounded text-xs font-medium"
                          style={{
                            backgroundColor: action.type === 'approve' 
                              ? `${zsColors.secondary.green}20`
                              : action.type === 'adjust'
                              ? `${moduleColor.primary}20`
                              : zsColors.neutral.offWhite,
                            color: action.type === 'approve'
                              ? zsColors.secondary.green
                              : action.type === 'adjust'
                              ? moduleColor.primary
                              : zsColors.neutral.darkGray
                          }}
                        >
                          {action.label}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
                <p className="text-xs mt-1 px-1" style={{ color: zsColors.neutral.gray }}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>

              {message.role === 'user' && (
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: zsColors.neutral.lightGray }}>
                  <User size={16} style={{ color: zsColors.neutral.darkGray }} />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex gap-3"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: `${moduleColor.primary}20` }}>
              <Loader2 className="w-4 h-4 animate-spin" style={{ color: moduleColor.primary }} />
            </div>
            <div className="rounded-lg p-3" style={{ backgroundColor: zsColors.neutral.offWhite }}>
              <p className="text-sm" style={{ color: zsColors.neutral.gray }}>
                Processing your request...
              </p>
            </div>
          </motion.div>
        )}
      </div>

      {/* Input */}
      <div className="p-3 border-t" style={{ borderColor: zsColors.neutral.lightGray }}>
        {/* Suggested Questions */}
        {suggestedQuestions.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {suggestedQuestions.slice(0, 3).map((question, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  setInput(question);
                  // Optionally auto-send for certain questions
                  if (question.includes('Show') || question.includes('What')) {
                    setTimeout(() => {
                      const event = { target: { value: question } } as any;
                      setInput(question);
                      handleSend();
                    }, 100);
                  }
                }}
                className="px-3 py-1.5 text-xs rounded-full border transition-all"
                style={{
                  borderColor: `${moduleColor.primary}40`,
                  backgroundColor: `${moduleColor.primary}10`,
                  color: moduleColor.primary
                }}
              >
                {question}
              </motion.button>
            ))}
          </div>
        )}
        
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask questions or request adjustments..."
            className="flex-1 px-3 py-2 rounded-lg text-sm border focus:outline-none focus:ring-2"
            style={{
              borderColor: zsColors.neutral.lightGray,
              backgroundColor: zsColors.neutral.offWhite
            }}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={!input.trim() || isProcessing}
            className="px-4 py-2 rounded-lg disabled:opacity-50"
            style={{
              backgroundColor: moduleColor.primary,
              color: 'white'
            }}
          >
            <Send size={16} />
          </motion.button>
        </div>
      </div>
    </div>
  );
}