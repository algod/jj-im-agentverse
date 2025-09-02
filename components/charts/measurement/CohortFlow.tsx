'use client';

import { motion } from 'framer-motion';

interface CohortFlowProps {
  microsegments: {
    name: string;
    color: string;
    stages: {
      planning: number;
      execution: number;
      engagement: number;
      conversion: number;
    };
  }[];
}

export function CohortFlow({ microsegments }: CohortFlowProps) {
  const stages = ['Planning', 'Execution', 'Engagement', 'Conversion'];
  
  // Calculate total for each stage
  const stageTotals = {
    planning: microsegments.reduce((sum, seg) => sum + seg.stages.planning, 0),
    execution: microsegments.reduce((sum, seg) => sum + seg.stages.execution, 0),
    engagement: microsegments.reduce((sum, seg) => sum + seg.stages.engagement, 0),
    conversion: microsegments.reduce((sum, seg) => sum + seg.stages.conversion, 0),
  };

  // Calculate drop-off rates for each segment
  const getDropOffRate = (segment: typeof microsegments[0], fromStage: string, toStage: string) => {
    const from = segment.stages[fromStage as keyof typeof segment.stages];
    const to = segment.stages[toStage as keyof typeof segment.stages];
    return from > 0 ? ((from - to) / from * 100).toFixed(1) : '0';
  };

  return (
    <div className="space-y-4">
      {/* Title */}
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-medium text-gray-400">Microsegment Flow Analysis</h4>
        <div className="flex gap-3 text-xs">
          {microsegments.map((seg) => (
            <div key={seg.name} className="flex items-center gap-1">
              <div className="w-2 h-2 rounded" style={{ backgroundColor: seg.color }} />
              <span className="text-gray-400">{seg.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Flow Visualization */}
      <div className="relative overflow-x-auto">
        <div className="flex gap-8 min-w-max">
          {stages.map((stage, stageIndex) => (
            <div key={stage} className="flex-1 min-w-[150px]">
              {/* Stage Header */}
              <div className="mb-4">
                <p className="text-sm font-medium text-white">{stage}</p>
                <p className="text-xs text-gray-400">
                  {stageTotals[stage.toLowerCase() as keyof typeof stageTotals].toLocaleString()} HCPs
                </p>
              </div>

              {/* Stacked Segments */}
              <div className="relative">
                {microsegments.map((segment, segIndex) => {
                  const value = segment.stages[stage.toLowerCase() as keyof typeof segment.stages];
                  const total = stageTotals[stage.toLowerCase() as keyof typeof stageTotals];
                  const percentage = total > 0 ? (value / total * 100) : 0;
                  
                  return (
                    <motion.div
                      key={segment.name}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: stageIndex * 0.1 + segIndex * 0.05 }}
                      className="relative group cursor-pointer"
                      style={{
                        height: `${percentage * 2}px`,
                        backgroundColor: segment.color,
                        opacity: 0.9,
                        transformOrigin: 'bottom'
                      }}
                    >
                      {/* Tooltip on Hover */}
                      <div className="absolute left-full ml-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none">
                        <div className="bg-gray-900 border border-gray-700 rounded px-2 py-1 whitespace-nowrap">
                          <p className="text-xs font-medium text-white">{segment.name}</p>
                          <p className="text-xs text-gray-400">{value.toLocaleString()} ({percentage.toFixed(1)}%)</p>
                        </div>
                      </div>

                      {/* Flow Lines to Next Stage */}
                      {stageIndex < stages.length - 1 && (
                        <svg
                          className="absolute left-full top-1/2 -translate-y-1/2 pointer-events-none"
                          width="120"
                          height="2"
                          style={{ zIndex: -1 }}
                        >
                          <path
                            d={`M 0 1 Q 60 1 120 1`}
                            stroke={segment.color}
                            strokeWidth="1"
                            fill="none"
                            opacity="0.3"
                          />
                        </svg>
                      )}
                    </motion.div>
                  );
                })}
              </div>

              {/* Drop-off Indicator */}
              {stageIndex < stages.length - 1 && (
                <div className="mt-2 text-center">
                  <p className="text-[10px] text-gray-500">
                    ↓ {((stageTotals[stage.toLowerCase() as keyof typeof stageTotals] - 
                        stageTotals[stages[stageIndex + 1].toLowerCase() as keyof typeof stageTotals]) / 
                        stageTotals[stage.toLowerCase() as keyof typeof stageTotals] * 100).toFixed(1)}% drop
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Insights Box */}
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h5 className="text-xs font-medium text-gray-400 mb-2">Best Performing Segment</h5>
          {(() => {
            const bestSegment = microsegments.reduce((best, current) => {
              const currentRate = current.stages.conversion / current.stages.planning;
              const bestRate = best.stages.conversion / best.stages.planning;
              return currentRate > bestRate ? current : best;
            });
            const conversionRate = (bestSegment.stages.conversion / bestSegment.stages.planning * 100).toFixed(1);
            return (
              <div>
                <p className="text-sm font-medium text-green-400">{bestSegment.name}</p>
                <p className="text-xs text-gray-400">{conversionRate}% end-to-end conversion</p>
              </div>
            );
          })()}
        </div>

        <div className="p-3 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h5 className="text-xs font-medium text-gray-400 mb-2">Biggest Drop-off</h5>
          {(() => {
            let maxDropOff = { segment: '', stage: '', rate: 0 };
            microsegments.forEach(segment => {
              const drops = [
                { stage: 'Planning→Execution', rate: parseFloat(getDropOffRate(segment, 'planning', 'execution')) },
                { stage: 'Execution→Engagement', rate: parseFloat(getDropOffRate(segment, 'execution', 'engagement')) },
                { stage: 'Engagement→Conversion', rate: parseFloat(getDropOffRate(segment, 'engagement', 'conversion')) },
              ];
              drops.forEach(drop => {
                if (drop.rate > maxDropOff.rate) {
                  maxDropOff = { segment: segment.name, stage: drop.stage, rate: drop.rate };
                }
              });
            });
            return (
              <div>
                <p className="text-sm font-medium text-red-400">{maxDropOff.segment}</p>
                <p className="text-xs text-gray-400">{maxDropOff.rate}% drop at {maxDropOff.stage}</p>
              </div>
            );
          })()}
        </div>
      </div>
    </div>
  );
}