// Performance Metrics Module API - KPI Analysis and Configuration
// Handles dynamic KPI management and performance segmentation

import { NextRequest, NextResponse } from 'next/server';
import { PerformanceMetricsEngine } from '@/lib/agents/customer-planning/performance-metrics-engine';
import { mockDataService } from '@/lib/services/mock-data-service';

export async function POST(req: NextRequest) {
  try {
    // Check if the request has content
    const text = await req.text();
    if (!text || text.trim() === '') {
      console.log('[Performance API] Empty request body, using default analyze action');
      const engine = PerformanceMetricsEngine.getInstance();
      const result = await engine.analyzePerformance();
      return NextResponse.json({
        success: true,
        data: result
      });
    }
    
    const body = JSON.parse(text);
    const { action, config, sessionId = 'demo-session' } = body;
    
    const engine = PerformanceMetricsEngine.getInstance();
    
    switch (action) {
      case 'analyze': {
        // Run initial or re-run analysis
        const result = await engine.analyzePerformance({
          kpiIds: config?.kpiIds,
          territory: config?.territory,
          timeframe: config?.timeframe || 6
        });
        
        // Store execution in mock data service
        await mockDataService.createModuleExecution({
          sessionId,
          moduleId: 'performance',
          status: 'completed',
          inputData: config,
          outputData: result
        });
        
        return NextResponse.json({
          success: true,
          data: result
        });
      }
      
      case 'update_kpis': {
        // Update KPI configuration (enable/disable, weights)
        const updatedKPIs = engine.updateKPIConfiguration(config.kpiUpdates);
        
        // Run analysis with updated KPIs
        const result = await engine.analyzePerformance({
          territory: config?.territory,
          timeframe: config?.timeframe || 6
        });
        
        // Store the update
        await mockDataService.createModuleExecution({
          sessionId,
          moduleId: 'performance',
          status: 'kpi_update',
          inputData: config,
          outputData: { updatedKPIs, result }
        });
        
        return NextResponse.json({
          success: true,
          data: {
            updatedKPIs,
            analysis: result,
            message: `KPI configuration updated. Now analyzing with ${updatedKPIs.filter(k => k.enabled).length} active KPIs.`
          }
        });
      }
      
      case 'add_custom_kpi': {
        // Log incoming KPI addition request
        console.log('[Performance API] Adding custom KPI:', {
          kpiName: config.kpi?.name,
          kpiId: config.kpi?.id,
          sessionId,
          timestamp: new Date().toISOString()
        });
        
        // Add a new custom KPI
        const customKPI = engine.addCustomKPI(config.kpi);
        
        // Run analysis with new KPI
        const result = await engine.analyzePerformance({
          territory: config?.territory,
          timeframe: config?.timeframe || 6
        });
        
        // Log the analysis results with segment breakdown
        console.log('[Performance API] Analysis after adding KPI:', {
          kpiAdded: customKPI.name,
          segmentBreakdown: result.segments.map(s => ({
            name: s.name,
            count: s.count,
            percentage: ((s.count / result.totalHCPs) * 100).toFixed(1) + '%',
            avgScore: s.avgScore
          })),
          totalHCPs: result.totalHCPs,
          enabledKPIs: result.selectedKPIs.filter(k => k.enabled).map(k => k.name),
          summary: {
            highPerformers: `${result.segments[0]?.count} (${((result.segments[0]?.count / result.totalHCPs) * 100).toFixed(1)}%)`,
            growthPotential: `${result.segments[1]?.count} (${((result.segments[1]?.count / result.totalHCPs) * 100).toFixed(1)}%)`,
            maintain: `${result.segments[2]?.count} (${((result.segments[2]?.count / result.totalHCPs) * 100).toFixed(1)}%)`
          }
        });
        
        return NextResponse.json({
          success: true,
          data: {
            customKPI,
            analysis: result,
            message: `Custom KPI "${customKPI.name}" added successfully.`
          }
        });
      }
      
      case 'adjust_thresholds': {
        // Adjust segmentation thresholds
        engine.adjustSegmentationThresholds(config.thresholds);
        
        // Run analysis with new thresholds
        const result = await engine.analyzePerformance({
          territory: config?.territory,
          timeframe: config?.timeframe || 6
        });
        
        return NextResponse.json({
          success: true,
          data: {
            thresholds: engine.getSegmentationThresholds(),
            analysis: result,
            message: 'Segmentation thresholds updated successfully.'
          }
        });
      }
      
      case 'rerun': {
        // Complete rerun with all configuration changes
        const result = await engine.rerunAnalysis(config);
        
        // Store the rerun
        await mockDataService.createModuleExecution({
          sessionId,
          moduleId: 'performance',
          status: 'rerun',
          inputData: config,
          outputData: result
        });
        
        return NextResponse.json({
          success: true,
          data: result,
          message: 'Performance analysis rerun completed with new configuration.'
        });
      }
      
      case 'get_config': {
        // Get current configuration
        const kpis = engine.getKPIConfiguration();
        const thresholds = engine.getSegmentationThresholds();
        
        return NextResponse.json({
          success: true,
          data: {
            kpis,
            thresholds,
            enabledKPIs: kpis.filter(k => k.enabled),
            totalKPIs: kpis.length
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
    console.error('Performance module API error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to process performance module request'
    }, { status: 500 });
  }
}

// GET endpoint to retrieve current performance analysis
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const sessionId = searchParams.get('sessionId') || 'demo-session';
    
    // Get the latest performance analysis from mock data service
    const latestExecution = await mockDataService.getLatestModuleExecution(sessionId, 'performance');
    
    if (!latestExecution) {
      // If no stored analysis, run a fresh one
      const engine = PerformanceMetricsEngine.getInstance();
      const result = await engine.analyzePerformance();
      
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
    console.error('Performance module GET error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Failed to retrieve performance analysis'
    }, { status: 500 });
  }
}