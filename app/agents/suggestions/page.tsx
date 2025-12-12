'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';

// Dynamically import the FieldSuggestionsWorkflowV2 component with no SSR
const FieldSuggestionsWorkflowV2 = dynamic(
  () => import('@/components/agents/FieldSuggestionsWorkflowV2'),
  { 
    ssr: false,
    loading: () => (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-900">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading Field Suggestions Agent...</p>
        </div>
      </div>
    )
  }
);

export default function FieldSuggestionsAgentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <FieldSuggestionsWorkflowV2 />
    </Suspense>
  );
}