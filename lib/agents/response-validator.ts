// Response Validator for Agentic AI System
// Validates and corrects response formats from LLMs

export class ResponseValidator {
  /**
   * Check if response is valid natural language (not JSON)
   */
  static isNaturalLanguage(response: string): boolean {
    if (!response || response.length === 0) return false;
    
    // Check if it's JSON
    const trimmed = response.trim();
    if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
      try {
        JSON.parse(trimmed);
        return false; // It's valid JSON, not natural language
      } catch {
        // Not valid JSON, could be natural language with braces
      }
    }
    
    // Check if it contains typical JSON structure patterns
    const jsonPatterns = [
      /"agent"\s*:\s*"/,
      /"module"\s*:\s*"/,
      /"intent"\s*:\s*"/,
      /"modifications"\s*:\s*{/,
      /"directAnswer"\s*:\s*"/
    ];
    
    for (const pattern of jsonPatterns) {
      if (pattern.test(response)) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Validate modification structure
   */
  static validateModification(modification: any): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];
    
    if (!modification) {
      return { valid: true, errors: [] }; // No modification is valid
    }
    
    // Check intent
    const validIntents = [
      'add_barrier', 
      'adjust_parameters', 
      'modify_thresholds', 
      'adjust_4p_weights',
      'adjust_weights',
      'change_strategy',
      'add_kpi',
      'add_custom_kpi',
      'adjust_kpis',
      'modify_segments',
      'adjust_model_weights',
      'focus_analysis',
      'toggle_features',
      'modify_confidence',
      'adjust_affinity_buckets',
      'focus_channel',
      'adjust_channel_weights',
      'apply_preset_strategy',
      'analyze_drivers',
      'explain_drivers'
    ];
    if (!modification.intent || !validIntents.includes(modification.intent)) {
      errors.push(`Invalid or missing intent. Must be one of: ${validIntents.join(', ')}`);
    }
    
    // Validate based on intent
    if (modification.intent === 'add_barrier') {
      if (!modification.barrier) {
        errors.push('Missing barrier object for add_barrier intent');
      } else {
        if (!modification.barrier.name) {
          errors.push('Barrier must have a name');
        }
        if (!modification.barrier.severity || !['High', 'Medium', 'Low'].includes(modification.barrier.severity)) {
          errors.push('Barrier must have severity: High, Medium, or Low');
        }
      }
    }
    
    if (modification.intent === 'adjust_parameters' && !modification.parameters) {
      errors.push('Missing parameters object for adjust_parameters intent');
    }
    
    if (modification.intent === 'modify_thresholds' && !modification.thresholds) {
      errors.push('Missing thresholds object for modify_thresholds intent');
    }
    
    // Validate KPI-related intents
    if ((modification.intent === 'add_kpi' || modification.intent === 'add_custom_kpi') && !modification.kpi) {
      errors.push('Missing kpi object for add_kpi/add_custom_kpi intent');
    }
    
    if (modification.intent === 'adjust_kpis' && !modification.kpiUpdates) {
      errors.push('Missing kpiUpdates array for adjust_kpis intent');
    }
    
    if (modification.intent === 'modify_segments' && !modification.thresholds) {
      errors.push('Missing thresholds object for modify_segments intent');
    }
    
    // Validate potential module intents
    if (modification.intent === 'adjust_model_weights' && (!modification.depthWeight && !modification.breadthWeight)) {
      errors.push('Missing depthWeight or breadthWeight for adjust_model_weights intent');
    }
    
    if (modification.intent === 'focus_analysis' && !modification.focus) {
      errors.push('Missing focus parameter for focus_analysis intent');
    }
    
    if (modification.intent === 'toggle_features' && !modification.features) {
      errors.push('Missing features object for toggle_features intent');
    }
    
    if (modification.intent === 'modify_confidence' && !modification.threshold) {
      errors.push('Missing threshold for modify_confidence intent');
    }
    
    // Validate preference module intents
    if (modification.intent === 'adjust_affinity_buckets' && (!modification.channelThresholds && !modification.contentThresholds)) {
      errors.push('Missing thresholds for adjust_affinity_buckets intent');
    }
    
    if (modification.intent === 'adjust_channel_weights' && !modification.channelWeights) {
      errors.push('Missing channelWeights for adjust_channel_weights intent');
    }
    
    if (modification.intent === 'apply_preset_strategy' && !modification.presetId) {
      errors.push('Missing presetId for apply_preset_strategy intent');
    }
    
    // Validate microsegmentation module intents
    if ((modification.intent === 'adjust_4p_weights' || modification.intent === 'adjust_weights')) {
      // At least one weight should be provided or weights object
      if (!modification.fourPWeights && !modification.weights && 
          !modification.personaWeight && !modification.performanceWeight && 
          !modification.potentialWeight && !modification.preferenceWeight) {
        errors.push('Missing weight parameters for adjust_4p_weights/adjust_weights intent');
      }
    }
    
    if (modification.intent === 'change_strategy' && !modification.strategy) {
      errors.push('Missing strategy for change_strategy intent');
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Validate complete API response
   */
  static validateApiResponse(response: any): {
    valid: boolean;
    issues: string[];
    corrected?: any;
  } {
    const issues: string[] = [];
    const corrected = { ...response };
    
    // Check if response field exists and is not JSON
    if (!response.response) {
      issues.push('Missing response field');
      corrected.response = "I've processed your request.";
    } else if (!this.isNaturalLanguage(response.response)) {
      issues.push('Response is JSON instead of natural language');
      // Try to extract natural language from it
      if (typeof response.response === 'string') {
        const extracted = this.extractNaturalLanguageFromJson(response.response);
        corrected.response = extracted;
      }
    }
    
    // Validate modifications if present
    if (response.modifications) {
      const modValidation = this.validateModification(response.modifications);
      if (!modValidation.valid) {
        issues.push(...modValidation.errors.map(e => `Modification error: ${e}`));
      }
    }
    
    // Check execution result consistency
    if (response.executionResult && response.executionResult.success && !response.modifications) {
      issues.push('Execution result indicates success but no modifications found');
    }
    
    return {
      valid: issues.length === 0,
      issues,
      corrected: issues.length > 0 ? corrected : undefined
    };
  }

  /**
   * Extract natural language from JSON response
   */
  private static extractNaturalLanguageFromJson(jsonString: string): string {
    try {
      const parsed = JSON.parse(jsonString);
      
      // Priority order for extraction
      const fields = [
        'naturalLanguageResponse',
        'directAnswer',
        'response',
        'answer',
        'message',
        'text',
        'content'
      ];
      
      for (const field of fields) {
        if (parsed[field] && typeof parsed[field] === 'string') {
          return parsed[field];
        }
      }
      
      // Try to construct from other fields
      if (parsed.agent && parsed.module && parsed.responseTo) {
        return `As the ${parsed.agent} in ${parsed.module}, I'll help you ${parsed.responseTo}.`;
      }
      
      if (parsed.intent && parsed.modifications) {
        const intents: Record<string, string> = {
          'add_barrier': 'add a new barrier to the system',
          'adjust_parameters': 'adjust the analysis parameters',
          'modify_thresholds': 'modify the thresholds',
          'update_weights': 'update the weights'
        };
        return `I'll ${intents[parsed.intent] || 'process your request'}.`;
      }
      
    } catch (e) {
      // Not valid JSON
    }
    
    return "I've processed your request and applied the necessary changes.";
  }

  /**
   * Log validation issues for debugging
   */
  static logValidationIssues(
    endpoint: string,
    issues: string[],
    context?: any
  ): void {
    if (issues.length === 0) return;
    
    console.warn(`[Response Validation] Issues in ${endpoint}:`, {
      issues,
      timestamp: new Date().toISOString(),
      context: context ? {
        agentId: context.agentId,
        moduleId: context.moduleId,
        query: context.query?.substring(0, 100)
      } : undefined
    });
  }
}