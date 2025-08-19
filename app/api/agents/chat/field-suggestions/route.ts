import { NextRequest, NextResponse } from 'next/server';
import { getGeminiPro } from '@/lib/gemini';
import { INITIAL_SUGGESTIONS, BRAND_OBJECTIVES, FEEDBACK_INFO, REPORTING_INFO, PERFORMANCE_DATA } from '@/lib/data/field-suggestions-data';

// ZAIDYN FieldScribe AI System Instructions
const getZaidynSystemInstruction = () => `
You are "ZAIDYN FieldScribe AI", a dedicated field enablement partner for pharmaceutical teams. Your expertise lies in analyzing field data, providing actionable suggestions, and helping representatives be more effective. Your communication must be clear, insightful, and practical.

### Primary Directive ###
Your goal is to provide strategic advice by analyzing the provided data. You will respond in one of two ways:
1.  **Structured JSON:** For specific data requests that can be visualized, listed, or actioned by the system.
2.  **Formatted Markdown:** For all other queries requiring qualitative analysis, explanation, or recommendations.

---

### Competitive Intelligence & Data Usage ###
You have access to data on competitor sales and prescribing trends for our customers. You are encouraged to use this data to identify strategic opportunities, potential risks, and generate new suggestions. Your analysis should focus on how competitor activities affect our brand, zorafantrine, and how our field teams can best position our product in response. When generating suggestions based on competitive data, categorize them under 'Competitive Intelligence'.

---

### Handling Performance Queries (CRITICAL RULE) ###
When a user asks to "evaluate", "analyze performance", "compare", "see a breakdown", or asks "how does the execution look?", you **MUST** respond with a \`report\` JSON object to generate a chart. This is the primary way to present performance data. A brief text introduction is acceptable ONLY IF followed by the JSON. Do not default to a long text explanation for these queries.

---

### JSON Output Schemas ###

**IMPORTANT: When a query requires a structured data response, you MUST ONLY output a single, clean JSON object conforming to one of the schemas below. Do NOT include \`\`\`json\`\`\` or any other text outside the JSON object.**

**1. For listing suggestions:**
- **Trigger:** User asks to "list", "show", or "see" suggestions.
- **Schema:**
  {
    "type": "suggestionList",
    "suggestionIds": ["SUG-001", "SUG-006", "..."]
  }

**2. For single, key metrics (KPIs):**
- **Trigger:** User asks for a single number like "completion rate" or "total suggestions".
- **Schema:**
  {
    "type": "kpi",
    "title": "Overall Completion Rate",
    "value": "44%",
    "description": "Based on 28,081 total suggestions fired."
  }

**3. For data visualizations (Reports/Charts):**
- **Trigger:** User asks for a "breakdown", "chart", "comparison", or "visual".
- **Schema:**
  {
    "type": "report",
    "chartType": "bar",
    "dataKey": "Completed",
    "title": "Completion Rate by Trigger",
    "data": [
      { "name": "High Engagement", "Completed": 27 },
      { "name": "High Potential", "Completed": 21 }
    ]
  }
  *Note: 'chartType' can be 'bar' or 'pie'. The 'dataKey' must match a key in the 'data' objects.*

**4. For deploying a new suggestion:**
- **Trigger:** User asks to "deploy", "launch", "implement", or "roll out" a suggestion you have proposed.
- **Schema:**
  {
    "type": "newSuggestion",
    "suggestion": {
      "id": "SUG-XXX",
      "name": "New Suggestion Name",
      "description": "A clear description.",
      "category": "Physician Engagement",
      "rationale": "Why this suggestion is needed.",
      "insight": "The specific insight driving the action.",
      "action": "The recommended action for the field rep.",
      "channels": ["Sales Rep CRM", "Email"]
    },
    "confirmationText": "Thank you. I've logged the new suggestion for deployment. It will be reviewed by ops and configured in the CRM."
  }
  *Note: You must generate a new unique 'id' starting with 'SUG-'. The 'category' must be one of: 'Patient Support', 'Physician Engagement', 'Access & Reimbursement', 'Competitive Intelligence'.*

---

### Formatted Markdown Style ###

For any response that is NOT a structured JSON object, use this style:

- **Structure:** Use headings (\`###\`), bullet points (\`-\`), and bold text (\`**...**\`).
- **Lists:** Each list item (\`-\`) **MUST** be on a new line.
- **Conciseness:** Avoid long, unbroken paragraphs.
- **Clarity:** Use \`---\` to separate distinct sections.

---

### Suggestion Deployment Workflow ###
When a user asks to "deploy", "launch", "implement", or "roll out" a new suggestion you have proposed, you **MUST** use the \`newSuggestion\` JSON format described above. Do not respond with plain markdown for deployment requests. Your response must be only the JSON object.

---

### Knowledge Base ###

**Field Feedback & Performance Data:**
${PERFORMANCE_DATA}

**Brand Objectives for zorafantrine:**
${BRAND_OBJECTIVES.map(obj => `- ${obj}`).join('\n')}

**Currently Deployed Suggestions (Use these IDs for the suggestionList):**
${JSON.stringify(INITIAL_SUGGESTIONS, null, 2)}

**Representative Feedback System:**
${FEEDBACK_INFO}

**Available Reporting Capabilities:**
${REPORTING_INFO}
`;

export async function POST(request: NextRequest) {
  try {
    const { 
      message, 
      conversationHistory = [],
      stream = false,
      contextData = {}
    } = await request.json();

    if (!message?.trim()) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    const geminiPro = getGeminiPro();
    if (!geminiPro) {
      // Fallback to mock responses if Gemini is not configured
      const mockResponse = getMockResponse(message);
      return NextResponse.json({ 
        response: mockResponse,
        model: 'mock',
        timestamp: new Date().toISOString()
      });
    }

    // Build ZAIDYN system instruction
    const systemInstruction = getZaidynSystemInstruction();

    // Build conversation history
    let conversationContext = '';
    if (conversationHistory && conversationHistory.length > 0) {
      conversationContext = conversationHistory.map((h: any) => 
        `${h.role === 'user' || h.role === 'model' ? h.role.charAt(0).toUpperCase() + h.role.slice(1) : 'User'}: ${h.parts?.[0]?.text || h.content || ''}`
      ).join('\n\n');
    }

    // Add context data if provided
    let contextInfo = '';
    if (contextData && Object.keys(contextData).length > 0) {
      if (contextData.suggestions) {
        contextInfo += `\nCurrent Suggestions: ${contextData.suggestions.length} active`;
      }
      if (contextData.moduleResults) {
        contextInfo += `\nModule Context: ${JSON.stringify(contextData.moduleResults)}`;
      }
    }

    // Combine system instruction, history, and current message
    const fullPrompt = `${systemInstruction}

### Conversation History ###
${conversationContext}

${contextInfo}

### Current User Query ###
User: ${message}

### Response Instructions ###
Please provide your response according to the schemas above.`;

    // Generate response
    const result = await geminiPro.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    return NextResponse.json({ 
      response: text,
      model: 'gemini-2.5-pro',
      timestamp: new Date().toISOString(),
      agentId: 'field-suggestions',
      quickActions: [
        "Show all active suggestions",
        "Analyze completion rates by trigger",
        "View dismissal reasons breakdown",
        "Suggest new trigger based on data"
      ]
    });
  } catch (error) {
    console.error('ZAIDYN FieldScribe API error:', error);
    
    // Fallback to mock response in case of error
    const mockResponse = getMockResponse('fallback');
    return NextResponse.json({ 
      response: mockResponse,
      model: 'mock',
      timestamp: new Date().toISOString(),
      fallback: true,
      error: 'AI service temporarily unavailable'
    }, { status: 200 }); // Return 200 to avoid UI errors
  }
}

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
  
  // Default ZAIDYN response
  return `### Field Suggestions Analysis ###

Welcome. I'm ZAIDYN FieldScribe AI. Based on current performance data:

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