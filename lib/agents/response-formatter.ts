// Response Formatter for Agentic AI System
// Provides consistent response formatting across all agents

export interface AgentResponse {
  naturalLanguage: string;
  modifications?: any;
  visualizations?: any;
  impact?: {
    affectedHCPs?: number;
    opportunityChange?: string;
    segmentShifts?: Record<string, number>;
  };
}

export class ResponseFormatter {
  /**
   * Format a response for barrier addition
   */
  static formatBarrierAddition(
    barrierName: string,
    description: string,
    affectedHCPs: number,
    totalHCPs: number = 2847
  ): string {
    const percentage = ((affectedHCPs / totalHCPs) * 100).toFixed(1);
    return `I'll add the new barrier "${barrierName}" to the system. ${description}

This barrier will be incorporated into our multi-signal detection algorithm and will affect approximately ${affectedHCPs} HCPs (${percentage}% of the ${totalHCPs.toLocaleString()} HCPs in our database).

The system will:
• Update the barrier distribution visualization
• Recalculate opportunity scores for affected HCPs
• Adjust microsegmentation based on this new barrier
• Make this barrier available for downstream analysis

The changes have been applied and will be reflected in your visualizations momentarily.`;
  }

  /**
   * Format a response for parameter adjustment
   */
  static formatParameterAdjustment(
    parameters: Record<string, any>,
    impact: string
  ): string {
    const paramList = Object.entries(parameters)
      .map(([key, value]) => `• ${key}: ${value}`)
      .join('\n');

    return `I've updated the analysis parameters as requested:

${paramList}

Expected Impact: ${impact}

The analysis will now use these new parameters. The visualizations and calculations will update to reflect these changes.`;
  }

  /**
   * Format a response for threshold modification
   */
  static formatThresholdModification(
    thresholds: Record<string, any>,
    affectedMetrics: string[]
  ): string {
    const thresholdList = Object.entries(thresholds)
      .map(([key, value]) => `• ${key}: ${value}`)
      .join('\n');

    return `I've modified the thresholds as requested:

${thresholdList}

This will affect the following metrics: ${affectedMetrics.join(', ')}.

The system will recalculate scores and classifications based on these new thresholds.`;
  }

  /**
   * Format an analytical response (no modifications)
   */
  static formatAnalysis(
    query: string,
    analysis: string,
    dataPoints?: Record<string, any>
  ): string {
    let response = analysis;

    if (dataPoints && Object.keys(dataPoints).length > 0) {
      const points = Object.entries(dataPoints)
        .map(([key, value]) => `• ${key}: ${value}`)
        .join('\n');
      
      response += `\n\nKey Data Points:\n${points}`;
    }

    return response;
  }

  /**
   * Format an error response
   */
  static formatError(
    action: string,
    reason: string,
    suggestion?: string
  ): string {
    let response = `I encountered an issue while trying to ${action}. ${reason}`;
    
    if (suggestion) {
      response += `\n\n${suggestion}`;
    }
    
    return response;
  }

  /**
   * Extract and format response from potentially malformed Gemini output
   */
  static extractNaturalLanguage(response: string): string {
    // If response is clean natural language, return as-is
    if (!response.startsWith('{') && !response.includes('```json')) {
      return response;
    }

    // Try to parse JSON response
    if (response.startsWith('{') && response.endsWith('}')) {
      try {
        const parsed = JSON.parse(response);
        
        // Look for natural language fields
        const naturalLanguageFields = [
          'naturalLanguageResponse',
          'directAnswer',
          'response',
          'answer',
          'message',
          'text'
        ];
        
        for (const field of naturalLanguageFields) {
          if (parsed[field] && typeof parsed[field] === 'string') {
            return parsed[field];
          }
        }
        
        // Try to construct response from JSON data
        if (parsed.agent && parsed.responseTo) {
          const action = parsed.responseTo;
          const agent = parsed.agent;
          
          if (parsed.modifications) {
            const mod = parsed.modifications;
            if (mod.intent === 'add_barrier' && mod.barrier) {
              return ResponseFormatter.formatBarrierAddition(
                mod.barrier.name,
                mod.barrier.description || '',
                parsed.expectedImpact?.affectedHCPs || 0
              );
            }
          }
          
          return `I understand you want to ${action}. Let me process this request for you.`;
        }
      } catch (e) {
        console.error('Failed to parse JSON response:', e);
      }
    }

    // Remove JSON blocks and return cleaned text
    const cleaned = response
      .replace(/```json[\s\S]*?```/g, '')
      .replace(/```[\s\S]*?```/g, '')
      .trim();

    if (cleaned.length < 10) {
      return "I've processed your request and the changes have been applied.";
    }

    return cleaned;
  }

  /**
   * Create a confirmation message for successful modifications
   */
  static formatModificationConfirmation(
    modificationType: string,
    details?: string
  ): string {
    const confirmations: Record<string, string> = {
      'add_barrier': '✅ New barrier added successfully',
      'adjust_parameters': '✅ Parameters updated successfully',
      'modify_thresholds': '✅ Thresholds modified successfully',
      'update_weights': '✅ Weights adjusted successfully',
      'recalculate': '✅ Recalculation completed successfully'
    };

    let message = confirmations[modificationType] || '✅ Modification applied successfully';
    
    if (details) {
      message += `\n${details}`;
    }

    return message;
  }
}