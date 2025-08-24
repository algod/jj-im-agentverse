'use client';

import { FlowVisualizationApple } from '@/components/agent-verse/FlowVisualizationApple';
import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function Home() {
  return (
    <ProtectedRoute>
      <FlowVisualizationApple />
    </ProtectedRoute>
  );
}