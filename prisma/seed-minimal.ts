// Minimal Database Seeding Script for DCE OmniVerse
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting minimal database seed...');
  
  // Clear existing data
  console.log('Clearing existing data...');
  await prisma.$transaction([
    prisma.fieldSuggestion.deleteMany(),
    prisma.nextBestAction.deleteMany(),
    prisma.customerJourney.deleteMany(),
    prisma.hCPOpportunity.deleteMany(),
    prisma.chatInteraction.deleteMany(),
    prisma.moduleExecution.deleteMany(),
    prisma.workflowSession.deleteMany(),
    prisma.patientMix.deleteMany(),
    prisma.prescribingData.deleteMany(),
    prisma.engagement.deleteMany(),
    prisma.microsegment.deleteMany(),
    prisma.preferenceMapping.deleteMany(),
    prisma.potentialPrediction.deleteMany(),
    prisma.performanceMetrics.deleteMany(),
    prisma.personaAnalysis.deleteMany(),
    prisma.hCP.deleteMany(),
    prisma.barrier.deleteMany(),
    prisma.territory.deleteMany(),
    prisma.channel.deleteMany(),
    prisma.contentAsset.deleteMany()
  ]);

  // Create barriers
  console.log('Creating barriers...');
  const barriers = await prisma.barrier.createMany({
    data: [
      {
        code: 'B001',
        name: 'Referral Pathway',
        description: 'No/challenging referral pathways to get to the right specialist',
        category: 'Access',
        severity: 'High',
        kpiMapping: ['referral_rate', 'specialist_access'],
        recommendedActions: ['Establish referral network', 'Provide specialist finder tool'],
        contentThemes: ['Referral pathways', 'Specialist network', 'Patient navigation']
      },
      {
        code: 'B002',
        name: 'Side Effects Management',
        description: 'Managing side effects is challenging, requiring additional resources',
        category: 'Clinical',
        severity: 'Medium',
        kpiMapping: ['discontinuation_rate', 'patient_satisfaction'],
        recommendedActions: ['Provide side effect management guide', 'Nurse support program'],
        contentThemes: ['Side effect management', 'Patient support', 'Clinical protocols']
      },
      {
        code: 'B003',
        name: 'Insurance Denials',
        description: 'Insurance denials or restrictions due to administrative confusion',
        category: 'Administrative',
        severity: 'High',
        kpiMapping: ['approval_rate', 'time_to_fill'],
        recommendedActions: ['Prior authorization support', 'Insurance navigation assistance'],
        contentThemes: ['Insurance navigation', 'Prior authorization', 'Reimbursement support']
      },
      {
        code: 'B004',
        name: 'Formulary Access',
        description: 'Product/brand not yet approved in organizational formulary',
        category: 'Access',
        severity: 'High',
        kpiMapping: ['formulary_coverage', 'adoption_rate'],
        recommendedActions: ['Formulary inclusion support', 'P&T committee materials'],
        contentThemes: ['Formulary strategy', 'Value proposition', 'Clinical evidence']
      },
      {
        code: 'B005',
        name: 'Diagnostic Requirements',
        description: 'Requires a new diagnostic test/tool not widely recognized',
        category: 'Clinical',
        severity: 'Medium',
        kpiMapping: ['testing_rate', 'diagnosis_accuracy'],
        recommendedActions: ['Diagnostic education', 'Testing protocol support'],
        contentThemes: ['Diagnostic protocols', 'Testing guidelines', 'Clinical pathways']
      }
    ]
  });

  // Create minimal set of HCPs (100 instead of 2847)
  console.log('Creating 100 sample HCPs...');
  const hcps = await Promise.all(
    Array.from({ length: 100 }, async (_, i) => {
      const tier = i < 15 ? 'A' : i < 50 ? 'B' : i < 85 ? 'C' : 'D';
      const segment = i < 20 ? 'High Prescriber' : i < 50 ? 'Growth Potential' : i < 85 ? 'Maintain' : 'Monitor';
      
      return prisma.hCP.create({
        data: {
          name: `Dr. Sample HCP ${i + 1}`,
          npi: `${1000000000 + i}`,
          specialty: ['Oncology', 'Cardiology', 'Endocrinology', 'Neurology'][i % 4],
          degree: ['MD', 'DO', 'MD, PhD'][i % 3],
          address: {
            street: `${100 + i} Medical Plaza`,
            city: ['New York', 'Los Angeles', 'Chicago', 'Houston'][i % 4],
            state: ['NY', 'CA', 'IL', 'TX'][i % 4],
            zip: `${10000 + i}`
          },
          practiceInfo: {
            type: 'Group Practice',
            size: Math.floor(Math.random() * 50) + 5,
            emr: 'Epic'
          },
          tier,
          segment,
          decile: Math.floor(Math.random() * 10) + 1,
          territory: `TERR-${Math.floor(i / 10) + 1}`,
          region: ['Northeast', 'Southeast', 'Midwest', 'West'][Math.floor(i / 25)]
        }
      });
    })
  );

  // Create territories
  console.log('Creating territories...');
  await prisma.territory.createMany({
    data: Array.from({ length: 10 }, (_, i) => ({
      name: `TERR-${i + 1}`,
      region: ['Northeast', 'Southeast', 'Midwest', 'West'][i % 4],
      repId: `REP-${i + 1}`,
      repName: `Sales Rep ${i + 1}`,
      hcpCount: 10,
      targetCalls: 50,
      actualCalls: Math.floor(Math.random() * 50),
      attainment: Math.random() * 100,
      topOpportunities: [`OPP-${i}-1`, `OPP-${i}-2`],
      challenges: ['Access challenges', 'Competition']
    }))
  });

  // Create channels
  console.log('Creating channels...');
  await prisma.channel.createMany({
    data: [
      {
        name: 'Field Sales',
        vendor: 'Internal',
        type: 'Personal',
        currentBudget: 8000000,
        proposedBudget: 8500000,
        actualSpend: 7500000,
        roi: 3.2,
        mroi: 2.8,
        responseCurve: { x: [0, 5, 10, 15], y: [0, 60, 85, 95] },
        constraints: { min: 5000000, max: 10000000 }
      },
      {
        name: 'Digital Marketing',
        vendor: 'Adobe',
        type: 'Digital',
        currentBudget: 3000000,
        proposedBudget: 3500000,
        actualSpend: 2800000,
        roi: 4.5,
        mroi: 3.8,
        responseCurve: { x: [0, 2, 4, 6], y: [0, 50, 75, 85] },
        constraints: { min: 2000000, max: 5000000 }
      },
      {
        name: 'Email Campaigns',
        vendor: 'Salesforce',
        type: 'Digital',
        currentBudget: 1500000,
        proposedBudget: 1800000,
        actualSpend: 1400000,
        roi: 5.2,
        mroi: 4.1,
        responseCurve: { x: [0, 1, 2, 3], y: [0, 45, 70, 80] },
        constraints: { min: 1000000, max: 2500000 }
      }
    ]
  });

  // Create minimal performance metrics (last 3 months only)
  console.log('Creating performance metrics...');
  const periods = ['2025-08', '2025-09', '2025-10'];
  
  for (const hcp of hcps) {
    await prisma.performanceMetrics.createMany({
      data: periods.map((period, index) => ({
        hcpId: hcp.id,
        period,
        kpiScores: {
          market_share: Math.random() * 0.5,
          growth_rate: Math.random() * 0.1 - 0.05,
          prescription_volume: Math.floor(Math.random() * 200),
          patient_retention: 0.7 + Math.random() * 0.2,
          new_patient_starts: Math.floor(Math.random() * 50),
          competitive_share: Math.random() * 0.5
        },
        quintile: Math.floor(Math.random() * 5) + 1,
        trendData: Array.from({ length: 6 }, () => Math.floor(Math.random() * 100))
      }))
    });
  }

  console.log('✅ Minimal database seed completed successfully!');
  console.log(`Created:
  - 5 Barriers
  - 100 HCPs
  - 10 Territories
  - 3 Channels
  - 300 Performance Metrics (3 months × 100 HCPs)`);
}

main()
  .catch((e) => {
    console.error('Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });