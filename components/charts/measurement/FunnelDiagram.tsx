'use client';

import { motion } from 'framer-motion';

interface FunnelDiagramProps {
  metrics: {
    planning: { count: number; rate: number };
    execution: { count: number; rate: number; dropOffRate?: number };
    engagement: { count: number; rate: number; cei?: number; dropOffRate?: number };
    conversion: { nbrx?: number; trx?: number; claims?: number; rate: number; dropOffRate?: number };
  };
  comparisonQuarter?: string;
}

export function FunnelDiagram({ metrics, comparisonQuarter = 'Q3 2024' }: FunnelDiagramProps) {
  // Calculate actual conversion count from NBRx or from rate
  const conversionCount = metrics.conversion.nbrx || Math.round(metrics.conversion.rate * metrics.engagement.count / 100);
  
  const stages = [
    { 
      name: 'Planning',
      count: metrics.planning.count,
      rate: 100.0,
      dropCount: 0,
      dropRate: 0,
      color: '#60A5FA', // blue-400
      gradientFrom: '#3B82F6', // blue-500
      gradientTo: '#06B6D4' // cyan-500
    },
    { 
      name: 'Execution',
      count: metrics.execution.count,
      rate: metrics.execution.rate,
      dropCount: metrics.planning.count - metrics.execution.count,
      dropRate: metrics.execution.dropOffRate || ((metrics.planning.count - metrics.execution.count) / metrics.planning.count * 100),
      color: '#34D399', // emerald-400
      gradientFrom: '#10B981', // green-500
      gradientTo: '#059669' // emerald-600
    },
    { 
      name: 'Engagement',
      count: metrics.engagement.count,
      rate: (metrics.engagement.count / metrics.execution.count * 100),
      dropCount: metrics.execution.count - metrics.engagement.count,
      dropRate: metrics.engagement.dropOffRate || ((metrics.execution.count - metrics.engagement.count) / metrics.execution.count * 100),
      color: '#C084FC', // purple-400
      gradientFrom: '#A855F7', // purple-500
      gradientTo: '#EC4899' // pink-500
    },
    { 
      name: 'Conversion',
      count: conversionCount,
      rate: metrics.conversion.rate,
      dropCount: metrics.engagement.count - conversionCount,
      dropRate: metrics.conversion.dropOffRate || ((metrics.engagement.count - conversionCount) / metrics.engagement.count * 100),
      color: '#FB923C', // orange-400
      gradientFrom: '#F97316', // orange-500
      gradientTo: '#F59E0B' // amber-500
    }
  ];

  // SVG dimensions
  const svgWidth = 400;
  const svgHeight = 360;
  const funnelTop = 20;
  const stageHeight = 70;
  const stageGap = 10;
  
  // Calculate trapezoid dimensions for each stage
  const getTrapezoidPath = (index: number) => {
    const topWidth = svgWidth * (1 - index * 0.2);
    const bottomWidth = svgWidth * (1 - (index + 1) * 0.2);
    const y = funnelTop + index * (stageHeight + stageGap);
    const centerOffset = (svgWidth - topWidth) / 2;
    const bottomCenterOffset = (svgWidth - bottomWidth) / 2;
    
    return `
      M ${centerOffset} ${y}
      L ${centerOffset + topWidth} ${y}
      L ${bottomCenterOffset + bottomWidth} ${y + stageHeight}
      L ${bottomCenterOffset} ${y + stageHeight}
      Z
    `;
  };

  return (
    <div className="w-full">
      <svg 
        width="100%" 
        height={svgHeight} 
        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
        className="mx-auto"
        style={{ maxWidth: '400px' }}
      >
        <defs>
          {stages.map((stage, index) => (
            <linearGradient key={`gradient-${index}`} id={`gradient-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={stage.gradientFrom} stopOpacity="0.8" />
              <stop offset="100%" stopColor={stage.gradientTo} stopOpacity="0.6" />
            </linearGradient>
          ))}
        </defs>
        
        {stages.map((stage, index) => {
          const y = funnelTop + index * (stageHeight + stageGap);
          const topWidth = svgWidth * (1 - index * 0.2);
          const centerX = svgWidth / 2;
          
          return (
            <motion.g key={stage.name}>
              {/* Funnel segment */}
              <motion.path
                d={getTrapezoidPath(index)}
                fill={`url(#gradient-${index})`}
                stroke="rgba(255, 255, 255, 0.2)"
                strokeWidth="1"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.15, duration: 0.5 }}
              />
              
              {/* Stage label and count */}
              <motion.g
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.15 + 0.2, duration: 0.3 }}
              >
                {/* Stage name */}
                <text
                  x={centerX}
                  y={y + stageHeight / 2 - 8}
                  textAnchor="middle"
                  className="fill-white text-sm font-medium"
                >
                  {stage.name}
                </text>
                
                {/* Count */}
                <text
                  x={centerX}
                  y={y + stageHeight / 2 + 8}
                  textAnchor="middle"
                  className="fill-white text-xl font-bold"
                >
                  {stage.count.toLocaleString()}
                </text>
                
                {/* Percentage */}
                <text
                  x={centerX}
                  y={y + stageHeight / 2 + 24}
                  textAnchor="middle"
                  className="fill-gray-300 text-xs"
                >
                  {stage.rate.toFixed(1)}%
                </text>
              </motion.g>
              
              {/* Drop indicator - positioned in center between stages */}
              {index < stages.length - 1 && (
                <motion.g
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.15 + 0.3, duration: 0.3 }}
                >
                  {/* Drop text centered between stages */}
                  <text
                    x={centerX}
                    y={y + stageHeight + stageGap / 2 + 3}
                    className="fill-white text-sm font-bold"
                    textAnchor="middle"
                  >
                    ↓ {stages[index + 1].dropCount.toLocaleString()}
                  </text>
                </motion.g>
              )}
            </motion.g>
          );
        })}
      </svg>
      
      {/* Summary metrics below funnel */}
      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="p-2 rounded-lg bg-gray-800/30">
          <p className="text-xs text-gray-400">Total Drop</p>
          <p className="text-sm font-bold text-orange-400">
            {(stages[0].count - conversionCount).toLocaleString()} HCPs
          </p>
        </div>
        <div className="p-2 rounded-lg bg-gray-800/30">
          <p className="text-xs text-gray-400">End-to-End Rate</p>
          <p className="text-sm font-bold text-green-400">
            {((conversionCount / stages[0].count) * 100).toFixed(1)}%
          </p>
        </div>
        <div className="p-2 rounded-lg bg-gray-800/30">
          <p className="text-xs text-gray-400">vs {comparisonQuarter}</p>
          <p className="text-sm font-bold text-blue-400">
            +1.5pp improvement
          </p>
        </div>
      </div>
    </div>
  );
}