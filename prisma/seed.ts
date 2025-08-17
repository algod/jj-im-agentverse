// Database Seeding Script for DCE OmniVerse
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to generate HCP data
function generateHCPs(count: number = 100) {
  const specialties = ['Cardiology', 'Endocrinology', 'Neurology', 'Oncology', 'Rheumatology', 'Pulmonology'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];
  const firstNames = ['James', 'Sarah', 'Michael', 'Emily', 'David', 'Jennifer', 'Robert', 'Lisa'];
  const lastNames = ['Johnson', 'Smith', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Chen'];
  
  return Array.from({ length: count }, (_, i) => ({
    name: `Dr. ${firstNames[i % firstNames.length]} ${lastNames[Math.floor(i / 8) % lastNames.length]}`,
    npi: `${1000000000 + i}`,
    specialty: specialties[i % specialties.length],
    degree: ['MD', 'DO', 'MD, PhD'][i % 3],
    address: {
      street: `${100 + i} Medical Plaza`,
      city: cities[i % cities.length],
      state: ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA'][i % 6],
      zip: `${10000 + (i * 137) % 90000}`
    },
    practiceInfo: {
      name: `${cities[i % cities.length]} ${['Medical Center', 'Health System', 'Clinic', 'Associates'][i % 4]}`,
      type: ['Hospital', 'Private Practice', 'Clinic', 'Academic Medical Center'][i % 4],
      size: ['Small', 'Medium', 'Large'][i % 3]
    },
    tier: ['A', 'B', 'C', 'D'][Math.floor(Math.random() * 4)],
    segment: ['High Prescriber', 'Growth Potential', 'Maintain', 'Monitor'][i % 4],
    decile: Math.floor(Math.random() * 10) + 1,
    territory: `T-${String((i % 20) + 1).padStart(2, '0')}`,
    region: ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'][i % 5],
    lastCallDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    nextCallDate: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000)
  }));
}

async function main() {
  console.log('🌱 Starting database seed...');

  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.chatInteraction.deleteMany();
  await prisma.moduleExecution.deleteMany();
  await prisma.workflowSession.deleteMany();
  await prisma.fieldSuggestion.deleteMany();
  await prisma.nextBestAction.deleteMany();
  await prisma.customerJourney.deleteMany();
  await prisma.hCPOpportunity.deleteMany();
  await prisma.patientMix.deleteMany();
  await prisma.prescribingData.deleteMany();
  await prisma.engagement.deleteMany();
  await prisma.preferenceMapping.deleteMany();
  await prisma.potentialPrediction.deleteMany();
  await prisma.performanceMetrics.deleteMany();
  await prisma.personaAnalysis.deleteMany();
  await prisma.microsegment.deleteMany();
  await prisma.contentAsset.deleteMany();
  await prisma.channel.deleteMany();
  await prisma.territory.deleteMany();
  await prisma.hCP.deleteMany();
  await prisma.barrier.deleteMany();

  // Create Barriers
  console.log('Creating barriers...');
  const barriers = await Promise.all([
    prisma.barrier.create({
      data: {
        code: 'B001',
        name: 'No/challenging referral pathways',
        description: 'No clear referral pathways to get to the right specialist for particular disease state',
        category: 'Access',
        severity: 'High',
        kpiMapping: ['referral_volume', 'specialist_density', 'patient_journey_time'],
        recommendedActions: ['Map referral network', 'Provide specialist search tool', 'Alert patient navigator'],
        contentThemes: ['Referral Guidelines', 'Disease State Education', 'Specialist Network']
      }
    }),
    prisma.barrier.create({
      data: {
        code: 'B002',
        name: 'Managing side effects',
        description: 'Managing side effects is challenging, requiring additional resources and patient monitoring',
        category: 'Safety',
        severity: 'Medium',
        kpiMapping: ['discontinuation_rate', 'adverse_events', 'patient_adherence'],
        recommendedActions: ['Share management protocols', 'Provide nurse support', 'Patient education materials'],
        contentThemes: ['Side Effect Management', 'Patient Support Programs', 'Dosing Optimization']
      }
    }),
    prisma.barrier.create({
      data: {
        code: 'B003',
        name: 'Insurance denials',
        description: 'Insurance denials or restrictions due to administrative confusion over coding and reimbursement',
        category: 'Access',
        severity: 'High',
        kpiMapping: ['prior_auth_rate', 'denial_rate', 'time_to_approval'],
        recommendedActions: ['PA support team', 'Coding guides', 'Payer education'],
        contentThemes: ['Reimbursement Support', 'Prior Authorization', 'Payer Coverage']
      }
    }),
    prisma.barrier.create({
      data: {
        code: 'B004',
        name: 'Formulary restrictions',
        description: 'Product/brand not yet approved in organizational formulary',
        category: 'Access',
        severity: 'High',
        kpiMapping: ['formulary_status', 'p&t_meetings', 'institutional_adoption'],
        recommendedActions: ['P&T presentation', 'Value dossier', 'Peer advocacy'],
        contentThemes: ['Clinical Value', 'Economic Benefits', 'Formulary Support']
      }
    }),
    prisma.barrier.create({
      data: {
        code: 'B005',
        name: 'Diagnostic requirements',
        description: 'Requires a new diagnostic test/tool that is not widely recognized in the industry',
        category: 'Workflow',
        severity: 'Medium',
        kpiMapping: ['diagnostic_adoption', 'test_availability', 'lab_partnerships'],
        recommendedActions: ['Diagnostic education', 'Lab partnerships', 'Testing protocols'],
        contentThemes: ['Diagnostic Guidelines', 'Testing Protocols', 'Lab Support']
      }
    })
  ]);

  // Create Territories
  console.log('Creating territories...');
  const regions = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'];
  const territories = await Promise.all(
    Array.from({ length: 20 }, (_, i) => {
      const territoryId = `T-${String(i + 1).padStart(2, '0')}`;
      return prisma.territory.create({
        data: {
          name: territoryId,
          region: regions[i % 5],
          repId: `REP-${String(i + 1).padStart(3, '0')}`,
          repName: `Rep ${i + 1}`,
          hcpCount: Math.floor(Math.random() * 100) + 50,
          targetCalls: Math.floor(Math.random() * 200) + 100,
          actualCalls: Math.floor(Math.random() * 150) + 50,
          attainment: Math.random() * 0.3 + 0.7,
          topOpportunities: [`OPP-${i}-1`, `OPP-${i}-2`],
          challenges: ['Access barriers', 'Competition']
        }
      });
    })
  );

  // Create HCPs
  console.log('Creating HCPs...');
  const mockHCPs = generateHCPs(500);
  const hcps = await Promise.all(
    mockHCPs.map(hcp => 
      prisma.hCP.create({
        data: {
          name: hcp.name,
          npi: hcp.npi,
          specialty: hcp.specialty,
          degree: hcp.degree,
          address: hcp.address,
          practiceInfo: hcp.practice,
          tier: hcp.tier,
          segment: hcp.segment,
          decile: hcp.decile,
          territory: hcp.territory,
          region: hcp.region,
          lastCallDate: hcp.lastCallDate,
          nextCallDate: hcp.nextScheduledCall
        }
      })
    )
  );

  // Create Persona Analyses
  console.log('Creating persona analyses...');
  await Promise.all(
    hcps.map(async (hcp) => {
      const barrierScores: Record<string, number> = {};
      const selectedBarriers: string[] = [];
      
      // Randomly assign barrier scores
      barriers.forEach(barrier => {
        const score = Math.random();
        barrierScores[barrier.code] = score;
        if (score > 0.5) {
          selectedBarriers.push(barrier.id);
        }
      });
      
      // Find primary barrier (highest score)
      const primaryBarrierCode = Object.entries(barrierScores)
        .sort((a, b) => b[1] - a[1])[0][0];
      const primaryBarrier = barriers.find(b => b.code === primaryBarrierCode);
      
      return prisma.personaAnalysis.create({
        data: {
          hcpId: hcp.id,
          barrierScores,
          primaryBarrierId: primaryBarrier?.id,
          classification: ['Early Adopter', 'Mainstream', 'Conservative', 'Skeptic'][Math.floor(Math.random() * 4)],
          confidence: Math.random() * 0.3 + 0.7
        }
      });
    })
  );

  // Create Performance Metrics
  console.log('Creating performance metrics...');
  const periods = ['2024-Q1', '2024-Q2', '2024-Q3', '2024-Q4'];
  await Promise.all(
    hcps.flatMap(hcp => 
      periods.map(period => 
        prisma.performanceMetrics.create({
          data: {
            hcpId: hcp.id,
            period,
            kpiScores: {
              market_share: Math.random() * 0.4,
              growth_rate: Math.random() * 0.3 - 0.1,
              prescription_volume: Math.floor(Math.random() * 200),
              patient_retention: Math.random() * 0.3 + 0.6
            },
            quintile: Math.floor(Math.random() * 5) + 1,
            trendData: Array.from({ length: 6 }, () => Math.random() * 100 + 50)
          }
        })
      )
    )
  );

  // Create Potential Predictions
  console.log('Creating potential predictions...');
  await Promise.all(
    hcps.map(hcp => {
      const depthOpp = Math.random() * 200000 + 50000;
      const breadthOpp = Math.random() * 150000 + 30000;
      
      return prisma.potentialPrediction.create({
        data: {
          hcpId: hcp.id,
          depthOpportunity: depthOpp,
          breadthOpportunity: breadthOpp,
          totalOpportunity: depthOpp + breadthOpp,
          modelConfidence: Math.random() * 0.2 + 0.75
        }
      });
    })
  );

  // Create Preference Mappings
  console.log('Creating preference mappings...');
  await Promise.all(
    hcps.map(hcp => 
      prisma.preferenceMapping.create({
        data: {
          hcpId: hcp.id,
          channelAffinity: {
            field: Math.random(),
            email: Math.random(),
            virtual: Math.random(),
            web: Math.random(),
            conference: Math.random()
          },
          contentPreferences: {
            clinical_data: Math.random(),
            patient_outcomes: Math.random(),
            economic_value: Math.random(),
            peer_experience: Math.random()
          },
          optimalFrequency: Math.random() * 3 + 1,
          responseRates: {
            field: Math.random() * 0.3 + 0.4,
            email: Math.random() * 0.2 + 0.1,
            virtual: Math.random() * 0.25 + 0.15
          }
        }
      })
    )
  );

  // Create Channels
  console.log('Creating channels...');
  const channels = [
    { name: 'Field Force', type: 'Personal', budget: 28000000 },
    { name: 'Email Marketing', type: 'Digital', budget: 2000000 },
    { name: 'Virtual Engagement', type: 'Digital', budget: 3000000 },
    { name: 'Web Portal', type: 'Digital', budget: 1500000 },
    { name: 'Speaker Programs', type: 'Event', budget: 6000000 },
    { name: 'Medical Conferences', type: 'Event', budget: 3000000 },
    { name: 'Digital Advertising', type: 'Digital', budget: 3500000 }
  ];

  await Promise.all(
    channels.map(channel => 
      prisma.channel.create({
        data: {
          name: channel.name,
          type: channel.type,
          currentBudget: channel.budget,
          proposedBudget: channel.budget * (0.9 + Math.random() * 0.3),
          actualSpend: channel.budget * (0.8 + Math.random() * 0.15),
          roi: Math.random() * 2 + 1.5,
          mroi: Math.random() * 1.5 + 0.5,
          responseCurve: {
            points: Array.from({ length: 10 }, (_, i) => ({
              spend: (channel.budget / 10) * i,
              response: Math.log(i + 1) * 100
            })),
            saturationPoint: channel.budget * 0.8
          },
          constraints: {
            min: channel.budget * 0.5,
            max: channel.budget * 1.5
          }
        }
      })
    )
  );

  // Create sample Microsegments
  console.log('Creating microsegments...');
  const segmentStrategies = [
    {
      name: 'Champions',
      strategy: 'growth',
      description: 'High performers with growth potential',
      expectedImpact: '+45% growth potential'
    },
    {
      name: 'Growers',
      strategy: 'growth',
      description: 'Medium performers with high potential',
      expectedImpact: '+35% growth potential'
    },
    {
      name: 'Maintainers',
      strategy: 'efficiency',
      description: 'Stable performers with low effort',
      expectedImpact: '+25% ROI improvement'
    },
    {
      name: 'Priority 1',
      strategy: 'balanced',
      description: 'Highest value with manageable barriers',
      expectedImpact: '+28% overall performance'
    }
  ];

  await Promise.all(
    segmentStrategies.map(seg => {
      const segmentHCPs = hcps
        .slice(0, Math.floor(Math.random() * 100) + 50)
        .map(h => h.id);
      
      return prisma.microsegment.create({
        data: {
          name: seg.name,
          description: seg.description,
          criteria: {
            strategy: seg.strategy,
            filters: {}
          },
          hcpIds: segmentHCPs,
          hcpCount: segmentHCPs.length,
          valueScore: Math.random() * 0.3 + 0.65,
          strategyType: seg.strategy,
          expectedImpact: seg.expectedImpact
        }
      });
    })
  );

  console.log('✅ Database seeded successfully!');
  console.log(`Created:
    - ${barriers.length} barriers
    - ${territories.length} territories
    - ${hcps.length} HCPs
    - ${hcps.length * periods.length} performance metrics
    - ${hcps.length} potential predictions
    - ${hcps.length} preference mappings
    - ${channels.length} channels
    - ${segmentStrategies.length} microsegments
  `);
}

main()
  .catch(e => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });