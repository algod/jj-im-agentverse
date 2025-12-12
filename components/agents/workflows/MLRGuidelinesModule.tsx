'use client';

import { useState } from 'react';
import { Check, ChevronDown, Shield, AlertCircle, Zap, FileCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Guideline {
  category: string;
  selected: boolean;
  weight: number;
}

interface SimilarityCriteria {
  element: string;
  selected: boolean;
  compareWith: string;
}

interface MLRGuidelinesModuleProps {
  onGuidelineToggle: (guideline: string) => void;
  onWeightChange: (guideline: string, weight: number) => void;
  onSimilarityToggle: (criteria: string) => void;
  onSimilarityComparisonChange: (criteria: string, comparison: string) => void;
  onApplyConfiguration: () => void;
  onResetConfiguration: () => void;
  onPresetSelect: (preset: string) => void;
  guidelines: Guideline[];
  similarityCriteria: SimilarityCriteria[];
  configurationApplied: boolean;
}

// Categorize guidelines for better organization
const guidelineCategories = {
  'Claims & Safety': [
    'Claim Superiority',
    'Claim Exaggeration', 
    'Downplaying Safety Risks',
    'Superlative Check'
  ],
  'Compliance & Legal': [
    'Prescribing Information',
    'ISI Exact Match',
    'Presence Of Disclaimer',
    'Presence Of Copyright',
    'Claims And Reference Check'
  ],
  'Quality & Format': [
    'Grammar And Spell Check',
    'Reference Format Check',
    'Font Type Check',
    'Preceding Following Text Check'
  ],
  'Visual Standards': [
    'Logo Dimension Checks',
    'Absolute Size Check',
    'Relative Size Check'
  ]
};

// Preset configurations for quick setup
const presetConfigurations = [
  {
    id: 'strict_fda',
    name: 'Strict FDA Compliance',
    icon: Shield,
    color: 'red',
    description: 'Maximum safety and compliance checks',
    metrics: { automation: '45%', accuracy: '99.8%' }
  },
  {
    id: 'standard',
    name: 'Standard Review',
    icon: FileCheck,
    color: 'blue',
    description: 'Balanced approach for most content',
    metrics: { automation: '74%', accuracy: '98.5%' }
  },
  {
    id: 'fast_track',
    name: 'Fast Track',
    icon: Zap,
    color: 'green',
    description: 'Minimal checks for low-risk content',
    metrics: { automation: '92%', accuracy: '95.2%' }
  }
];

// Comparison options for similarity checks
const comparisonOptions = [
  { value: 'approved_assets', label: 'Approved Assets', count: 156 },
  { value: 'industry_standards', label: 'Industry Standards', count: 89 },
  { value: 'previous_versions', label: 'Previous Versions', count: 234 },
  { value: 'competitor_materials', label: 'Competitor Materials', count: 67 }
];

export function MLRGuidelinesModule({
  onGuidelineToggle,
  onWeightChange,
  onSimilarityToggle,
  onSimilarityComparisonChange,
  onApplyConfiguration,
  onResetConfiguration,
  onPresetSelect,
  guidelines,
  similarityCriteria,
  configurationApplied
}: MLRGuidelinesModuleProps) {
  const [selectedPreset, setSelectedPreset] = useState<string | null>(null);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('Claims & Safety');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handlePresetSelect = (presetId: string) => {
    setSelectedPreset(presetId);
    onPresetSelect(presetId);
  };

  const getCategoryStats = (category: string) => {
    const categoryGuidelines = guidelineCategories[category as keyof typeof guidelineCategories];
    const selected = guidelines.filter(g => 
      categoryGuidelines.includes(g.category) && g.selected
    ).length;
    return { selected, total: categoryGuidelines.length };
  };

  const getTotalStats = () => {
    const selected = guidelines.filter(g => g.selected).length;
    const avgWeight = guidelines.filter(g => g.selected)
      .reduce((acc, g) => acc + g.weight, 0) / (selected || 1);
    return { selected, total: guidelines.length, avgWeight: Math.round(avgWeight) };
  };

  const stats = getTotalStats();

  return (
    <div className="space-y-6">
      {/* Preset Configurations */}
      <div className="bg-gray-800/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Quick Configuration Presets</h3>
        <div className="grid grid-cols-3 gap-4">
          {presetConfigurations.map((preset) => {
            const Icon = preset.icon;
            const isSelected = selectedPreset === preset.id;
            return (
              <motion.button
                key={preset.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handlePresetSelect(preset.id)}
                className={`relative p-4 rounded-lg border-2 transition-all ${
                  isSelected 
                    ? `border-${preset.color}-500 bg-${preset.color}-900/20` 
                    : 'border-gray-700 bg-gray-900/50 hover:border-gray-600'
                }`}
              >
                {isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className={`absolute top-2 right-2 w-6 h-6 bg-${preset.color}-500 rounded-full flex items-center justify-center`}
                  >
                    <Check className="w-4 h-4 text-white" />
                  </motion.div>
                )}
                <div className="flex flex-col items-center text-center">
                  <Icon className={`w-8 h-8 mb-2 text-${preset.color}-400`} />
                  <h4 className="text-sm font-medium text-white mb-1">{preset.name}</h4>
                  <p className="text-xs text-gray-400 mb-3">{preset.description}</p>
                  <div className="flex gap-4 text-xs">
                    <div>
                      <span className="text-gray-500">Automation: </span>
                      <span className="text-green-400">{preset.metrics.automation}</span>
                    </div>
                    <div>
                      <span className="text-gray-500">Accuracy: </span>
                      <span className="text-blue-400">{preset.metrics.accuracy}</span>
                    </div>
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Configuration Stats */}
      <div className="bg-gray-800/50 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-xs text-gray-400">Active Guidelines</span>
              <p className="text-2xl font-bold text-white">{stats.selected}/{stats.total}</p>
            </div>
            <div>
              <span className="text-xs text-gray-400">Avg Weight</span>
              <p className="text-2xl font-bold text-blue-400">{stats.avgWeight}%</p>
            </div>
            <div>
              <span className="text-xs text-gray-400">Est. Automation</span>
              <p className="text-2xl font-bold text-green-400">
                {Math.round(100 - (stats.selected / stats.total) * 55)}%
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-sm text-blue-400 hover:text-blue-300 flex items-center gap-1"
          >
            {showAdvanced ? 'Hide' : 'Show'} Advanced
            <ChevronDown className={`w-4 h-4 transition-transform ${showAdvanced ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {/* Categorized Guidelines */}
      <div className="bg-gray-800/50 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-white">Content Guidelines Configuration</h3>
          <div className="flex gap-2">
            <button 
              onClick={() => {
                guidelines.forEach(g => onGuidelineToggle(g.category));
              }}
              className="text-xs px-3 py-1 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
            >
              Select All
            </button>
            <button 
              onClick={() => {
                guidelines.filter(g => g.selected).forEach(g => onGuidelineToggle(g.category));
              }}
              className="text-xs px-3 py-1 bg-gray-700 text-gray-300 rounded hover:bg-gray-600"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {Object.entries(guidelineCategories).map(([category, items]) => {
            const categoryStats = getCategoryStats(category);
            const isExpanded = expandedCategory === category;
            
            return (
              <div key={category} className="border border-gray-700 rounded-lg overflow-hidden">
                <button
                  onClick={() => setExpandedCategory(isExpanded ? null : category)}
                  className="w-full px-4 py-3 bg-gray-900/50 hover:bg-gray-900/70 transition-colors flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                    <span className="text-sm font-medium text-white">{category}</span>
                    <span className="text-xs px-2 py-1 bg-gray-700 rounded text-gray-400">
                      {categoryStats.selected}/{categoryStats.total} active
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        items.forEach(item => {
                          const guideline = guidelines.find(g => g.category === item);
                          if (guideline && !guideline.selected) {
                            onGuidelineToggle(item);
                          }
                        });
                      }}
                      className="text-xs px-2 py-1 text-blue-400 hover:text-blue-300"
                    >
                      Enable All
                    </button>
                  </div>
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 space-y-2 bg-gray-800/30">
                        {items.map(item => {
                          const guideline = guidelines.find(g => g.category === item);
                          if (!guideline) return null;
                          
                          return (
                            <motion.div
                              key={item}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="flex items-center justify-between p-3 bg-gray-900/50 rounded hover:bg-gray-900/70 transition-colors"
                            >
                              <div className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={guideline.selected}
                                  onChange={() => onGuidelineToggle(item)}
                                  className="w-4 h-4 text-blue-500 rounded cursor-pointer focus:ring-2 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-300">{item}</span>
                              </div>
                              
                              {showAdvanced && guideline.selected && (
                                <div className="flex items-center gap-2">
                                  <span className="text-xs text-gray-500">Weight:</span>
                                  <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={guideline.weight}
                                    onChange={(e) => onWeightChange(item, parseInt(e.target.value))}
                                    className="w-20 h-1 bg-gray-600 rounded-lg appearance-none cursor-pointer"
                                  />
                                  <span className="text-xs text-gray-400 w-10 text-right">{guideline.weight}%</span>
                                </div>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* Similarity Checks */}
      <div className="bg-gray-800/50 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-white mb-4">Similarity Check Configuration</h3>
        <div className="space-y-3">
          {similarityCriteria.map((criteria) => (
            <div key={criteria.element} className="flex items-center justify-between p-3 bg-gray-900/50 rounded hover:bg-gray-900/70 transition-colors">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={criteria.selected}
                  onChange={() => onSimilarityToggle(criteria.element)}
                  className="w-4 h-4 text-green-500 rounded cursor-pointer focus:ring-2 focus:ring-green-500"
                />
                <span className="text-sm text-gray-300">{criteria.element}</span>
              </div>
              
              <select
                value={criteria.compareWith}
                onChange={(e) => onSimilarityComparisonChange(criteria.element, e.target.value)}
                className="bg-gray-700 text-sm text-gray-300 px-3 py-1 rounded cursor-pointer hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {comparisonOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label} ({option.count})
                  </option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onApplyConfiguration}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
            configurationApplied
              ? 'bg-green-600 text-white'
              : 'bg-blue-600 text-white hover:bg-blue-700'
          }`}
        >
          {configurationApplied ? (
            <>
              <Check className="w-5 h-5" />
              Configuration Applied
            </>
          ) : (
            <>
              <Shield className="w-5 h-5" />
              Apply Configuration
            </>
          )}
        </motion.button>
        
        <button
          onClick={onResetConfiguration}
          className="px-4 py-2 bg-gray-700 text-gray-300 rounded-lg text-sm hover:bg-gray-600 transition-colors"
        >
          Reset to Default
        </button>
      </div>

      {/* Impact Preview */}
      {configurationApplied && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 bg-green-900/30 border border-green-700 rounded-lg"
        >
          <div className="flex items-start gap-3">
            <Check className="w-5 h-5 text-green-400 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-green-400">Configuration Applied Successfully</p>
              <p className="text-xs text-gray-400 mt-1">
                Estimated impact: {Math.round(100 - (stats.selected / stats.total) * 55)}% automation rate, 
                processing {156} assets with new criteria.
              </p>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}