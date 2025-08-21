'use client';

import { useState, useEffect } from 'react';
import { 
  FileText, Check, X, AlertCircle, Download, Edit3, Eye, 
  ChevronDown, Search, Filter, BarChart3, Shield, TrendingUp,
  RefreshCw, CheckCircle, XCircle, Info, FileCheck, Copy
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart, Bar, LineChart, Line, RadarChart, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PolarGrid, PolarAngleAxis, PolarRadiusAxis, RadialBarChart, RadialBar
} from 'recharts';

interface Asset {
  id: string;
  name: string;
  category: string;
  status: 'accelerated' | 'manual';
  complianceScore: number;
  similarityScore: number;
  channel: string;
  lastModified: string;
  reviewCount: number;
  overridden?: boolean;
  overrideReason?: string;
}

interface AssetReviewModuleProps {
  selectedAssetId?: string;
  onAssetSelect?: (assetId: string) => void;
  onOverride?: (assetId: string, newStatus: string, reason: string) => void;
  configurationApplied?: boolean;
}

// Asset categories with realistic pharma content
const assetCategories: Record<string, Asset[]> = {
  'Email Templates': [
    { id: 'email_001', name: 'HCP_Welcome_Email_v3', category: 'Email', status: 'accelerated', complianceScore: 92, similarityScore: 88, channel: 'Email', lastModified: '2024-01-15', reviewCount: 3 },
    { id: 'email_002', name: 'Patient_Enrollment_Confirmation', category: 'Email', status: 'manual', complianceScore: 68, similarityScore: 45, channel: 'Email', lastModified: '2024-01-14', reviewCount: 1 },
    { id: 'email_003', name: 'Conference_Followup_Template', category: 'Email', status: 'accelerated', complianceScore: 85, similarityScore: 92, channel: 'Email', lastModified: '2024-01-13', reviewCount: 2 },
    { id: 'email_004', name: 'Clinical_Trial_Results_Update', category: 'Email', status: 'manual', complianceScore: 72, similarityScore: 58, channel: 'Email', lastModified: '2024-01-12', reviewCount: 0 },
    { id: 'email_005', name: 'Dosing_Reminder_Series', category: 'Email', status: 'accelerated', complianceScore: 94, similarityScore: 86, channel: 'Email', lastModified: '2024-01-11', reviewCount: 4 }
  ],
  'HCP Materials': [
    { id: 'hcp_001', name: 'Product_Monograph_2024', category: 'Brochure', status: 'manual', complianceScore: 78, similarityScore: 62, channel: 'Print', lastModified: '2024-01-10', reviewCount: 2 },
    { id: 'hcp_002', name: 'Safety_Information_Sheet', category: 'Brochure', status: 'accelerated', complianceScore: 96, similarityScore: 94, channel: 'Print', lastModified: '2024-01-09', reviewCount: 5 },
    { id: 'hcp_003', name: 'Efficacy_Data_Presentation', category: 'Presentation', status: 'accelerated', complianceScore: 88, similarityScore: 79, channel: 'Digital', lastModified: '2024-01-08', reviewCount: 3 },
    { id: 'hcp_004', name: 'Prescribing_Guidelines_v2', category: 'Guide', status: 'manual', complianceScore: 74, similarityScore: 51, channel: 'Print', lastModified: '2024-01-07', reviewCount: 1 }
  ],
  'Patient Materials': [
    { id: 'patient_001', name: 'Patient_Starter_Kit', category: 'Kit', status: 'accelerated', complianceScore: 91, similarityScore: 85, channel: 'Print', lastModified: '2024-01-06', reviewCount: 4 },
    { id: 'patient_002', name: 'Treatment_Journey_Guide', category: 'Guide', status: 'manual', complianceScore: 69, similarityScore: 48, channel: 'Digital', lastModified: '2024-01-05', reviewCount: 2 },
    { id: 'patient_003', name: 'Side_Effects_Management', category: 'Brochure', status: 'accelerated', complianceScore: 87, similarityScore: 82, channel: 'Print', lastModified: '2024-01-04', reviewCount: 3 }
  ],
  'Digital Assets': [
    { id: 'digital_001', name: 'Interactive_MOA_Animation', category: 'Video', status: 'manual', complianceScore: 71, similarityScore: 55, channel: 'Web', lastModified: '2024-01-03', reviewCount: 1 },
    { id: 'digital_002', name: 'Virtual_Detail_Aid', category: 'Interactive', status: 'accelerated', complianceScore: 93, similarityScore: 89, channel: 'Tablet', lastModified: '2024-01-02', reviewCount: 5 },
    { id: 'digital_003', name: 'Dosing_Calculator_App', category: 'Tool', status: 'accelerated', complianceScore: 95, similarityScore: 91, channel: 'Mobile', lastModified: '2024-01-01', reviewCount: 6 }
  ],
  'Conference Materials': [
    { id: 'conf_001', name: 'Booth_Display_Panels', category: 'Display', status: 'accelerated', complianceScore: 89, similarityScore: 84, channel: 'Event', lastModified: '2023-12-30', reviewCount: 3 },
    { id: 'conf_002', name: 'Speaker_Slide_Deck', category: 'Presentation', status: 'manual', complianceScore: 73, similarityScore: 59, channel: 'Event', lastModified: '2023-12-29', reviewCount: 2 },
    { id: 'conf_003', name: 'Leave_Behind_Brochure', category: 'Brochure', status: 'accelerated', complianceScore: 90, similarityScore: 87, channel: 'Print', lastModified: '2023-12-28', reviewCount: 4 }
  ]
};

// Compliance checks data
const complianceChecks = [
  { check: 'Superlative Check', status: 'Failed', severity: 'High', detail: 'Found 3 instances of unsubstantiated superlative claims' },
  { check: 'Presence Of Disclaimer', status: 'Passed', severity: 'Critical', detail: 'All required disclaimers present and correctly formatted' },
  { check: 'ISI Exact Match', status: 'Passed', severity: 'Critical', detail: 'Important Safety Information matches approved version' },
  { check: 'Reference Format Check', status: 'Passed', severity: 'Medium', detail: 'All references formatted according to guidelines' },
  { check: 'Claim Superiority', status: 'Review', severity: 'High', detail: 'One claim needs additional substantiation' },
  { check: 'Grammar And Spell Check', status: 'Passed', severity: 'Low', detail: 'No grammatical or spelling errors detected' },
  { check: 'Logo Dimension Checks', status: 'Passed', severity: 'Medium', detail: 'Brand logos meet size and placement requirements' },
  { check: 'Font Type Check', status: 'Passed', severity: 'Low', detail: 'All fonts comply with brand guidelines' },
  { check: 'Prescribing Information', status: 'Passed', severity: 'Critical', detail: 'PI link present and accessible' },
  { check: 'Claims And Reference Check', status: 'Review', severity: 'High', detail: '2 claims require updated references' }
];

// Similarity analysis data
const similarityData = [
  { component: 'Indication', score: 95, benchmark: 90 },
  { component: 'Claims', score: 78, benchmark: 85 },
  { component: 'ISI Content', score: 92, benchmark: 95 },
  { component: 'Visual Style', score: 86, benchmark: 80 },
  { component: 'CTA', score: 71, benchmark: 75 }
];

export function AssetReviewModule({
  selectedAssetId,
  onAssetSelect,
  onOverride,
  configurationApplied
}: AssetReviewModuleProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'summary' | 'detailed'>('summary');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [showPDFAnnotation, setShowPDFAnnotation] = useState(false);

  // Get all assets
  const allAssets = Object.values(assetCategories).flat();
  
  // Filter assets based on category and search
  const filteredAssets = allAssets.filter(asset => {
    const matchesCategory = selectedCategory === 'all' || Object.entries(assetCategories)
      .find(([cat, assets]) => cat === selectedCategory && assets.includes(asset));
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Initialize selected asset
  useEffect(() => {
    if (selectedAssetId) {
      const asset = allAssets.find(a => a.id === selectedAssetId);
      if (asset) setSelectedAsset(asset);
    } else if (filteredAssets.length > 0) {
      setSelectedAsset(filteredAssets[0]);
    }
  }, [selectedAssetId, filteredAssets]);

  // Stats calculation
  const acceleratedCount = filteredAssets.filter(a => a.status === 'accelerated').length;
  const manualCount = filteredAssets.filter(a => a.status === 'manual').length;
  const avgComplianceScore = Math.round(
    filteredAssets.reduce((acc, a) => acc + a.complianceScore, 0) / (filteredAssets.length || 1)
  );
  const avgSimilarityScore = Math.round(
    filteredAssets.reduce((acc, a) => acc + a.similarityScore, 0) / (filteredAssets.length || 1)
  );

  const handleAssetSelect = (asset: Asset) => {
    setSelectedAsset(asset);
    if (onAssetSelect) onAssetSelect(asset.id);
  };

  const handleOverride = () => {
    if (selectedAsset && overrideReason) {
      const newStatus = selectedAsset.status === 'accelerated' ? 'manual' : 'accelerated';
      if (onOverride) onOverride(selectedAsset.id, newStatus, overrideReason);
      setShowOverrideModal(false);
      setOverrideReason('');
    }
  };

  const handleAnnotatePDF = () => {
    setShowPDFAnnotation(true);
  };

  return (
    <div className="h-full flex flex-col space-y-4">
      {/* Streamlined Header Controls */}
      <div className="bg-gray-800/50 rounded-xl p-5 shadow-lg">
        {/* Top Row - Filters and View Toggle */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            {/* Search Bar */}
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search assets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-gray-900/50 text-white rounded-lg text-sm placeholder-gray-500 border border-gray-700 hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              />
            </div>

            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-4 py-2 bg-gray-900/50 text-white rounded-lg text-sm font-medium border border-gray-700 hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
            >
              <option value="all">All Categories</option>
              {Object.keys(assetCategories).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          {/* View Mode Toggle - Improved Design */}
          <div className="flex items-center bg-gray-900/50 rounded-lg border border-gray-700 p-0.5">
            <button
              onClick={() => setViewMode('summary')}
              className={`px-5 py-1.5 rounded-md transition-all duration-200 text-sm font-medium ${
                viewMode === 'summary' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              Summary
            </button>
            <button
              onClick={() => setViewMode('detailed')}
              className={`px-5 py-1.5 rounded-md transition-all duration-200 text-sm font-medium ${
                viewMode === 'detailed' 
                  ? 'bg-blue-600 text-white shadow-sm' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
              }`}
            >
              Detailed
            </button>
          </div>
        </div>

        {/* Bottom Row - Asset Selection and Actions */}
        <div className="flex items-center gap-3">
          <select
            value={selectedAsset?.id || ''}
            onChange={(e) => {
              const asset = allAssets.find(a => a.id === e.target.value);
              if (asset) handleAssetSelect(asset);
            }}
            className="flex-1 px-4 py-2.5 bg-gray-900/50 text-white rounded-lg text-sm font-medium border border-gray-700 hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          >
            {filteredAssets.map(asset => (
              <option key={asset.id} value={asset.id}>
                {asset.name} • {asset.status === 'accelerated' ? '✓ Accelerated' : '⚠️ Manual Review'}
              </option>
            ))}
          </select>

          <div className="flex gap-2">
            <button
              onClick={handleAnnotatePDF}
              className="px-4 py-2.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 active:bg-purple-800 transition-all duration-200 flex items-center gap-2 font-medium text-sm shadow-sm hover:shadow-md"
            >
              <FileText size={16} />
              Annotate PDF
            </button>
            
            <button
              onClick={() => setShowOverrideModal(true)}
              className="px-4 py-2.5 bg-gray-700 text-white rounded-lg hover:bg-gray-600 active:bg-gray-800 transition-all duration-200 flex items-center gap-2 font-medium text-sm border border-gray-600 hover:border-gray-500"
            >
              <RefreshCw size={16} />
              Override
            </button>
          </div>
        </div>
      </div>

      {/* Summary Stats - Improved Design */}
      <div className="grid grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-green-900/30 to-green-900/10 rounded-lg p-4 border border-green-800/50">
          <div className="text-3xl font-bold text-green-400">{acceleratedCount}</div>
          <div className="text-xs text-green-300/70 font-medium mt-1">Accelerated</div>
        </div>
        <div className="bg-gradient-to-br from-orange-900/30 to-orange-900/10 rounded-lg p-4 border border-orange-800/50">
          <div className="text-3xl font-bold text-orange-400">{manualCount}</div>
          <div className="text-xs text-orange-300/70 font-medium mt-1">Manual Review</div>
        </div>
        <div className="bg-gradient-to-br from-blue-900/30 to-blue-900/10 rounded-lg p-4 border border-blue-800/50">
          <div className="text-3xl font-bold text-blue-400">{avgComplianceScore}%</div>
          <div className="text-xs text-blue-300/70 font-medium mt-1">Avg Compliance</div>
        </div>
        <div className="bg-gradient-to-br from-purple-900/30 to-purple-900/10 rounded-lg p-4 border border-purple-800/50">
          <div className="text-3xl font-bold text-purple-400">{avgSimilarityScore}%</div>
          <div className="text-xs text-purple-300/70 font-medium mt-1">Avg Similarity</div>
        </div>
      </div>

      {/* Main Content Area - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        {viewMode === 'summary' ? (
          /* Summary View */
          <div className="grid grid-cols-2 gap-4">
            {/* Compliance Summary - Refined */}
            <div className="bg-gray-800/50 rounded-xl p-6 shadow-lg border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                <div className="p-1.5 bg-blue-500/20 rounded-lg">
                  <Shield className="w-4 h-4 text-blue-400" />
                </div>
                Compliance Summary
              </h3>
              {selectedAsset && (
                <div className="space-y-4">
                  {/* Circular Progress Indicators */}
                  <div className="flex justify-center gap-8 mb-6">
                    <div className="relative">
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="#374151"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="#10B981"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 40 * selectedAsset.complianceScore / 100} ${2 * Math.PI * 40}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-white">{selectedAsset.complianceScore}%</div>
                          <div className="text-xs text-gray-400">Compliance</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="relative">
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="#374151"
                          strokeWidth="8"
                          fill="none"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          stroke="#3B82F6"
                          strokeWidth="8"
                          fill="none"
                          strokeDasharray={`${2 * Math.PI * 40 * selectedAsset.similarityScore / 100} ${2 * Math.PI * 40}`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-white">{selectedAsset.similarityScore}%</div>
                          <div className="text-xs text-gray-400">Similarity</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status Badge - Refined */}
                  <div className={`p-4 rounded-lg border-l-4 ${
                    selectedAsset.status === 'accelerated' 
                      ? 'bg-green-900/20 border-green-500' 
                      : 'bg-orange-900/20 border-orange-500'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-gray-400 uppercase tracking-wider">Status</span>
                        <p className="text-sm font-semibold text-white mt-1">
                          {selectedAsset.status === 'accelerated' ? 'Accelerated Approval' : 'Manual Review Required'}
                        </p>
                      </div>
                      {selectedAsset.status === 'accelerated' ? (
                        <CheckCircle className="w-6 h-6 text-green-400" />
                      ) : (
                        <AlertCircle className="w-6 h-6 text-orange-400" />
                      )}
                    </div>
                    {selectedAsset.overridden && (
                      <p className="text-xs text-gray-400 mt-3 flex items-center gap-1">
                        <Info size={12} />
                        Overridden: {selectedAsset.overrideReason}
                      </p>
                    )}
                  </div>

                  {/* Quick Actions - Improved */}
                  <div className="flex gap-2 mt-4">
                    <button className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 active:bg-blue-800 transition-all duration-200 shadow-sm hover:shadow-md">
                      Approve
                    </button>
                    <button className="flex-1 px-4 py-2.5 bg-gray-700 text-white rounded-lg text-sm font-medium hover:bg-gray-600 active:bg-gray-800 transition-all duration-200 border border-gray-600">
                      Request Changes
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Guideline Checks - Enhanced */}
            <div className="bg-gray-800/50 rounded-xl p-6 shadow-lg border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                <div className="p-1.5 bg-green-500/20 rounded-lg">
                  <FileCheck className="w-4 h-4 text-green-400" />
                </div>
                Guideline Check Results
              </h3>
              <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                {complianceChecks.slice(0, 6).map((check, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="flex items-center justify-between p-3 bg-gray-900/30 rounded-lg hover:bg-gray-900/50 transition-all duration-200 cursor-pointer border border-transparent hover:border-gray-700"
                  >
                    <div className="flex items-center gap-3">
                      {check.status === 'Passed' ? (
                        <Check className="w-5 h-5 text-green-500" />
                      ) : check.status === 'Review' ? (
                        <AlertCircle className="w-5 h-5 text-yellow-500" />
                      ) : (
                        <X className="w-5 h-5 text-red-500" />
                      )}
                      <span className="text-sm text-gray-300">{check.check}</span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      check.status === 'Passed' ? 'bg-green-900/50 text-green-400' : 
                      check.status === 'Review' ? 'bg-yellow-900/50 text-yellow-400' :
                      'bg-red-900/50 text-red-400'
                    }`}>
                      {check.status}
                    </span>
                  </motion.div>
                ))}
              </div>
              
              {/* Similarity Analysis Chart - Improved */}
              <div className="mt-6 pt-6 border-t border-gray-700">
                <h4 className="text-sm font-semibold text-gray-300 mb-4">Similarity Analysis</h4>
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={similarityData} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis type="number" domain={[0, 100]} stroke="#9CA3AF" />
                    <YAxis dataKey="component" type="category" stroke="#9CA3AF" width={80} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151' }}
                      formatter={(value: any, name: any) => {
                        if (name === 'score') return [`${value}%`, 'Score'];
                        if (name === 'benchmark') return [`${value}%`, 'Benchmark'];
                        return [value, name];
                      }}
                    />
                    <Bar dataKey="score" fill="#3B82F6" />
                    <Bar dataKey="benchmark" fill="#6B7280" opacity={0.5} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          /* Detailed View */
          <div className="space-y-4">
            {/* Asset Information Header */}
            {selectedAsset && (
              <div className="bg-gray-800/50 rounded-xl p-6 shadow-lg border border-gray-700/50">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-white mb-2">{selectedAsset.name}</h2>
                    <div className="flex gap-4 text-sm text-gray-400">
                      <span>Category: {selectedAsset.category}</span>
                      <span>Channel: {selectedAsset.channel}</span>
                      <span>Modified: {selectedAsset.lastModified}</span>
                      <span>Reviews: {selectedAsset.reviewCount}</span>
                    </div>
                  </div>
                  <div className={`px-4 py-2 rounded-lg font-medium ${
                    selectedAsset.status === 'accelerated'
                      ? 'bg-green-900/30 text-green-400 border border-green-700'
                      : 'bg-orange-900/30 text-orange-400 border border-orange-700'
                  }`}>
                    {selectedAsset.status === 'accelerated' ? 'Accelerated Approval' : 'Manual Review'}
                  </div>
                </div>
              </div>
            )}

            {/* Detailed Compliance Analysis */}
            <div className="bg-gray-800/50 rounded-xl p-6 shadow-lg border border-gray-700/50">
              <h3 className="text-lg font-semibold text-white mb-5 flex items-center gap-2">
                <div className="p-1.5 bg-blue-500/20 rounded-lg">
                  <Shield className="w-4 h-4 text-blue-400" />
                </div>
                Detailed Compliance Analysis
              </h3>
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
                {complianceChecks.map((check, idx) => (
                  <motion.div
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`border-l-4 pl-4 py-3 ${
                      check.status === 'Passed' ? 'border-green-500' :
                      check.status === 'Review' ? 'border-yellow-500' :
                      'border-red-500'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {check.status === 'Passed' ? (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          ) : check.status === 'Review' ? (
                            <AlertCircle className="w-5 h-5 text-yellow-500" />
                          ) : (
                            <XCircle className="w-5 h-5 text-red-500" />
                          )}
                          <span className="font-medium text-white">{check.check}</span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            check.severity === 'Critical' ? 'bg-red-900/50 text-red-400' :
                            check.severity === 'High' ? 'bg-orange-900/50 text-orange-400' :
                            check.severity === 'Medium' ? 'bg-yellow-900/50 text-yellow-400' :
                            'bg-blue-900/50 text-blue-400'
                          }`}>
                            {check.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 ml-8">{check.detail}</p>
                        {check.status !== 'Passed' && (
                          <div className="mt-2 ml-8 flex gap-2">
                            <button className="text-xs px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors">
                              View Suggestion
                            </button>
                            <button className="text-xs px-3 py-1 bg-gray-600 text-white rounded hover:bg-gray-700 transition-colors">
                              Apply Fix
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Override Modal */}
      <AnimatePresence>
        {showOverrideModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
            onClick={() => setShowOverrideModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-gray-900 rounded-xl p-6 max-w-md w-full mx-4 border border-gray-700"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-lg font-semibold text-white mb-4">Override Recommendation</h3>
              <p className="text-sm text-gray-400 mb-4">
                You are about to override the MLR engine recommendation for this asset.
                Please provide a justification for audit purposes.
              </p>
              <textarea
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                placeholder="Enter justification for override..."
                className="w-full h-32 px-4 py-3 bg-gray-800 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleOverride}
                  disabled={!overrideReason}
                  className="flex-1 px-4 py-2.5 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:bg-gray-700 disabled:text-gray-500 transition-colors font-medium"
                >
                  Confirm Override
                </button>
                <button
                  onClick={() => setShowOverrideModal(false)}
                  className="flex-1 px-4 py-2.5 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PDF Annotation Overlay */}
      <AnimatePresence>
        {showPDFAnnotation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center z-50"
            onClick={() => setShowPDFAnnotation(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl p-8 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Email Template - MLR Annotated</h3>
                <button
                  onClick={() => setShowPDFAnnotation(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              
              {/* Email Template Content with Annotations */}
              <div className="border-2 border-gray-200 rounded-lg p-6 relative">
                <div className="space-y-4 font-sans">
                  <div className="border-b pb-4">
                    <p className="text-sm text-gray-600">From: Medical Information Team</p>
                    <p className="text-sm text-gray-600">To: Healthcare Provider</p>
                    <p className="text-sm text-gray-600">Subject: New Clinical Data Available for [Product Name]</p>
                  </div>
                  
                  <div className="space-y-4">
                    <p className="text-gray-800">Dear Dr. [Name],</p>
                    
                    <div className="relative">
                      <p className="text-gray-800">
                        We are pleased to share 
                        <span className="bg-yellow-200 px-1 mx-1 relative">
                          groundbreaking
                          <span className="absolute -top-8 left-0 bg-yellow-500 text-white text-xs px-2 py-1 rounded whitespace-nowrap">
                            ⚠️ Superlative - needs substantiation
                          </span>
                        </span>
                        results from our recent Phase III clinical trial demonstrating the efficacy of [Product Name] in treating [Indication].
                      </p>
                    </div>
                    
                    <div className="relative">
                      <p className="text-gray-800">
                        Key findings include:
                      </p>
                      <ul className="list-disc ml-6 mt-2 space-y-1">
                        <li className="text-gray-800">
                          <span className="bg-green-200 px-1">Significant improvement in primary endpoint (p&lt;0.001)</span>
                          <span className="ml-2 text-green-600 text-xs">✓ Properly referenced</span>
                        </li>
                        <li className="text-gray-800">Well-tolerated safety profile consistent with previous studies</li>
                        <li className="text-gray-800">
                          <span className="bg-red-200 px-1">Superior to all competitors</span>
                          <span className="ml-2 text-red-600 text-xs">✗ Unsubstantiated claim</span>
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded border-l-4 border-blue-500">
                      <p className="text-sm text-gray-700 font-medium">
                        <span className="bg-green-200 px-1">Important Safety Information</span>
                        <span className="ml-2 text-green-600 text-xs">✓ ISI present and matches approved version</span>
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        [Product Name] is contraindicated in patients with known hypersensitivity...
                      </p>
                    </div>
                    
                    <p className="text-gray-800">
                      For full prescribing information, please visit 
                      <span className="text-blue-600 underline bg-green-200 px-1 mx-1">www.productname.com/pi</span>
                      <span className="text-green-600 text-xs">✓ PI link present</span>
                    </p>
                    
                    <div className="pt-4 border-t">
                      <p className="text-gray-800">Best regards,</p>
                      <p className="text-gray-800">Medical Information Team</p>
                    </div>
                  </div>
                </div>
                
                {/* Annotation Legend */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2">MLR Review Legend:</h4>
                  <div className="flex gap-4 text-xs">
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 bg-green-200 rounded"></span> Approved
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 bg-yellow-200 rounded"></span> Needs Review
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-4 h-4 bg-red-200 rounded"></span> Must Fix
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="flex gap-3 mt-6">
                <button className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center gap-2">
                  <Download size={18} />
                  Download Annotated PDF
                </button>
                <button className="px-6 py-2.5 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium flex items-center gap-2">
                  <Copy size={18} />
                  Copy Feedback
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(156, 163, 175, 0.1);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(156, 163, 175, 0.3);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(156, 163, 175, 0.5);
        }
      `}</style>
    </div>
  );
}