'use client';

import { motion } from 'framer-motion';

interface DynamicCrossTabProps {
  xAxis: string;
  yAxis: string;
  data: {
    total: number;
    [key: string]: any;
  };
}

export function DynamicCrossTab({ xAxis, yAxis, data }: DynamicCrossTabProps) {
  // Get the data for selected axes
  const xData = data[`by${xAxis.charAt(0).toUpperCase()}${xAxis.slice(1)}`] || {};
  const yData = data[`by${yAxis.charAt(0).toUpperCase()}${yAxis.slice(1)}`] || {};
  
  const xLabels = Object.keys(xData);
  const yLabels = Object.keys(yData);
  
  // Generate cross-tab data (mock)
  const generateCrossTabValue = (xLabel: string, yLabel: string) => {
    const xValue = xData[xLabel] || 0;
    const yValue = yData[yLabel] || 0;
    // Simple calculation for demo - in real app would be actual cross-tab data
    return Math.floor((xValue * yValue) / data.total);
  };
  
  // Calculate totals
  const rowTotals = yLabels.map(yLabel => 
    xLabels.reduce((sum, xLabel) => sum + generateCrossTabValue(xLabel, yLabel), 0)
  );
  
  const colTotals = xLabels.map(xLabel => 
    yLabels.reduce((sum, yLabel) => sum + generateCrossTabValue(xLabel, yLabel), 0)
  );
  
  const getHeatmapColor = (value: number) => {
    const max = Math.max(...rowTotals, ...colTotals);
    const intensity = (value / max) * 100;
    
    // Enhanced gradient for better visibility
    if (intensity >= 60) return 'bg-red-600/60 border-red-500';
    if (intensity >= 40) return 'bg-orange-600/50 border-orange-500';
    if (intensity >= 25) return 'bg-yellow-600/40 border-yellow-500';
    if (intensity >= 10) return 'bg-yellow-500/30 border-yellow-400';
    return 'bg-gray-600/20 border-gray-500';
  };
  
  const getTextColor = (value: number) => {
    const max = Math.max(...rowTotals, ...colTotals);
    const intensity = (value / max) * 100;
    
    if (intensity >= 40) return 'text-white font-semibold';
    return 'text-gray-300';
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr>
            <th className="p-2 text-left text-xs font-medium text-gray-400">
              {yAxis} / {xAxis}
            </th>
            {xLabels.map((label) => (
              <th key={label} className="p-2 text-center text-xs font-medium text-gray-400">
                {label}
              </th>
            ))}
            <th className="p-2 text-center text-xs font-medium text-orange-400">Total</th>
          </tr>
        </thead>
        <tbody>
          {yLabels.map((yLabel, yIndex) => (
            <motion.tr
              key={yLabel}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: yIndex * 0.05 }}
            >
              <td className="p-2 text-xs font-medium text-gray-300">{yLabel}</td>
              {xLabels.map((xLabel) => {
                const value = generateCrossTabValue(xLabel, yLabel);
                const percentage = ((value / data.total) * 100).toFixed(1);
                return (
                  <td key={`${xLabel}-${yLabel}`} className="p-2 text-center">
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: yIndex * 0.05 + 0.1 }}
                      className={`inline-block px-2 py-1 rounded border text-xs ${getHeatmapColor(value)} ${getTextColor(value)}`}
                    >
                      <div>{value}</div>
                      <div className="text-[10px] opacity-80">({percentage}%)</div>
                    </motion.div>
                  </td>
                );
              })}
              <td className="p-2 text-center text-xs font-bold text-orange-400">
                {rowTotals[yIndex]}
              </td>
            </motion.tr>
          ))}
          <tr className="border-t border-gray-700">
            <td className="p-2 text-xs font-bold text-orange-400">Total</td>
            {colTotals.map((total, index) => (
              <td key={index} className="p-2 text-center text-xs font-bold text-orange-400">
                {total}
              </td>
            ))}
            <td className="p-2 text-center text-xs font-bold text-orange-400">
              {data.total}
            </td>
          </tr>
        </tbody>
      </table>
      
      {/* Legend */}
      <div className="mt-4 flex items-center gap-4 text-xs text-gray-400">
        <span>Dropoff Intensity:</span>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-600/20 border border-gray-500 rounded" />
          <span>&lt;10%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-500/30 border border-yellow-400 rounded" />
          <span>10-25%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-600/40 border border-yellow-500 rounded" />
          <span>25-40%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-orange-600/50 border border-orange-500 rounded" />
          <span>40-60%</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-600/60 border border-red-500 rounded" />
          <span>&gt;60%</span>
        </div>
      </div>
    </div>
  );
}