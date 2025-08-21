import type { Suggestion, Content } from '@/lib/types/field-suggestions';

// Call the API endpoint to get AI responses
export const sendMessage = async (
  message: string,
  suggestions: Suggestion[],
  brandObjectives: string[],
  feedbackInfo: string,
  reportingInfo: string,
  performanceData: string,
  history: Content[]
): Promise<string> => {
  try {
    const response = await fetch('/api/agents/field-suggestions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message,
        suggestions,
        brandObjectives,
        feedbackInfo,
        reportingInfo,
        performanceData,
        history
      }),
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.response;
  } catch (error) {
    console.error('Error calling field suggestions API:', error);
    
    // Fallback to mock responses if API fails
    return getMockResponse(message);
  }
};

// Mock response function for fallback
function getMockResponse(message: string): string {
  const lowerMessage = message.toLowerCase();
  
  if (lowerMessage.includes('completion rate') || lowerMessage.includes('overall completion')) {
    return JSON.stringify({
      type: 'kpi',
      title: 'Overall Completion Rate',
      value: '44%',
      description: 'Based on 28,081 total suggestions fired across all triggers.'
    });
  }
  
  if (lowerMessage.includes('visual breakdown') || lowerMessage.includes('dismissal reason')) {
    return JSON.stringify({
      type: 'report',
      chartType: 'pie',
      dataKey: 'value',
      title: 'Dismissal Reasons Distribution',
      data: [
        { name: 'HCP Not Accessible', value: 34 },
        { name: 'Logistical Reasons', value: 22 },
        { name: 'Inappropriate Action', value: 19 },
        { name: 'Already Completed', value: 15 },
        { name: 'Other', value: 10 }
      ]
    });
  }
  
  if (lowerMessage.includes('compare') || lowerMessage.includes('performance') || lowerMessage.includes('top 3')) {
    return JSON.stringify({
      type: 'report',
      chartType: 'bar',
      dataKey: 'Completed',
      title: 'Completion Rate by Top 3 Triggers',
      data: [
        { name: 'Prescribing Pace Slowdown', Completed: 57 },
        { name: 'Low Fulfillment Rate', Completed: 52 },
        { name: 'Speaker Follow-Up', Completed: 48 }
      ]
    });
  }
  
  if (lowerMessage.includes('show') && lowerMessage.includes('suggestion')) {
    return JSON.stringify({
      type: 'suggestionList',
      suggestionIds: ['SUG-001', 'SUG-002', 'SUG-003', 'SUG-004', 'SUG-005', 'SUG-006', 'SUG-007']
    });
  }
  
  if (lowerMessage.includes('suggest') && lowerMessage.includes('new trigger')) {
    return `### New Trigger Recommendation: Competitor Switch Risk ###

Based on recent competitive intelligence data, I recommend implementing a new trigger to identify HCPs at risk of switching to competitor products.

**Trigger Details:**
- **Name:** Competitor Engagement Alert
- **Priority:** High (Position 2)
- **Detection Logic:** HCPs who have attended 2+ competitor events in the last 60 days AND have reduced zorafantrine prescribing by >20%

**Expected Impact:**
- Estimated 350-400 HCPs would trigger monthly
- Based on similar triggers, expect 45-50% completion rate
- Could prevent 15-20% of at-risk prescribers from switching

**Configuration Recommendations:**
- Set sensitivity at 70% to balance signal vs noise
- Apply 7-day follow-up window
- Prioritize field visits over digital engagement
- Include competitive positioning materials in rep resources

Would you like me to deploy this new trigger to the system?`;
  }
  
  // Default response for general queries
  return `### Field Suggestions Analysis ###

Based on current performance data:

**Key Insights:**
- **Top Performing Trigger:** Prescribing Pace Slowdown with 57% completion rate
- **Highest Volume:** One-Time Writer Follow-up with 8,980 triggers fired
- **Best ROI:** Low Fulfillment Rate triggers showing 52% completion and high prescription recovery

**Opportunities Identified:**
- Speaker Program Follow-ups show strong 48% completion but low volume (501 total)
- Consider increasing sensitivity for high-value triggers
- Email engagement signals underutilized (only 7% HCPs contacted via email)

**Recommendations:**
- Adjust trigger sensitivities based on field capacity
- Focus on high-completion triggers during peak seasons
- Implement feedback loop improvements for dismissed suggestions

---

The field suggestion engine is performing well with an overall 44% completion rate. Continue monitoring trigger effectiveness and adjust parameters based on field feedback.`;
}