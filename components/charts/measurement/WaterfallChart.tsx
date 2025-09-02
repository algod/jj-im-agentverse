'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';

interface WaterfallChartProps {
  previousQuarter: string;
  currentQuarter: string;
  data: {
    startValue: number;
    stages: {
      name: string;
      change: number;
      percentage: number;
      improved: boolean;
    }[];
    endValue: number;
  };
}

export function WaterfallChart({ previousQuarter, currentQuarter, data }: WaterfallChartProps) {
  // Calculate cumulative values for positioning
  let cumulativeValue = data.startValue;
  const stageData = data.stages.map(stage => {
    const startY = cumulativeValue;
    cumulativeValue += stage.change;
    return {
      ...stage,
      startY,
      endY: cumulativeValue
    };
  });

  const maxValue = Math.max(data.startValue, data.endValue, ...stageData.map(s => Math.max(s.startY, s.endY)));
  const minValue = Math.min(data.startValue, data.endValue, ...stageData.map(s => Math.min(s.startY, s.endY)));
  const range = maxValue - minValue;
  const scale = 250 / maxValue; // Chart height of 250px

  return (
    <div className="space-y-4">
      {/* Chart Title */}
      <div className="flex justify-between items-center">
        <h4 className="text-sm font-medium text-gray-400">Quarter-over-Quarter Customer Flow Changes</h4>
        <div className="flex gap-4 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-green-500 rounded" />
            <span className="text-gray-400">Improvement</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-red-500 rounded" />
            <span className="text-gray-400">Deterioration</span>
          </div>
        </div>
      </div>

      {/* Waterfall Chart - Redesigned */}
      <div className="relative overflow-x-auto">
        <div className="min-w-[800px]" style={{ height: '320px' }}>
          {/* Grid Background */}
          <div className="absolute inset-0" style={{
            backgroundImage: `linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px),
                            linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)`,
            backgroundSize: '100px 50px'
          }} />
          
          {/* Main Chart Area */}
          <div className="relative h-full flex items-end justify-between px-8" style={{ paddingBottom: '60px' }}>
            
            {/* Starting Bar - Q3 */}
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: data.startValue * scale }}
              transition={{ duration: 0.5 }}
              className="relative"
              style={{ width: '120px' }}
            >
              <div 
                className="w-full rounded-t-lg relative"
                style={{ 
                  height: data.startValue * scale,
                  background: 'linear-gradient(180deg, #6B7280 0%, #4B5563 100%)'
                }}
              >
                <div className="absolute -top-12 left-0 right-0 text-center">
                  <p className="text-2xl font-bold text-white">{data.startValue.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">{previousQuarter}</p>
                </div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-medium">
                  Start
                </div>
              </div>
            </motion.div>

            {/* Changes Section */}
            <div className="flex-1 flex items-end justify-center gap-4 mx-8">
              {stageData.map((stage, index) => {
                const barHeight = Math.abs(stage.change) * scale;
                const isPositive = stage.change > 0;
                const bottomOffset = Math.min(stage.startY, stage.endY) * scale;
                
                return (
                  <motion.div
                    key={stage.name}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.15 + 0.3 }}
                    className="relative"
                    style={{ 
                      width: '100px',
                      marginBottom: bottomOffset
                    }}
                  >
                    {/* Connecting Arrow */}
                    {index === 0 && (
                      <ArrowRight className="absolute -left-8 bottom-0 w-6 h-6 text-gray-500" />
                    )}
                    
                    {/* Change Bar */}
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: barHeight }}
                      transition={{ duration: 0.5, delay: index * 0.15 + 0.3 }}
                      className="w-full rounded-lg relative"
                      style={{
                        background: stage.improved 
                          ? 'linear-gradient(180deg, #10B981 0%, #059669 100%)'
                          : 'linear-gradient(180deg, #EF4444 0%, #DC2626 100%)',
                        boxShadow: stage.improved
                          ? '0 4px 12px rgba(16, 185, 129, 0.3)'
                          : '0 4px 12px rgba(239, 68, 68, 0.3)'
                      }}
                    >
                      {/* Value Inside Bar */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <p className="text-white font-bold text-lg">
                          {stage.improved ? '+' : ''}{stage.change}
                        </p>
                      </div>
                      
                      {/* Top Label */}
                      <div className="absolute -top-16 left-0 right-0 text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                          {stage.improved ? (
                            <TrendingUp className="w-4 h-4 text-green-400" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-400" />
                          )}
                          <p className={`text-sm font-medium ${
                            stage.improved ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {Math.abs(stage.percentage).toFixed(1)}pp better
                          </p>
                        </div>
                      </div>
                      
                      {/* Bottom Label */}
                      <div className="absolute -bottom-8 left-0 right-0 text-center">
                        <p className="text-xs text-gray-300 font-medium">
                          {stage.name.replace('→', ' to ')}
                        </p>
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>

            {/* Ending Bar - Q4 */}
            <motion.div
              initial={{ height: 0 }}
              animate={{ height: data.endValue * scale }}
              transition={{ duration: 0.5, delay: stageData.length * 0.15 + 0.3 }}
              className="relative"
              style={{ width: '120px' }}
            >
              {/* Arrow pointing to final bar */}
              <ArrowRight className="absolute -left-8 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-500" />
              
              <div 
                className="w-full rounded-t-lg relative"
                style={{ 
                  height: data.endValue * scale,
                  background: 'linear-gradient(180deg, #FB923C 0%, #F97316 100%)',
                  boxShadow: '0 4px 12px rgba(249, 115, 22, 0.3)'
                }}
              >
                <div className="absolute -top-12 left-0 right-0 text-center">
                  <p className="text-2xl font-bold text-white">{data.endValue.toLocaleString()}</p>
                  <p className="text-sm text-gray-400">{currentQuarter}</p>
                </div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-white font-medium">
                  End
                </div>
              </div>
            </motion.div>
          </div>

          {/* Y-Axis */}
          <div className="absolute left-0 top-0 bottom-16 w-8 flex flex-col justify-between text-xs text-gray-500">
            <span>{maxValue.toLocaleString()}</span>
            <span>{Math.round(maxValue * 0.75).toLocaleString()}</span>
            <span>{Math.round(maxValue * 0.5).toLocaleString()}</span>
            <span>{Math.round(maxValue * 0.25).toLocaleString()}</span>
            <span>0</span>
          </div>
        </div>
      </div>

      {/* Summary Box */}
      <div className="p-3 rounded-lg" style={{
        background: 'rgba(30, 41, 59, 0.3)',
        border: '1px solid rgba(255, 255, 255, 0.1)'
      }}>
        <div className="flex justify-between items-center">
          <div>
            <p className="text-xs text-gray-400">Net Change</p>
            <p className={`text-lg font-bold ${
              data.endValue > data.startValue ? 'text-green-400' : 'text-red-400'
            }`}>
              {data.endValue > data.startValue ? '+' : ''}{(data.endValue - data.startValue).toLocaleString()} HCPs
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Biggest Improvement</p>
            <p className="text-sm font-medium text-green-400">
              {stageData.filter(s => s.improved).sort((a, b) => b.change - a.change)[0]?.name || 'N/A'}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">Needs Attention</p>
            <p className="text-sm font-medium text-red-400">
              {stageData.filter(s => !s.improved).sort((a, b) => a.change - b.change)[0]?.name || 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}