'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface SankeyDiagramProps {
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
  showDataLabels?: boolean;
}

export function SankeyDiagram({ microsegments, showDataLabels = false }: SankeyDiagramProps) {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);
  const stages = ['Planning', 'Execution', 'Engagement', 'Conversion'];
  const stageKeys = ['planning', 'execution', 'engagement', 'conversion'] as const;
  
  // Calculate totals for each stage
  const stageTotals = stageKeys.map(stage => 
    microsegments.reduce((sum, seg) => sum + seg.stages[stage], 0)
  );

  // Calculate positions for each segment at each stage
  const calculateSegmentPositions = () => {
    const positions: any = {};
    
    stageKeys.forEach((stage, stageIndex) => {
      let cumulativeY = 0;
      const total = stageTotals[stageIndex];
      const maxHeight = 300; // Max height for visualization
      
      microsegments.forEach(segment => {
        const value = segment.stages[stage];
        const height = (value / total) * maxHeight;
        
        if (!positions[segment.name]) positions[segment.name] = {};
        positions[segment.name][stage] = {
          y: cumulativeY,
          height,
          value,
          percentage: ((value / total) * 100).toFixed(1)
        };
        
        cumulativeY += height;
      });
    });
    
    return positions;
  };

  const positions = calculateSegmentPositions();

  // Generate SVG path for each segment flow
  const generateFlowPath = (segment: any, fromStage: number, toStage: number) => {
    const fromKey = stageKeys[fromStage];
    const toKey = stageKeys[toStage];
    const fromPos = positions[segment.name][fromKey];
    const toPos = positions[segment.name][toKey];
    
    const startX = fromStage * 250 + 120;
    const endX = toStage * 250;
    const midX = (startX + endX) / 2;
    
    return `
      M ${startX} ${fromPos.y}
      C ${midX} ${fromPos.y}, ${midX} ${toPos.y}, ${endX} ${toPos.y}
      L ${endX} ${toPos.y + toPos.height}
      C ${midX} ${toPos.y + toPos.height}, ${midX} ${fromPos.y + fromPos.height}, ${startX} ${fromPos.y + fromPos.height}
      Z
    `;
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-medium text-gray-400">Microsegment Flow Through Customer Funnel</h4>
        <div className="flex gap-3 text-xs">
          {microsegments.map((seg) => (
            <div 
              key={seg.name} 
              className="flex items-center gap-1 cursor-pointer"
              onMouseEnter={() => setHoveredSegment(seg.name)}
              onMouseLeave={() => setHoveredSegment(null)}
            >
              <div className="w-3 h-3 rounded" style={{ backgroundColor: seg.color }} />
              <span className={`${hoveredSegment === seg.name ? 'text-white' : 'text-gray-400'}`}>
                {seg.name}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Sankey Visualization */}
      <div className="relative overflow-x-auto">
        <div className="min-w-[1000px]" style={{ height: '400px' }}>
          <svg width="100%" height="100%" viewBox="0 0 1000 400" preserveAspectRatio="xMidYMid meet">
            {/* Flow Paths */}
            <g>
              {microsegments.map((segment) => (
                <g key={segment.name}>
                  {[0, 1, 2].map(i => (
                    <motion.path
                      key={`${segment.name}-${i}`}
                      d={generateFlowPath(segment, i, i + 1)}
                      fill={segment.color}
                      fillOpacity={hoveredSegment === null || hoveredSegment === segment.name ? 0.6 : 0.2}
                      initial={{ fillOpacity: 0 }}
                      animate={{ 
                        fillOpacity: hoveredSegment === null || hoveredSegment === segment.name ? 0.6 : 0.2 
                      }}
                      transition={{ duration: 0.3 }}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredSegment(segment.name)}
                      onMouseLeave={() => setHoveredSegment(null)}
                    />
                  ))}
                </g>
              ))}
            </g>

            {/* Stage Bars and Labels */}
            {stageKeys.map((stage, stageIndex) => {
              const xPos = stageIndex * 250;
              const total = stageTotals[stageIndex];
              
              return (
                <g key={stage}>
                  {/* Stage Bar */}
                  {microsegments.map(segment => {
                    const pos = positions[segment.name][stage];
                    const isHovered = hoveredSegment === segment.name;
                    
                    return (
                      <g key={`${stage}-${segment.name}`}>
                        <rect
                          x={xPos}
                          y={pos.y}
                          width={120}
                          height={pos.height}
                          fill={segment.color}
                          fillOpacity={hoveredSegment === null || isHovered ? 0.9 : 0.3}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredSegment(segment.name)}
                          onMouseLeave={() => setHoveredSegment(null)}
                        />
                        
                        {/* Show value on hover or when showDataLabels is true */}
                        {(isHovered || showDataLabels) && pos.height > 15 && (
                          <text
                            x={xPos + 60}
                            y={pos.y + pos.height / 2}
                            textAnchor="middle"
                            dominantBaseline="middle"
                            fill="white"
                            fontSize={showDataLabels ? "10" : "12"}
                            fontWeight="bold"
                          >
                            {pos.value} ({pos.percentage}%)
                          </text>
                        )}
                      </g>
                    );
                  })}
                  
                  {/* Stage Label */}
                  <text
                    x={xPos + 60}
                    y={320}
                    textAnchor="middle"
                    fill="white"
                    fontSize="14"
                    fontWeight="medium"
                  >
                    {stages[stageIndex]}
                  </text>
                  
                  {/* Total Count */}
                  <text
                    x={xPos + 60}
                    y={340}
                    textAnchor="middle"
                    fill="#9CA3AF"
                    fontSize="12"
                  >
                    {total.toLocaleString()} HCPs
                  </text>
                  
                  {/* Drop-off Rate */}
                  {stageIndex < stages.length - 1 && (
                    <text
                      x={xPos + 185}
                      y={360}
                      textAnchor="middle"
                      fill="#F97316"
                      fontSize="11"
                    >
                      ↓ {((1 - stageTotals[stageIndex + 1] / total) * 100).toFixed(1)}%
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Insights */}
      <div className="grid grid-cols-3 gap-4">
        <div className="p-3 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h5 className="text-xs font-medium text-gray-400 mb-2">Best Performer</h5>
          {(() => {
            const best = microsegments.reduce((prev, curr) => {
              const prevRate = prev.stages.conversion / prev.stages.planning;
              const currRate = curr.stages.conversion / curr.stages.planning;
              return currRate > prevRate ? curr : prev;
            });
            const rate = ((best.stages.conversion / best.stages.planning) * 100).toFixed(1);
            return (
              <>
                <p className="text-sm font-medium text-green-400">{best.name}</p>
                <p className="text-xs text-gray-400">{rate}% end-to-end conversion</p>
              </>
            );
          })()}
        </div>

        <div className="p-3 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h5 className="text-xs font-medium text-gray-400 mb-2">Biggest Opportunity</h5>
          {(() => {
            // Check if this is microsegments (Champions, Growers, etc.) or personas (barriers)
            const isPersonaFlow = microsegments.some(s => s.name.includes('B00') || s.name === 'No Barriers');
            
            if (isPersonaFlow) {
              // For personas, find the barrier with most HCPs lost
              const barriers = microsegments.filter(s => s.name.includes('B00'));
              if (barriers.length > 0) {
                const biggestLoss = barriers.reduce((prev, curr) => {
                  const prevLost = prev.stages.planning - prev.stages.conversion;
                  const currLost = curr.stages.planning - curr.stages.conversion;
                  return currLost > prevLost ? curr : prev;
                });
                const lost = biggestLoss.stages.planning - biggestLoss.stages.conversion;
                const barrier = biggestLoss.name.split(':')[1]?.trim() || biggestLoss.name;
                return (
                  <>
                    <p className="text-sm font-medium text-orange-400">{barrier}</p>
                    <p className="text-xs text-gray-400">{lost} HCPs lost - addressable barrier</p>
                  </>
                );
              }
            } else {
              // For microsegments, look for Growers
              const growers = microsegments.find(s => s.name === 'Growers');
              if (growers) {
                const lost = growers.stages.planning - growers.stages.conversion;
                return (
                  <>
                    <p className="text-sm font-medium text-orange-400">Growers Segment</p>
                    <p className="text-xs text-gray-400">{lost} HCPs lost (~$13.5M)</p>
                  </>
                );
              }
            }
            return null;
          })()}
        </div>

        <div className="p-3 rounded-lg" style={{
          background: 'rgba(30, 41, 59, 0.3)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
        }}>
          <h5 className="text-xs font-medium text-gray-400 mb-2">Critical Drop-off</h5>
          {(() => {
            // Check if this is personas (barriers) or microsegments
            const isPersonaFlow = microsegments.some(s => s.name.includes('B00') || s.name === 'No Barriers');
            
            if (isPersonaFlow) {
              // For personas, highlight barriers needing strategic intervention
              return (
                <>
                  <p className="text-sm font-medium text-red-400">Structural Barriers</p>
                  <p className="text-xs text-gray-400">Referral & Formulary need partnerships</p>
                </>
              );
            } else {
              // For microsegments, show the engagement to conversion drop
              return (
                <>
                  <p className="text-sm font-medium text-red-400">Engagement→Conversion</p>
                  <p className="text-xs text-gray-400">78% drop across all segments</p>
                </>
              );
            }
          })()}
        </div>
      </div>
    </div>
  );
}