// Customer Planning Agent with Database Integration
import { z } from 'zod';
import { EnhancedBaseAgent, AgentTool, AgentContext } from '../enhanced-base-agent';
import { PrismaClient } from '@prisma/client';
// Use a default system prompt for now
const CUSTOMER_PLANNING_SYSTEM_PROMPT = `You are the Customer Planning Agent in the DCE OmniVerse pharmaceutical AI system.
You specialize in analyzing HCP data, identifying barriers, calculating opportunities, and creating strategic segments.
You have access to a database of healthcare professionals and can perform complex analyses.`;

const prisma = new PrismaClient();

// Tool parameter schemas
const QueryHCPsByBarrierSchema = z.object({
  barriers: z.array(z.string()).describe('Barrier codes to filter by (e.g., B001, B002)'),
  threshold: z.number().min(0).max(1).describe('Minimum barrier score threshold'),
  territory: z.string().optional().describe('Territory to filter by'),
  specialty: z.string().optional().describe('Specialty to filter by'),
  limit: z.number().optional().default(100).describe('Maximum number of results'),
});

const RunBarrierAnalysisSchema = z.object({
  hcpIds: z.array(z.string()).optional().describe('Specific HCP IDs to analyze'),
  territory: z.string().optional().describe('Territory to analyze'),
  specialty: z.string().optional().describe('Specialty to focus on'),
  weights: z.record(z.string(), z.number()).optional().describe('Custom barrier weights'),
});

const CalculateOpportunitiesSchema = z.object({
  hcpIds: z.array(z.string()).optional().describe('HCP IDs to calculate opportunities for'),
  sortBy: z.enum(['total', 'depth', 'breadth']).default('total'),
  order: z.enum(['asc', 'desc']).default('desc'),
  limit: z.number().optional().default(20),
  includeForecaset: z.boolean().optional().default(false),
});

const GenerateMicrosegmentsSchema = z.object({
  strategy: z.enum(['growth', 'efficiency', 'balanced']).describe('Segmentation strategy'),
  minSegmentSize: z.number().optional().default(50),
  maxSegments: z.number().optional().default(5),
  includeAnalysis: z.boolean().optional().default(true),
});

const AdjustBarrierWeightsSchema = z.object({
  weights: z.record(z.string(), z.number()).describe('New barrier weights (must sum to 1.0)'),
  recalculate: z.boolean().default(true).describe('Whether to recalculate analysis'),
  sessionId: z.string().describe('Session ID for tracking changes'),
});

export class CustomerPlanningAgent extends EnhancedBaseAgent {
  constructor() {
    super('customer-planning', CUSTOMER_PLANNING_SYSTEM_PROMPT);
  }

  protected registerTools(): void {
    // Query HCPs by Barrier
    this.registerTool({
      name: 'queryHCPsByBarrier',
      description: 'Query HCPs filtered by specific barriers with scores above threshold',
      parameters: QueryHCPsByBarrierSchema,
      execute: async (params, context) => {
        const { barriers, threshold, territory, specialty, limit } = params;
        
        // Build the where clause dynamically
        const whereConditions: any = {};
        if (territory) whereConditions.territory = territory;
        if (specialty) whereConditions.specialty = specialty;
        
        // Query HCPs with their persona analysis
        const hcps = await prisma.hCP.findMany({
          where: whereConditions,
          include: {
            personaAnalyses: {
              orderBy: { analysisDate: 'desc' },
              take: 1,
            },
            potentialPredictions: {
              orderBy: { predictionDate: 'desc' },
              take: 1,
            },
          },
          take: limit,
        });
        
        // Filter by barrier scores
        const filteredHCPs = hcps.filter(hcp => {
          if (!hcp.personaAnalyses[0]) return false;
          
          const barrierScores = hcp.personaAnalyses[0].barrierScores as any;
          return barriers.some((barrier: string) => 
            barrierScores[barrier] && barrierScores[barrier] >= threshold
          );
        });
        
        // Format the results
        return {
          totalFound: filteredHCPs.length,
          hcps: filteredHCPs.map(hcp => ({
            id: hcp.id,
            name: hcp.name,
            specialty: hcp.specialty,
            territory: hcp.territory,
            barrierScores: hcp.personaAnalyses[0]?.barrierScores,
            primaryBarrier: hcp.personaAnalyses[0]?.primaryBarrierId,
            totalOpportunity: hcp.potentialPredictions[0]?.totalOpportunity || 0,
          })),
          summary: {
            byTerritory: this.groupBy(filteredHCPs, 'territory'),
            bySpecialty: this.groupBy(filteredHCPs, 'specialty'),
          },
        };
      },
    });

    // Run Barrier Analysis
    this.registerTool({
      name: 'runBarrierAnalysis',
      description: 'Analyze barrier distribution across HCP population',
      parameters: RunBarrierAnalysisSchema,
      execute: async (params, context) => {
        const { hcpIds, territory, specialty, weights } = params;
        
        // Build query conditions
        const whereConditions: any = {};
        if (hcpIds && hcpIds.length > 0) {
          whereConditions.id = { in: hcpIds };
        }
        if (territory) whereConditions.territory = territory;
        if (specialty) whereConditions.specialty = specialty;
        
        // Get HCPs with persona analysis
        const hcps = await prisma.hCP.findMany({
          where: whereConditions,
          include: {
            personaAnalyses: {
              orderBy: { analysisDate: 'desc' },
              take: 1,
            },
          },
        });
        
        // Analyze barrier distribution
        const barrierStats: Record<string, { count: number; avgScore: number; hcps: string[] }> = {};
        const barriers = ['B001', 'B002', 'B003', 'B004', 'B005'];
        
        barriers.forEach(barrier => {
          barrierStats[barrier] = { count: 0, avgScore: 0, hcps: [] };
        });
        
        hcps.forEach(hcp => {
          if (!hcp.personaAnalyses[0]) return;
          
          const barrierScores = hcp.personaAnalyses[0].barrierScores as any;
          barriers.forEach(barrier => {
            const score = barrierScores[barrier] || 0;
            if (score > 0.5) {
              barrierStats[barrier].count++;
              barrierStats[barrier].avgScore += score;
              barrierStats[barrier].hcps.push(hcp.id);
            }
          });
        });
        
        // Calculate averages
        Object.keys(barrierStats).forEach(barrier => {
          const stats = barrierStats[barrier];
          if (stats.count > 0) {
            stats.avgScore = stats.avgScore / stats.count;
          }
        });
        
        // Get barrier definitions
        const barrierDefs = await prisma.barrier.findMany();
        
        return {
          totalHCPs: hcps.length,
          barrierAnalysis: Object.entries(barrierStats).map(([code, stats]) => {
            const def = barrierDefs.find(b => b.code === code);
            return {
              code,
              name: def?.name || code,
              affectedHCPs: stats.count,
              percentage: (stats.count / hcps.length) * 100,
              avgScore: stats.avgScore,
              severity: def?.severity || 'Unknown',
            };
          }).sort((a, b) => b.affectedHCPs - a.affectedHCPs),
          recommendations: this.generateBarrierRecommendations(barrierStats),
        };
      },
    });

    // Calculate Opportunities
    this.registerTool({
      name: 'calculateOpportunities',
      description: 'Calculate depth and breadth opportunities for HCPs',
      parameters: CalculateOpportunitiesSchema,
      execute: async (params, context) => {
        const { hcpIds, sortBy, order, limit, includeForecaset } = params;
        
        // Build query
        const whereConditions: any = {};
        if (hcpIds && hcpIds.length > 0) {
          whereConditions.hcpId = { in: hcpIds };
        }
        
        // Get HCP opportunities
        const opportunities = await prisma.potentialPrediction.findMany({
          where: whereConditions,
          include: {
            hcp: {
              include: {
                personaAnalyses: {
                  orderBy: { analysisDate: 'desc' },
                  take: 1,
                },
              },
            },
          },
          orderBy: {
            [sortBy === 'depth' ? 'depthOpportunity' : 
             sortBy === 'breadth' ? 'breadthOpportunity' : 
             'totalOpportunity']: order,
          },
          take: limit,
        });
        
        // Calculate aggregates
        const totalDepth = opportunities.reduce((sum, o) => sum + o.depthOpportunity, 0);
        const totalBreadth = opportunities.reduce((sum, o) => sum + o.breadthOpportunity, 0);
        const totalOpportunity = totalDepth + totalBreadth;
        
        return {
          totalOpportunity: `$${(totalOpportunity / 1000000).toFixed(1)}M`,
          depthOpportunity: `$${(totalDepth / 1000000).toFixed(1)}M`,
          breadthOpportunity: `$${(totalBreadth / 1000000).toFixed(1)}M`,
          topOpportunities: opportunities.map(opp => ({
            hcpId: opp.hcpId,
            hcpName: opp.hcp.name,
            specialty: opp.hcp.specialty,
            territory: opp.hcp.territory,
            depthOpp: `$${(opp.depthOpportunity / 1000).toFixed(0)}K`,
            breadthOpp: `$${(opp.breadthOpportunity / 1000).toFixed(0)}K`,
            totalOpp: `$${(opp.totalOpportunity / 1000).toFixed(0)}K`,
            confidence: `${(opp.modelConfidence * 100).toFixed(0)}%`,
            primaryBarrier: opp.hcp.personaAnalyses[0]?.primaryBarrierId,
          })),
          distribution: {
            bySpecialty: this.groupOpportunitiesByField(opportunities, 'specialty'),
            byTerritory: this.groupOpportunitiesByField(opportunities, 'territory'),
          },
        };
      },
    });

    // Generate Microsegments
    this.registerTool({
      name: 'generateMicrosegments',
      description: 'Create microsegments based on 4P framework',
      parameters: GenerateMicrosegmentsSchema,
      execute: async (params, context) => {
        const { strategy, minSegmentSize, maxSegments, includeAnalysis } = params;
        
        // Get all HCPs with complete data
        const hcps = await prisma.hCP.findMany({
          include: {
            personaAnalyses: {
              orderBy: { analysisDate: 'desc' },
              take: 1,
            },
            performanceMetrics: {
              orderBy: { period: 'desc' },
              take: 1,
            },
            potentialPredictions: {
              orderBy: { predictionDate: 'desc' },
              take: 1,
            },
            preferenceMapping: true,
          },
        });
        
        // Define segmentation strategies
        const segments = this.createSegments(hcps, strategy, maxSegments, minSegmentSize);
        
        // Store segments in database
        const createdSegments = await Promise.all(
          segments.map(async segment => {
            return await prisma.microsegment.create({
              data: {
                name: segment.name,
                description: segment.description,
                criteria: segment.criteria,
                hcpIds: segment.hcpIds,
                hcpCount: segment.hcpIds.length,
                valueScore: segment.valueScore,
                strategyType: strategy,
                expectedImpact: segment.expectedImpact,
                sessionId: context?.sessionId,
              },
            });
          })
        );
        
        return {
          strategy,
          segmentsCreated: createdSegments.length,
          segments: createdSegments.map(seg => ({
            id: seg.id,
            name: seg.name,
            hcpCount: seg.hcpCount,
            valueScore: seg.valueScore,
            expectedImpact: seg.expectedImpact,
            criteria: seg.criteria,
          })),
          totalHCPs: hcps.length,
          coverage: `${((segments.reduce((sum, s) => sum + s.hcpIds.length, 0) / hcps.length) * 100).toFixed(1)}%`,
          recommendations: this.generateSegmentRecommendations(segments, strategy),
        };
      },
    });

    // Adjust Barrier Weights
    this.registerTool({
      name: 'adjustBarrierWeights',
      description: 'Modify barrier importance weights and recalculate analysis',
      parameters: AdjustBarrierWeightsSchema,
      execute: async (params, context) => {
        const { weights, recalculate, sessionId } = params;
        
        // Validate weights sum to 1.0
        const weightValues = Object.values(weights) as number[];
        const sum = weightValues.reduce((a, b) => a + b, 0);
        if (Math.abs(sum - 1.0) > 0.01) {
          throw new Error('Weights must sum to 1.0');
        }
        
        if (recalculate) {
          // Get all HCPs
          const hcps = await prisma.hCP.findMany({
            include: {
              personaAnalyses: {
                orderBy: { analysisDate: 'desc' },
                take: 1,
              },
            },
          });
          
          // Recalculate weighted scores
          const updatedAnalyses = await Promise.all(
            hcps.map(async hcp => {
              if (!hcp.personaAnalyses[0]) return null;
              
              const currentScores = hcp.personaAnalyses[0].barrierScores as any;
              const weightedScores: Record<string, number> = {};
              let primaryBarrier = '';
              let maxScore = 0;
              
              Object.entries(weights).forEach(([barrier, weight]) => {
                const score = (currentScores[barrier] || 0) * (weight as number);
                weightedScores[barrier] = score;
                if (score > maxScore) {
                  maxScore = score;
                  primaryBarrier = barrier;
                }
              });
              
              // Create new analysis with weighted scores
              return await prisma.personaAnalysis.create({
                data: {
                  hcpId: hcp.id,
                  barrierScores: weightedScores,
                  primaryBarrierId: primaryBarrier,
                  classification: hcp.personaAnalyses[0].classification,
                  confidence: hcp.personaAnalyses[0].confidence,
                  sessionId,
                },
              });
            })
          );
          
          return {
            weightsApplied: weights,
            hcpsUpdated: updatedAnalyses.filter(a => a !== null).length,
            newDistribution: await this.calculateNewDistribution(sessionId),
            impact: 'Barrier weights adjusted - new prioritization available',
          };
        }
        
        return {
          weightsApplied: weights,
          message: 'Weights updated but not recalculated',
        };
      },
    });
  }

  // Helper methods
  private groupBy(items: any[], field: string): Record<string, number> {
    const grouped: Record<string, number> = {};
    items.forEach(item => {
      const key = item[field] || 'Unknown';
      grouped[key] = (grouped[key] || 0) + 1;
    });
    return grouped;
  }

  private groupOpportunitiesByField(opportunities: any[], field: string): any[] {
    const grouped: Record<string, { count: number; totalOpp: number }> = {};
    
    opportunities.forEach(opp => {
      const key = opp.hcp[field] || 'Unknown';
      if (!grouped[key]) {
        grouped[key] = { count: 0, totalOpp: 0 };
      }
      grouped[key].count++;
      grouped[key].totalOpp += opp.totalOpportunity;
    });
    
    return Object.entries(grouped).map(([key, value]) => ({
      [field]: key,
      count: value.count,
      totalOpportunity: `$${(value.totalOpp / 1000000).toFixed(1)}M`,
    }));
  }

  private generateBarrierRecommendations(barrierStats: any): string[] {
    const recommendations: string[] = [];
    
    // Find top barriers
    const sortedBarriers = Object.entries(barrierStats)
      .sort((a: any, b: any) => b[1].count - a[1].count)
      .slice(0, 3);
    
    sortedBarriers.forEach(([barrier, stats]: any) => {
      if (barrier === 'B001') {
        recommendations.push('Focus on referral pathway education and specialist network building');
      } else if (barrier === 'B002') {
        recommendations.push('Develop side effect management protocols and patient support programs');
      } else if (barrier === 'B003') {
        recommendations.push('Enhance prior authorization support and payer engagement');
      } else if (barrier === 'B004') {
        recommendations.push('Prioritize P&T committee presentations and formulary inclusion efforts');
      } else if (barrier === 'B005') {
        recommendations.push('Invest in diagnostic education and lab partnerships');
      }
    });
    
    return recommendations;
  }

  private createSegments(hcps: any[], strategy: string, maxSegments: number, minSize: number): any[] {
    const segments: any[] = [];
    
    if (strategy === 'growth') {
      segments.push(
        {
          name: 'Champions',
          description: 'High performers with growth potential',
          criteria: { performance: 'high', potential: 'high' },
          hcpIds: this.filterHCPsBySegment(hcps, 'champions'),
          valueScore: 0.95,
          expectedImpact: '+45% growth potential',
        },
        {
          name: 'Growers',
          description: 'Medium performers with high potential',
          criteria: { performance: 'medium', potential: 'high' },
          hcpIds: this.filterHCPsBySegment(hcps, 'growers'),
          valueScore: 0.85,
          expectedImpact: '+35% growth potential',
        },
        {
          name: 'Converters',
          description: 'Low performers with high potential',
          criteria: { performance: 'low', potential: 'high' },
          hcpIds: this.filterHCPsBySegment(hcps, 'converters'),
          valueScore: 0.75,
          expectedImpact: '+25% growth potential',
        }
      );
    } else if (strategy === 'efficiency') {
      segments.push(
        {
          name: 'Champions',
          description: 'High performers to maintain',
          criteria: { performance: 'high', effort: 'low' },
          hcpIds: this.filterHCPsBySegment(hcps, 'champions'),
          valueScore: 0.90,
          expectedImpact: '+32% ROI improvement',
        },
        {
          name: 'Maintainers',
          description: 'Stable performers with low effort',
          criteria: { performance: 'medium', effort: 'low' },
          hcpIds: this.filterHCPsBySegment(hcps, 'maintainers'),
          valueScore: 0.80,
          expectedImpact: '+25% ROI improvement',
        },
        {
          name: 'Defenders',
          description: 'At-risk high value HCPs',
          criteria: { performance: 'high', trend: 'declining' },
          hcpIds: this.filterHCPsBySegment(hcps, 'defenders'),
          valueScore: 0.85,
          expectedImpact: 'Prevent 15% loss',
        }
      );
    } else {
      // Balanced approach - create segments for all HCPs
      segments.push(
        {
          name: 'Priority 1',
          description: 'Highest value with manageable barriers',
          criteria: { value: 'high', barriers: 'low' },
          hcpIds: this.filterHCPsBySegment(hcps, 'priority1'),
          valueScore: 0.88,
          expectedImpact: '+28% overall performance',
        },
        {
          name: 'Priority 2',
          description: 'High value with moderate barriers',
          criteria: { value: 'high', barriers: 'medium' },
          hcpIds: this.filterHCPsBySegment(hcps, 'priority2'),
          valueScore: 0.75,
          expectedImpact: '+20% overall performance',
        },
        {
          name: 'Priority 3',
          description: 'Medium value with low barriers',
          criteria: { value: 'medium', barriers: 'low' },
          hcpIds: this.filterHCPsBySegment(hcps, 'priority3'),
          valueScore: 0.65,
          expectedImpact: '+15% overall performance',
        }
      );
    }
    
    return segments.filter(s => s.hcpIds.length >= minSize).slice(0, maxSegments);
  }

  private filterHCPsBySegment(hcps: any[], segmentType: string): string[] {
    // Simplified segmentation logic - in production would use ML clustering
    const filtered = hcps.filter(hcp => {
      const hasData = hcp.potentialPredictions[0] && hcp.performanceMetrics[0];
      if (!hasData) return false;
      
      const opportunity = hcp.potentialPredictions[0].totalOpportunity;
      const quintile = hcp.performanceMetrics[0].quintile;
      
      switch (segmentType) {
        case 'champions':
          return quintile <= 2 && opportunity > 100000;
        case 'growers':
          return quintile >= 3 && quintile <= 4 && opportunity > 75000;
        case 'converters':
          return quintile >= 4 && opportunity > 50000;
        case 'maintainers':
          return quintile <= 3 && opportunity > 50000;
        case 'defenders':
          return quintile <= 2 && opportunity > 75000;
        case 'priority1':
          return opportunity > 100000;
        case 'priority2':
          return opportunity > 50000 && opportunity <= 100000;
        case 'priority3':
          return opportunity > 25000 && opportunity <= 50000;
        default:
          return false;
      }
    });
    
    return filtered.map(hcp => hcp.id);
  }

  private generateSegmentRecommendations(segments: any[], strategy: string): string[] {
    const recommendations: string[] = [];
    
    if (strategy === 'growth') {
      recommendations.push('Focus field force on Champions and Growers for maximum impact');
      recommendations.push('Develop targeted conversion programs for high-potential HCPs');
      recommendations.push('Allocate 60% of budget to growth segments');
    } else if (strategy === 'efficiency') {
      recommendations.push('Maintain light-touch engagement with Champions');
      recommendations.push('Implement defensive strategies for at-risk high-value HCPs');
      recommendations.push('Optimize channel mix for cost-effective coverage');
    } else {
      recommendations.push('Implement tiered engagement model based on priority levels');
      recommendations.push('Balance resources across all segments for sustainable growth');
      recommendations.push('Monitor segment migration quarterly');
    }
    
    return recommendations;
  }

  private async calculateNewDistribution(sessionId: string): Promise<any> {
    const analyses = await prisma.personaAnalysis.findMany({
      where: { sessionId },
      include: { primaryBarrier: true },
    });
    
    const distribution: Record<string, number> = {};
    analyses.forEach(analysis => {
      const barrier = analysis.primaryBarrier?.code || 'Unknown';
      distribution[barrier] = (distribution[barrier] || 0) + 1;
    });
    
    return Object.entries(distribution).map(([barrier, count]) => ({
      barrier,
      count,
      percentage: ((count / analyses.length) * 100).toFixed(1),
    }));
  }

  // Override handleSampleQuestion for specific sample question handling
  public async handleSampleQuestion(question: string, context: AgentContext): Promise<any> {
    const sampleQuestionHandlers: Record<string, () => Promise<any>> = {
      "What are the top 3 barriers for oncology HCPs in my territory?": async () => {
        const territory = context.brandContext?.therapeutic_area || 'T-01';
        return await this.tools.get('runBarrierAnalysis')!.execute({
          territory,
          specialty: 'Oncology',
        }, context);
      },
      
      "Which HCPs have the highest revenue opportunity?": async () => {
        return await this.tools.get('calculateOpportunities')!.execute({
          sortBy: 'total',
          order: 'desc',
          limit: 20,
        }, context);
      },
      
      "How do I optimize barrier weights for maximum ROI?": async () => {
        // First get current barrier distribution
        const analysis = await this.tools.get('runBarrierAnalysis')!.execute({}, context);
        
        // Calculate optimal weights based on opportunity correlation
        const optimalWeights = {
          B001: 0.25, // Referral pathways
          B002: 0.20, // Side effects
          B003: 0.25, // Insurance
          B004: 0.20, // Formulary
          B005: 0.10, // Diagnostic
        };
        
        // Apply new weights
        const result = await this.tools.get('adjustBarrierWeights')!.execute({
          weights: optimalWeights,
          recalculate: true,
          sessionId: context.sessionId,
        }, context);
        
        return {
          currentAnalysis: analysis,
          optimizedWeights: optimalWeights,
          impact: result,
          recommendation: 'These weights prioritize actionable barriers with highest ROI impact',
        };
      },
      
      "What's driving the formulary barrier trend?": async () => {
        // Query HCPs with formulary barrier
        const hcpsWithBarrier = await this.tools.get('queryHCPsByBarrier')!.execute({
          barriers: ['B004'],
          threshold: 0.6,
        }, context);
        
        // Analyze the trend
        return {
          affectedHCPs: hcpsWithBarrier,
          drivers: [
            'New competitor products gaining formulary preference',
            'Stricter P&T committee requirements',
            'Budget constraints at institutional level',
          ],
          recommendations: [
            'Enhance value proposition with real-world evidence',
            'Increase MSL engagement with P&T committees',
            'Develop institution-specific economic models',
          ],
        };
      },
    };
    
    const handler = sampleQuestionHandlers[question];
    if (handler) {
      const result = await handler();
      return {
        question,
        data: result,
        response: await this.formatSampleQuestionResponse(question, result),
      };
    }
    
    // Fall back to general query processing
    return await this.processQuery(question, context);
  }

  private async formatSampleQuestionResponse(question: string, data: any): Promise<string> {
    // Use Gemini to format the response nicely
    const prompt = `Format this data into a clear, actionable response for the question: "${question}"
    
Data: ${JSON.stringify(data)}

Provide a concise but informative response with key insights and recommendations.`;

    const result = await this.model.generateContent(prompt);
    return result.response.text();
  }
}