// Database Seeding Script for DCE OmniVerse
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Helper function to generate HCP data with realistic patterns
function generateHCPs(count: number = 2847) {
  const specialties = ['Oncology', 'Cardiology', 'Endocrinology', 'Neurology', 'Rheumatology', 'Pulmonology', 'Hematology', 'Nephrology', 'Gastroenterology', 'Dermatology'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia', 'San Antonio', 'San Diego', 'Dallas', 'San Jose', 'Austin', 'Jacksonville', 'Boston', 'Seattle', 'Denver', 'Washington DC', 'Nashville', 'Baltimore', 'Portland', 'Miami'];
  const firstNames = ['James', 'Sarah', 'Michael', 'Emily', 'David', 'Jennifer', 'Robert', 'Lisa', 'John', 'Mary', 'William', 'Patricia', 'Richard', 'Linda', 'Thomas', 'Barbara', 'Charles', 'Elizabeth', 'Joseph', 'Susan'];
  const lastNames = ['Johnson', 'Smith', 'Williams', 'Brown', 'Davis', 'Miller', 'Wilson', 'Chen', 'Anderson', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis', 'Robinson', 'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson'];
  
  // Create realistic distribution patterns
  const tierDistribution = { 'A': 0.15, 'B': 0.35, 'C': 0.35, 'D': 0.15 };
  const segmentDistribution = { 'High Prescriber': 0.20, 'Growth Potential': 0.30, 'Maintain': 0.35, 'Monitor': 0.15 };
  
  return Array.from({ length: count }, (_, i) => {
    // Assign tier based on distribution
    const tierRand = Math.random();
    let tier = 'C';
    if (tierRand < 0.15) tier = 'A';
    else if (tierRand < 0.50) tier = 'B';
    else if (tierRand < 0.85) tier = 'C';
    else tier = 'D';
    
    // Assign segment based on distribution
    const segRand = Math.random();
    let segment = 'Maintain';
    if (segRand < 0.20) segment = 'High Prescriber';
    else if (segRand < 0.50) segment = 'Growth Potential';
    else if (segRand < 0.85) segment = 'Maintain';
    else segment = 'Monitor';
    
    // Create correlated decile based on tier
    let decile = 5;
    if (tier === 'A') decile = Math.floor(Math.random() * 3) + 1; // 1-3
    else if (tier === 'B') decile = Math.floor(Math.random() * 3) + 3; // 3-5
    else if (tier === 'C') decile = Math.floor(Math.random() * 3) + 5; // 5-7
    else decile = Math.floor(Math.random() * 3) + 7; // 7-9
    
    return {
    name: `Dr. ${firstNames[i % firstNames.length]} ${lastNames[i % lastNames.length]}`,
    npi: `${1000000000 + i}`,
    specialty: specialties[Math.floor(Math.random() * specialties.length)],
    degree: ['MD', 'DO', 'MD, PhD'][i % 3],
    address: {
      street: `${100 + (i % 999)} Medical Plaza`,
      city: cities[Math.floor(Math.random() * cities.length)],
      state: ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA', 'FL', 'OH', 'MI', 'NC', 'GA', 'VA', 'WA', 'MA', 'CO', 'MD', 'TN', 'OR', 'MN', 'WI'][Math.floor(Math.random() * 20)],
      zip: `${10000 + Math.floor(Math.random() * 89999)}`
    },
    practiceInfo: {
      name: `${cities[Math.floor(Math.random() * cities.length)]} ${['Medical Center', 'Health System', 'Clinic', 'Associates', 'Healthcare Group', 'Specialty Care', 'Medical Group'][Math.floor(Math.random() * 7)]}`,
      type: ['Hospital', 'Private Practice', 'Clinic', 'Academic Medical Center', 'Group Practice', 'Health System'][Math.floor(Math.random() * 6)],
      size: tier === 'A' ? 'Large' : (tier === 'B' ? ['Medium', 'Large'][Math.floor(Math.random() * 2)] : ['Small', 'Medium'][Math.floor(Math.random() * 2)])
    },
    tier,
    segment,
    decile,
    territory: `T-${String((i % 20) + 1).padStart(2, '0')}`,
    region: ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West'][i % 5],
    lastCallDate: tier === 'A' ? new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) : new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
    nextCallDate: tier === 'A' ? new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000) : new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000)
  }});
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

  // Create HCPs - Full 2,847 HCP dataset
  console.log('Creating 2,847 HCPs with comprehensive data...');
  const mockHCPs = generateHCPs(2847);
  const hcps = await Promise.all(
    mockHCPs.map(hcp => 
      prisma.hCP.create({
        data: {
          name: hcp.name,
          npi: hcp.npi,
          specialty: hcp.specialty,
          degree: hcp.degree,
          address: hcp.address,
          practiceInfo: hcp.practiceInfo,
          tier: hcp.tier,
          segment: hcp.segment,
          decile: hcp.decile,
          territory: hcp.territory,
          region: hcp.region,
          lastCallDate: hcp.lastCallDate,
          nextCallDate: hcp.nextCallDate
        }
      })
    )
  );

  // Create Persona Analyses with realistic barrier patterns
  console.log('Creating persona analyses with intelligent barrier distribution...');
  await Promise.all(
    hcps.map(async (hcp) => {
      const barrierScores: Record<string, number> = {};
      const selectedBarriers: string[] = [];
      
      // Create realistic barrier patterns based on specialty and tier
      const isOncology = hcp.specialty === 'Oncology';
      const isHighTier = hcp.tier === 'A' || hcp.tier === 'B';
      
      // B001: Referral pathways (28% overall, higher in complex specialties)
      barrierScores['B001'] = isOncology ? Math.random() * 0.4 + 0.3 : Math.random() * 0.3 + 0.1;
      
      // B002: Side effects (22% overall, higher in oncology/rheumatology)
      barrierScores['B002'] = (hcp.specialty === 'Oncology' || hcp.specialty === 'Rheumatology') 
        ? Math.random() * 0.3 + 0.3 : Math.random() * 0.2 + 0.1;
      
      // B003: Insurance (20% overall, varies by practice type)
      barrierScores['B003'] = (hcp.practiceInfo as any)?.type === 'Private Practice' 
        ? Math.random() * 0.3 + 0.2 : Math.random() * 0.2 + 0.1;
      
      // B004: Formulary (38% overall - highest barrier, especially in hospitals)
      barrierScores['B004'] = (hcp.practiceInfo as any)?.type === 'Hospital' || (hcp.practiceInfo as any)?.type === 'Health System'
        ? Math.random() * 0.3 + 0.4 : Math.random() * 0.3 + 0.2;
      
      // B005: Diagnostic (12% overall, higher in specialized areas)
      barrierScores['B005'] = (hcp.specialty === 'Neurology' || hcp.specialty === 'Hematology')
        ? Math.random() * 0.2 + 0.15 : Math.random() * 0.1 + 0.05;
      
      // Normalize scores to ensure realistic distribution
      const total = Object.values(barrierScores).reduce((sum, score) => sum + score, 0);
      Object.keys(barrierScores).forEach(key => {
        barrierScores[key] = barrierScores[key] / total;
        if (barrierScores[key] > 0.5) {
          const barrier = barriers.find(b => b.code === key);
          if (barrier) selectedBarriers.push(barrier.id);
        }
      });
      
      // Find primary barrier (highest score)
      const primaryBarrierCode = Object.entries(barrierScores)
        .sort((a, b) => b[1] - a[1])[0][0];
      const primaryBarrier = barriers.find(b => b.code === primaryBarrierCode);
      
      // Classification based on tier and segment
      let classification = 'Mainstream';
      if (hcp.tier === 'A' && hcp.segment === 'High Prescriber') classification = 'Early Adopter';
      else if (hcp.tier === 'D' || hcp.segment === 'Monitor') classification = 'Skeptic';
      else if (hcp.tier === 'C') classification = 'Conservative';
      
      return prisma.personaAnalysis.create({
        data: {
          hcpId: hcp.id,
          barrierScores,
          primaryBarrierId: primaryBarrier?.id,
          classification,
          confidence: isHighTier ? Math.random() * 0.15 + 0.80 : Math.random() * 0.20 + 0.65
        }
      });
    })
  );

  // Create Performance Metrics with 24 months of historical data
  console.log('Creating 24 months of performance metrics...');
  const generatePeriods = () => {
    const periods = [];
    for (let year = 2023; year <= 2024; year++) {
      for (let month = 1; month <= 12; month++) {
        if (year === 2024 && month > 12) break;
        periods.push(`${year}-${String(month).padStart(2, '0')}`);
      }
    }
    return periods;
  };
  const periods = generatePeriods();
  
  // Batch process HCPs to avoid connection pool issues
  const batchSize = 50; // Process 50 HCPs at a time
  for (let i = 0; i < hcps.length; i += batchSize) {
    const batch = hcps.slice(i, i + batchSize);
    
    await Promise.all(
      batch.flatMap(hcp => {
        // Create consistent performance patterns based on tier
        const baseVolume = hcp.tier === 'A' ? 150 : hcp.tier === 'B' ? 100 : hcp.tier === 'C' ? 50 : 20;
        const baseShare = hcp.tier === 'A' ? 0.35 : hcp.tier === 'B' ? 0.25 : hcp.tier === 'C' ? 0.15 : 0.08;
        const growthTrend = hcp.segment === 'Growth Potential' ? 0.02 : hcp.segment === 'High Prescriber' ? 0.01 : -0.005;
        
        return periods.map((period, index) => {
          // Create realistic trends over time
          const monthlyGrowth = growthTrend * (1 + Math.random() * 0.5 - 0.25);
          const seasonalFactor = 1 + Math.sin(index * Math.PI / 6) * 0.1; // Seasonal variation
          
          const prescriptionVolume = Math.floor(baseVolume * seasonalFactor * (1 + monthlyGrowth * index));
          const marketShare = Math.min(0.6, Math.max(0.05, baseShare * (1 + monthlyGrowth * index)));
          
          return prisma.performanceMetrics.create({
            data: {
              hcpId: hcp.id,
              period,
              kpiScores: {
                market_share: marketShare,
                growth_rate: monthlyGrowth,
                prescription_volume: prescriptionVolume,
                patient_retention: 0.7 + Math.random() * 0.2,
                new_patient_starts: Math.floor(prescriptionVolume * 0.3),
                competitive_share: 1 - marketShare
              },
              quintile: (hcp.decile || 5) <= 2 ? 1 : (hcp.decile || 5) <= 4 ? 2 : (hcp.decile || 5) <= 6 ? 3 : (hcp.decile || 5) <= 8 ? 4 : 5,
              trendData: Array.from({ length: 6 }, (_, i) => prescriptionVolume * (0.8 + Math.random() * 0.4))
            }
          });
        });
      })
    );
    
    console.log(`  Processed ${Math.min(i + batchSize, hcps.length)} / ${hcps.length} HCPs...`);
  }

  // Create Potential Predictions with intelligent ML-based calculations
  console.log('Creating ML-based potential predictions...');
  
  // Batch process potential predictions
  for (let i = 0; i < hcps.length; i += batchSize) {
    const batch = hcps.slice(i, i + batchSize);
    
    await Promise.all(
      batch.map(async (hcp) => {
      // Get performance data for intelligent prediction
      const perfData = await prisma.performanceMetrics.findFirst({
        where: { hcpId: hcp.id },
        orderBy: { period: 'desc' }
      });
      
      const currentVolume = (perfData?.kpiScores as any)?.prescription_volume || 50;
      const marketShare = (perfData?.kpiScores as any)?.market_share || 0.15;
      
      // Calculate depth opportunity based on current performance and potential
      let depthOpp = 0;
      if (hcp.tier === 'A') {
        depthOpp = currentVolume * (1 - marketShare) * 1200; // High value per script
      } else if (hcp.tier === 'B') {
        depthOpp = currentVolume * (1 - marketShare) * 1000;
      } else if (hcp.tier === 'C') {
        depthOpp = currentVolume * (1 - marketShare) * 800;
      } else {
        depthOpp = currentVolume * (1 - marketShare) * 600;
      }
      
      // Calculate breadth opportunity based on referral network and growth potential
      let breadthOpp = 0;
      if (hcp.segment === 'Growth Potential') {
        breadthOpp = depthOpp * 0.8; // High breadth opportunity
      } else if (hcp.segment === 'High Prescriber') {
        breadthOpp = depthOpp * 0.3; // Already captured, low breadth
      } else {
        breadthOpp = depthOpp * 0.5; // Medium breadth opportunity
      }
      
      // Add some realistic variation
      depthOpp = depthOpp * (0.8 + Math.random() * 0.4);
      breadthOpp = breadthOpp * (0.8 + Math.random() * 0.4);
      
      // Model confidence based on data quality and tier
      const modelConfidence = hcp.tier === 'A' ? 0.85 + Math.random() * 0.10 :
                              hcp.tier === 'B' ? 0.75 + Math.random() * 0.15 :
                              hcp.tier === 'C' ? 0.65 + Math.random() * 0.20 :
                              0.55 + Math.random() * 0.25;
      
      return prisma.potentialPrediction.create({
        data: {
          hcpId: hcp.id,
          depthOpportunity: Math.round(depthOpp),
          breadthOpportunity: Math.round(breadthOpp),
          totalOpportunity: Math.round(depthOpp + breadthOpp),
          modelConfidence
        }
      });
    })
    );
    
    console.log(`  Processed predictions for ${Math.min(i + batchSize, hcps.length)} / ${hcps.length} HCPs...`);
  }

  // Create Preference Mappings with intelligent channel and content affinity
  console.log('Creating intelligent preference mappings...');
  await Promise.all(
    hcps.map(hcp => {
      // High-tier HCPs prefer field engagement
      const isHighValue = hcp.tier === 'A' || hcp.tier === 'B';
      const isDigitalFriendly = hcp.segment === 'Growth Potential' || (hcp.practiceInfo as any)?.size === 'Large';
      
      // Channel affinity based on tier and segment
      const fieldAffinity = isHighValue ? 0.7 + Math.random() * 0.2 : 0.3 + Math.random() * 0.3;
      const emailAffinity = isDigitalFriendly ? 0.5 + Math.random() * 0.3 : 0.2 + Math.random() * 0.3;
      const virtualAffinity = isDigitalFriendly ? 0.4 + Math.random() * 0.3 : 0.1 + Math.random() * 0.3;
      const webAffinity = 0.2 + Math.random() * 0.3;
      const conferenceAffinity = isHighValue ? 0.6 + Math.random() * 0.2 : 0.2 + Math.random() * 0.3;
      
      // Content preferences based on specialty
      const isClinicalFocused = ['Oncology', 'Hematology', 'Neurology'].includes(hcp.specialty);
      const isOutcomeFocused = ['Cardiology', 'Endocrinology'].includes(hcp.specialty);
      
      // Optimal frequency based on tier (high-tier = more frequent)
      const optimalFrequency = hcp.tier === 'A' ? 3.5 + Math.random() : 
                               hcp.tier === 'B' ? 2.5 + Math.random() : 
                               hcp.tier === 'C' ? 1.5 + Math.random() * 0.5 : 
                               0.8 + Math.random() * 0.5;
      
      return prisma.preferenceMapping.create({
        data: {
          hcpId: hcp.id,
          channelAffinity: {
            field: fieldAffinity,
            email: emailAffinity,
            virtual: virtualAffinity,
            web: webAffinity,
            conference: conferenceAffinity
          },
          contentPreferences: {
            clinical_data: isClinicalFocused ? 0.7 + Math.random() * 0.2 : 0.4 + Math.random() * 0.3,
            patient_outcomes: isOutcomeFocused ? 0.7 + Math.random() * 0.2 : 0.4 + Math.random() * 0.3,
            economic_value: (hcp.practiceInfo as any)?.type === 'Hospital' ? 0.6 + Math.random() * 0.3 : 0.3 + Math.random() * 0.3,
            peer_experience: 0.5 + Math.random() * 0.3,
            safety_data: 0.6 + Math.random() * 0.2,
            dosing_guidelines: 0.4 + Math.random() * 0.3
          },
          optimalFrequency,
          responseRates: {
            field: fieldAffinity * 0.7, // Response correlates with affinity
            email: emailAffinity * 0.4,
            virtual: virtualAffinity * 0.5,
            web: webAffinity * 0.3,
            conference: conferenceAffinity * 0.8
          }
        }
      });
    })
  );

  // Create Prescribing Data with 24 months history
  console.log('Creating 24 months of prescribing data...');
  await Promise.all(
    hcps.flatMap(hcp => {
      const baseRx = hcp.tier === 'A' ? 120 : hcp.tier === 'B' ? 80 : hcp.tier === 'C' ? 40 : 15;
      const brandShare = hcp.tier === 'A' ? 0.4 : hcp.tier === 'B' ? 0.3 : hcp.tier === 'C' ? 0.2 : 0.1;
      
      return periods.map((period, index) => {
        const seasonalFactor = 1 + Math.sin(index * Math.PI / 6) * 0.15;
        const trendFactor = hcp.segment === 'Growth Potential' ? 1 + (index * 0.02) : 1;
        
        const totalRx = Math.floor(baseRx * seasonalFactor * trendFactor * (0.9 + Math.random() * 0.2));
        const brandRx = Math.floor(totalRx * brandShare);
        const newRx = Math.floor(totalRx * 0.3);
        const refills = totalRx - newRx;
        
        return prisma.prescribingData.create({
          data: {
            hcpId: hcp.id,
            period,
            totalRx,
            newRx,
            refills,
            brandRx,
            competitorRx: totalRx - brandRx,
            marketShare: brandShare + (Math.random() * 0.1 - 0.05),
            trend: index > 0 && index % 3 === 0 ? 
              (totalRx > baseRx ? 'Increasing' : totalRx < baseRx * 0.8 ? 'Decreasing' : 'Stable') : 'Stable',
            avgDaysSupply: 30,
            discontinuationRate: 0.15 + Math.random() * 0.1,
            switchRate: 0.05 + Math.random() * 0.05
          }
        });
      });
    })
  );

  // Create Engagement History
  console.log('Creating engagement history...');
  await Promise.all(
    hcps.flatMap(hcp => {
      const engagementCount = hcp.tier === 'A' ? 12 : hcp.tier === 'B' ? 8 : hcp.tier === 'C' ? 4 : 2;
      return Array.from({ length: engagementCount }, (_, i) => {
        const daysAgo = Math.floor(Math.random() * 180); // Last 6 months
        return prisma.engagement.create({
          data: {
            hcpId: hcp.id,
            date: new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000),
            channel: ['Field', 'Email', 'Virtual', 'Conference'][Math.floor(Math.random() * 4)],
            type: ['Detail', 'Sample', 'Educational', 'Follow-up'][Math.floor(Math.random() * 4)],
            duration: 5 + Math.floor(Math.random() * 25),
            content: ['Clinical Data', 'Safety Profile', 'Dosing', 'Patient Support'],
            response: ['Positive', 'Neutral', 'Negative'][Math.floor(Math.random() * 3)],
            nextAction: Math.random() > 0.5 ? 'Follow-up call' : null,
            cost: 50 + Math.random() * 200
          }
        });
      });
    })
  );

  // Create Microsegments
  console.log('Creating microsegments...');
  const microsegmentData = [
    { name: 'Champions', description: 'High performers with growth potential', strategyType: 'growth', valueScore: 0.95, expectedImpact: '+45% growth potential' },
    { name: 'Growers', description: 'Medium performers with high potential', strategyType: 'growth', valueScore: 0.85, expectedImpact: '+35% growth potential' },
    { name: 'Converters', description: 'Low performers with high potential', strategyType: 'growth', valueScore: 0.75, expectedImpact: '+25% growth potential' },
    { name: 'Maintainers', description: 'Stable performers with low effort', strategyType: 'efficiency', valueScore: 0.80, expectedImpact: '+25% ROI improvement' },
    { name: 'Defenders', description: 'At-risk high value HCPs', strategyType: 'efficiency', valueScore: 0.85, expectedImpact: 'Prevent 15% loss' }
  ];

  await Promise.all(
    microsegmentData.map(async (segment) => {
      // Assign HCPs to segments based on their characteristics
      const segmentHCPs = hcps.filter(hcp => {
        if (segment.name === 'Champions') return hcp.tier === 'A' && hcp.segment === 'High Prescriber';
        if (segment.name === 'Growers') return hcp.tier === 'B' && hcp.segment === 'Growth Potential';
        if (segment.name === 'Converters') return (hcp.tier === 'C' || hcp.tier === 'D') && hcp.segment === 'Growth Potential';
        if (segment.name === 'Maintainers') return hcp.segment === 'Maintain';
        if (segment.name === 'Defenders') return hcp.tier === 'A' && hcp.segment === 'Maintain';
        return false;
      });

      return prisma.microsegment.create({
        data: {
          name: segment.name,
          description: segment.description,
          criteria: {
            tiers: segment.name === 'Champions' ? ['A'] : segment.name === 'Growers' ? ['B'] : ['A', 'B', 'C', 'D'],
            segments: segment.name === 'Champions' ? ['High Prescriber'] : ['Various'],
            minOpportunity: segment.name === 'Champions' ? 200000 : 50000
          },
          hcpIds: segmentHCPs.slice(0, 500).map(h => h.id), // Limit to 500 per segment
          hcpCount: segmentHCPs.length,
          valueScore: segment.valueScore,
          strategyType: segment.strategyType,
          expectedImpact: segment.expectedImpact
        }
      });
    })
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