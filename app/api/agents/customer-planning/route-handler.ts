// Server-only handler for customer planning API
// This file isolates server-side dependencies from client bundle

import { CustomerPlanningAgent } from '@/lib/agents/customer-planning';
import { generateMockHCPs } from '@/lib/data/mock-data';

// Create a singleton instance server-side only
let agentInstance: CustomerPlanningAgent | null = null;

export function getAgent() {
  if (!agentInstance) {
    agentInstance = new CustomerPlanningAgent();
  }
  return agentInstance;
}

export { generateMockHCPs };