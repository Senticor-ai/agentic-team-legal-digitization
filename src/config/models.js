/**
 * Model configuration for OpenRouter
 * Cost-optimized setup for legal document processing
 */

export const MODELS = {
  // High accuracy for complex legal analysis
  PREMIUM: {
    name: 'anthropic/claude-3.5-sonnet',
    description: 'Highest accuracy for complex legal reasoning',
    costPer1M: { input: 3.0, output: 15.0 },
    useFor: ['contract-analysis', 'compliance-review', 'legal-research']
  },

  // Cost-effective for bulk processing
  COST_EFFECTIVE: {
    name: 'deepseek/deepseek-r1',
    description: '85% cost savings, good accuracy',
    costPer1M: { input: 0.55, output: 2.19 },
    useFor: ['extraction', 'classification', 'entity-recognition']
  },

  // Balanced option
  BALANCED: {
    name: 'openai/gpt-4o',
    description: 'Good balance of cost and quality',
    costPer1M: { input: 2.5, output: 10.0 },
    useFor: ['general-processing', 'document-review']
  },

  // Fast and cheap for simple tasks
  FAST: {
    name: 'google/gemini-2.5-flash',
    description: 'Very fast, low cost',
    costPer1M: { input: 0.15, output: 0.6 },
    useFor: ['quick-classification', 'metadata-extraction']
  },

  // Local processing (free, offline)
  LOCAL: {
    name: 'onnx/phi-4',
    description: 'Free offline processing',
    costPer1M: { input: 0, output: 0 },
    useFor: ['offline-processing', 'privacy-sensitive']
  }
};

/**
 * Get recommended model based on task type
 */
export function getModelForTask(taskType, priority = 'balanced') {
  if (priority === 'cost') {
    return MODELS.COST_EFFECTIVE.name;
  } else if (priority === 'quality') {
    return MODELS.PREMIUM.name;
  } else if (priority === 'speed') {
    return MODELS.FAST.name;
  }

  // Balanced approach - match task to model
  for (const [key, model] of Object.entries(MODELS)) {
    if (model.useFor.includes(taskType)) {
      return model.name;
    }
  }

  return MODELS.BALANCED.name;
}

/**
 * Calculate estimated cost for processing
 */
export function estimateCost(inputTokens, outputTokens, modelName) {
  const model = Object.values(MODELS).find(m => m.name === modelName);
  if (!model || !model.costPer1M) return null;

  const inputCost = (inputTokens / 1_000_000) * model.costPer1M.input;
  const outputCost = (outputTokens / 1_000_000) * model.costPer1M.output;

  return {
    input: inputCost,
    output: outputCost,
    total: inputCost + outputCost
  };
}
