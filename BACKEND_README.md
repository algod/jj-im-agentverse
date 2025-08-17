# DCE OmniVerse Backend Implementation

## Overview
This document describes the robust backend implementation for DCE OmniVerse, featuring Gemini 2.5 Pro integration, PostgreSQL database, and dynamic agent-based Q&A processing.

## Architecture Components

### 1. Database Layer (PostgreSQL + Prisma)
- **Schema**: Comprehensive data model with 20+ tables
- **Key Entities**: HCPs, Barriers, Performance Metrics, Opportunities, Microsegments
- **ORM**: Prisma for type-safe database access
- **Location**: `/prisma/schema.prisma`

### 2. Agentic AI Layer (Gemini 2.5 Pro)
- **Base Agent**: `/lib/agents/enhanced-base-agent.ts`
- **Customer Planning Agent**: `/lib/agents/customer-planning/agent.ts`
- **Features**:
  - Tool-based architecture for database queries
  - Reasoning trace for explainable AI
  - Context-aware responses
  - Streaming support

### 3. API Layer
- **Endpoint**: `/api/v2/agents/customer-planning`
- **Actions**:
  - `query`: Natural language processing
  - `execute_module`: Module-specific execution
  - `sample_question`: Pre-defined question handling
  - `adjust_parameters`: Real-time adjustments

### 4. Frontend Integration
- **Enhanced Chat Interface**: `/components/agents/EnhancedModuleChatInterface.tsx`
- **Features**:
  - Real-time database queries
  - Sample questions powered by backend
  - Tool usage visualization
  - Reasoning display

## Setup Instructions

### 1. Environment Variables
Create `.env.local` with:
```env
GEMINI_API_KEY=your_gemini_api_key
POSTGRES_URL=your_postgres_url
POSTGRES_URL_NON_POOLING=your_postgres_url_non_pooling
KV_URL=your_redis_kv_url
```

### 2. Database Setup
```bash
# Generate Prisma client
npm run db:generate

# Run migrations
npm run db:migrate

# Seed database with sample data
npm run db:seed

# Open Prisma Studio to view data
npm run db:studio
```

### 3. Running the Application
```bash
# Development mode
npm run dev

# Production build
npm run build
npm run start
```

## Key Features

### Customer Planning Agent Tools

1. **queryHCPsByBarrier**
   - Filter HCPs by specific barriers
   - Territory and specialty filtering
   - Threshold-based scoring

2. **runBarrierAnalysis**
   - Analyze barrier distribution
   - Calculate prevalence and severity
   - Generate recommendations

3. **calculateOpportunities**
   - Depth and breadth calculations
   - ROI projections
   - Territory-level aggregation

4. **generateMicrosegments**
   - 4P framework implementation
   - Strategy-based segmentation
   - Value scoring

5. **adjustBarrierWeights**
   - Real-time weight adjustment
   - Recalculation capabilities
   - Impact analysis

### Sample Questions (Backend-Powered)

Each module has pre-defined questions that trigger specific backend queries:

**Persona Module**:
- "What are the top 3 barriers for oncology HCPs in my territory?"
- "How many HCPs have referral pathway barriers?"

**Performance Module**:
- "Which HCPs have shown the most growth in the last 6 months?"
- "What's the average market share for top performers?"

**Potential Module**:
- "Which HCPs have the highest revenue opportunity?"
- "What's the total opportunity value in my territory?"

**Microsegmentation Module**:
- "How do I optimize barrier weights for maximum ROI?"
- "Compare growth vs efficiency segmentation strategies"

## Database Schema Highlights

### Core Tables
- **HCP**: Healthcare professionals with demographics
- **Barrier**: 5 primary barriers (B001-B005)
- **PersonaAnalysis**: Barrier scores per HCP
- **PerformanceMetrics**: KPI tracking over time
- **PotentialPrediction**: ML-based opportunities
- **Microsegment**: Strategic HCP groupings

### Session Management
- **WorkflowSession**: Tracks user sessions
- **ModuleExecution**: Module-level execution logs
- **ChatInteraction**: Q&A history with tool usage

## API Response Format

```typescript
{
  success: boolean,
  sessionId: string,
  response: string,        // Natural language response
  data: any,              // Query results
  toolsUsed: string[],    // Tools invoked
  reasoning: string[],    // Step-by-step reasoning
  visualizations: any     // Chart configurations
}
```

## Performance Optimizations

1. **Database Indexing**: Strategic indexes on frequently queried fields
2. **Query Optimization**: Efficient joins and aggregations
3. **Caching**: Session-based result caching
4. **Streaming**: Real-time response streaming
5. **Connection Pooling**: Prisma connection management

## Security Considerations

1. **Input Validation**: Zod schemas for all inputs
2. **SQL Injection Prevention**: Parameterized queries via Prisma
3. **Rate Limiting**: Built into Gemini client
4. **Error Handling**: Graceful fallbacks
5. **Audit Logging**: All interactions logged

## Future Enhancements

1. **WebSocket Implementation**: Real-time module execution updates
2. **Additional Agents**: Budget, Content, Orchestration agents
3. **Advanced Analytics**: ML model training and evaluation
4. **Export Capabilities**: Data export to various formats
5. **Multi-tenant Support**: Organization-level isolation

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check POSTGRES_URL environment variable
   - Ensure database is accessible

2. **Gemini API Errors**
   - Verify GEMINI_API_KEY is valid
   - Check rate limits

3. **Seeding Fails**
   - Clear existing data first
   - Check for unique constraint violations

### Debug Commands

```bash
# View database schema
npx prisma studio

# Reset database
npx prisma migrate reset

# Check logs
npm run dev -- --verbose
```

## Support

For issues or questions about the backend implementation, please refer to the main CLAUDE.md file or contact the development team.