import type { ReactNode } from 'react';

export enum Sender {
  User = 'user',
  AI = 'ai',
  System = 'system'
}

export interface ChatMessage {
  id: string;
  sender: Sender;
  content: ReactNode;
  isTyping?: boolean;
}

export interface Suggestion {
  id: string;
  name: string;
  description: string;
  category: 'Patient Support' | 'Physician Engagement' | 'Access & Reimbursement' | 'Competitive Intelligence';
  rationale: string;
  insight: string;
  action: string;
  channels: string[];
}

export interface ChartDataPoint {
  name: string;
  [key: string]: string | number;
}

export interface ReportData {
  type: 'report';
  chartType: 'bar' | 'pie';
  dataKey: string;
  data: ChartDataPoint[];
  title: string;
}

export interface KpiData {
  type: 'kpi';
  title: string;
  value: string;
  description: string;
}

export interface SuggestionListData {
  type: 'suggestionList';
  suggestionIds: string[];
}

export interface NewSuggestionData {
  type: 'newSuggestion';
  suggestion: Suggestion;
  confirmationText: string;
}

// The history of the conversation
export interface Part {
  text: string;
}

export interface Content {
  role: 'user' | 'model';
  parts: Part[];
}

export type StructuredResponse = ReportData | SuggestionListData | KpiData | NewSuggestionData;