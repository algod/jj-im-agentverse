// Customer Planning Data Service - Real-time data access and intelligent queries
import { PrismaClient } from '@prisma/client';
import { kv } from '@vercel/kv';

const prisma = new PrismaClient();

export class CustomerPlanningDataService {
  private static instance: CustomerPlanningDataService;
  private cache = new Map<string, { data: any; timestamp: number }>();
  private CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  private constructor() {}

  static getInstance(): CustomerPlanningDataService {
    if (!this.instance) {
      this.instance = new CustomerPlanningDataService();
    }
    return this.instance;
  }

  // Get HCPs with comprehensive data
  async getHCPsWithFullData(filters?: {
    territory?: string;
    specialty?: string;
    tier?: string;
    segment?: string;
    limit?: number;
  }) {
    const cacheKey = `hcps:${JSON.stringify(filters)}`;
    const cached = await this.getCached(cacheKey);
    if (cached) return cached;

    const where: any = {};
    if (filters?.territory) where.territory = filters.territory;
    if (filters?.specialty) where.specialty = filters.specialty;
    if (filters?.tier) where.tier = filters.tier;
    if (filters?.segment) where.segment = filters.segment;

    const hcps = await prisma.hCP.findMany({
      where,
      include: {
        personaAnalyses: {
          orderBy: { analysisDate: 'desc' },
          take: 1
        },
        performanceMetrics: {
          orderBy: { period: 'desc' },
          take: 6
        },
        potentialPredictions: {
          orderBy: { predictionDate: 'desc' },
          take: 1
        },
        preferenceMapping: true,
        prescribingData: {
          orderBy: { period: 'desc' },
          take: 12
        },
        engagements: {
          orderBy: { date: 'desc' },
          take: 5
        }
      },
      take: filters?.limit || 100
    });

    await this.setCached(cacheKey, hcps);
    return hcps;
  }

  // Real-time barrier analysis with multi-barrier support
  async getBarrierAnalysis(params?: {
    territory?: string;
    specialty?: string;
    minScore?: number;
  }) {
    // This query counts HCP-barrier associations, not unique HCPs
    // Each HCP can appear multiple times if they have multiple barriers
    const query = `
      WITH barrier_instances AS (
        -- Extract all barrier scores above threshold for each HCP
        SELECT 
          pa.hcp_id,
          b.code,
          b.name,
          b.description,
          b.severity,
          (pa.barrier_scores->b.code)::float as score,
          pa.primary_barrier_id = b.id as is_primary
        FROM persona_analysis pa
        CROSS JOIN barriers b
        ${params?.territory || params?.specialty ? 'JOIN hcp h ON h.id = pa.hcp_id' : ''}
        WHERE (pa.barrier_scores->b.code)::float > ${params?.minScore || 0.3}
        ${params?.territory ? `AND h.territory = '${params.territory}'` : ''}
        ${params?.specialty ? `AND h.specialty = '${params.specialty}'` : ''}
      ),
      barrier_analysis AS (
        SELECT 
          code,
          name,
          description,
          severity,
          COUNT(*) as barrier_instances, -- Total HCP-barrier associations
          COUNT(DISTINCT hcp_id) as unique_hcps, -- Unique HCPs affected
          AVG(score) as avg_score,
          STDDEV(score) as score_variance,
          PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY score) as median_score,
          SUM(CASE WHEN is_primary THEN 1 ELSE 0 END) as primary_count
        FROM barrier_instances
        GROUP BY code, name, description, severity
      ),
      opportunity_impact AS (
        SELECT 
          pa.primary_barrier_id,
          SUM(pp.total_opportunity) as total_opportunity,
          AVG(pp.model_confidence) as avg_confidence
        FROM persona_analysis pa
        JOIN potential_prediction pp ON pp.hcp_id = pa.hcp_id
        GROUP BY pa.primary_barrier_id
      ),
      hcp_stats AS (
        SELECT 
          COUNT(DISTINCT hcp_id) as total_hcps,
          COUNT(*) as total_barrier_instances,
          COUNT(*)::float / COUNT(DISTINCT hcp_id) as avg_barriers_per_hcp
        FROM barrier_instances
      )
      SELECT 
        ba.*,
        COALESCE(oi.total_opportunity, 0) / 1000000.0 as opportunity_millions,
        COALESCE(oi.avg_confidence, 0) as model_confidence,
        ROUND((ba.unique_hcps::float / (SELECT COUNT(*) FROM hcp)) * 100, 1) as percentage_affected,
        hs.total_hcps,
        hs.total_barrier_instances,
        hs.avg_barriers_per_hcp
      FROM barrier_analysis ba
      CROSS JOIN hcp_stats hs
      LEFT JOIN opportunity_impact oi ON oi.primary_barrier_id = (
        SELECT id FROM barriers WHERE code = ba.code LIMIT 1
      )
      ORDER BY ba.barrier_instances DESC
    `;

    const result = await prisma.$queryRawUnsafe(query);
    return result;
  }

  // Calculate real-time opportunities
  async calculateOpportunities(params?: {
    minOpportunity?: number;
    maxConfidence?: number;
    territory?: string;
    sortBy?: 'total' | 'depth' | 'breadth';
  }) {
    const query = `
      WITH opportunity_calc AS (
        SELECT 
          h.id,
          h.name,
          h.npi,
          h.specialty,
          h.tier,
          h.segment,
          h.territory,
          pp.depth_opportunity,
          pp.breadth_opportunity,
          pp.total_opportunity,
          pp.model_confidence,
          pa.primary_barrier_id,
          b.name as primary_barrier,
          pm.quintile,
          (pm.kpi_scores->>'prescription_volume')::int as current_volume,
          (pm.kpi_scores->>'market_share')::float as market_share
        FROM hcp h
        JOIN potential_prediction pp ON pp.hcp_id = h.id
        LEFT JOIN persona_analysis pa ON pa.hcp_id = h.id
        LEFT JOIN barriers b ON b.id = pa.primary_barrier_id
        LEFT JOIN LATERAL (
          SELECT * FROM performance_metrics 
          WHERE hcp_id = h.id 
          ORDER BY period DESC 
          LIMIT 1
        ) pm ON true
        WHERE pp.total_opportunity > ${params?.minOpportunity || 0}
        ${params?.maxConfidence ? `AND pp.model_confidence <= ${params.maxConfidence}` : ''}
        ${params?.territory ? `AND h.territory = '${params.territory}'` : ''}
      )
      SELECT 
        *,
        CASE 
          WHEN total_opportunity > 200000 THEN 'High'
          WHEN total_opportunity > 100000 THEN 'Medium'
          ELSE 'Low'
        END as opportunity_tier,
        depth_opportunity / NULLIF(total_opportunity, 0) as depth_ratio,
        breadth_opportunity / NULLIF(total_opportunity, 0) as breadth_ratio
      FROM opportunity_calc
      ORDER BY ${params?.sortBy === 'depth' ? 'depth_opportunity' : 
                params?.sortBy === 'breadth' ? 'breadth_opportunity' : 
                'total_opportunity'} DESC
      LIMIT 100
    `;

    const result = await prisma.$queryRawUnsafe(query);
    return result;
  }

  // Performance trend analysis
  async getPerformanceTrends(params?: {
    period?: string;
    metric?: 'volume' | 'share' | 'growth';
    territory?: string;
    minQuintile?: number;
  }) {
    const query = `
      WITH performance_trends AS (
        SELECT 
          h.id,
          h.name,
          h.territory,
          h.tier,
          pm.period,
          (pm.kpi_scores->>'prescription_volume')::int as volume,
          (pm.kpi_scores->>'market_share')::float as market_share,
          (pm.kpi_scores->>'growth_rate')::float as growth_rate,
          pm.quintile,
          LAG((pm.kpi_scores->>'prescription_volume')::int, 1) 
            OVER (PARTITION BY h.id ORDER BY pm.period) as prev_volume,
          LAG((pm.kpi_scores->>'prescription_volume')::int, 3) 
            OVER (PARTITION BY h.id ORDER BY pm.period) as prev_quarter_volume
        FROM hcp h
        JOIN performance_metrics pm ON pm.hcp_id = h.id
        WHERE pm.period >= '${params?.period || '2024-01'}'
        ${params?.territory ? `AND h.territory = '${params.territory}'` : ''}
        ${params?.minQuintile ? `AND pm.quintile <= ${params.minQuintile}` : ''}
      ),
      trend_summary AS (
        SELECT 
          id,
          name,
          territory,
          tier,
          AVG(volume) as avg_volume,
          AVG(market_share) as avg_share,
          AVG(growth_rate) as avg_growth,
          STDDEV(volume) as volume_volatility,
          SUM(CASE WHEN volume > prev_volume THEN 1 ELSE 0 END) as growth_months,
          SUM(CASE WHEN volume < prev_volume THEN 1 ELSE 0 END) as decline_months,
          MAX(volume) - MIN(volume) as volume_range
        FROM performance_trends
        GROUP BY id, name, territory, tier
      )
      SELECT 
        *,
        CASE 
          WHEN avg_growth > 0.05 THEN 'High Growth'
          WHEN avg_growth > 0 THEN 'Moderate Growth'
          WHEN avg_growth > -0.05 THEN 'Stable'
          ELSE 'Declining'
        END as trend_category,
        growth_months::float / NULLIF(growth_months + decline_months, 0) as growth_consistency
      FROM trend_summary
      ORDER BY avg_volume DESC
      LIMIT 100
    `;

    const result = await prisma.$queryRawUnsafe(query);
    return result;
  }

  // Intelligent microsegmentation
  async getMicrosegments(strategy: 'growth' | 'efficiency' | 'balanced' = 'balanced') {
    // Get existing segments
    const segments = await prisma.microsegment.findMany({
      where: { strategyType: strategy }
    });

    // Calculate segment performance
    const segmentPerformance = await prisma.$queryRaw`
      SELECT 
        m.id,
        m.name,
        m.value_score,
        COUNT(DISTINCT unnest(m.hcp_ids)) as hcp_count,
        SUM(pp.total_opportunity) as total_opportunity,
        AVG(pp.model_confidence) as avg_confidence
      FROM microsegment m
      CROSS JOIN LATERAL unnest(m.hcp_ids) as hcp_id
      LEFT JOIN potential_prediction pp ON pp.hcp_id = hcp_id
      WHERE m.strategy_type = ${strategy}
      GROUP BY m.id, m.name, m.value_score
      ORDER BY m.value_score DESC
    `;

    return {
      segments,
      performance: segmentPerformance,
      strategy,
      totalHCPs: await prisma.hCP.count(),
      totalOpportunity: await this.getTotalOpportunity()
    };
  }

  // Get barrier co-occurrence patterns
  async getBarrierCoOccurrence(params?: {
    minCount?: number;
    topN?: number;
  }) {
    const query = `
      WITH barrier_pairs AS (
        -- Find all pairs of barriers for each HCP
        SELECT 
          bi1.hcp_id,
          bi1.code as barrier1_code,
          bi1.name as barrier1_name,
          bi2.code as barrier2_code,
          bi2.name as barrier2_name
        FROM (
          SELECT 
            pa.hcp_id,
            b.code,
            b.name
          FROM persona_analysis pa
          CROSS JOIN barriers b
          WHERE (pa.barrier_scores->b.code)::float > 0.3
        ) bi1
        JOIN (
          SELECT 
            pa.hcp_id,
            b.code,
            b.name
          FROM persona_analysis pa
          CROSS JOIN barriers b
          WHERE (pa.barrier_scores->b.code)::float > 0.3
        ) bi2 ON bi1.hcp_id = bi2.hcp_id AND bi1.code < bi2.code
      ),
      co_occurrence AS (
        SELECT 
          barrier1_code,
          barrier1_name,
          barrier2_code,
          barrier2_name,
          COUNT(DISTINCT hcp_id) as hcp_count,
          ROUND(COUNT(DISTINCT hcp_id)::float / (SELECT COUNT(*) FROM hcp) * 100, 1) as percentage
        FROM barrier_pairs
        GROUP BY barrier1_code, barrier1_name, barrier2_code, barrier2_name
        HAVING COUNT(DISTINCT hcp_id) >= ${params?.minCount || 50}
        ORDER BY hcp_count DESC
        LIMIT ${params?.topN || 10}
      )
      SELECT * FROM co_occurrence
    `;

    const result = await prisma.$queryRawUnsafe(query);
    return result;
  }

  // Get preference patterns
  async getPreferencePatterns(params?: {
    tier?: string;
    specialty?: string;
    minAffinity?: number;
  }) {
    const query = `
      WITH preference_analysis AS (
        SELECT 
          h.tier,
          h.specialty,
          h.segment,
          AVG((pm.channel_affinity->>'field')::float) as avg_field_affinity,
          AVG((pm.channel_affinity->>'email')::float) as avg_email_affinity,
          AVG((pm.channel_affinity->>'virtual')::float) as avg_virtual_affinity,
          AVG((pm.channel_affinity->>'conference')::float) as avg_conference_affinity,
          AVG(pm.optimal_frequency) as avg_optimal_frequency,
          COUNT(DISTINCT h.id) as hcp_count
        FROM hcp h
        JOIN preference_mapping pm ON pm.hcp_id = h.id
        WHERE 1=1
        ${params?.tier ? `AND h.tier = '${params.tier}'` : ''}
        ${params?.specialty ? `AND h.specialty = '${params.specialty}'` : ''}
        GROUP BY h.tier, h.specialty, h.segment
      )
      SELECT 
        *,
        GREATEST(avg_field_affinity, avg_email_affinity, avg_virtual_affinity, avg_conference_affinity) as max_affinity,
        CASE 
          WHEN avg_field_affinity = GREATEST(avg_field_affinity, avg_email_affinity, avg_virtual_affinity, avg_conference_affinity) 
            THEN 'Field'
          WHEN avg_email_affinity = GREATEST(avg_field_affinity, avg_email_affinity, avg_virtual_affinity, avg_conference_affinity)
            THEN 'Email'
          WHEN avg_virtual_affinity = GREATEST(avg_field_affinity, avg_email_affinity, avg_virtual_affinity, avg_conference_affinity)
            THEN 'Virtual'
          ELSE 'Conference'
        END as preferred_channel
      FROM preference_analysis
      WHERE GREATEST(avg_field_affinity, avg_email_affinity, avg_virtual_affinity, avg_conference_affinity) > 
        ${params?.minAffinity || 0.3}
      ORDER BY hcp_count DESC
    `;

    const result = await prisma.$queryRawUnsafe(query);
    return result;
  }

  // Identify at-risk HCPs
  async identifyAtRiskHCPs(threshold: number = 0.2) {
    const query = `
      WITH recent_performance AS (
        SELECT 
          hcp_id,
          AVG(CASE WHEN period >= '2024-10' THEN (kpi_scores->>'prescription_volume')::int END) as recent_avg,
          AVG(CASE WHEN period BETWEEN '2024-07' AND '2024-09' THEN (kpi_scores->>'prescription_volume')::int END) as prev_quarter_avg,
          AVG(CASE WHEN period BETWEEN '2024-01' AND '2024-06' THEN (kpi_scores->>'prescription_volume')::int END) as h1_avg
        FROM performance_metrics
        GROUP BY hcp_id
      ),
      at_risk AS (
        SELECT 
          h.id,
          h.name,
          h.tier,
          h.segment,
          h.territory,
          rp.recent_avg,
          rp.prev_quarter_avg,
          rp.h1_avg,
          (rp.recent_avg - rp.prev_quarter_avg) / NULLIF(rp.prev_quarter_avg, 0) as qoq_change,
          (rp.recent_avg - rp.h1_avg) / NULLIF(rp.h1_avg, 0) as ytd_change,
          pp.total_opportunity
        FROM hcp h
        JOIN recent_performance rp ON rp.hcp_id = h.id
        LEFT JOIN potential_prediction pp ON pp.hcp_id = h.id
        WHERE (rp.recent_avg < rp.prev_quarter_avg * (1 - ${threshold})
          OR rp.recent_avg < rp.h1_avg * (1 - ${threshold}))
          AND h.tier IN ('A', 'B')
      )
      SELECT 
        *,
        CASE 
          WHEN qoq_change < -0.3 THEN 'Critical'
          WHEN qoq_change < -0.15 THEN 'High'
          ELSE 'Medium'
        END as risk_level,
        total_opportunity * ABS(qoq_change) as revenue_at_risk
      FROM at_risk
      ORDER BY revenue_at_risk DESC NULLS LAST
      LIMIT 50
    `;

    const result = await prisma.$queryRawUnsafe(query);
    return result;
  }

  // Get total opportunity
  async getTotalOpportunity(): Promise<number> {
    const result = await prisma.potentialPrediction.aggregate({
      _sum: { totalOpportunity: true }
    });
    return result._sum.totalOpportunity || 0;
  }

  // Cache management
  private async getCached(key: string): Promise<any> {
    // Try local cache first
    const localCached = this.cache.get(key);
    if (localCached && Date.now() - localCached.timestamp < this.CACHE_TTL) {
      return localCached.data;
    }

    // Try Redis cache if available
    try {
      const redisCached = await kv.get(key);
      if (redisCached) {
        this.cache.set(key, { data: redisCached, timestamp: Date.now() });
        return redisCached;
      }
    } catch (error) {
      // Redis not available, use local cache only
    }

    return null;
  }

  private async setCached(key: string, data: any): Promise<void> {
    // Set local cache
    this.cache.set(key, { data, timestamp: Date.now() });

    // Try to set Redis cache
    try {
      await kv.set(key, data, { ex: Math.floor(this.CACHE_TTL / 1000) });
    } catch (error) {
      // Redis not available, local cache only
    }
  }

  // Clear cache
  clearCache(): void {
    this.cache.clear();
  }
}

// Export singleton instance
export const customerDataService = CustomerPlanningDataService.getInstance();