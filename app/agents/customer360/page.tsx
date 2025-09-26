'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Database, Cloud, Upload, CheckCircle2, Settings, 
  Download, RefreshCw, Users, Activity, 
  BarChart3, FileText, Zap, ArrowRight
} from 'lucide-react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { AgentHeader } from '@/components/ui/AgentHeader';

const dataSources = [
  {
    id: 'cscan',
    name: 'CSCAN',
    description: 'Data source for customer insights',
    status: 'connected',
    tables: [
      'Activation Meeting Calendar CAR-T',
      'Call Activity (all Brands)',
      'Account Grouping',
      'aCoach',
      'CAR-T Market Status Assessment (MSA) Site Status',
      'Chargeback Data / Kaiser / Sprycel',
      'IQVIA National Prescriber Audit (NPA) Monthly',
      'SP Dispense & Start Form',
      'Budget Projection',
      'Avalare - Medical Policy for Oncology',
      'Alignment Master (US)',
      'McKesson Copay - Daily',
      'Veeva Email Data (hCelgene)',
      'SHS Patient Transactional Data (PTD)',
      'Patient Hub - Camzyos',
      'Patient Hub - Zeposia (MS/UC)',
      'SHS Patient Lab Data / Quest / NeoGenomics',
      'Zoho HCP Out of Specification Data',
      'Speaker Program / HCP Connect',
      'Customer and Product Reference Data Monthly',
      'REMS Anonymized Patient Data',
      'Demand 2.0 data',
      'Shipment & Returns Data',
      'BMS Smart Alerts',
      'Target List & Segmentation Feeds- CV',
      'Time Absence Reporting',
      'Expense Reporting - SAP',
      'BMS Scorecard and transplant reports',
      'Wearable Shipment Extract - Hibbert',
      'FASST - Zeposia',
      'Veeva Link - Scientific Experts',
      'Qpharma Samples data',
      'FASST - HEM Call Activity',
      'C-SCAN Utilization Report (CUR) Phase 3',
      'Consultant Links Activity',
      'Call Planning / Multi Channel Cycle plan / CV only',
      'Sales Patient Claims Call Activity Alignment',
      'KarXT HCP Triggers',
      'Access and Affinity Monitor data',
      'FASST CV'
    ],
    lastSync: '2 minutes ago',
    recordCount: '2.4M'
  },
  {
    id: 'edl',
    name: 'EDL (Enterprise Data Lake)',
    description: 'Comprehensive enterprise data repository',
    status: 'connected',
    tables: [
      'DTC_Feeds',
      'DOMO',
      '3rd_Party_Datasets',
      'Website_Activity',
      'Event_Data'
    ],
    lastSync: '1 minute ago',
    recordCount: '1.8M'
  },
  {
    id: 'external',
    name: 'Other External Sources',
    description: 'Additional data feeds and external integrations',
    status: 'connected',
    tables: [
      'Adhoc_Data_Feeds',
      'SFTP_Drops',
      'Excel_Data_Feeds'
    ],
    lastSync: '3 minutes ago',
    recordCount: '650K'
  }
];

const ingestionPipeline = [
  { name: 'Data Extraction', status: 'completed', duration: '1m 45s' },
  { name: 'Quality Validation', status: 'completed', duration: '35s' },
  { name: 'Schema Mapping', status: 'completed', duration: '1m 10s' },
  { name: 'Data Enrichment', status: 'completed', duration: '2m 05s' },
  { name: 'Index Creation', status: 'completed', duration: '1m 20s' },
  { name: 'Agent Distribution', status: 'completed', duration: '45s' }
];

export default function Customer360Page() {
  const [selectedSource, setSelectedSource] = useState<string | null>('cscan');
  const [isIngesting, setIsIngesting] = useState(false);

  // Calculate total live streams from all data sources (count all data feeds)
  const totalLiveStreams = dataSources.reduce((total, source) => total + source.tables.length, 0);

  const handleDataIngestion = () => {
    setIsIngesting(true);
    // Simulate data ingestion process
    setTimeout(() => setIsIngesting(false), 5000);
  };

  return (
    <DarkThemeWrapper>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
        {/* Agent Header */}
        <AgentHeader agentName="Customer 360" agentIcon={Database} agentColor="#06b6d4" />

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-6 py-8 pt-24">
          <div className="space-y-8">
            
            {/* Connection Status Overview */}
            <div className="grid grid-cols-3 gap-6">
              {dataSources.map((source, index) => (
                <motion.div
                  key={source.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-4 rounded-xl cursor-pointer transition-all duration-300 ${
                    selectedSource === source.id 
                      ? 'bg-cyan-100 border-cyan-300' 
                      : 'bg-white/80 border-gray-200'
                  } border backdrop-blur-sm`}
                  onClick={() => setSelectedSource(source.id)}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${
                        source.status === 'connected' ? 'bg-green-400' : 'bg-red-400'
                      }`} />
                      <span className="text-sm font-medium text-gray-900">{source.name}</span>
                    </div>
                    <Cloud className="w-4 h-4 text-gray-600" />
                  </div>
                  
                  
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-700">Records</span>
                      <span className="text-cyan-400">{source.recordCount}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-gray-700">Last Sync</span>
                      <span className="text-green-400">{source.lastSync}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Data Tables & Ingestion Control */}
            <div className="grid grid-cols-2 gap-8">
              
              {/* Available Data Tables */}
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Available Data Tables</h3>
                  <div className="flex items-center gap-2">
                    <RefreshCw className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-gray-400">Auto-refresh enabled</span>
                  </div>
                </div>
                
                {selectedSource ? (
                  <div className="space-y-3">
                    <div className="mb-4 p-3 bg-gray-900/30 rounded-lg border border-gray-700/20">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-300">
                          {dataSources.find(s => s.id === selectedSource)?.tables.length} data feeds available
                        </span>
                        <span className="text-xs text-cyan-400">
                          {selectedSource === 'cscan' ? 'All CSCAN Data Catalogue feeds' : 'Active feeds'}
                        </span>
                      </div>
                    </div>
                    <div className="max-h-96 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                      {dataSources.find(s => s.id === selectedSource)?.tables.map((table, index) => (
                        <motion.div
                          key={table}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: Math.min(index * 0.02, 0.5) }}
                          className="flex items-center justify-between p-2.5 bg-gray-900/50 rounded-lg border border-gray-700/30 hover:bg-gray-900/70 transition-colors duration-200"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <FileText className="w-3.5 h-3.5 text-cyan-400 flex-shrink-0" />
                            <span className="text-xs font-medium text-gray-900 truncate" title={table}>
                              {table}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-xs text-green-400">✓</span>
                            <button className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                              Preview
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Database className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">Select a data source to view available tables</p>
                  </div>
                )}
              </div>

              {/* Data Ingestion Pipeline */}
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Ingestion Pipeline</h3>
                  <button
                    onClick={handleDataIngestion}
                    disabled={isIngesting}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-all duration-300 ${
                      isIngesting 
                        ? 'bg-cyan-600/30 text-cyan-300 cursor-not-allowed' 
                        : 'bg-cyan-600 text-white hover:bg-cyan-500'
                    }`}
                  >
                    {isIngesting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Ingesting...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Start Ingestion
                      </>
                    )}
                  </button>
                </div>
                
                <div className="space-y-3">
                  {ingestionPipeline.map((step, index) => (
                    <motion.div
                      key={step.name}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        step.status === 'completed' 
                          ? 'bg-green-900/20 border-green-500/30' 
                          : step.status === 'in-progress'
                          ? 'bg-yellow-900/20 border-yellow-500/30'
                          : 'bg-gray-900/30 border-gray-700/30'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {step.status === 'completed' ? (
                          <CheckCircle2 className="w-4 h-4 text-green-400" />
                        ) : step.status === 'in-progress' ? (
                          <RefreshCw className="w-4 h-4 text-yellow-400 animate-spin" />
                        ) : (
                          <div className="w-4 h-4 rounded-full border-2 border-gray-500" />
                        )}
                        <span className="text-sm font-medium text-gray-900">{step.name}</span>
                      </div>
                      <span className={`text-xs ${
                        step.status === 'completed' ? 'text-green-400' : 'text-gray-400'
                      }`}>
                        {step.duration}
                      </span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            {/* Data Quality & Distribution Metrics */}
            <div className="grid grid-cols-3 gap-6">
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <BarChart3 className="w-5 h-5 text-cyan-400" />
                  <h4 className="text-lg font-semibold text-gray-900">Data Quality Score</h4>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-cyan-400 mb-2">94.2%</div>
                  <p className="text-sm text-gray-400">Overall quality across all sources</p>
                </div>
              </div>

              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-5 h-5 text-green-400" />
                  <h4 className="text-lg font-semibold text-gray-900">Total HCPs</h4>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-400 mb-2">2,847</div>
                  <p className="text-sm text-gray-400">Unique healthcare professionals</p>
                </div>
              </div>

              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <Activity className="w-5 h-5 text-purple-400" />
                  <h4 className="text-lg font-semibold text-gray-900">Live Streams</h4>
                </div>
                <div className="text-center">
                  <div className="text-4xl font-bold text-purple-400 mb-2">{totalLiveStreams}</div>
                  <p className="text-sm text-gray-400">Real-time data feeds active</p>
                </div>
              </div>
            </div>

            {/* Next Steps */}
            <div className="bg-gradient-to-r from-cyan-50 to-blue-50 rounded-xl p-6 border border-cyan-200">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Data Foundation Ready</h4>
                  <p className="text-gray-700">
                    Your unified customer data is now available for downstream agents. 
                    Customer Planning Agent can now access enriched HCP profiles and engagement history.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-sm text-gray-400">Next: Customer Planning</div>
                    <div className="text-xs text-cyan-400">Ready to start microsegmentation</div>
                  </div>
                  <ArrowRight className="w-6 h-6 text-cyan-400" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </DarkThemeWrapper>
  );
}