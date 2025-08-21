'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Users, DollarSign, Target, Clock, AlertCircle, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SegmentDetails {
  id: string;
  name: string;
  hcpCount: number;
  characteristics?: string[];
  targetedBarriers?: string[];
  recommendedChannels?: string[];
  expectedOutcomes?: {
    revenueImpact: number;
    rxGrowth: number;
    marketShareGain: number;
    timeToImpact: number;
  };
  resourceRequirements?: {
    budget: number;
    fieldFTE: number;
    digitalResources: number;
  };
  topHCPs?: Array<{
    id: string;
    name: string;
    compositeScore: number;
    territory: string;
  }>;
  avgFourPScores?: {
    persona: number;
    performance: number;
    potential: number;
    preference: number;
    composite: number;
  };
}

interface SegmentDetailCardProps {
  segment: SegmentDetails;
  index: number;
  color?: string;
}

const getSegmentIcon = (name: string) => {
  switch (name.toLowerCase()) {
    case 'champions':
      return '🏆';
    case 'growers':
      return '🚀';
    case 'converters':
      return '🔄';
    case 'maintainers':
      return '🛡️';
    case 'defenders':
      return '🔒';
    default:
      return '📊';
  }
};

const getSegmentColor = (name: string) => {
  switch (name.toLowerCase()) {
    case 'champions':
      return '#10B981';
    case 'growers':
      return '#3B82F6';
    case 'converters':
      return '#F59E0B';
    case 'maintainers':
      return '#8B5CF6';
    case 'defenders':
      return '#EF4444';
    default:
      return '#6B7280';
  }
};

const formatCurrency = (value: number): string => {
  if (value >= 1000000) {
    return `$${(value / 1000000).toFixed(1)}M`;
  } else if (value >= 1000) {
    return `$${(value / 1000).toFixed(0)}K`;
  }
  return `$${value.toFixed(0)}`;
};

const barrierDescriptions: Record<string, string> = {
  'B001': 'Referral pathways',
  'B002': 'Side effects mgmt',
  'B003': 'Insurance denials',
  'B004': 'Formulary approval',
  'B005': 'Diagnostic tools'
};

export function SegmentDetailCard({ segment, index, color }: SegmentDetailCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const segmentColor = color || getSegmentColor(segment.name);
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="border border-gray-700 rounded-lg overflow-hidden hover:border-gray-600 transition-all"
      style={{ borderLeftWidth: '4px', borderLeftColor: segmentColor }}
    >
      {/* Header */}
      <div 
        className="p-3 cursor-pointer hover:bg-gray-800/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-lg">{getSegmentIcon(segment.name)}</span>
            <div>
              <h3 className="text-sm font-semibold text-white">
                {segment.name}
              </h3>
              <p className="text-xs text-gray-400">
                {segment.hcpCount} HCPs
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              {segment.expectedOutcomes && (
                <>
                  <p className="text-sm font-bold" style={{ color: segmentColor }}>
                    {formatCurrency(segment.expectedOutcomes.revenueImpact)}
                  </p>
                  <p className="text-xs text-gray-400">
                    ROI: {((segment.expectedOutcomes.revenueImpact / (segment.resourceRequirements?.budget || 1)) * 100).toFixed(0)}%
                  </p>
                </>
              )}
            </div>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-gray-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-400" />
            )}
          </div>
        </div>
        
        {/* Quick Stats */}
        <div className="flex items-center gap-4 mt-2">
          {segment.expectedOutcomes && (
            <>
              <div className="flex items-center gap-1">
                <Target className="w-3 h-3 text-gray-500" />
                <span className="text-xs text-gray-400">
                  +{segment.expectedOutcomes.rxGrowth}% growth
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-gray-500" />
                <span className="text-xs text-gray-400">
                  {segment.expectedOutcomes.timeToImpact} months
                </span>
              </div>
            </>
          )}
        </div>
      </div>
      
      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="border-t border-gray-700"
          >
            <div className="p-4 space-y-4 bg-gray-800/30">
              {/* Characteristics */}
              {segment.characteristics && segment.characteristics.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-300 mb-2">Key Characteristics</h4>
                  <div className="flex flex-wrap gap-1">
                    {segment.characteristics.map((char, i) => (
                      <span key={i} className="text-xs px-2 py-1 bg-gray-700 rounded text-gray-300">
                        {char}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Barriers & Channels */}
              <div className="grid grid-cols-2 gap-4">
                {/* Barriers */}
                {segment.targetedBarriers && segment.targetedBarriers.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Primary Barriers
                    </h4>
                    <div className="space-y-1">
                      {segment.targetedBarriers.slice(0, 3).map((barrier, i) => (
                        <div key={i} className="text-xs text-gray-400">
                          • {barrierDescriptions[barrier] || barrier}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                
                {/* Channels */}
                {segment.recommendedChannels && segment.recommendedChannels.length > 0 && (
                  <div>
                    <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1">
                      <Hash className="w-3 h-3" />
                      Top Channels
                    </h4>
                    <div className="space-y-1">
                      {segment.recommendedChannels.slice(0, 3).map((channel, i) => (
                        <div key={i} className="text-xs text-gray-400">
                          • {channel}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Resource Requirements */}
              {segment.resourceRequirements && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1">
                    <DollarSign className="w-3 h-3" />
                    Resource Requirements
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 bg-gray-700/50 rounded">
                      <p className="text-xs font-bold text-white">
                        {formatCurrency(segment.resourceRequirements.budget)}
                      </p>
                      <p className="text-xs text-gray-400">Budget</p>
                    </div>
                    <div className="text-center p-2 bg-gray-700/50 rounded">
                      <p className="text-xs font-bold text-white">
                        {segment.resourceRequirements.fieldFTE}
                      </p>
                      <p className="text-xs text-gray-400">Field FTE</p>
                    </div>
                    <div className="text-center p-2 bg-gray-700/50 rounded">
                      <p className="text-xs font-bold text-white">
                        {segment.resourceRequirements.digitalResources}
                      </p>
                      <p className="text-xs text-gray-400">Digital/mo</p>
                    </div>
                  </div>
                </div>
              )}
              
              {/* Top HCPs */}
              {segment.topHCPs && segment.topHCPs.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold text-gray-300 mb-2 flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    Top 5 HCPs
                  </h4>
                  <div className="space-y-1">
                    {segment.topHCPs.slice(0, 5).map((hcp, i) => (
                      <div key={i} className="flex items-center justify-between text-xs p-1 hover:bg-gray-700/50 rounded">
                        <span className="text-gray-300">{hcp.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500">{hcp.territory}</span>
                          <span className="font-bold" style={{ color: segmentColor }}>
                            {hcp.compositeScore}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}