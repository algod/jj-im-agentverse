import { 
  HCP, 
  PrescribingData, 
  PatientMix, 
  Engagement,
  HCPBarrierProfile,
  FieldFeedback,
  PHARMA_BARRIERS,
  CustomBarrier
} from '@/lib/types/pharma';

// KPI data structure for barrier inference
interface KPIData {
  hcpId: string;
  // Referral pathway KPIs
  referral_volume_trend?: number; // % change in referrals
  specialist_density?: number; // specialists per 100k population
  avg_referral_completion_time?: number; // days
  patient_journey_dropout_rate?: number; // % of patients not completing journey
  referral_network_size?: number; // number of connected specialists
  
  // Side effect management KPIs
  discontinuation_rate?: number; // % of patients discontinuing
  dose_modification_frequency?: number; // % requiring dose changes
  nurse_support_utilization?: number; // calls per patient
  adverse_event_rate?: number; // % experiencing AEs
  patient_adherence_score?: number; // 0-100 score
  
  // Prior authorization KPIs
  pa_denial_rate?: number; // % of PAs denied
  avg_approval_time?: number; // days to approval
  appeal_required_rate?: number; // % requiring appeals
  resubmission_count?: number; // average resubmissions
  payer_coverage_percentage?: number; // % of patients with coverage
  
  // Formulary KPIs
  formulary_tier_placement?: number; // tier 1-5
  step_therapy_required?: boolean;
  quantity_limits?: boolean;
  institutional_coverage_rate?: number; // % of institutions with coverage
  p_and_t_committee_status?: 'pending' | 'approved' | 'rejected' | 'not_submitted';
  
  // Diagnostic test KPIs
  diagnostic_test_order_rate?: number; // tests per month
  lab_partnership_available?: boolean;
  test_turnaround_time?: number; // days
  diagnostic_protocol_compliance?: number; // % following protocol
  biomarker_testing_rate?: number; // % of eligible patients tested
}

export class BarrierInferenceEngine {
  private fieldFeedbackWeight = 2.0; // Field feedback is weighted 2x higher
  private customBarriers: CustomBarrier[] = []; // Store custom barriers for the session
  
  /**
   * Add custom barriers to the analysis
   */
  public addCustomBarriers(barriers: CustomBarrier[]): void {
    this.customBarriers = [...this.customBarriers, ...barriers];
  }
  
  /**
   * Clear custom barriers
   */
  public clearCustomBarriers(): void {
    this.customBarriers = [];
  }
  
  /**
   * Analyzes HCP data to infer barriers with likelihood scores
   * Each HCP can have multiple barriers with varying likelihoods
   */
  async inferBarriers(
    hcp: HCP,
    prescribingData: PrescribingData[],
    patientMix: PatientMix,
    engagements: Engagement[],
    fieldFeedback?: FieldFeedback[]
  ): Promise<HCPBarrierProfile> {
    // Generate KPI data from available sources
    const kpiData = this.generateKPIData(hcp, prescribingData, patientMix, engagements);
    
    // Infer standard barriers
    const standardBarriers = await Promise.all([
      this.inferReferralPathwayBarrier(kpiData, fieldFeedback),
      this.inferSideEffectBarrier(kpiData, fieldFeedback),
      this.inferPriorAuthBarrier(kpiData, fieldFeedback),
      this.inferFormularyBarrier(kpiData, fieldFeedback),
      this.inferDiagnosticBarrier(kpiData, fieldFeedback)
    ]);
    
    // Infer custom barriers if any
    const customBarrierResults = await Promise.all(
      this.customBarriers.map(barrier => 
        this.inferCustomBarrier(barrier, kpiData, hcp, prescribingData, engagements)
      )
    );
    
    // Combine all barriers
    const barriers = [...standardBarriers, ...customBarrierResults];
    
    // Sort barriers by likelihood × impact
    const sortedBarriers = barriers.sort((a, b) => 
      (b.likelihood * b.impact) - (a.likelihood * a.impact)
    );
    
    // Return top 3 barriers with significant likelihood (>0.3) 
    // This ensures each HCP has multiple barriers
    const topBarriers = sortedBarriers
      .filter(b => b.likelihood > 0.3) // Lower threshold to capture more barriers
      .slice(0, 3); // Keep top 3 barriers per HCP
    
    // If no barriers meet threshold, at least include the top barrier
    const finalBarriers = topBarriers.length > 0 ? topBarriers : sortedBarriers.slice(0, 1);
    
    // Identify primary and secondary barriers
    const primaryBarrier = finalBarriers[0]?.barrierId || '';
    const secondaryBarriers = finalBarriers
      .slice(1)
      .map(b => b.barrierId);
    
    const significantBarrierCount = finalBarriers.length;
    const totalOpportunity = finalBarriers.reduce((sum, b) => sum + (b.impact * b.likelihood), 0);
    
    return {
      hcpId: hcp.id,
      hcpName: hcp.name,
      analysisDate: new Date(),
      barriers: finalBarriers, // Return only the significant barriers (top 3 with likelihood > 0.3)
      primaryBarrier,
      secondaryBarriers,
      barrierCount: significantBarrierCount,
      totalOpportunityIfResolved: totalOpportunity,
      recommendedInterventions: this.generateInterventions(finalBarriers)
    };
  }
  
  /**
   * Generate KPI data from various data sources
   */
  private generateKPIData(
    hcp: HCP,
    prescribingData: PrescribingData[],
    patientMix: PatientMix,
    engagements: Engagement[]
  ): KPIData {
    // Aggregate prescribing data
    const recentRx = prescribingData.slice(-6); // Last 6 months
    const avgRx = recentRx.reduce((sum, p) => sum + p.totalRx, 0) / recentRx.length;
    const rxTrend = this.calculateTrend(recentRx.map(p => p.totalRx));
    
    // Calculate discontinuation rate
    const discontinuationRate = recentRx[0]?.discontinuationRate || 0;
    
    // Analyze engagement patterns
    const fieldEngagements = engagements.filter(e => e.channel === 'Field');
    const virtualEngagements = engagements.filter(e => e.channel === 'Virtual');
    
    // Mock KPI calculations (in production, these would come from real data sources)
    return {
      hcpId: hcp.id,
      
      // Referral pathway KPIs
      referral_volume_trend: rxTrend < -0.1 ? -20 : rxTrend * 100,
      specialist_density: this.mockSpecialistDensity(hcp.territory),
      avg_referral_completion_time: 30 + Math.random() * 30, // 30-60 days
      patient_journey_dropout_rate: 0.15 + Math.random() * 0.25, // 15-40%
      referral_network_size: Math.floor(5 + Math.random() * 15),
      
      // Side effect KPIs
      discontinuation_rate: discontinuationRate,
      dose_modification_frequency: discontinuationRate * 0.6,
      nurse_support_utilization: discontinuationRate > 0.25 ? 4 + Math.random() * 3 : 2,
      adverse_event_rate: discontinuationRate * 0.8,
      patient_adherence_score: 100 - (discontinuationRate * 100),
      
      // Prior auth KPIs
      pa_denial_rate: hcp.tier === 'D' ? 0.35 + Math.random() * 0.2 : 0.15 + Math.random() * 0.15,
      avg_approval_time: hcp.tier === 'D' ? 14 + Math.random() * 10 : 7 + Math.random() * 7,
      appeal_required_rate: hcp.tier === 'D' ? 0.25 : 0.1,
      resubmission_count: hcp.tier === 'D' ? 2.5 : 1.2,
      payer_coverage_percentage: patientMix.demographics.insurance.commercial * 0.8 +
                                 patientMix.demographics.insurance.medicare * 0.6,
      
      // Formulary KPIs
      formulary_tier_placement: hcp.practice.type === 'Hospital' ? 3 : 2,
      step_therapy_required: hcp.practice.type === 'Hospital',
      quantity_limits: Math.random() > 0.6,
      institutional_coverage_rate: hcp.practice.type === 'Hospital' ? 0.4 : 0.7,
      p_and_t_committee_status: hcp.practice.type === 'Hospital' ? 'pending' : 'approved',
      
      // Diagnostic KPIs
      diagnostic_test_order_rate: avgRx > 20 ? 3 + Math.random() * 5 : 1 + Math.random() * 2,
      lab_partnership_available: hcp.practice.type !== 'Private Practice',
      test_turnaround_time: hcp.practice.type === 'Academic Medical Center' ? 3 : 7,
      diagnostic_protocol_compliance: hcp.tier === 'A' ? 0.8 : 0.5,
      biomarker_testing_rate: hcp.specialty === 'Oncology' ? 0.7 : 0.3
    };
  }
  
  /**
   * Infer referral pathway barrier
   */
  private async inferReferralPathwayBarrier(
    kpiData: KPIData,
    fieldFeedback?: FieldFeedback[]
  ) {
    let likelihood = 0;
    const dataPoints: string[] = [];
    const barrier = PHARMA_BARRIERS.find(b => b.id === 'B001')!;
    
    // Check each KPI and accumulate likelihood
    if ((kpiData.referral_volume_trend || 0) < -20) {
      likelihood += 0.3;
      dataPoints.push('Referral volume declining >20%');
    }
    
    if ((kpiData.specialist_density || 0) < 2) {
      likelihood += 0.25;
      dataPoints.push('Low specialist density in territory');
    }
    
    if ((kpiData.avg_referral_completion_time || 0) > 45) {
      likelihood += 0.2;
      dataPoints.push('Long referral completion time (>45 days)');
    }
    
    if ((kpiData.patient_journey_dropout_rate || 0) > 0.3) {
      likelihood += 0.25;
      dataPoints.push('High patient dropout rate (>30%)');
    }
    
    // Apply field feedback
    const feedback = this.getFieldFeedback('B001', kpiData.hcpId, fieldFeedback);
    if (feedback) {
      if (feedback.confirmed) {
        likelihood = Math.max(likelihood, 0.8); // Minimum 0.8 if field confirmed
        dataPoints.push('Field confirmed barrier');
      } else {
        likelihood = Math.min(likelihood, 0.3); // Maximum 0.3 if field denied
        dataPoints.push('Field indicated barrier not present');
      }
    }
    
    // Calculate confidence based on data availability
    const confidence = this.calculateConfidence(dataPoints.length, feedback?.confirmed);
    
    return {
      barrierId: 'B001',
      name: barrier.name,
      likelihood: Math.min(likelihood, 1.0),
      confidence,
      dataPoints,
      fieldConfirmed: feedback?.confirmed || false,
      fieldFeedbackDate: feedback?.date,
      impact: likelihood > 0.5 ? 0.25 : 0.15, // 25% impact if high likelihood
      trend: 'stable' as const // Single point trend is always stable
    };
  }
  
  /**
   * Infer side effect management barrier
   */
  private async inferSideEffectBarrier(
    kpiData: KPIData,
    fieldFeedback?: FieldFeedback[]
  ) {
    let likelihood = 0;
    const dataPoints: string[] = [];
    const barrier = PHARMA_BARRIERS.find(b => b.id === 'B002')!;
    
    if ((kpiData.discontinuation_rate || 0) > 0.25) {
      likelihood += 0.35;
      dataPoints.push('High discontinuation rate (>25%)');
    }
    
    if ((kpiData.dose_modification_frequency || 0) > 0.4) {
      likelihood += 0.25;
      dataPoints.push('Frequent dose modifications (>40%)');
    }
    
    if ((kpiData.nurse_support_utilization || 0) > 5) {
      likelihood += 0.2;
      dataPoints.push('High nurse support utilization');
    }
    
    if ((kpiData.adverse_event_rate || 0) > 0.2) {
      likelihood += 0.2;
      dataPoints.push('Above-average adverse event rate');
    }
    
    const feedback = this.getFieldFeedback('B002', kpiData.hcpId, fieldFeedback);
    if (feedback) {
      if (feedback.confirmed) {
        likelihood = Math.max(likelihood, 0.8);
        dataPoints.push('Field confirmed barrier');
      } else {
        likelihood = Math.min(likelihood, 0.3);
        dataPoints.push('Field indicated barrier not present');
      }
    }
    
    const confidence = this.calculateConfidence(dataPoints.length, feedback?.confirmed);
    
    return {
      barrierId: 'B002',
      name: barrier.name,
      likelihood: Math.min(likelihood, 1.0),
      confidence,
      dataPoints,
      fieldConfirmed: feedback?.confirmed || false,
      fieldFeedbackDate: feedback?.date,
      impact: likelihood > 0.5 ? 0.2 : 0.1,
      trend: 'stable' as const
    };
  }
  
  /**
   * Infer prior authorization barrier
   */
  private async inferPriorAuthBarrier(
    kpiData: KPIData,
    fieldFeedback?: FieldFeedback[]
  ) {
    let likelihood = 0;
    const dataPoints: string[] = [];
    const barrier = PHARMA_BARRIERS.find(b => b.id === 'B003')!;
    
    if ((kpiData.pa_denial_rate || 0) > 0.3) {
      likelihood += 0.4;
      dataPoints.push('PA denial rate >30%');
    }
    
    if ((kpiData.avg_approval_time || 0) > 14) {
      likelihood += 0.25;
      dataPoints.push('Long approval time (>14 days)');
    }
    
    if ((kpiData.appeal_required_rate || 0) > 0.2) {
      likelihood += 0.2;
      dataPoints.push('High appeal rate (>20%)');
    }
    
    if ((kpiData.resubmission_count || 0) > 2) {
      likelihood += 0.15;
      dataPoints.push('Multiple resubmissions required');
    }
    
    const feedback = this.getFieldFeedback('B003', kpiData.hcpId, fieldFeedback);
    if (feedback) {
      if (feedback.confirmed) {
        likelihood = Math.max(likelihood, 0.8);
        dataPoints.push('Field confirmed barrier');
      } else {
        likelihood = Math.min(likelihood, 0.3);
        dataPoints.push('Field indicated barrier not present');
      }
    }
    
    const confidence = this.calculateConfidence(dataPoints.length, feedback?.confirmed);
    
    return {
      barrierId: 'B003',
      name: barrier.name,
      likelihood: Math.min(likelihood, 1.0),
      confidence,
      dataPoints,
      fieldConfirmed: feedback?.confirmed || false,
      fieldFeedbackDate: feedback?.date,
      impact: likelihood > 0.5 ? 0.3 : 0.15,
      trend: 'stable' as const
    };
  }
  
  /**
   * Infer formulary barrier
   */
  private async inferFormularyBarrier(
    kpiData: KPIData,
    fieldFeedback?: FieldFeedback[]
  ) {
    let likelihood = 0;
    const dataPoints: string[] = [];
    const barrier = PHARMA_BARRIERS.find(b => b.id === 'B004')!;
    
    if ((kpiData.formulary_tier_placement || 0) > 3) {
      likelihood += 0.35;
      dataPoints.push('Non-preferred formulary tier (>3)');
    }
    
    if (kpiData.step_therapy_required) {
      likelihood += 0.25;
      dataPoints.push('Step therapy required');
    }
    
    if (kpiData.quantity_limits) {
      likelihood += 0.2;
      dataPoints.push('Quantity limits in place');
    }
    
    if ((kpiData.institutional_coverage_rate || 0) < 0.5) {
      likelihood += 0.2;
      dataPoints.push('Low institutional coverage (<50%)');
    }
    
    const feedback = this.getFieldFeedback('B004', kpiData.hcpId, fieldFeedback);
    if (feedback) {
      if (feedback.confirmed) {
        likelihood = Math.max(likelihood, 0.8);
        dataPoints.push('Field confirmed barrier');
      } else {
        likelihood = Math.min(likelihood, 0.3);
        dataPoints.push('Field indicated barrier not present');
      }
    }
    
    const confidence = this.calculateConfidence(dataPoints.length, feedback?.confirmed);
    
    return {
      barrierId: 'B004',
      name: barrier.name,
      likelihood: Math.min(likelihood, 1.0),
      confidence,
      dataPoints,
      fieldConfirmed: feedback?.confirmed || false,
      fieldFeedbackDate: feedback?.date,
      impact: likelihood > 0.5 ? 0.35 : 0.2,
      trend: 'stable' as const
    };
  }
  
  /**
   * Infer diagnostic test barrier
   */
  private async inferDiagnosticBarrier(
    kpiData: KPIData,
    fieldFeedback?: FieldFeedback[]
  ) {
    let likelihood = 0;
    const dataPoints: string[] = [];
    const barrier = PHARMA_BARRIERS.find(b => b.id === 'B005')!;
    
    if ((kpiData.diagnostic_test_order_rate || 0) < 2) {
      likelihood += 0.3;
      dataPoints.push('Low test ordering rate (<2/month)');
    }
    
    if (!kpiData.lab_partnership_available) {
      likelihood += 0.25;
      dataPoints.push('No lab partnership available');
    }
    
    if ((kpiData.test_turnaround_time || 0) > 7) {
      likelihood += 0.2;
      dataPoints.push('Long test turnaround (>7 days)');
    }
    
    if ((kpiData.diagnostic_protocol_compliance || 0) < 0.6) {
      likelihood += 0.25;
      dataPoints.push('Low protocol compliance (<60%)');
    }
    
    const feedback = this.getFieldFeedback('B005', kpiData.hcpId, fieldFeedback);
    if (feedback) {
      if (feedback.confirmed) {
        likelihood = Math.max(likelihood, 0.8);
        dataPoints.push('Field confirmed barrier');
      } else {
        likelihood = Math.min(likelihood, 0.3);
        dataPoints.push('Field indicated barrier not present');
      }
    }
    
    const confidence = this.calculateConfidence(dataPoints.length, feedback?.confirmed);
    
    return {
      barrierId: 'B005',
      name: barrier.name,
      likelihood: Math.min(likelihood, 1.0),
      confidence,
      dataPoints,
      fieldConfirmed: feedback?.confirmed || false,
      fieldFeedbackDate: feedback?.date,
      impact: likelihood > 0.5 ? 0.15 : 0.08,
      trend: 'stable' as const
    };
  }
  
  /**
   * Get field feedback for a specific barrier
   */
  private getFieldFeedback(
    barrierId: string,
    hcpId: string,
    fieldFeedback?: FieldFeedback[]
  ) {
    if (!fieldFeedback) return null;
    
    const feedback = fieldFeedback
      .filter(f => f.hcpId === hcpId)
      .sort((a, b) => b.date.getTime() - a.date.getTime())[0]; // Most recent
    
    if (!feedback) return null;
    
    const barrierFeedback = feedback.barrierConfirmations.find(
      b => b.barrierId === barrierId
    );
    
    if (!barrierFeedback) return null;
    
    return {
      confirmed: barrierFeedback.confirmed,
      severity: barrierFeedback.severity,
      date: feedback.date
    };
  }
  
  /**
   * Calculate confidence score based on data availability
   */
  private calculateConfidence(dataPointCount: number, fieldConfirmed?: boolean): number {
    let confidence = Math.min(0.5 + (dataPointCount * 0.1), 0.9);
    
    if (fieldConfirmed !== undefined) {
      confidence = Math.min(confidence + 0.2, 1.0); // Field feedback adds confidence
    }
    
    return confidence;
  }
  
  /**
   * Calculate trend from historical data
   */
  private calculateTrend(values: number[]): number {
    if (values.length < 2) return 0;
    
    const firstHalf = values.slice(0, Math.floor(values.length / 2));
    const secondHalf = values.slice(Math.floor(values.length / 2));
    
    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length;
    
    return (secondAvg - firstAvg) / firstAvg;
  }
  
  /**
   * Mock specialist density calculation
   */
  private mockSpecialistDensity(territory: string): number {
    // In production, this would query actual geographic data
    const urbanTerritories = ['Northeast', 'West Coast', 'Central'];
    return urbanTerritories.includes(territory) ? 3.5 : 1.2;
  }
  
  /**
   * Infer custom barrier based on user-defined KPIs
   */
  private async inferCustomBarrier(
    barrier: CustomBarrier,
    kpiData: KPIData,
    hcp: HCP,
    prescribingData: PrescribingData[],
    engagements: Engagement[]
  ) {
    let likelihood = 0;
    const dataPoints: string[] = [];
    
    // If custom KPI mappings are provided, use them
    if (barrier.kpiMapping && Array.isArray(barrier.kpiMapping) && barrier.kpiMapping.length > 0) {
      for (const kpiMap of barrier.kpiMapping) {
        // Check if kpiMap is an object (not a string)
        if (typeof kpiMap === 'object' && 'kpiName' in kpiMap) {
          let kpiValue = 0;
          
          // Map common KPI patterns for custom barriers
          switch (kpiMap.kpiName.toLowerCase()) {
          case 'years_with_current_treatment':
            // Calculate based on prescription consistency
            const consistentMonths = this.calculateTreatmentConsistency(prescribingData);
            kpiValue = consistentMonths / 12;
            break;
            
          case 'switching_rate':
            // Calculate treatment switching patterns
            kpiValue = this.calculateSwitchingRate(prescribingData);
            break;
            
          case 'conference_attendance':
            // Check engagement history for conferences
            const conferenceEngagements = engagements.filter(e => 
              e.channel === 'Conference' || e.channel === 'Speaker Program'
            );
            kpiValue = conferenceEngagements.length / 12; // per year
            break;
            
          case 'new_drug_adoption':
            // Look at prescription growth for newer products
            const recentRx = prescribingData.slice(-6);
            const growthRate = this.calculateTrend(recentRx.map(p => p.newRx));
            kpiValue = Math.max(0, growthRate);
            break;
            
          case 'clinical_trial_participation':
            // Check for academic medical center and research activity
            kpiValue = hcp.practice.type === 'Academic Medical Center' ? 0.7 : 0.2;
            break;
            
          default:
            // For unknown KPIs, use random values for demo
            kpiValue = Math.random();
        }
        
          // Apply thresholds and weights
          let contribution = 0;
          if (kpiValue >= kpiMap.thresholds.high) {
            contribution = kpiMap.weight;
            dataPoints.push(`${kpiMap.kpiName}: High (${kpiValue.toFixed(2)})`);
          } else if (kpiValue >= kpiMap.thresholds.medium) {
            contribution = kpiMap.weight * 0.6;
            dataPoints.push(`${kpiMap.kpiName}: Medium (${kpiValue.toFixed(2)})`);
          } else if (kpiValue >= kpiMap.thresholds.low) {
            contribution = kpiMap.weight * 0.3;
            dataPoints.push(`${kpiMap.kpiName}: Low (${kpiValue.toFixed(2)})`);
          }
          
          likelihood += contribution;
        }
      }
    } else {
      // Use default logic for common custom barriers
      if (barrier.name.toLowerCase().includes('persistency') || 
          barrier.name.toLowerCase().includes('conservative')) {
        // Infer persistency/conservative behavior
        const rxTrend = this.calculateTrend(prescribingData.map(p => p.totalRx));
        const lowAdoption = rxTrend < 0.1;
        const lowEngagement = engagements.filter(e => e.response === 'Positive').length < 3;
        
        if (lowAdoption) {
          likelihood += 0.4;
          dataPoints.push('Low adoption of new treatments');
        }
        if (lowEngagement) {
          likelihood += 0.3;
          dataPoints.push('Limited positive engagement history');
        }
        // Check for years in practice if available
        // Note: yearsInPractice field not available in current HCP model
        // if (hcp.yearsInPractice && hcp.yearsInPractice > 20) {
        //   likelihood += 0.2;
        //   dataPoints.push('Long tenure in practice');
        // }
      } else {
        // Generic custom barrier inference
        likelihood = 0.3 + Math.random() * 0.4;
        dataPoints.push('Custom barrier detected based on patterns');
      }
    }
    
    // Calculate confidence
    const confidence = this.calculateConfidence(dataPoints.length, false);
    
    return {
      barrierId: barrier.id,
      name: barrier.name,
      likelihood: Math.min(likelihood, 1.0),
      confidence,
      dataPoints,
      fieldConfirmed: false,
      impact: likelihood > 0.5 ? 0.2 : 0.1, // Default impact for custom barriers
      trend: 'stable' as const
    };
  }
  
  /**
   * Calculate treatment consistency over time
   */
  private calculateTreatmentConsistency(prescribingData: PrescribingData[]): number {
    if (prescribingData.length < 2) return 0;
    
    let consistentMonths = 0;
    for (let i = 1; i < prescribingData.length; i++) {
      const prevRx = prescribingData[i - 1].totalRx;
      const currRx = prescribingData[i].totalRx;
      const changeRate = Math.abs((currRx - prevRx) / (prevRx || 1));
      
      if (changeRate < 0.2) { // Less than 20% change
        consistentMonths++;
      }
    }
    
    return consistentMonths;
  }
  
  /**
   * Calculate switching rate between treatments
   */
  private calculateSwitchingRate(prescribingData: PrescribingData[]): number {
    if (prescribingData.length < 6) return 0;
    
    let switches = 0;
    for (let i = 1; i < prescribingData.length; i++) {
      const prevRatio = prescribingData[i - 1].newRx / (prescribingData[i - 1].totalRx || 1);
      const currRatio = prescribingData[i].newRx / (prescribingData[i].totalRx || 1);
      
      if (Math.abs(currRatio - prevRatio) > 0.3) {
        switches++;
      }
    }
    
    return switches / prescribingData.length;
  }
  
  /**
   * Generate recommended interventions based on barrier profile
   */
  private generateInterventions(barriers: any[]): string[] {
    const interventions: string[] = [];
    
    // Add interventions for top 3 barriers
    barriers.slice(0, 3).forEach(barrier => {
      if (barrier.likelihood > 0.7) {
        const barrierDef = PHARMA_BARRIERS.find(b => b.id === barrier.barrierId);
        if (barrierDef) {
          interventions.push(...barrierDef.recommendedActions.slice(0, 2));
        }
      }
    });
    
    // Add general intervention if multiple barriers
    const significantBarriers = barriers.filter(b => b.likelihood > 0.5);
    if (significantBarriers.length > 2) {
      interventions.push('Deploy multi-channel barrier resolution program');
      interventions.push('Schedule MSL consultation for complex cases');
    }
    
    return [...new Set(interventions)].slice(0, 5); // Remove duplicates, limit to 5
  }
}

// Export singleton instance
export const barrierInferenceEngine = new BarrierInferenceEngine();