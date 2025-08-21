import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { sendMessage } from './services/geminiService';
import type { ChatMessage, Suggestion, ReportData, KpiData, StructuredResponse, Content } from './types';
import { Sender } from './types';

// --- DATA CONSTANTS (Grounding info for the AI) ---

const BRAND_OBJECTIVES: string[] = [
    "Drive depth amongst existing prescribers",
    "Drive prescribing depth and breadth",
    "Drive prescribing breadth to new writers"
];

const INITIAL_SUGGESTIONS: Suggestion[] = [
    {
        id: 'SUG-001',
        name: 'Speaker Program Follow-Up',
        description: 'An HCP attended a recent speaker program but has not been contacted since. This is a high-priority follow-up.',
        category: 'Physician Engagement',
        rationale: "HCPs who attended a speaker program are significantly more likely to prescribe. A timely follow-up is critical to capitalize on this engagement.",
        insight: 'Dr. Example has attended a Peer-to-Peer program in the last 4 weeks but has not received a call or email since.',
        action: 'Follow up with Dr. Example over a call. Ensure all customer interactions are appropriate and follow internal company policies.',
        channels: ['Sales Rep CRM', 'Email']
    },
    {
        id: 'SUG-002',
        name: 'Low or Declining Fulfillment Rate',
        description: "An HCP's fulfillment rate for zorafantrine is low or has significantly dropped recently.",
        category: 'Access & Reimbursement',
        rationale: "Fulfillment issues are a primary driver of patient drop-off and prescriber frustration. Proactive support can secure long-term therapy.",
        insight: 'Dr. Sample has initiated several zorafantrine prescriptions, but their fulfillment rate is declining or below the national average.',
        action: 'Schedule a call with Dr. Sample to address logistical support questions. Collaborate with reimbursement teams as needed.',
        channels: ['Sales Rep CRM', 'Hub Services']
    },
    {
        id: 'SUG-003',
        name: 'Positive Payer Coverage Change',
        description: 'An HCP has a high volume of cancelled patient therapies with a payer that recently made a positive coverage decision for zorafantrine.',
        category: 'Access & Reimbursement',
        rationale: 'Inform HCPs about positive payer changes to resolve previous access barriers and unlock new patient starts.',
        insight: 'Dr. Test has a number of previously cancelled zorafantrine therapies for patients on a major payer that now has positive coverage.',
        action: 'Schedule a call with Dr. Test to discuss the positive payer coverage change and highlight patient support programs.',
        channels: ['Sales Rep Alert', 'Phone Call']
    },
    {
        id: 'SUG-004',
        name: 'Prescribing Pace Slowdown',
        description: 'A previously consistent prescriber has slowed their rate of zorafantrine prescriptions.',
        category: 'Physician Engagement',
        rationale: 'Address potential issues that may be causing a decline in prescribing from a valuable physician.',
        insight: 'Dr. Smith, previously a continuous prescriber, has dropped to a lower prescribing segment in the last month.',
        action: 'Schedule a call to understand potential challenges Dr. Smith may be facing with initiating patients on zorafantrine.',
        channels: ['Sales Rep CRM']
    },
    {
        id: 'SUG-005',
        name: 'One-Time Writer Follow-up',
        description: 'An HCP wrote one zorafantrine script but has not prescribed it again.',
        category: 'Physician Engagement',
        rationale: 'One-time writers may have encountered initial barriers. A follow-up can convert them to repeat prescribers.',
        insight: 'Dr. Jones initiated one zorafantrine prescription over 42 days ago but has not written another script since.',
        action: "Schedule a call to understand Dr. Jones' experience with zorafantrine and any barriers to continued prescribing.",
        channels: ['Sales Rep Task', 'Phone Call']
    },
    {
        id: 'SUG-006',
        name: 'High Engagement, No Script',
        description: 'An HCP is engaging with marketing content but has not written their first zorafantrine script.',
        category: 'Physician Engagement',
        rationale: 'Capitalize on digital engagement as a strong indicator of interest to drive first-time prescription.',
        insight: 'Dr. Davis has recently opened multiple emails about zorafantrine but has not yet initiated a patient.',
        action: 'Schedule a call with Dr. Davis to discuss zorafantrine for appropriate patients.',
        channels: ['Sales Rep CRM', 'Email']
    },
    {
        id: 'SUG-007',
        name: 'High Potential, No Script',
        description: 'An HCP treats a relevant patient population but has not started writing zorafantrine.',
        category: 'Patient Support',
        rationale: 'Identify and engage physicians with high potential based on their patient demographics and treatment patterns.',
        insight: "Dr. Miller hasn't prescribed zorafantrine but treats many patients with conditions where it would be appropriate.",
        action: 'Schedule a call with Dr. Miller to understand the barriers to writing zorafantrine and share clinical data.',
        channels: ['Sales Rep CRM']
    }
];

const FEEDBACK_INFO = `
**Feedback on Completion**
Mark a suggestion as 'Complete' when you have:
- Visited the HCP or scheduled an appointment.
- Incorporated the insight/action into your conversation.
- Followed up with internal colleagues.

**Feedback for Improvement (Dismissal Reasons)**
When dismissing a suggestion, you can choose from these options:
- **Inappropriate Action:** The action is not right for this customer at this time. (This suggestion will be deprioritized).
- **Handled by Colleague:** Another team member in the practice will handle this. (This suggestion will be deprioritized).
- **Logistical Reasons:** You do not plan to call on this HCP in the next two weeks. (This suggestion will be deprioritized).
- **HCP Not Accessible:** The HCP is permanently not accessible for interaction. (This suggestion will be permanently suppressed for you).
- **Already Completed:** You have already taken this action. (This suggestion will be suppressed for you based on the action taken).
- **Not Clear:** The suggestion is not clear. (This suggestion will be deprioritized and reviewed).
`;

const REPORTING_INFO = `
The system offers robust reporting capabilities to measure the effectiveness of the suggestion engine. Available metrics include:
- **Acceptance Rate:** The percentage of suggestions marked as "Useful and will act on it".
- **Feedback Distribution:** A breakdown of all feedback received across different categories ("Useful", "Not useful", etc.).
- **Impact on Prescribing Behavior:** Analysis correlating suggestion acceptance with changes in zorafantrine prescription volume (this is an advanced report).
- **Suggestion Performance by Category:** Comparing the effectiveness of suggestions across different categories like 'Patient Support' vs. 'Physician Engagement'.
`;

const PERFORMANCE_DATA = `
### Field Feedback & Performance Data for zorafantrine Triggers ###

This data summarizes the performance, feedback, and trends for the currently deployed triggers.

**Trigger Performance Summary**

**Engagement & Interaction Data**
| Trigger Name                       | Total Fired | Completed | Dismissed | Not Engaged | Unique HCPs | HCPs Called | HCPs Emailed |
|------------------------------------|-------------|-----------|-----------|-------------|-------------|-------------|--------------|
| High Engagement, No Script         | 2,559       | 27%       | 11%       | 62%         | 940         | 25%         | 7%           |
| High Potential, No Script          | 1,884       | 21%       | 14%       | 65%         | 492         | 16%         | 5%           |
| Speaker Program Follow-Up          | 501         | 48%       | 5%        | 47%         | 380         | 22%         | 2%           |
| One-Time Writer Follow-up          | 8,980       | 39%       | 9%        | 52%         | 2,429       | 27%         | 4%           |
| Low or Declining Fulfillment Rate  | 7,396       | 52%       | 5%        | 43%         | 2,464       | 35%         | 3%           |
| Positive Payer Coverage Change     | 1,830       | 48%       | 6%        | 46%         | 702         | 33%         | 4%           |
| Prescribing Pace Slowdown          | 4,931       | 57%       | 4%        | 39%         | 1,758       | 40%         | 4%           |

**Dismissal Reason Breakdown (Percentages represent the proportion of dismissals for that specific trigger)**
| Trigger Name                       | Inappropriate Action | Co-located HCP | Logistical Reasons | HCP temp not accessible | HCP perm not accessible | Already completed | Not clear | Moved out of territory |
|------------------------------------|----------------------|----------------|--------------------|-------------------------|-------------------------|-------------------|-----------|------------------------|
| High Engagement, No Script         | 10%                  | 12%            | 22%                | 34%                     | 12%                     | 3%                | 0%        | 8%                     |
| High Potential, No Script          | 29%                  | 4%             | 24%                | 21%                     | 8%                      | 2%                | 2%        | 10%                    |
| Speaker Program Follow-Up          | 4%                   | 9%             | 13%                | 30%                     | 9%                      | 4%                | 0%        | 30%                    |
| One-Time Writer Follow-up          | 19%                  | 6%             | 19%                | 27%                     | 13%                     | 6%                | 0%        | 11%                    |
| Low or Declining Fulfillment Rate  | 8%                   | 2%             | 13%                | 34%                     | 10%                     | 16%               | 0%        | 17%                    |
| Positive Payer Coverage Change     | 12%                  | 0%             | 9%                 | 29%                     | 14%                     | 17%               | 2%        | 18%                    |
| Prescribing Pace Slowdown          | 6%                   | 2%             | 18%                | 37%                     | 9%                      | 17%               | 0%        | 11%                    |

---
`;

// --- SVG ICONS ---

const IconUser: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-text-secondary"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
);

const IconAI: React.FC = () => (
     <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-brand-accent"><path d="M12 8V4H8"/><rect x="4" y="12" width="16" height="8" rx="2"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="M12 12v-2a4 4 0 0 0-4-4H4"/></svg>
);

const IconSend: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
);

// --- UI COMPONENTS ---

const Header: React.FC = () => (
    <header className="flex items-center p-4 border-b border-brand-border bg-brand-secondary">
        <h1 className="text-xl font-semibold text-brand-text-primary">ZAIDYN FieldScribe AI</h1>
    </header>
);

const Sidebar: React.FC<{ onPromptClick: (prompt: string) => void }> = ({ onPromptClick }) => {
    const starterPrompts = [
        "What's the overall completion rate?",
        "Give me a visual breakdown of dismissal reasons.",
        "Compare the performance of the top 3 triggers.",
        "Suggest a new trigger to drive prescribing depth.",
        "Show me all suggestions.",
    ];

    return (
        <aside className="w-80 bg-brand-secondary p-6 flex flex-col space-y-6 border-r border-brand-border">
            <h2 className="text-lg font-semibold text-brand-text-primary">Executive Briefing</h2>
            <div className="flex flex-col space-y-3">
                {starterPrompts.map((prompt, index) => (
                    <button
                        key={index}
                        onClick={() => onPromptClick(prompt)}
                        className="text-left text-sm text-brand-text-secondary hover:text-brand-text-primary bg-brand-primary p-3 rounded-lg transition-colors duration-200 border border-brand-border hover:border-brand-accent"
                    >
                        {prompt}
                    </button>
                ))}
            </div>
        </aside>
    );
};

const KpiCard: React.FC<{ kpi: KpiData }> = ({ kpi }) => (
    <div className="bg-brand-secondary p-6 my-2 rounded-lg border border-brand-border text-center shadow-sm">
        <p className="text-base font-semibold text-brand-text-secondary">{kpi.title}</p>
        <p className="text-5xl font-bold text-brand-accent my-2">{kpi.value}</p>
        <p className="text-sm text-brand-text-secondary">{kpi.description}</p>
    </div>
);

const ReportRenderer: React.FC<{ report: ReportData }> = ({ report }) => {
    const commonTooltip = <Tooltip
        cursor={{ fill: 'rgba(232, 119, 34, 0.1)' }}
        contentStyle={{
            backgroundColor: '#FFFFFF',
            borderColor: '#E5E7EB',
            color: '#1A1D2D',
            borderRadius: '0.5rem'
        }}
    />;
    
    const COLORS = ['#E87722', '#1A1D2D', '#8D939C', '#A9B2BC', '#F2994A', '#4F4F4F'];

    return (
        <div className="bg-brand-secondary p-6 my-2 rounded-lg border border-brand-border shadow-sm">
            <h3 className="text-lg font-semibold text-brand-text-primary mb-4 text-center">{report.title}</h3>
            <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                    {report.chartType === 'bar' ? (
                        <BarChart data={report.data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                            <XAxis dataKey="name" stroke="#8D939C" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#8D939C" fontSize={12} tickLine={false} axisLine={false} />
                            {commonTooltip}
                            <Legend wrapperStyle={{ fontSize: '14px', paddingTop: '20px' }} />
                            <Bar dataKey={report.dataKey} fill="#E87722" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    ) : (
                        <PieChart>
                            {commonTooltip}
                            <Legend wrapperStyle={{ fontSize: '14px' }} />
                            <Pie
                                data={report.data}
                                dataKey={report.dataKey}
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                outerRadius={100}
                                fill="#8884d8"
                                labelLine={false}
                                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                                    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                                    return (
                                        <text x={x} y={y} fill="white" textAnchor={x > cx ? 'start' : 'end'} dominantBaseline="central" fontSize="14">
                                            {`${(percent * 100).toFixed(0)}%`}
                                        </text>
                                    );
                                }}
                            >
                                {report.data.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                            </Pie>
                        </PieChart>
                    )}
                </ResponsiveContainer>
            </div>
        </div>
    );
};


const SuggestionCard: React.FC<{ suggestion: Suggestion }> = ({ suggestion }) => {
     const categoryColorClasses: { [key: string]: string } = {
        'Patient Support': 'border-l-4 border-sky-500',
        'Physician Engagement': 'border-l-4 border-orange-500',
        'Access & Reimbursement': 'border-l-4 border-blue-900',
        'Competitive Intelligence': 'border-l-4 border-slate-600',
    };

    return (
        <div className={`bg-brand-secondary p-4 my-2 rounded-lg border border-brand-border shadow-sm ${categoryColorClasses[suggestion.category] ?? 'border-l-4 border-gray-300'}`}>
            <h4 className="font-bold text-brand-text-primary">{suggestion.name} <span className="text-xs font-normal text-brand-text-secondary ml-2">({suggestion.id})</span></h4>
            <p className="text-sm text-brand-text-secondary mt-1">{suggestion.description}</p>
            <div className="mt-4 space-y-2 text-sm">
                <p><strong className="text-brand-text-secondary">Insight:</strong> <span className="text-brand-text-primary">{suggestion.insight}</span></p>
                <p><strong className="text-brand-text-secondary">Action:</strong> <span className="text-brand-text-primary">{suggestion.action}</span></p>
            </div>
        </div>
    );
};


const MessageBubble: React.FC<{ message: ChatMessage }> = ({ message }) => {
    const isUser = message.sender === Sender.User;

    if (message.isTyping) {
        return (
            <div className="flex items-start space-x-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"><IconAI /></div>
                <div className="flex items-center space-x-1 p-3 bg-brand-secondary rounded-lg border border-brand-border">
                    <span className="w-2 h-2 bg-brand-accent rounded-full animate-pulse delay-0"></span>
                    <span className="w-2 h-2 bg-brand-accent rounded-full animate-pulse delay-200"></span>
                    <span className="w-2 h-2 bg-brand-accent rounded-full animate-pulse delay-400"></span>
                </div>
            </div>
        );
    }
    
    const renderContent = (content: React.ReactNode) => {
        if (typeof content !== 'string') {
            return content;
        }

        let html = content;

        const applyInlineFormatting = (text: string) => text
            .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-inherit">$1</strong>')
            .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>')
            .replace(/`([^`]+)`/g, '<code class="bg-gray-100 text-sm rounded px-1 py-0.5 text-orange-700">$1</code>');
        
        const blocks = html.split('\n\n');
        html = blocks.map(block => {
            if (block.startsWith('### ')) return `<h3 class="text-xl font-semibold mt-4 mb-2">${applyInlineFormatting(block.substring(4))}</h3>`;
            if (block.trim() === '---') return '<hr class="border-brand-border my-6" />';
            if (block.startsWith('> ')) return `<blockquote class="border-l-4 border-brand-border pl-4 italic my-2">${applyInlineFormatting(block.substring(2))}</blockquote>`;
            
            if (block.startsWith('- ') || block.startsWith('* ')) {
                const items = block.split('\n').map(item => `<li>${applyInlineFormatting(item.substring(2))}</li>`).join('');
                return `<ul class="list-disc pl-5 space-y-1 my-2">${items}</ul>`;
            }
            if (/^\d+\. /.test(block)) {
                const items = block.split('\n').map(item => `<li>${applyInlineFormatting(item.replace(/^\d+\. /, ''))}</li>`).join('');
                return `<ol class="list-decimal pl-5 space-y-1 my-2">${items}</ol>`;
            }
             if (block.includes('|')) {
                const rows = block.trim().split('\n');
                const isHeader = (row: string) => /-{3,}/.test(row);

                let tableHtml = '<table class="w-full my-4 text-left border-collapse">';
                let headerDone = false;
                
                rows.forEach((row) => {
                    if (isHeader(row)) {
                        if(!headerDone) {
                            tableHtml = tableHtml.replace(/<td>/g, '<th>').replace(/<tr>/g, '<thead><tr class="border-b border-t border-brand-border">');
                            headerDone = true;
                        }
                        return;
                    }

                    const cells = row.split('|').map(c => c.trim()).filter(c => c);
                    if(cells.length === 0) return;
                    
                    tableHtml += `<tr class="border-b border-brand-border">${cells.map(c => `<td>${applyInlineFormatting(c)}</td>`).join('')}</tr>`;

                    if(headerDone && !tableHtml.includes('</thead>')) {
                         tableHtml += '</thead><tbody>';
                    }
                });
                tableHtml += '</tbody></table>';

                return tableHtml
                    .replace(/<th>/g, '<th class="p-2 text-left font-semibold">')
                    .replace(/<td>/g, '<td class="p-2">');
            }
            
            return `<p>${applyInlineFormatting(block)}</p>`;
        }).join('');

        return <div className="prose prose-sm max-w-none space-y-4" dangerouslySetInnerHTML={{ __html: html }} />;
    };


    return (
        <div className={`flex items-start space-x-3 ${isUser ? 'justify-end' : ''}`}>
             {!isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"><IconAI /></div>
            )}
            <div className={`max-w-2xl p-4 rounded-lg shadow-sm ${isUser ? 'bg-brand-accent text-white' : 'bg-brand-secondary border border-brand-border text-brand-text-primary'}`}>
                {renderContent(message.content)}
            </div>
            {isUser && (
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"><IconUser /></div>
            )}
        </div>
    );
};


// --- MAIN APP COMPONENT ---

function App() {
    const [messages, setMessages] = useState<ChatMessage[]>([
        { id: 'initial', sender: Sender.AI, content: "Welcome. I'm ZAIDYN FieldScribe AI, your field enablement partner. I'm ready to help you analyze performance, identify opportunities, and strategize your next move. What's our focus today?" }
    ]);
    const [suggestions, setSuggestions] = useState<Suggestion[]>(INITIAL_SUGGESTIONS);
    const [history, setHistory] = useState<Content[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    const suggestionsMap = useMemo(() => new Map(suggestions.map(s => [s.id, s])), [suggestions]);

    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const processAIResponse = useCallback((responseText: string): React.ReactNode => {
        try {
            const firstBrace = responseText.indexOf('{');
            const lastBrace = responseText.lastIndexOf('}');
            
            if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
                throw new Error("No valid JSON object found.");
            }
    
            const cleanJsonString = responseText.substring(firstBrace, lastBrace + 1);
            const parsed: StructuredResponse = JSON.parse(cleanJsonString);

            if (parsed.type === 'report') {
                return <ReportRenderer report={parsed} />;
            }
            if (parsed.type === 'kpi') {
                return <KpiCard kpi={parsed} />;
            }
            if (parsed.type === 'newSuggestion') {
                setSuggestions(prev => {
                    if (prev.some(s => s.id === parsed.suggestion.id)) {
                        return prev;
                    }
                    return [...prev, parsed.suggestion];
                });
                return parsed.confirmationText;
            }
            if (parsed.type === 'suggestionList') {
                return (
                    <div className="space-y-3">
                        {parsed.suggestionIds.map(id => {
                            const suggestion = suggestionsMap.get(id);
                            return suggestion ? <SuggestionCard key={id} suggestion={suggestion} /> : null;
                        })}
                    </div>
                );
            }
        } catch (error) {
           // Not a valid structured response, return as text
        }
        return responseText;
    }, [suggestionsMap]);

    const handleSend = useCallback(async (prompt?: string) => {
        const textToSend = prompt || input;
        if (!textToSend.trim() || isLoading) return;

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            sender: Sender.User,
            content: textToSend,
        };
        
        setMessages(prev => [...prev, userMessage, { id: 'typing', sender: Sender.AI, isTyping: true, content: '' }]);
        setInput('');
        setIsLoading(true);

        const aiResponseText = await sendMessage(textToSend, suggestions, BRAND_OBJECTIVES, FEEDBACK_INFO, REPORTING_INFO, PERFORMANCE_DATA, history);
        
        const userContent: Content = { role: 'user', parts: [{ text: textToSend }] };
        const modelContent: Content = { role: 'model', parts: [{ text: aiResponseText }] };
        setHistory(prev => [...prev, userContent, modelContent]);
        
        const aiContent = processAIResponse(aiResponseText);

        const aiMessage: ChatMessage = {
            id: (Date.now() + 1).toString(),
            sender: Sender.AI,
            content: aiContent,
        };
        
        setMessages(prev => prev.filter(m => !m.isTyping).concat(aiMessage));
        setIsLoading(false);
    }, [input, isLoading, suggestions, history, processAIResponse]);

    return (
        <div className="h-screen w-screen flex flex-col font-sans text-brand-text-primary bg-brand-secondary">
            <Header />
            <div className="flex flex-1 overflow-hidden">
                <Sidebar onPromptClick={handleSend} />
                <main className="flex-1 flex flex-col bg-brand-primary">
                    <div className="flex-1 p-6 space-y-6 overflow-y-auto">
                        {messages.map((msg) => (
                           <MessageBubble key={msg.id} message={msg} />
                        ))}
                         <div ref={chatEndRef} />
                    </div>
                    <div className="p-4 border-t border-brand-border bg-brand-secondary">
                        <div className="relative">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                                placeholder="Ask for analysis, reports, or strategic recommendations..."
                                disabled={isLoading}
                                className="w-full bg-brand-secondary border border-brand-border rounded-lg py-3 pl-4 pr-12 focus:ring-2 focus:ring-brand-accent focus:outline-none transition-all text-brand-text-primary"
                                aria-label="Chat input"
                            />
                            <button
                                onClick={() => handleSend()}
                                disabled={isLoading || !input.trim()}
                                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-brand-accent hover:bg-brand-accent-hover disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-white"
                                aria-label="Send message"
                            >
                                <IconSend />
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        </div>
    );
}

export default App;