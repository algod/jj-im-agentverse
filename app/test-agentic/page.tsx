'use client';

import { useState, useEffect } from 'react';
import { useAgenticState } from '@/lib/contexts/AgenticStateContext';
import { motion } from 'framer-motion';
import { Plus, RefreshCw, CheckCircle, AlertCircle } from 'lucide-react';

export default function TestAgenticPage() {
  const agenticState = useAgenticState();
  const [testStatus, setTestStatus] = useState<string>('ready');
  const [testResults, setTestResults] = useState<any[]>([]);

  // Test scenario: Add a custom barrier
  const testAddBarrier = async () => {
    setTestStatus('testing');
    const testResult = { test: 'Add Custom Barrier', status: 'running', details: '' };
    setTestResults([testResult]);

    try {
      // Call the API to add a barrier
      const response = await fetch('/api/agents/gemini-contextual-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: "Add a new barrier called 'Treatment Mode Preference' for HCPs who prefer oral medications over injectables. This affects about 35% of HCPs.",
          agentId: 'customer',
          moduleId: 'persona',
          sessionId: 'test-session'
        })
      });

      const data = await response.json();
      
      if (data.success && data.executionResult?.success) {
        testResult.status = 'success';
        testResult.details = `Barrier added successfully. ${data.executionResult.affectedHCPs} HCPs affected.`;
        
        // Verify state was updated
        const barriers = agenticState.getAllBarriers();
        const hasNewBarrier = barriers.some(b => b.name === 'Treatment Mode Preference');
        
        if (hasNewBarrier) {
          testResult.details += ' State verified ✓';
        }
      } else {
        testResult.status = 'failed';
        testResult.details = 'Failed to add barrier';
      }
    } catch (error) {
      testResult.status = 'error';
      testResult.details = `Error: ${error}`;
    }

    setTestResults([testResult]);
    setTestStatus('complete');
  };

  // Test scenario: Update parameters
  const testUpdateParameters = async () => {
    setTestStatus('testing');
    const testResult = { test: 'Update Parameters', status: 'running', details: '' };
    setTestResults([testResult]);

    try {
      const response = await fetch('/api/agents/gemini-contextual-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: "Increase the weight of formulary barriers to 45% and decrease referral pathway barriers to 20%",
          agentId: 'customer',
          moduleId: 'persona',
          sessionId: 'test-session'
        })
      });

      const data = await response.json();
      
      if (data.success) {
        testResult.status = 'success';
        testResult.details = 'Parameters updated successfully';
      } else {
        testResult.status = 'failed';
        testResult.details = 'Failed to update parameters';
      }
    } catch (error) {
      testResult.status = 'error';
      testResult.details = `Error: ${error}`;
    }

    setTestResults([testResult]);
    setTestStatus('complete');
  };

  // Test scenario: Query with context
  const testContextualQuery = async () => {
    setTestStatus('testing');
    const testResult = { test: 'Contextual Query', status: 'running', details: '' };
    setTestResults([testResult]);

    try {
      const response = await fetch('/api/agents/gemini-contextual-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: "What's the ROI impact if we remove formulary barriers for the top 500 HCPs?",
          agentId: 'customer',
          moduleId: 'persona',
          sessionId: 'test-session'
        })
      });

      const data = await response.json();
      
      if (data.success && data.response) {
        testResult.status = 'success';
        testResult.details = 'Contextual response received';
        console.log('Response:', data.response);
      } else {
        testResult.status = 'failed';
        testResult.details = 'Failed to get contextual response';
      }
    } catch (error) {
      testResult.status = 'error';
      testResult.details = `Error: ${error}`;
    }

    setTestResults([testResult]);
    setTestStatus('complete');
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Agentic AI Test Suite</h1>
        
        {/* Current State Display */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Current State</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-gray-400">Total HCPs</p>
              <p className="text-2xl font-bold">{agenticState.state.totalHCPs}</p>
            </div>
            <div>
              <p className="text-gray-400">Total Opportunity</p>
              <p className="text-2xl font-bold">{agenticState.state.totalOpportunity}</p>
            </div>
            <div>
              <p className="text-gray-400">Standard Barriers</p>
              <p className="text-2xl font-bold">{agenticState.state.barriers.length}</p>
            </div>
            <div>
              <p className="text-gray-400">Custom Barriers</p>
              <p className="text-2xl font-bold">{agenticState.state.customBarriers.length}</p>
            </div>
          </div>
          
          {agenticState.state.customBarriers.length > 0 && (
            <div className="mt-4">
              <p className="text-gray-400 mb-2">Custom Barriers:</p>
              {agenticState.state.customBarriers.map(barrier => (
                <div key={barrier.id} className="bg-gray-700 rounded p-2 mb-2">
                  <p className="font-medium">{barrier.name}</p>
                  <p className="text-sm text-gray-400">{barrier.description}</p>
                  <p className="text-sm text-orange-400">Affects {barrier.affectedHCPs} HCPs</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Test Controls */}
        <div className="bg-gray-800 rounded-lg p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">Test Scenarios</h2>
          <div className="space-y-4">
            <button
              onClick={testAddBarrier}
              disabled={testStatus === 'testing'}
              className="w-full px-4 py-3 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-600 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Test Add Custom Barrier
            </button>
            
            <button
              onClick={testUpdateParameters}
              disabled={testStatus === 'testing'}
              className="w-full px-4 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
              Test Update Parameters
            </button>
            
            <button
              onClick={testContextualQuery}
              disabled={testStatus === 'testing'}
              className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 rounded-lg flex items-center justify-center gap-2 transition-colors"
            >
              <CheckCircle className="w-5 h-5" />
              Test Contextual Query
            </button>
          </div>
        </div>

        {/* Test Results */}
        {testResults.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-4">Test Results</h2>
            <div className="space-y-3">
              {testResults.map((result, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`p-4 rounded-lg ${
                    result.status === 'success' ? 'bg-green-900/30 border border-green-600' :
                    result.status === 'failed' ? 'bg-red-900/30 border border-red-600' :
                    result.status === 'error' ? 'bg-yellow-900/30 border border-yellow-600' :
                    'bg-gray-700 border border-gray-600'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    {result.status === 'success' && <CheckCircle className="w-5 h-5 text-green-500 mt-0.5" />}
                    {result.status === 'failed' && <AlertCircle className="w-5 h-5 text-red-500 mt-0.5" />}
                    {result.status === 'error' && <AlertCircle className="w-5 h-5 text-yellow-500 mt-0.5" />}
                    {result.status === 'running' && (
                      <RefreshCw className="w-5 h-5 text-blue-500 mt-0.5 animate-spin" />
                    )}
                    <div className="flex-1">
                      <p className="font-medium">{result.test}</p>
                      <p className="text-sm text-gray-400 mt-1">{result.details}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Status Indicator */}
        <div className="mt-8 text-center">
          <p className="text-gray-400">
            Status: <span className={`font-medium ${
              testStatus === 'ready' ? 'text-blue-400' :
              testStatus === 'testing' ? 'text-yellow-400' :
              'text-green-400'
            }`}>{testStatus}</span>
          </p>
        </div>
      </div>
    </div>
  );
}