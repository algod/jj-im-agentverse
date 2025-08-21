'use client';

import { useState, useEffect, useCallback } from 'react';

// Session duration in milliseconds (5 minutes)
const SESSION_DURATION = 5 * 60 * 1000; // 5 minutes

interface SessionData {
  timestamp: number;
  expiresAt: number;
  data: any;
}

interface UseSessionPersistenceOptions {
  key: string;
  expirationMinutes?: number;
}

export function useSessionPersistence<T = any>(
  options: UseSessionPersistenceOptions
) {
  const { key, expirationMinutes = 5 } = options;
  const sessionKey = `customer_planning_${key}`;
  const expirationMs = expirationMinutes * 60 * 1000;

  // Initialize state from session storage
  const [data, setData] = useState<T | null>(() => {
    if (typeof window === 'undefined') return null;
    
    try {
      const stored = sessionStorage.getItem(sessionKey);
      if (!stored) return null;
      
      const session: SessionData = JSON.parse(stored);
      const now = Date.now();
      
      // Check if session has expired
      if (now > session.expiresAt) {
        sessionStorage.removeItem(sessionKey);
        return null;
      }
      
      return session.data as T;
    } catch (error) {
      console.error('Error loading session data:', error);
      return null;
    }
  });

  // Save data to session storage
  const saveData = useCallback((newData: T) => {
    if (typeof window === 'undefined') return;
    
    try {
      const now = Date.now();
      const session: SessionData = {
        timestamp: now,
        expiresAt: now + expirationMs,
        data: newData
      };
      
      const dataStr = JSON.stringify(session);
      
      // Check size before saving (warn if over 1MB)
      const sizeInBytes = new Blob([dataStr]).size;
      if (sizeInBytes > 1024 * 1024) {
        console.warn(`Session data is large (${(sizeInBytes / 1024 / 1024).toFixed(2)}MB) for key: ${sessionKey}`);
      }
      
      sessionStorage.setItem(sessionKey, dataStr);
      setData(newData);
    } catch (error: any) {
      if (error.name === 'QuotaExceededError') {
        console.error('SessionStorage quota exceeded. Attempting cleanup...');
        
        // Try to clear old sessions
        try {
          const keys = Object.keys(sessionStorage);
          let cleared = 0;
          
          keys.forEach(key => {
            if (key !== sessionKey && key.includes('_config')) {
              try {
                const data = sessionStorage.getItem(key);
                if (data) {
                  const parsed = JSON.parse(data);
                  // Remove if older than 10 minutes
                  if (Date.now() - parsed.timestamp > 10 * 60 * 1000) {
                    sessionStorage.removeItem(key);
                    cleared++;
                  }
                }
              } catch (e) {
                // Remove corrupted data
                sessionStorage.removeItem(key);
                cleared++;
              }
            }
          });
          
          console.log(`Cleared ${cleared} old sessions`);
          
          // Try saving again after cleanup
          sessionStorage.setItem(sessionKey, JSON.stringify({
            timestamp: Date.now(),
            expiresAt: Date.now() + expirationMs,
            data: newData
          }));
          setData(newData);
        } catch (retryError) {
          console.error('Failed to save even after cleanup:', retryError);
          // At least update local state
          setData(newData);
        }
      } else {
        console.error('Error saving session data:', error);
      }
    }
  }, [sessionKey, expirationMs]);

  // Update specific fields in the data
  const updateData = useCallback((updates: Partial<T>) => {
    const newData = { ...(data || {}), ...updates } as T;
    saveData(newData);
  }, [data, saveData]);

  // Clear session data
  const clearSession = useCallback(() => {
    if (typeof window === 'undefined') return;
    
    sessionStorage.removeItem(sessionKey);
    setData(null);
  }, [sessionKey]);

  // Get remaining session time in seconds
  const getRemainingTime = useCallback((): number => {
    if (typeof window === 'undefined') return 0;
    
    try {
      const stored = sessionStorage.getItem(sessionKey);
      if (!stored) return 0;
      
      const session: SessionData = JSON.parse(stored);
      const now = Date.now();
      const remaining = Math.max(0, session.expiresAt - now);
      
      return Math.floor(remaining / 1000); // Return in seconds
    } catch (error) {
      return 0;
    }
  }, [sessionKey]);

  // Check if session is valid
  const isSessionValid = useCallback((): boolean => {
    return getRemainingTime() > 0;
  }, [getRemainingTime]);

  // Clean up expired sessions on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    const checkExpiration = () => {
      if (!isSessionValid()) {
        clearSession();
      }
    };
    
    // Check immediately
    checkExpiration();
    
    // Check every 30 seconds
    const interval = setInterval(checkExpiration, 30000);
    
    return () => clearInterval(interval);
  }, [isSessionValid, clearSession]);

  return {
    data,
    saveData,
    updateData,
    clearSession,
    getRemainingTime,
    isSessionValid
  };
}

// Specific hook for Customer Planning module
export function useCustomerPlanningSession() {
  const performanceSession = useSessionPersistence({
    key: 'performance_config',
    expirationMinutes: 5
  });
  
  const preferenceSession = useSessionPersistence({
    key: 'preference_config',
    expirationMinutes: 5
  });
  
  const potentialSession = useSessionPersistence({
    key: 'potential_config',
    expirationMinutes: 5
  });
  
  const personaSession = useSessionPersistence({
    key: 'persona_results',
    expirationMinutes: 5
  });
  
  const microsegmentationSession = useSessionPersistence({
    key: 'microsegmentation_config',
    expirationMinutes: 5
  });
  
  const chatHistorySession = useSessionPersistence({
    key: 'chat_history',
    expirationMinutes: 5
  });
  
  // Global session metadata
  const globalSession = useSessionPersistence({
    key: 'global_metadata',
    expirationMinutes: 5
  });

  // Save all module states
  const saveModuleState = useCallback((moduleId: string, state: any) => {
    switch (moduleId) {
      case 'performance':
        performanceSession.saveData(state);
        break;
      case 'preference':
        preferenceSession.saveData(state);
        break;
      case 'potential':
        potentialSession.saveData(state);
        break;
      case 'persona':
        personaSession.saveData(state);
        break;
      case 'microsegmentation':
        microsegmentationSession.saveData(state);
        break;
      default:
        break;
    }
    
    // Update global metadata
    globalSession.updateData({
      lastModified: Date.now(),
      lastModule: moduleId
    });
  }, [performanceSession, preferenceSession, potentialSession, personaSession, microsegmentationSession, globalSession]);

  // Get module state
  const getModuleState = useCallback((moduleId: string) => {
    switch (moduleId) {
      case 'performance':
        return performanceSession.data;
      case 'preference':
        return preferenceSession.data;
      case 'potential':
        return potentialSession.data;
      case 'persona':
        return personaSession.data;
      case 'microsegmentation':
        return microsegmentationSession.data;
      default:
        return null;
    }
  }, [performanceSession.data, preferenceSession.data, potentialSession.data, personaSession.data, microsegmentationSession.data]);

  // Clear all sessions
  const clearAllSessions = useCallback(() => {
    performanceSession.clearSession();
    preferenceSession.clearSession();
    potentialSession.clearSession();
    personaSession.clearSession();
    microsegmentationSession.clearSession();
    chatHistorySession.clearSession();
    globalSession.clearSession();
  }, [performanceSession, preferenceSession, potentialSession, personaSession, microsegmentationSession, chatHistorySession, globalSession]);

  // Check if any session is active
  const hasActiveSession = useCallback(() => {
    return globalSession.isSessionValid();
  }, [globalSession]);

  return {
    saveModuleState,
    getModuleState,
    clearAllSessions,
    hasActiveSession,
    getRemainingTime: globalSession.getRemainingTime,
    chatHistory: {
      data: chatHistorySession.data,
      save: chatHistorySession.saveData,
      update: chatHistorySession.updateData,
      clear: chatHistorySession.clearSession
    },
    globalMetadata: globalSession.data
  };
}