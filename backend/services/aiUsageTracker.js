const pool = require('../config/db');

// Provider & Pricing configurations (USD per 1M tokens)
const MODEL_CONFIG = {
  // Google Gemini Native
  'gemini-3.5-flash': {
    name: 'Gemini 3.5 Flash',
    company: 'Google',
    badgeColor: 'blue',
    promptPerM: 0.075,
    completionPerM: 0.30,
    quotaTokens: 1000000,
    quotaBudgetUsd: 5.00,
  },
  'gemini-3.7-flash': {
    name: 'Gemini 3.7 Flash',
    company: 'Google',
    badgeColor: 'indigo',
    promptPerM: 0.075,
    completionPerM: 0.30,
    quotaTokens: 1000000,
    quotaBudgetUsd: 5.00,
  },
  'veo-3.1': {
    name: 'Veo 3.1 Video Gen',
    company: 'Google DeepMind',
    badgeColor: 'pink',
    perClip: 0.15,
    promptPerM: 0.075,
    completionPerM: 0.30,
    quotaTokens: 250000,
    quotaBudgetUsd: 15.00,
  },

  // OpenCode Zen Models
  'deepseek-v4-flash-free': {
    name: 'DeepSeek V4 Flash (Free)',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 0.00,
    completionPerM: 0.00,
    quotaTokens: 2000000,
    quotaBudgetUsd: 5.00,
  },
  'nemotron-3.5-lightning-free': {
    name: 'Nemotron 3.5 Lightning (Free)',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 0.00,
    completionPerM: 0.00,
    quotaTokens: 2000000,
    quotaBudgetUsd: 5.00,
  },
  'mimo-v2.5-free': {
    name: 'Mimo V2.5 (Free)',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 0.00,
    completionPerM: 0.00,
    quotaTokens: 2000000,
    quotaBudgetUsd: 5.00,
  },
  'claude-sonnet-4-5': {
    name: 'Claude Sonnet 4.5',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 3.00,
    completionPerM: 15.00,
    quotaTokens: 500000,
    quotaBudgetUsd: 15.00,
  },
  'claude-sonnet-4-6': {
    name: 'Claude Sonnet 4.6',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 3.00,
    completionPerM: 15.00,
    quotaTokens: 500000,
    quotaBudgetUsd: 15.00,
  },
  'gpt-5.4-mini': {
    name: 'GPT-5.4 Mini',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 0.15,
    completionPerM: 0.60,
    quotaTokens: 1000000,
    quotaBudgetUsd: 5.00,
  },
  'gpt-5.4': {
    name: 'GPT-5.4 Pro',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 2.50,
    completionPerM: 10.00,
    quotaTokens: 500000,
    quotaBudgetUsd: 10.00,
  },
  'grok-4.5': {
    name: 'Grok 4.5',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 2.00,
    completionPerM: 10.00,
    quotaTokens: 500000,
    quotaBudgetUsd: 10.00,
  },
  'qwen3.5-plus': {
    name: 'Qwen 3.5 Plus',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 0.20,
    completionPerM: 0.60,
    quotaTokens: 1000000,
    quotaBudgetUsd: 5.00,
  },
  'opencode-default': {
    name: 'DeepSeek V4 Flash (Free)',
    company: 'OpenCode',
    badgeColor: 'emerald',
    promptPerM: 0.00,
    completionPerM: 0.00,
    quotaTokens: 2000000,
    quotaBudgetUsd: 5.00,
  },
  'default': {
    name: 'AI Model',
    company: 'Google',
    badgeColor: 'blue',
    promptPerM: 0.075,
    completionPerM: 0.30,
    quotaTokens: 1000000,
    quotaBudgetUsd: 5.00,
  },
};

function getModelInfo(model = '') {
  if (MODEL_CONFIG[model]) return MODEL_CONFIG[model];

  const mLower = model.toLowerCase();

  // If it's an OpenCode model
  if (
    mLower.includes('free') ||
    mLower.includes('deepseek') ||
    mLower.includes('sonnet') ||
    mLower.includes('opus') ||
    mLower.includes('haiku') ||
    mLower.includes('gpt-5') ||
    mLower.includes('grok') ||
    mLower.includes('opencode') ||
    mLower.includes('nemotron') ||
    mLower.includes('mimo') ||
    mLower.includes('kimi') ||
    mLower.includes('qwen') ||
    mLower.includes('glm')
  ) {
    return {
      name: model,
      company: 'OpenCode',
      badgeColor: 'emerald',
      promptPerM: mLower.includes('free') ? 0.0 : 0.20,
      completionPerM: mLower.includes('free') ? 0.0 : 0.60,
      quotaTokens: 1500000,
      quotaBudgetUsd: 5.00,
    };
  }

  // If it's a Gemini / Google model
  if (mLower.includes('gemini') || mLower.includes('veo') || mLower.includes('google')) {
    return {
      name: model,
      company: 'Google',
      badgeColor: 'blue',
      promptPerM: 0.075,
      completionPerM: 0.30,
      quotaTokens: 1000000,
      quotaBudgetUsd: 5.00,
    };
  }

  return MODEL_CONFIG.default;
}

function calculateCost(model, promptTokens = 0, completionTokens = 0) {
  const cfg = getModelInfo(model);
  if (cfg.perClip) {
    return cfg.perClip + ((promptTokens * cfg.promptPerM + completionTokens * cfg.completionPerM) / 1000000);
  }
  const promptCost = (promptTokens * cfg.promptPerM) / 1000000;
  const completionCost = (completionTokens * cfg.completionPerM) / 1000000;
  return promptCost + completionCost;
}

async function logAiUsage({
  operation,
  model = 'gemini-3.5-flash',
  promptTokens = 0,
  completionTokens = 0,
  contextName = '',
  status = 'success',
}) {
  const totalTokens = promptTokens + completionTokens;
  const costUsd = calculateCost(model, promptTokens, completionTokens);

  try {
    const { rows } = await pool.query(
      `INSERT INTO ai_token_logs 
       (operation, model, prompt_tokens, completion_tokens, total_tokens, estimated_cost_usd, context_name, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
       RETURNING *`,
      [operation, model, promptTokens, completionTokens, totalTokens, costUsd, contextName, status]
    );
    return rows[0];
  } catch (err) {
    console.warn('[AI Tracker Warning]', err.message);
    return null;
  }
}

async function getAiUsageSummary() {
  try {
    const { rows: logs } = await pool.query(
      'SELECT * FROM ai_token_logs ORDER BY created_at DESC'
    );

    let totalPromptTokens = 0;
    let totalCompletionTokens = 0;
    let totalTokens = 0;
    let totalCostUsd = 0;

    const modelStats = {};
    const companyStats = {};
    const operationStats = {};
    const dailyStats = {};

    for (const log of logs) {
      const pTokens = parseInt(log.prompt_tokens) || 0;
      const cTokens = parseInt(log.completion_tokens) || 0;
      const tTokens = parseInt(log.total_tokens) || (pTokens + cTokens);
      const cost = parseFloat(log.estimated_cost_usd) || 0;

      totalPromptTokens += pTokens;
      totalCompletionTokens += cTokens;
      totalTokens += tTokens;
      totalCostUsd += cost;

      const info = getModelInfo(log.model);

      // Model breakdown
      const m = log.model || 'Unknown';
      if (!modelStats[m]) {
        modelStats[m] = {
          model: m,
          displayName: info.name,
          company: info.company,
          badgeColor: info.badgeColor,
          tokens: 0,
          promptTokens: 0,
          completionTokens: 0,
          costUsd: 0,
          calls: 0,
          quotaTokens: info.quotaTokens || 1000000,
        };
      }
      modelStats[m].tokens += tTokens;
      modelStats[m].promptTokens += pTokens;
      modelStats[m].completionTokens += cTokens;
      modelStats[m].costUsd += cost;
      modelStats[m].calls += 1;

      // Company breakdown (Google, OpenCode, DeepMind, etc.)
      const comp = info.company || 'OpenCode';
      if (!companyStats[comp]) {
        companyStats[comp] = {
          company: comp,
          tokens: 0,
          costUsd: 0,
          calls: 0,
          models: new Set(),
          quotaTokens: 1500000,
        };
      }
      companyStats[comp].tokens += tTokens;
      companyStats[comp].costUsd += cost;
      companyStats[comp].calls += 1;
      companyStats[comp].models.add(info.name);

      // Operation breakdown
      const op = log.operation || 'Other';
      if (!operationStats[op]) {
        operationStats[op] = { operation: op, tokens: 0, calls: 0 };
      }
      operationStats[op].tokens += tTokens;
      operationStats[op].calls += 1;

      // Daily trend
      const dateKey = log.created_at
        ? new Date(log.created_at).toISOString().split('T')[0]
        : 'Today';
      if (!dailyStats[dateKey]) {
        dailyStats[dateKey] = {
          date: dateKey,
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          costUsd: 0,
          calls: 0,
        };
      }
      dailyStats[dateKey].promptTokens += pTokens;
      dailyStats[dateKey].completionTokens += cTokens;
      dailyStats[dateKey].totalTokens += tTokens;
      dailyStats[dateKey].costUsd += cost;
      dailyStats[dateKey].calls += 1;
    }

    // Compute percentages for models
    const models = Object.values(modelStats).map((m) => ({
      ...m,
      percentOfTotal: totalTokens > 0 ? parseFloat(((m.tokens / totalTokens) * 100).toFixed(1)) : 0,
      usedPercentage: parseFloat(((m.tokens / m.quotaTokens) * 100).toFixed(2)),
    }));

    // Compute percentages for companies
    const providers = Object.values(companyStats).map((c) => ({
      company: c.company,
      models: Array.from(c.models),
      tokens: c.tokens,
      costUsd: parseFloat(c.costUsd.toFixed(4)),
      calls: c.calls,
      percentOfTotal: totalTokens > 0 ? parseFloat(((c.tokens / totalTokens) * 100).toFixed(1)) : 0,
      usedPercentage: parseFloat(((c.tokens / c.quotaTokens) * 100).toFixed(2)),
      quotaTokens: c.quotaTokens,
    }));

    const trend = Object.values(dailyStats).sort((a, b) => a.date.localeCompare(b.date));
    
    const recentLogs = logs.slice(0, 50).map((l) => {
      const info = getModelInfo(l.model);
      return {
        ...l,
        company: info.company,
        displayName: info.name,
      };
    });

    const monthlyTokenQuota = 1000000;
    const monthlyBudgetUsd = 10.00;

    return {
      totals: {
        totalCalls: logs.length,
        totalPromptTokens,
        totalCompletionTokens,
        totalTokens,
        totalCostUsd: parseFloat(totalCostUsd.toFixed(6)),
        totalCostThb: parseFloat((totalCostUsd * 35).toFixed(2)),
        quotaTokens: monthlyTokenQuota,
        tokenUsedPercent: parseFloat(((totalTokens / monthlyTokenQuota) * 100).toFixed(2)),
        budgetUsd: monthlyBudgetUsd,
        budgetUsedPercent: parseFloat(((totalCostUsd / monthlyBudgetUsd) * 100).toFixed(2)),
      },
      providers,
      models,
      operations: Object.values(operationStats),
      trend,
      recentLogs,
    };
  } catch (err) {
    console.error('[AI Summary Error]', err.message);
    return {
      totals: { totalCalls: 0, totalPromptTokens: 0, totalCompletionTokens: 0, totalTokens: 0, totalCostUsd: 0, totalCostThb: 0, quotaTokens: 1000000, tokenUsedPercent: 0, budgetUsd: 10, budgetUsedPercent: 0 },
      providers: [],
      models: [],
      operations: [],
      trend: [],
      recentLogs: [],
    };
  }
}

async function clearMockAiLogs() {
  try {
    await pool.query('DELETE FROM ai_token_logs');
    console.log('[AI Tracker] Cleared old AI logs.');
  } catch (err) {
    console.warn('[Clear logs warning]', err.message);
  }
}

module.exports = {
  logAiUsage,
  getAiUsageSummary,
  calculateCost,
  clearMockAiLogs,
};
