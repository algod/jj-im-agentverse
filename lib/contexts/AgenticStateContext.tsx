'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { PHARMA_BARRIERS } from '@/lib/types/pharma';

export interface CustomBarrier {
  id: string;
  name: string;
  description: string;
  category: string;
  severity: 'High' | 'Medium' | 'Low';
  affectedHCPs: number;
  kpiMapping?: string[];
  createdAt: Date;
}

export interface ModificationEvent {
  type: 'barrier_added' | 'parameter_updated' | 'threshold_modified' | 'data_refreshed';
  timestamp: Date;
  data: any;
  impact?: {
    affectedHCPs?: number;
    opportunityChange?: string;
    segmentShifts?: Record<string, number>;
  };
}

export interface VisualizationUpdate {
  component: string;
  data: any;
  animation?: 'morph' | 'transition' | 'highlight' | 'fade';
}

interface AgenticState {
  // Barriers including custom ones
  barriers: any[];
  customBarriers: CustomBarrier[];
  
  // HCP data
  totalHCPs: number;
  hcpSegments: Record<string, number>;
  
  // Opportunity metrics
  totalOpportunity: string;
  opportunityBreakdown: {
    depth: string;
    breadth: string;
  };
  
  // Module-specific data
  moduleData: Record<string, any>;
  
  // Modification history
  modifications: ModificationEvent[];
  
  // Pending visualization updates
  visualizationUpdates: VisualizationUpdate[];
}

interface AgenticStateContextType {
  state: AgenticState;
  
  // Actions
  addCustomBarrier: (barrier: Omit<CustomBarrier, 'id' | 'createdAt'>) => void;
  updateModuleData: (moduleId: string, data: any) => void;
  applyModification: (modification: ModificationEvent) => void;
  applyVisualizationUpdate: (update: VisualizationUpdate) => void;
  clearVisualizationUpdates: () => void;
  refreshData: () => Promise<void>;
  
  // Computed values
  getAllBarriers: () => any[];
  getModuleData: (moduleId: string) => any;
  hasCustomBarriers: () => boolean;
}

const AgenticStateContext = createContext<AgenticStateContextType | undefined>(undefined);

export function AgenticStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AgenticState>({
    barriers: PHARMA_BARRIERS,
    customBarriers: [],
    totalHCPs: 2847,
    hcpSegments: {
      'Champions': 427,
      'Growers': 569,
      'Converters': 712,
      'Maintainers': 854,
      'Defenders': 285
    },
    totalOpportunity: '$45M',
    opportunityBreakdown: {
      depth: '$28M',
      breadth: '$17M'
    },
    moduleData: {},
    modifications: [],
    visualizationUpdates: []
  });

  // Add custom barrier
  const addCustomBarrier = useCallback((barrier: Omit<CustomBarrier, 'id' | 'createdAt'>) => {
    const newBarrier: CustomBarrier = {
      ...barrier,
      id: `B${String(state.customBarriers.length + 6).padStart(3, '0')}`,
      createdAt: new Date()
    };
    
    setState(prev => ({
      ...prev,
      customBarriers: [...prev.customBarriers, newBarrier],
      modifications: [...prev.modifications, {
        type: 'barrier_added',
        timestamp: new Date(),
        data: newBarrier,
        impact: {
          affectedHCPs: barrier.affectedHCPs,
          opportunityChange: '+$3.2M',
          segmentShifts: {
            'Converters': +142,
            'Growers': +89
          }
        }
      }]
    }));
    
    // Trigger visualization update
    applyVisualizationUpdate({
      component: 'BarrierDistribution',
      data: { 
        barrierAdded: newBarrier.name,
        newPercentage: (newBarrier.affectedHCPs / 2847) * 100
      },
      animation: 'morph'
    });
  }, [state.customBarriers.length]);

  // Update module-specific data
  const updateModuleData = useCallback((moduleId: string, data: any) => {
    setState(prev => ({
      ...prev,
      moduleData: {
        ...prev.moduleData,
        [moduleId]: {
          ...prev.moduleData[moduleId],
          ...data,
          lastUpdated: new Date()
        }
      }
    }));
  }, []);

  // Apply modification from Gemini
  const applyModification = useCallback((modification: ModificationEvent) => {
    setState(prev => ({
      ...prev,
      modifications: [...prev.modifications, modification]
    }));
    
    // Handle specific modification types
    if (modification.type === 'barrier_added' && modification.data) {
      addCustomBarrier(modification.data);
    }
    
    // Update segments if impacted
    if (modification.impact?.segmentShifts) {
      setState(prev => ({
        ...prev,
        hcpSegments: Object.entries(prev.hcpSegments).reduce((acc, [key, value]) => {
          const shift = modification.impact?.segmentShifts?.[key] || 0;
          acc[key] = value + shift;
          return acc;
        }, {} as Record<string, number>)
      }));
    }
    
    // Update opportunity if changed
    if (modification.impact?.opportunityChange) {
      setState(prev => ({
        ...prev,
        totalOpportunity: modification.impact?.opportunityChange || prev.totalOpportunity
      }));
    }
  }, [addCustomBarrier]);

  // Apply visualization update
  const applyVisualizationUpdate = useCallback((update: VisualizationUpdate) => {
    setState(prev => ({
      ...prev,
      visualizationUpdates: [...prev.visualizationUpdates, update]
    }));
  }, []);

  // Clear visualization updates after processing
  const clearVisualizationUpdates = useCallback(() => {
    setState(prev => ({
      ...prev,
      visualizationUpdates: []
    }));
  }, []);

  // Refresh data from backend/mock service
  const refreshData = useCallback(async () => {
    try {
      const response = await fetch('/api/agents/state/current');
      if (response.ok) {
        const data = await response.json();
        setState(prev => ({
          ...prev,
          ...data,
          modifications: [...prev.modifications, {
            type: 'data_refreshed',
            timestamp: new Date(),
            data: null
          }]
        }));
      }
    } catch (error) {
      console.error('Failed to refresh data:', error);
    }
  }, []);

  // Computed values
  const getAllBarriers = useCallback(() => {
    return [...state.barriers, ...state.customBarriers];
  }, [state.barriers, state.customBarriers]);

  const getModuleData = useCallback((moduleId: string) => {
    return state.moduleData[moduleId] || {};
  }, [state.moduleData]);

  const hasCustomBarriers = useCallback(() => {
    return state.customBarriers.length > 0;
  }, [state.customBarriers]);

  // Subscribe to SSE for real-time updates (optional future enhancement)
  useEffect(() => {
    // Could add WebSocket or SSE connection here for real-time sync
    return () => {
      // Cleanup
    };
  }, []);

  const value: AgenticStateContextType = {
    state,
    addCustomBarrier,
    updateModuleData,
    applyModification,
    applyVisualizationUpdate,
    clearVisualizationUpdates,
    refreshData,
    getAllBarriers,
    getModuleData,
    hasCustomBarriers
  };

  return (
    <AgenticStateContext.Provider value={value}>
      {children}
    </AgenticStateContext.Provider>
  );
}

export function useAgenticState() {
  const context = useContext(AgenticStateContext);
  if (!context) {
    throw new Error('useAgenticState must be used within AgenticStateProvider');
  }
  return context;
}