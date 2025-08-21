'use client';

import React from 'react';
// Tooltip removed - using inline tooltips instead

interface FourPScore {
  persona: number;
  performance: number;
  potential: number;
  preference: number;
  composite: number;
}

interface SegmentData {
  name: string;
  scores: FourPScore;
  dominantFactor?: string;
  count: number;
}

interface FourPHeatmapProps {
  segments: SegmentData[];
  balanceScore?: number;
}

export function FourPHeatmap({ segments, balanceScore = 0 }: FourPHeatmapProps) {
  const factors = ['Persona', 'Performance', 'Potential', 'Preference'];
  
  // Function to get color intensity based on score
  const getColorIntensity = (score: number): string => {
    if (score >= 80) return 'bg-green-600';
    if (score >= 70) return 'bg-green-500';
    if (score >= 60) return 'bg-blue-600';
    if (score >= 50) return 'bg-blue-500';
    if (score >= 40) return 'bg-yellow-600';
    if (score >= 30) return 'bg-orange-500';
    return 'bg-red-500';
  };
  
  // Get text color based on background
  const getTextColor = (score: number): string => {
    return score >= 40 ? 'text-white' : 'text-gray-900';
  };
  
  // Determine dominant factor for a segment
  const getDominantFactor = (scores: FourPScore): string => {
    const factorScores = {
      Persona: scores.persona,
      Performance: scores.performance,
      Potential: scores.potential,
      Preference: scores.preference
    };
    
    return Object.entries(factorScores).reduce((a, b) => 
      factorScores[a[0] as keyof typeof factorScores] > b[1] ? a : b
    )[0];
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-200">4P Performance Matrix</h4>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Balance Score:</span>
          <span className={`text-xs font-bold ${balanceScore > 70 ? 'text-green-400' : balanceScore > 50 ? 'text-yellow-400' : 'text-red-400'}`}>
            {balanceScore}%
          </span>
        </div>
      </div>
      
      {/* Header Row */}
      <div className="grid grid-cols-6 gap-1 text-xs">
        <div className="text-gray-400"></div>
        {factors.map(factor => (
          <div key={factor} className="text-center text-gray-300 font-medium">
            {factor}
          </div>
        ))}
        <div className="text-center text-gray-300 font-medium">Composite</div>
      </div>
      
      {/* Data Rows */}
      {segments.map((segment) => {
        const dominantFactor = segment.dominantFactor || getDominantFactor(segment.scores);
        
        return (
          <div key={segment.name} className="grid grid-cols-6 gap-1 items-center">
            {/* Segment Name */}
            <div className="flex items-center justify-between pr-2">
              <span className="text-xs text-gray-300 font-medium">{segment.name}</span>
              <span className="text-xs text-gray-500">({segment.count})</span>
            </div>
            
            {/* 4P Scores */}
            <div className="group relative">
              <div className={`${getColorIntensity(segment.scores.persona)} ${getTextColor(segment.scores.persona)} text-xs font-bold text-center py-2 rounded transition-transform hover:scale-105 cursor-pointer`}>
                {Math.round(segment.scores.persona)}
                {dominantFactor === 'Persona' && <span className="ml-1">★</span>}
              </div>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                Barrier resolvability score
              </div>
            </div>
            
            <div className="group relative">
              <div className={`${getColorIntensity(segment.scores.performance)} ${getTextColor(segment.scores.performance)} text-xs font-bold text-center py-2 rounded transition-transform hover:scale-105 cursor-pointer`}>
                {Math.round(segment.scores.performance)}
                {dominantFactor === 'Performance' && <span className="ml-1">★</span>}
              </div>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                Historical performance
              </div>
            </div>
            
            <div className="group relative">
              <div className={`${getColorIntensity(segment.scores.potential)} ${getTextColor(segment.scores.potential)} text-xs font-bold text-center py-2 rounded transition-transform hover:scale-105 cursor-pointer`}>
                {Math.round(segment.scores.potential)}
                {dominantFactor === 'Potential' && <span className="ml-1">★</span>}
              </div>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                Growth opportunity
              </div>
            </div>
            
            <div className="group relative">
              <div className={`${getColorIntensity(segment.scores.preference)} ${getTextColor(segment.scores.preference)} text-xs font-bold text-center py-2 rounded transition-transform hover:scale-105 cursor-pointer`}>
                {Math.round(segment.scores.preference)}
                {dominantFactor === 'Preference' && <span className="ml-1">★</span>}
              </div>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                Engagement readiness
              </div>
            </div>
            
            {/* Composite Score */}
            <div className="group relative">
              <div className={`${getColorIntensity(segment.scores.composite)} ${getTextColor(segment.scores.composite)} text-xs font-bold text-center py-2 rounded border-2 border-gray-600`}>
                {Math.round(segment.scores.composite)}%
              </div>
              <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-10">
                Overall score
              </div>
            </div>
          </div>
        );
      })}
      
      {/* Legend */}
      <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-gray-700">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-600 rounded"></div>
          <span className="text-xs text-gray-400">80-100</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-blue-600 rounded"></div>
          <span className="text-xs text-gray-400">60-79</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-yellow-600 rounded"></div>
          <span className="text-xs text-gray-400">40-59</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-red-500 rounded"></div>
          <span className="text-xs text-gray-400">&lt;40</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-400">★ Dominant</span>
        </div>
      </div>
    </div>
  );
}