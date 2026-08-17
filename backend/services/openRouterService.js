const { logAiUsage } = require('./aiUsageTracker');
require('dotenv').config();

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

async function runOpenRouterInference({
  prompt,
  model = 'deepseek/deepseek-chat',
  operation = 'prompt_generation',
  contextName = 'OpenRouter Live Request',
}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY is not set in backend/.env. Please add your key to enable OpenRouter.');
  }

  const response = await fetch(OPENROUTER_API_URL, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': 'http://localhost:3000',
      'X-Title': 'Affiliate AI Video & Ranking System',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages: [{ role: 'user', content: prompt }],
    }),
  });

  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(data.error?.message || `OpenRouter API error (Status ${response.status})`);
  }

  const text = data.choices?.[0]?.message?.content || '';
  const usage = data.usage || {};

  const promptTokens = usage.prompt_tokens || Math.ceil(prompt.length / 4);
  const completionTokens = usage.completion_tokens || Math.ceil(text.length / 4);
  const totalTokens = usage.total_tokens || (promptTokens + completionTokens);

  // Log token usage into database
  const log = await logAiUsage({
    operation,
    model,
    promptTokens,
    completionTokens,
    contextName,
    status: 'success',
  });

  return {
    text,
    model,
    provider: 'OpenRouter',
    tokens: {
      promptTokens,
      completionTokens,
      totalTokens,
    },
    log,
  };
}

// Generate TikTok/Shopee marketing script using OpenRouter
async function generateProductScriptOpenRouter({
  productName,
  platform = 'tiktok',
  price = '',
  model = 'anthropic/claude-3.7-sonnet',
}) {
  const prompt = `คุณคือผู้เชี่ยวชาญด้าน Affiliate Marketing บน ${platform.toUpperCase()}
ช่วยแต่งบทสคริปต์วิดีโอสั้น (Short Video Script) ความยาว 20-30 วินาที สำหรับโปรโมทสินค้า:
- ชื่อสินค้า: "${productName}"
${price ? `- ราคา: ${price} บาท` : ''}

รูปแบบผลลัพธ์ที่ต้องการ (ภาษาไทย):
1. Hook (0-3 วินาที): ประโยคเปิดคลิปที่ดึงดูดคนดูทันที
2. Problem & Feature (4-15 วินาที): จุดเด่นสินค้า และปัญหาที่ช่วยแก้
3. Call To Action (16-25 วินาที): เชิญชวนให้กดลิงก์ในตะกร้า/ไบโอ`;

  return runOpenRouterInference({
    prompt,
    model,
    operation: 'prompt_generation',
    contextName: `Script for ${productName.slice(0, 35)} (${model})`,
  });
}

module.exports = {
  runOpenRouterInference,
  generateProductScriptOpenRouter,
};
