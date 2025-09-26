'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Target, Phone, Mail, Users, CheckCircle2, XCircle, 
  Settings, Filter, Download, Upload, BarChart3,
  Clock, TrendingUp, AlertCircle, ChevronDown, ChevronRight
} from 'lucide-react';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { AgentHeader } from '@/components/ui/AgentHeader';
import * as XLSX from 'xlsx';

// Generate 9-digit BMS ID
const generateBMSId = (index: number) => {
  // Generate a consistent 9-digit number based on index
  const baseId = 100000000 + index; // Start from 100000000 to ensure 9 digits
  return baseId.toString().padStart(9, '0');
};

// Mock data for 12,000 target customers
const generateMockData = () => {
  const segments = ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'];
  const contentCategories = ['Product Education', 'Case Studies', 'Efficacy Data', 'Safety Info', 'Market Access'];
  
  return Array.from({ length: 12000 }, (_, i) => {
    const sfCalls = Math.floor(Math.random() * 7); // 0-6 SF calls
    const repEmails = sfCalls > 0 ? Math.floor(Math.random() * 4) : 0; // 0-3 Rep triggered emails
    
    return {
      id: `HCP_${i + 1}`,
      bmsId: generateBMSId(i),
      name: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'][i % 10]} ${String.fromCharCode(65 + (i % 26))}`,
      segment: segments[i % segments.length],
      sfCalls,
      repEmails,
      emailContent: repEmails > 0 ? Array.from({ length: repEmails }, () => 
        contentCategories[Math.floor(Math.random() * contentCategories.length)]
      ) : [],
      territory: `Territory ${Math.floor(i / 100) + 1}`,
      priority: Math.floor(Math.random() * 5) + 1,
      currentQuarter: 'Q1 2024'
    };
  });
};

const mockCustomers = generateMockData();

// Segment-level summary
const getSegmentSummary = (customers: any[]) => {
  const segments = ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders'];
  return segments.map(segment => {
    const segmentCustomers = customers.filter(c => c.segment === segment);
    const totalSfCalls = segmentCustomers.reduce((sum, c) => sum + c.sfCalls, 0);
    const totalEmails = segmentCustomers.reduce((sum, c) => sum + c.repEmails, 0);
    const avgSfCalls = segmentCustomers.length > 0 ? (totalSfCalls / segmentCustomers.length).toFixed(1) : '0';
    const avgEmails = segmentCustomers.length > 0 ? (totalEmails / segmentCustomers.length).toFixed(1) : '0';
    
    return {
      segment,
      count: segmentCustomers.length,
      totalSfCalls,
      totalEmails,
      avgSfCalls,
      avgEmails,
      accepted: true // Default to accepted
    };
  });
};

export default function CE3OutputsPage() {
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);
  const [segmentSummary, setSegmentSummary] = useState(getSegmentSummary(mockCustomers));
  const [expandedCustomer, setExpandedCustomer] = useState<string | null>(null);
  const [filterSettings, setFilterSettings] = useState({
    minSfCalls: 0,
    maxSfCalls: 6,
    minEmails: 0,
    maxEmails: 3,
    segments: ['Champions', 'Growers', 'Converters', 'Maintainers', 'Defenders']
  });

  // Import Excel functionality
  const handleImportExcel = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const worksheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(worksheet);
        
        console.log('Imported CE3 data:', jsonData);
        // Here you would process the imported data and update state
        alert(`Successfully imported ${jsonData.length} records from CE3`);
      } catch (error) {
        console.error('Error importing file:', error);
        alert('Error importing file. Please check the format.');
      }
    };
    reader.readAsArrayBuffer(file);
  };

  // Excel export function
  const exportToExcel = () => {
    const exportData = mockCustomers.map(customer => ({
      'BMS ID': customer.bmsId,
      'HCP Name': customer.name,
      'Segment': customer.segment,
      'Territory': customer.territory,
      'SF Calls': customer.sfCalls,
      'Rep Triggered Emails': customer.repEmails,
      'Email Content Categories': customer.emailContent.join('; '),
      'Quarter': customer.currentQuarter,
      'Priority': customer.priority
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'CE3 Quarterly Recommendations');

    // Auto-size columns
    const columnWidths = [
      { wch: 12 }, // BMS ID
      { wch: 25 }, // HCP Name
      { wch: 12 }, // Segment
      { wch: 15 }, // Territory
      { wch: 10 }, // SF Calls
      { wch: 20 }, // Rep Triggered Emails
      { wch: 40 }, // Email Content Categories
      { wch: 10 }, // Quarter
      { wch: 8 }   // Priority
    ];
    worksheet['!cols'] = columnWidths;

    // Generate filename with current date
    const currentDate = new Date().toISOString().split('T')[0];
    const filename = `BMS_CE3_Quarterly_Recommendations_${currentDate}.xlsx`;

    XLSX.writeFile(workbook, filename);
  };

  const filteredCustomers = mockCustomers.filter(customer => 
    customer.sfCalls >= filterSettings.minSfCalls &&
    customer.sfCalls <= filterSettings.maxSfCalls &&
    customer.repEmails >= filterSettings.minEmails &&
    customer.repEmails <= filterSettings.maxEmails &&
    filterSettings.segments.includes(customer.segment) &&
    (selectedSegment ? customer.segment === selectedSegment : true)
  );

  const handleSegmentAcceptance = (segment: string, accepted: boolean) => {
    setSegmentSummary(prev => 
      prev.map(s => s.segment === segment ? { ...s, accepted } : s)
    );
  };

  const getSegmentColor = (segment: string) => {
    const colors = {
      'Champions': '#10b981',
      'Growers': '#3b82f6', 
      'Converters': '#f59e0b',
      'Maintainers': '#8b5cf6',
      'Defenders': '#ef4444'
    };
    return colors[segment as keyof typeof colors] || '#6b7280';
  };

  return (
    <DarkThemeWrapper>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-50">
        {/* Agent Header */}
        <AgentHeader agentName="CE3 Outputs" agentIcon={Target} agentColor="#f59e0b" />
        
        {/* Additional Action Bar */}
        <div className="bg-white/90 backdrop-blur-xl border-b border-gray-200 pt-20">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg">
                  <Clock className="w-4 h-4 text-amber-400" />
                  <span className="text-sm text-gray-700">Q1 2024</span>
                </div>
                <p className="text-gray-600">Quarterly Customer Engagement Recommendations</p>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="relative">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleImportExcel}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    id="import-file"
                  />
                  <label
                    htmlFor="import-file"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-black rounded-lg hover:bg-blue-500 transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4" />
                    Import from CE3
                  </label>
                </div>
                <button 
                  onClick={exportToExcel}
                  className="flex items-center gap-2 px-4 py-2 bg-amber-600 text-black rounded-lg hover:bg-amber-500 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Export Excel
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="space-y-8">
            
            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-6">
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <Users className="w-5 h-5 text-blue-400" />
                  <h3 className="text-lg font-semibold text-black">Total Customers</h3>
                </div>
                <div className="text-3xl font-bold text-blue-400 mb-2">12,000</div>
                <p className="text-sm text-gray-600">Target customer universe</p>
              </div>

              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <Phone className="w-5 h-5 text-green-400" />
                  <h3 className="text-lg font-semibold text-black">SF Calls</h3>
                </div>
                <div className="text-3xl font-bold text-green-400 mb-2">
                  {mockCustomers.reduce((sum, c) => sum + c.sfCalls, 0).toLocaleString()}
                </div>
                <p className="text-sm text-gray-600">Recommended calls this quarter</p>
              </div>

              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <Mail className="w-5 h-5 text-purple-400" />
                  <h3 className="text-lg font-semibold text-black">Rep Emails</h3>
                </div>
                <div className="text-3xl font-bold text-purple-400 mb-2">
                  {mockCustomers.reduce((sum, c) => sum + c.repEmails, 0).toLocaleString()}
                </div>
                <p className="text-sm text-gray-600">Triggered email recommendations</p>
              </div>

              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <TrendingUp className="w-5 h-5 text-amber-400" />
                  <h3 className="text-lg font-semibold text-black">Avg per HCP</h3>
                </div>
                <div className="text-lg font-bold text-amber-400 mb-2">
                  {(mockCustomers.reduce((sum, c) => sum + c.sfCalls, 0) / mockCustomers.length).toFixed(1)} calls
                </div>
                <p className="text-sm text-gray-600">
                  {(mockCustomers.reduce((sum, c) => sum + c.repEmails, 0) / mockCustomers.length).toFixed(1)} emails per HCP
                </p>
              </div>
            </div>

            {/* Segment-Level Controls */}
            <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-black">Segment-Level Recommendations</h3>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-600">Accept/Reject by Segment</span>
                  <Settings className="w-4 h-4 text-gray-600" />
                </div>
              </div>
              
              <div className="space-y-4">
                {segmentSummary.map((segment) => (
                  <motion.div
                    key={segment.segment}
                    className={`p-4 rounded-lg border transition-all duration-300 cursor-pointer ${
                      selectedSegment === segment.segment 
                        ? 'bg-gray-700/50 border-amber-500/50' 
                        : 'bg-gray-50 border-gray-300 hover:border-gray-400'
                    }`}
                    onClick={() => setSelectedSegment(
                      selectedSegment === segment.segment ? null : segment.segment
                    )}
                    whileHover={{ scale: 1.01 }}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div 
                          className="w-4 h-4 rounded-full"
                          style={{ backgroundColor: getSegmentColor(segment.segment) }}
                        />
                        <div>
                          <h4 className="font-semibold text-black">{segment.segment}</h4>
                          <p className="text-sm text-gray-600">{segment.count} customers</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <div className="text-lg font-bold text-green-400">{segment.totalSfCalls}</div>
                          <div className="text-xs text-gray-600">{segment.avgSfCalls} avg SF calls</div>
                        </div>
                        <div className="text-center">
                          <div className="text-lg font-bold text-purple-400">{segment.totalEmails}</div>
                          <div className="text-xs text-gray-600">{segment.avgEmails} avg emails</div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSegmentAcceptance(segment.segment, true);
                            }}
                            className={`p-2 rounded-lg transition-colors ${
                              segment.accepted 
                                ? 'bg-green-600 text-black' 
                                : 'bg-gray-200 text-gray-800 hover:bg-green-600/20'
                            }`}
                          >
                            <CheckCircle2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleSegmentAcceptance(segment.segment, false);
                            }}
                            className={`p-2 rounded-lg transition-colors ${
                              !segment.accepted 
                                ? 'bg-red-600 text-black' 
                                : 'bg-gray-200 text-gray-800 hover:bg-red-600/20'
                            }`}
                          >
                            <XCircle className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* HCP-Level Details */}
            {selectedSegment && (
              <div className="bg-white/90 rounded-xl p-6 backdrop-blur-sm border border-gray-200">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-black">
                    {selectedSegment} - HCP Level Overrides
                  </h3>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Filter className="w-4 h-4 text-gray-600" />
                      <span className="text-sm text-gray-600">
                        {filteredCustomers.length} customers
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {filteredCustomers.slice(0, 50).map((customer) => (
                    <motion.div
                      key={customer.id}
                      className="p-3 bg-gray-900/50 rounded-lg border border-gray-700/30 hover:border-gray-600/50 transition-all duration-200"
                      whileHover={{ scale: 1.005 }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <button
                            onClick={() => setExpandedCustomer(
                              expandedCustomer === customer.id ? null : customer.id
                            )}
                            className="text-gray-600 hover:text-black"
                          >
                            {expandedCustomer === customer.id ? (
                              <ChevronDown className="w-4 h-4" />
                            ) : (
                              <ChevronRight className="w-4 h-4" />
                            )}
                          </button>
                          <div>
                            <div className="font-medium text-black">{customer.name}</div>
                            <div className="text-sm text-gray-600">
                              BMS ID: {customer.bmsId} | {customer.territory}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-6">
                          <div className="text-center">
                            <div className="text-sm font-bold text-green-400">{customer.sfCalls}</div>
                            <div className="text-xs text-gray-600">SF Calls</div>
                          </div>
                          <div className="text-center">
                            <div className="text-sm font-bold text-purple-400">{customer.repEmails}</div>
                            <div className="text-xs text-gray-600">Rep Emails</div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min="0"
                              max="6"
                              defaultValue={customer.sfCalls}
                              className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                              placeholder="Calls"
                            />
                            <input
                              type="number"
                              min="0"
                              max="3"
                              defaultValue={customer.repEmails}
                              className="w-16 px-2 py-1 bg-gray-200 text-black rounded text-sm"
                              placeholder="Emails"
                            />
                          </div>
                        </div>
                      </div>
                      
                      {expandedCustomer === customer.id && customer.emailContent.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="mt-3 pt-3 border-t border-gray-300"
                        >
                          <div className="text-sm text-gray-600 mb-2">Recommended Email Content:</div>
                          <div className="flex flex-wrap gap-2">
                            {customer.emailContent.map((content, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-1 bg-purple-600/20 text-purple-300 rounded text-xs border border-purple-500/30"
                              >
                                {content}
                              </span>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  ))}
                  
                  {filteredCustomers.length > 50 && (
                    <div className="text-center py-4">
                      <span className="text-sm text-gray-600">
                        Showing first 50 of {filteredCustomers.length} customers...
                      </span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DarkThemeWrapper>
  );
}