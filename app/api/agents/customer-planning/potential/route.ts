// Potential Prediction Module API - ML-based Opportunity Forecasting
// Handles depth and breadth opportunity analysis with dynamic model configuration

import { NextRequest, NextResponse } from 'next/server';
import { PotentialPredictionEngine } from '@/lib/agents/customer-planning/potential-prediction-engine';
import { mockDataService } from '@/lib/services/mock-data-service';
import { centralDataService } from '@/lib/services/central-data-service';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, config, sessionId = 'demo-session' } = body;
    
    const engine = PotentialPredictionEngine.getInstance();
    
    switch (action) {
      case 'analyze': {
        // Run initial or rerun analysis with configuration
        const result = await engine.analyzePotential(config);
        
        // Store execution in mock data service
        await mockDataService.createModuleExecution({
          sessionId,
          moduleId: 'potential',
          status: 'completed',
          inputData: config,
          outputData: result
        });
        
        // Store predictions in central data service
        await centralDataService.storePotentialPredictions(
          result.predictions.map(p => ({
            hcpId: p.hcpId,
            depthOpportunity: p.depthOpportunity,
            breadthOpportunity: p.breadthOpportunity,
            totalOpportunity: p.totalOpportunity,
            modelVersion: 'v1.0',
            configuration: result.configuration,
            riskFactors: p.riskFactors,
            recommendedActions: p.recommendedActions
          }))
        );
        
        return NextResponse.json({
          success: true,
          data: result
        });
      }
      
      case 'adjust_model': {
        // Adjust model weights (depth vs breadth)
        const updatedConfig = engine.updateModelWeights(
          config.depthWeight,
          config.breadthWeight
        );
        
        // Run analysis with updated weights
        const result = await engine.analyzePotential(updatedConfig);
        
        // Store the update
        await mockDataService.createModuleExecution({
          sessionId,
          moduleId: 'potential',
          status: 'model_adjustment',
          inputData: config,
          outputData: { updatedConfig, result }
        });
        
        return NextResponse.json({
          success: true,
          data: {
            configuration: updatedConfig,
            analysis: result,
            message: `Model weights updated: Depth ${Math.round(updatedConfig.depthWeight * 100)}%, Breadth ${Math.round(updatedConfig.breadthWeight * 100)}%`
          }
        });
      }
      
      case 'update_features': {
        // Enable/disable feature sets
        const updatedConfig = engine.updateFeatureFlags(config.features);
        
        // Run analysis with updated features
        const result = await engine.analyzePotential(updatedConfig);
        
        // Count enabled features
        const enabledFeatures = Object.values(updatedConfig.features).filter(v => v).length;
        
        return NextResponse.json({
          success: true,
          data: {
            configuration: updatedConfig,
            analysis: result,
            message: `Feature configuration updated. ${enabledFeatures} features enabled.`
          }
        });
      }
      
      case 'modify_confidence': {
        // Adjust confidence thresholds
        const updatedConfig = engine.setConfidenceThreshold(config.threshold);
        
        // Run analysis with new threshold
        const result = await engine.analyzePotential(updatedConfig);
        
        // Count predictions above threshold
        const highConfidencePredictions = result.predictions.filter(
          p => p.depthOpportunity.confidence >= config.threshold || 
               p.breadthOpportunity.confidence >= config.threshold
        ).length;
        
        return NextResponse.json({
          success: true,
          data: {
            configuration: updatedConfig,
            analysis: result,
            message: `Confidence threshold set to ${Math.round(config.threshold * 100)}%. ${highConfidencePredictions} HCPs meet threshold.`
          }
        });
      }
      
      case 'focus_analysis': {
        // Focus on specific opportunity type (depth/breadth/balanced)
        let updatedConfig;
        
        if (config.focus === 'depth') {
          updatedConfig = engine.updateModelWeights(0.8, 0.2);
        } else if (config.focus === 'breadth') {
          updatedConfig = engine.updateModelWeights(0.2, 0.8);
        } else {
          updatedConfig = engine.updateModelWeights(0.5, 0.5);
        }
        
        const result = await engine.analyzePotential(updatedConfig);
        
        return NextResponse.json({
          success: true,
          data: {
            configuration: updatedConfig,
            analysis: result,
            message: `Analysis focused on ${config.focus} opportunities.`
          }
        });
      }
      
      case 'rerun': {
        // Complete rerun with all configuration changes
        const result = await engine.rerunAnalysis(config);
        
        // Store the rerun
        await mockDataService.createModuleExecution({
          sessionId,
          moduleId: 'potential',
          status: 'rerun',
          inputData: config,
          outputData: result
        });
        
        return NextResponse.json({
          success: true,
          data: result,
          message: 'Potential analysis rerun completed with new configuration.'
        });
      }
      
      case 'get_config': {
        // Get current configuration
        const currentConfig = engine.getCurrentConfiguration();
        
        return NextResponse.json({
          success: true,
          data: {
            configuration: currentConfig,
            summary: {
              modelType: currentConfig.modelType,
              depthWeight: Math.round(currentConfig.depthWeight * 100),
              breadthWeight: Math.round(currentConfig.breadthWeight * 100),
              confidenceThreshold: Math.round(currentConfig.minConfidenceThreshold * 100),
              enabledFeatures: Object.values(currentConfig.features).filter(v => v).length
            }
          }
        });
      }
      
      default:
        return NextResponse.json({
          success: false,
          error: `Unknown action: ${action}`
        }, { status: 400 });
    }
  } catch (error) {
    console.error('Potential module API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to process potential module request'
    }, { status: 500 });
  }
}

// GET endpoint to retrieve current potential analysis
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId') || 'demo-session';
    
    // Get the latest potential analysis from mock data service
    const latestExecution = await mockDataService.getLatestModuleExecution(sessionId, 'potential');
    
    if (!latestExecution) {
      // If no stored analysis, run a fresh one
      const engine = PotentialPredictionEngine.getInstance();
      const result = await engine.analyzePotential();
      
      return NextResponse.json({
        success: true,
        data: result,
        isNew: true
      });
    }
    
    return NextResponse.json({
      success: true,
      data: latestExecution.outputData,
      isNew: false
    });
  } catch (error) {
    console.error('Potential module GET error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to retrieve potential analysis'
    }, { status: 500 });
  }
}