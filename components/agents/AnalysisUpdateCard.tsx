import React from 'react';
import {
  BarChart, Bar, LineChart, Line, RadarChart, Radar,
  PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis
} from 'recharts';
import { TrendingUp, TrendingDown, Activity, Target, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';

interface VisualizationData {
  type: 'bar' | 'line' | 'radar' | 'pie' | 'comparison';
  title: string;
  data: any[];
  config?: any;
}

interface AnalysisUpdate {
  id: string;
  timestamp: string;
  query: string;
  summary: {
    title: string;
    narrative: string;
    metrics: {
      before: Record<string, any>;
      after: Record<string, any>;
    };
  };
  visualizations: VisualizationData[];
  insights: string[];
  impact?: {
    positive: string[];
    considerations: string[];
  };
}

interface AnalysisUpdateCardProps {
  update: AnalysisUpdate;
  moduleColor: {
    primary: string;
    light: string;
    dark?: string;
  };
}

const CHART_COLORS = {
  primary: '#6366F1',
  secondary: '#8B5CF6',
  success: '#10B981',
  warning: '#F59E0B',
  danger: '#EF4444',
  neutral: '#6B7280'
};

export function AnalysisUpdateCard({ update, moduleColor }: AnalysisUpdateCardProps) {
  const renderVisualization = (viz: VisualizationData) => {
    switch (viz.type) {
      case 'bar':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={viz.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
              <YAxis tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                labelStyle={{ color: '#F3F4F6' }}
              />
              {viz.config?.showComparison ? (
                <>
                  <Bar dataKey="before" fill={CHART_COLORS.neutral} name="Before" />
                  <Bar dataKey="after" fill={moduleColor.primary} name="After" />
                </>
              ) : (
                <Bar dataKey="value" fill={moduleColor.primary} />
              )}
            </BarChart>
          </ResponsiveContainer>
        );

      case 'line':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={viz.data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
              <YAxis tick={{ fontSize: 11, fill: '#374151', fontWeight: '500' }} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                labelStyle={{ color: '#F3F4F6' }}
              />
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={moduleColor.primary} 
                strokeWidth={2}
                dot={{ fill: moduleColor.primary, r: 4 }}
              />
              {viz.data[0]?.projected && (
                <Line 
                  type="monotone" 
                  dataKey="projected" 
                  stroke={moduleColor.light} 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ fill: moduleColor.light, r: 3 }}
                />
              )}
            </LineChart>
          </ResponsiveContainer>
        );

      case 'radar':
        return (
          <ResponsiveContainer width="100%" height={250}>
            <RadarChart data={viz.data}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="kpi" tick={{ fontSize: 10, fill: '#374151', fontWeight: '500' }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fontSize: 10, fill: '#374151', fontWeight: '500' }} />
              <Radar 
                name="Weight %" 
                dataKey="weight" 
                stroke={moduleColor.primary} 
                fill={moduleColor.primary} 
                fillOpacity={0.3}
              />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                labelStyle={{ color: '#F3F4F6' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        );

      case 'pie':
        return (
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie
                data={viz.data}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                paddingAngle={2}
                dataKey="value"
              >
                {viz.data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={[moduleColor.primary, moduleColor.light, CHART_COLORS.secondary, CHART_COLORS.warning][index % 4]} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '8px' }}
                labelStyle={{ color: '#F3F4F6' }}
              />
            </PieChart>
          </ResponsiveContainer>
        );

      case 'comparison':
        return (
          <div className="grid grid-cols-2 gap-4">
            {viz.data.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-gray-800/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">{item.label}</span>
                  {item.change > 0 ? (
                    <TrendingUp size={14} className="text-green-500" />
                  ) : item.change < 0 ? (
                    <TrendingDown size={14} className="text-red-500" />
                  ) : (
                    <Activity size={14} className="text-gray-500" />
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-lg font-semibold text-white">{item.after}</span>
                  <span className="text-xs text-gray-500">from {item.before}</span>
                </div>
                <div className={`text-xs mt-1 ${item.change > 0 ? 'text-green-400' : item.change < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                  {item.change > 0 ? '+' : ''}{item.change}%
                </div>
              </div>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="mt-6 p-6 rounded-xl bg-gradient-to-br from-gray-900/90 to-gray-800/90 border border-gray-700"
    >
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Activity size={20} style={{ color: moduleColor.primary }} />
            {update.summary.title}
          </h3>
          <span className="text-xs text-gray-400">
            {new Date(update.timestamp).toLocaleString()}
          </span>
        </div>
        <p className="text-sm text-gray-300 leading-relaxed">
          {update.summary.narrative}
        </p>
      </div>

      {/* Key Metrics Comparison */}
      {update.summary.metrics && (
        <div className="mb-4 p-3 rounded-lg bg-gray-800/30">
          <h4 className="text-xs font-medium text-gray-400 mb-2">KEY CHANGES</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {Object.entries(update.summary.metrics.after).map(([key, value]) => {
              const before = update.summary.metrics.before[key];
              const change = typeof value === 'number' && typeof before === 'number' 
                ? ((value - before) / before * 100).toFixed(1)
                : null;
              
              return (
                <div key={key} className="text-center">
                  <div className="text-xs text-gray-500 mb-1">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {value}
                  </div>
                  {change && (
                    <div className={`text-xs ${parseFloat(change) > 0 ? 'text-green-400' : parseFloat(change) < 0 ? 'text-red-400' : 'text-gray-400'}`}>
                      {parseFloat(change) > 0 ? '+' : ''}{change}%
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Visualizations */}
      {update.visualizations && update.visualizations.length > 0 && (
        <div className="space-y-4 mb-4">
          {update.visualizations.map((viz, idx) => (
            <div key={idx}>
              <h4 className="text-sm font-medium text-gray-300 mb-2">{viz.title}</h4>
              {renderVisualization(viz)}
            </div>
          ))}
        </div>
      )}

      {/* Insights */}
      {update.insights && update.insights.length > 0 && (
        <div className="mb-4">
          <h4 className="text-xs font-medium text-gray-400 mb-2">KEY INSIGHTS</h4>
          <ul className="space-y-2">
            {update.insights.map((insight, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <Target size={14} className="text-blue-400 mt-0.5 flex-shrink-0" />
                <span className="text-sm text-gray-300">{insight}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Impact Analysis */}
      {update.impact && (
        <div className="grid md:grid-cols-2 gap-4">
          {update.impact.positive && update.impact.positive.length > 0 && (
            <div className="p-3 rounded-lg bg-green-900/20 border border-green-800/30">
              <h4 className="text-xs font-medium text-green-400 mb-2">POSITIVE IMPACT</h4>
              <ul className="space-y-1">
                {update.impact.positive.map((item, idx) => (
                  <li key={idx} className="text-xs text-green-300">• {item}</li>
                ))}
              </ul>
            </div>
          )}
          {update.impact.considerations && update.impact.considerations.length > 0 && (
            <div className="p-3 rounded-lg bg-yellow-900/20 border border-yellow-800/30">
              <h4 className="text-xs font-medium text-yellow-400 mb-2">CONSIDERATIONS</h4>
              <ul className="space-y-1">
                {update.impact.considerations.map((item, idx) => (
                  <li key={idx} className="text-xs text-yellow-300">• {item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Original Query */}
      <div className="mt-4 pt-3 border-t border-gray-700">
        <div className="flex items-center gap-2">
          <AlertCircle size={12} className="text-gray-500" />
          <span className="text-xs text-gray-500">Response to: &quot;{update.query}&quot;</span>
        </div>
      </div>
    </motion.div>
  );
}