'use client';

import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { sendMessage } from '@/lib/services/field-suggestions-ai';
import type { ChatMessage, Suggestion, ReportData, KpiData, StructuredResponse, Content } from '@/lib/types/field-suggestions';
import { Sender } from '@/lib/types/field-suggestions';
import { 
  INITIAL_SUGGESTIONS, 
  BRAND_OBJECTIVES, 
  FEEDBACK_INFO, 
  REPORTING_INFO, 
  PERFORMANCE_DATA 
} from '@/lib/data/field-suggestions-data';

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
  <header className="flex items-center p-4 border-b border-gray-200 bg-white">
    <h1 className="text-xl font-semibold text-gray-900">FieldScribe AI</h1>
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
    <aside className="w-80 bg-white p-6 flex flex-col space-y-6 border-r border-gray-200">
      <h2 className="text-lg font-semibold text-gray-900">Executive Briefing</h2>
      <div className="flex flex-col space-y-3">
        {starterPrompts.map((prompt, index) => (
          <button
            key={index}
            onClick={() => onPromptClick(prompt)}
            className="text-left text-sm text-gray-600 hover:text-gray-900 bg-gray-50 p-3 rounded-lg transition-colors duration-200 border border-gray-200 hover:border-orange-500"
          >
            {prompt}
          </button>
        ))}
      </div>
    </aside>
  );
};

const KpiCard: React.FC<{ kpi: KpiData }> = ({ kpi }) => (
  <div className="bg-white p-6 my-2 rounded-lg border border-gray-200 text-center shadow-sm">
    <p className="text-base font-semibold text-gray-600">{kpi.title}</p>
    <p className="text-5xl font-bold text-orange-500 my-2">{kpi.value}</p>
    <p className="text-sm text-gray-600">{kpi.description}</p>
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
    <div className="bg-white p-6 my-2 rounded-lg border border-gray-200 shadow-sm">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 text-center">{report.title}</h3>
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
                label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
                  if (!midAngle || percent === undefined || !innerRadius || !outerRadius) return null;
                  const radius = (innerRadius as number) + ((outerRadius as number) - (innerRadius as number)) * 0.5;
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
    <div className={`bg-white p-4 my-2 rounded-lg border border-gray-200 shadow-sm ${categoryColorClasses[suggestion.category] ?? 'border-l-4 border-gray-300'}`}>
      <h4 className="font-bold text-gray-900">{suggestion.name} <span className="text-xs font-normal text-gray-600 ml-2">({suggestion.id})</span></h4>
      <p className="text-sm text-gray-600 mt-1">{suggestion.description}</p>
      <div className="mt-4 space-y-2 text-sm">
        <p><strong className="text-gray-600">Insight:</strong> <span className="text-gray-900">{suggestion.insight}</span></p>
        <p><strong className="text-gray-600">Action:</strong> <span className="text-gray-900">{suggestion.action}</span></p>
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
        <div className="flex items-center space-x-1 p-3 bg-white rounded-lg border border-gray-200">
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '0ms' }}></span>
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '200ms' }}></span>
          <span className="w-2 h-2 bg-orange-500 rounded-full animate-pulse" style={{ animationDelay: '400ms' }}></span>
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
      if (block.trim() === '---') return '<hr class="border-gray-200 my-6" />';
      if (block.startsWith('> ')) return `<blockquote class="border-l-4 border-gray-200 pl-4 italic my-2">${applyInlineFormatting(block.substring(2))}</blockquote>`;
      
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
              tableHtml = tableHtml.replace(/<td>/g, '<th>').replace(/<tr>/g, '<thead><tr class="border-b border-t border-gray-200">');
              headerDone = true;
            }
            return;
          }

          const cells = row.split('|').map(c => c.trim()).filter(c => c);
          if(cells.length === 0) return;
          
          tableHtml += `<tr class="border-b border-gray-200">${cells.map(c => `<td>${applyInlineFormatting(c)}</td>`).join('')}</tr>`;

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
      <div className={`max-w-2xl p-4 rounded-lg shadow-sm ${isUser ? 'bg-orange-500 text-white' : 'bg-white border border-gray-200 text-gray-900'}`}>
        {renderContent(message.content)}
      </div>
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center"><IconUser /></div>
      )}
    </div>
  );
};

// --- MAIN APP COMPONENT ---

function FieldSuggestionsAgent() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: 'initial', sender: Sender.AI, content: "Welcome. I'm FieldScribe AI, your field enablement partner. I'm ready to help you analyze performance, identify opportunities, and strategize your next move. What's our focus today?" }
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
    <div className="h-screen w-screen flex flex-col font-sans text-gray-900 bg-gray-50">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar onPromptClick={handleSend} />
        <main className="flex-1 flex flex-col bg-gray-50">
          <div className="flex-1 p-6 space-y-6 overflow-y-auto">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={chatEndRef} />
          </div>
          <div className="p-4 border-t border-gray-200 bg-white">
            <div className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !isLoading && handleSend()}
                placeholder="Ask for analysis, reports, or strategic recommendations..."
                disabled={isLoading}
                className="w-full bg-white border border-gray-200 rounded-lg py-3 pl-4 pr-12 focus:ring-2 focus:ring-orange-500 focus:outline-none transition-all text-gray-900"
                aria-label="Chat input"
              />
              <button
                onClick={() => handleSend()}
                disabled={isLoading || !input.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors text-white"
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

export default FieldSuggestionsAgent;