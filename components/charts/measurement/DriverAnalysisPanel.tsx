'use client';

import { motion } from 'framer-motion';
import { AlertTriangle, AlertCircle, Info, Target, Users, TrendingUp } from 'lucide-react';

interface Driver {
  factor: string;
  impact: 'high' | 'medium' | 'low';
  affected_hcps: number;
  confidence: number;
  recommendation: string;
}

interface DriverAnalysisPanelProps {
  drivers: Driver[];
}

export function DriverAnalysisPanel({ drivers }: DriverAnalysisPanelProps) {
  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high':
        return { icon: AlertTriangle, color: 'text-red-400', bg: 'bg-red-500/20' };
      case 'medium':
        return { icon: AlertCircle, color: 'text-orange-400', bg: 'bg-orange-500/20' };
      case 'low':
        return { icon: Info, color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
      default:
        return { icon: Info, color: 'text-gray-400', bg: 'bg-gray-500/20' };
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-400';
    if (confidence >= 0.6) return 'text-blue-400';
    return 'text-gray-400';
  };

  return (
    <div className="space-y-3">
      {drivers.map((driver, index) => {
        const impactConfig = getImpactIcon(driver.impact);
        const Icon = impactConfig.icon;
        
        return (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-4 rounded-lg"
            style={{
              background: 'rgba(30, 41, 59, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.1)'
            }}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg ${impactConfig.bg} flex items-center justify-center`}>
                  <Icon className={`w-4 h-4 ${impactConfig.color}`} />
                </div>
                <div>
                  <h4 className="text-sm font-medium text-white">{driver.factor}</h4>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded ${impactConfig.bg} ${impactConfig.color}`}>
                      {driver.impact} impact
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {driver.affected_hcps} HCPs
                    </span>
                  </div>
                </div>
              </div>
              
              {/* Confidence Score */}
              <div className="text-right">
                <p className="text-xs text-gray-400">Confidence</p>
                <p className={`text-lg font-semibold ${getConfidenceColor(driver.confidence)}`}>
                  {(driver.confidence * 100).toFixed(0)}%
                </p>
              </div>
            </div>
            
            {/* Recommendation */}
            <div className="mt-3 p-3 rounded" style={{
              background: 'rgba(20, 27, 45, 0.5)',
              border: '1px solid rgba(255, 255, 255, 0.05)'
            }}>
              <div className="flex items-start gap-2">
                <Target className="w-4 h-4 text-gray-400 mt-0.5" />
                <div>
                  <p className="text-xs font-medium text-gray-400 mb-1">Recommended Action</p>
                  <p className="text-xs text-gray-300">{driver.recommendation}</p>
                </div>
              </div>
            </div>
            
            {/* Impact Visualization */}
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs text-gray-400">Impact Score:</span>
              <div className="flex-1 h-2 bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ 
                    width: driver.impact === 'high' ? '90%' : 
                           driver.impact === 'medium' ? '60%' : '30%' 
                  }}
                  transition={{ delay: index * 0.1 + 0.3, duration: 0.5 }}
                  className={`h-full ${
                    driver.impact === 'high' ? 'bg-gradient-to-r from-red-500 to-orange-500' :
                    driver.impact === 'medium' ? 'bg-gradient-to-r from-orange-500 to-yellow-500' :
                    'bg-gradient-to-r from-yellow-500 to-green-500'
                  }`}
                />
              </div>
            </div>
          </motion.div>
        );
      })}
      
      {/* Summary */}
      <div className="mt-4 p-3 rounded-lg" style={{
        background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.1), rgba(234, 88, 12, 0.1))',
        border: '1px solid rgba(249, 115, 22, 0.3)'
      }}>
        <div className="flex items-center gap-2 mb-2">
          <TrendingUp className="w-4 h-4 text-orange-400" />
          <h4 className="text-xs font-medium text-orange-400">Recovery Analysis Summary</h4>
        </div>
        <p className="text-xs text-gray-300">
          {drivers.filter(d => d.impact === 'high').length} critical factors affecting{' '}
          {drivers.filter(d => d.impact === 'high').reduce((sum, d) => sum + d.affected_hcps, 0)} HCPs
          with immediate recovery potential. Data quality and territory coverage are primary drivers.
          Addressing top 3 factors can recover ~75% of dropped HCPs. Confidence:{' '}
          {(drivers.reduce((sum, d) => sum + d.confidence, 0) / drivers.length * 100).toFixed(0)}%
        </p>
      </div>
    </div>
  );
}