'use client';

import { ProtectedRoute } from '@/components/auth/ProtectedRoute';

export default function AgentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}