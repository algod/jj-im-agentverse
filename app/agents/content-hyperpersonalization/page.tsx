'use client';

import { useState, useEffect } from 'react';
import { Target, Sparkles } from 'lucide-react';
import { zsColors } from '@/lib/design-system/zs-colors';
import { DarkThemeWrapper } from '@/components/design-system/DarkThemeWrapper';
import { AgentHeader } from '@/components/ui/AgentHeader';
import { appleTheme } from '@/components/design-system/AppleTheme';
import {
  BarChart, Bar, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';

// Content Personalization Data from Orchestration Workflow
const personalizationResults = {
  microAffinityAnalysis: {
    featuresAnalyzed: 12,
    customersProcessed: 2847,
    affinityDimensions: ['Digital/Face', 'Text/Images', 'Key Messages', 'CTA Location', 'Tone']
  },
  contentMapping: [
    { microsegment: 'Champions', topFeatures: ['Digital Focus', 'Text Heavy', 'Study Design'], engagement: 140 },
    { microsegment: 'Growers', topFeatures: ['Face Present', 'Key Messages', 'Safety Info'], engagement: 125 },
    { microsegment: 'Converters', topFeatures: ['Images Heavy', 'Patient Stories', 'CTA Top'], engagement: 110 },
    { microsegment: 'Maintainers', topFeatures: ['Text/Image Mix', 'Guidelines', 'CTA Bottom'], engagement: 85 },
    { microsegment: 'Defenders', topFeatures: ['Digital Minimal', 'Infographics', 'Multiple CTAs'], engagement: 70 }
  ],
  contentRecommendations: [
    { segment: 'Champions', content: 'Clinical Study Results', channel: 'Email', expectedLift: '140%' },
    { segment: 'Growers', content: 'Patient Success Stories', channel: 'Digital', expectedLift: '125%' },
    { segment: 'Converters', content: 'Treatment Guidelines', channel: 'Rep Visit', expectedLift: '110%' },
    { segment: 'Maintainers', content: 'Safety Updates', channel: 'Webinar', expectedLift: '85%' },
    { segment: 'Defenders', content: 'Peer Testimonials', channel: 'Conference', expectedLift: '70%' }
  ],
  contentTags: {
    retrieved: 1245,
    mapped: 1189,
    coverage: '95.5%'
  },
  personalizationMetrics: {
    affinityThreshold: 0.7,
    recommendationsPerSegment: 5,
    expectedImprovement: '50-140%',
    deploymentReadiness: 'Ready'
  }
};

function ContentPersonalizationDashboard() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);
    return () => clearTimeout(timer);
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-white">Loading Content Personalization...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* Micro-Affinity Analysis */}
      <div className="bg-white rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: appleTheme.colors.text.primary }}>
          Micro-Affinity Analysis
        </h3>
        <div className="grid grid-cols-3 gap-6 text-center">
          <div>
            <p className="text-3xl font-bold" style={{ color: '#10B981' }}>
              {personalizationResults.microAffinityAnalysis.featuresAnalyzed}
            </p>
            <p className="text-sm" style={{ color: appleTheme.colors.text.secondary }}>Features Analyzed</p>
          </div>
          <div>
            <p className="text-3xl font-bold" style={{ color: '#10B981' }}>
              {personalizationResults.microAffinityAnalysis.customersProcessed.toLocaleString()}
            </p>
            <p className="text-sm" style={{ color: appleTheme.colors.text.secondary }}>Customers Processed</p>
          </div>
          <div>
            <p className="text-3xl font-bold" style={{ color: '#10B981' }}>
              {personalizationResults.contentTags.coverage}
            </p>
            <p className="text-sm" style={{ color: appleTheme.colors.text.secondary }}>Content Coverage</p>
          </div>
        </div>
      </div>

      {/* Content Mapping by Microsegment */}
      <div className="bg-white rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: appleTheme.colors.text.primary }}>
          Content Personalization by Microsegment
        </h3>
        <div className="space-y-3">
          {personalizationResults.contentMapping.map((mapping) => (
            <div key={mapping.microsegment} className="p-4 rounded-lg border" 
              style={{ borderColor: zsColors.neutral.lightGray }}>
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium" style={{ color: appleTheme.colors.text.primary }}>
                    {mapping.microsegment}
                  </p>
                  <p className="text-xs mt-1" style={{ color: appleTheme.colors.text.secondary }}>
                    {mapping.topFeatures.join(', ')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-bold" style={{ color: '#10B981' }}>
                    +{mapping.engagement}%
                  </p>
                  <p className="text-xs" style={{ color: appleTheme.colors.text.secondary }}>Expected Lift</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Personalized Content Recommendations */}
      <div className="bg-white rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: appleTheme.colors.text.primary }}>
          Personalized Content Recommendations
        </h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={personalizationResults.contentMapping}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="microsegment" angle={-20} textAnchor="end" height={80} />
            <YAxis />
            <Tooltip 
              formatter={(value: any) => [`+${value}%`, 'Expected Lift']}
              labelFormatter={(label) => `${label} Segment`}
            />
            <Bar dataKey="engagement" fill="#10B981" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Content Recommendations Table */}
      <div className="bg-white rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4" style={{ color: appleTheme.colors.text.primary }}>
          Recommended Content by Segment & Channel
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b" style={{ borderColor: zsColors.neutral.lightGray }}>
                <th className="text-left py-2 text-sm font-medium" style={{ color: appleTheme.colors.text.primary }}>
                  Segment
                </th>
                <th className="text-left py-2 text-sm font-medium" style={{ color: appleTheme.colors.text.primary }}>
                  Content Type
                </th>
                <th className="text-left py-2 text-sm font-medium" style={{ color: appleTheme.colors.text.primary }}>
                  Channel
                </th>
                <th className="text-left py-2 text-sm font-medium" style={{ color: appleTheme.colors.text.primary }}>
                  Expected Lift
                </th>
              </tr>
            </thead>
            <tbody>
              {personalizationResults.contentRecommendations.map((rec, index) => (
                <tr key={index} className="border-b" style={{ borderColor: zsColors.neutral.lightGray }}>
                  <td className="py-3 text-sm font-medium" style={{ color: appleTheme.colors.text.primary }}>
                    {rec.segment}
                  </td>
                  <td className="py-3 text-sm" style={{ color: appleTheme.colors.text.primary }}>
                    {rec.content}
                  </td>
                  <td className="py-3 text-sm" style={{ color: appleTheme.colors.text.primary }}>
                    {rec.channel}
                  </td>
                  <td className="py-3 text-sm font-bold" style={{ color: '#10B981' }}>
                    +{rec.expectedLift}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Affinity Dimensions & Deployment Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4" style={{ color: appleTheme.colors.text.primary }}>
            Affinity Dimensions
          </h3>
          <div className="space-y-3">
            {personalizationResults.microAffinityAnalysis.affinityDimensions.map((dim) => (
              <div key={dim} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#10B981' }} />
                <span className="text-sm" style={{ color: appleTheme.colors.text.primary }}>{dim}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4" style={{ color: appleTheme.colors.text.primary }}>
            Deployment Status
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-3xl font-bold" style={{ color: '#10B981' }}>
                {personalizationResults.personalizationMetrics.deploymentReadiness}
              </p>
              <p className="text-sm" style={{ color: appleTheme.colors.text.secondary }}>System Status</p>
            </div>
            <div>
              <p className="text-lg font-medium" style={{ color: appleTheme.colors.text.primary }}>
                Expected Improvement: {personalizationResults.personalizationMetrics.expectedImprovement}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p style={{ color: appleTheme.colors.text.secondary }}>Content Tagged:</p>
                <p style={{ color: appleTheme.colors.text.primary }}>{personalizationResults.contentTags.mapped}/{personalizationResults.contentTags.retrieved}</p>
              </div>
              <div>
                <p style={{ color: appleTheme.colors.text.secondary }}>Affinity Threshold:</p>
                <p style={{ color: appleTheme.colors.text.primary }}>{personalizationResults.personalizationMetrics.affinityThreshold}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ContentHyperpersonalizationPage() {
  return (
    <DarkThemeWrapper>
      <div className="min-h-screen relative overflow-hidden"
        style={{ 
          background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)'
        }}>
        {/* Ambient background effect */}
        <div className="absolute inset-0 opacity-10 pointer-events-none">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-200 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-200 rounded-full blur-3xl animate-pulse" 
            style={{ animationDelay: '1s' }} />
        </div>

        {/* Agent Header */}
        <AgentHeader agentName="Content Hyper-personalization" agentIcon={Sparkles} agentColor="#8b5cf6" />
        
        <div className="relative z-10 p-6 pt-20">
          <ContentPersonalizationDashboard />
        </div>
      </div>
    </DarkThemeWrapper>
  );
}