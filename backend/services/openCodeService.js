const { logAiUsage } = require('./aiUsageTracker');
const dotenv = require('dotenv');

function getOpenCodeConfig() {
  dotenv.config({ override: true });
  let baseUrl = (process.env.OPENCODE_BASE_URL || 'https://opencode.ai/zen/v1').trim();
  if (baseUrl.endsWith('/')) baseUrl = baseUrl.slice(0, -1);
  return {
    apiKey: (process.env.OPENCODE_API_KEY || '').trim(),
    baseUrl,
  };
}

async function runOpenCodeInference({
  prompt,
  model = 'deepseek-v4-flash-free',
  operation = 'prompt_generation',
  contextName = 'OpenCode Live Request',
}) {
  const { apiKey, baseUrl } = getOpenCodeConfig();

  if (!apiKey) {
    throw new Error('OPENCODE_API_KEY is not set in backend/.env. Please add your OpenCode API key.');
  }

  const endpoint = `${baseUrl}/chat/completions`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || 'deepseek-v4-flash-free',
        messages: [{ role: 'user', content: prompt }],
      }),
    });
  } catch (netErr) {
    throw new Error(`Cannot connect to OpenCode endpoint at "${endpoint}": ${netErr.message}`);
  }

  const rawText = await response.text();
  let data;
  try {
    data = JSON.parse(rawText);
  } catch {
    throw new Error(`OpenCode endpoint returned: ${rawText.slice(0, 120)}`);
  }

  if (!response.ok || data.error) {
    const msg = typeof data.error === 'object' ? data.error.message : data.error;
    throw new Error(msg || `OpenCode API error (HTTP ${response.status})`);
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
    provider: 'OpenCode',
    tokens: {
      promptTokens,
      completionTokens,
      totalTokens,
    },
    log,
  };
}

// Generate TikTok/Shopee marketing script using OpenCode
async function generateProductScriptOpenCode({
  productName,
  platform = 'tiktok',
  price = '',
  model = 'deepseek-v4-flash-free',
}) {
  const prompt = `คุณคือผู้เชี่ยวชาญด้าน Affiliate Marketing บน ${platform.toUpperCase()}
ช่วยแต่งบทสคริปต์วิดีโอสั้น (Short Video Script) ความยาว 20-30 วินาที สำหรับโปรโมทสินค้า:
- ชื่อสินค้า: "${productName}"
${price ? `- ราคา: ${price} บาท` : ''}

รูปแบบผลลัพธ์ที่ต้องการ (ภาษาไทย):
1. Hook (0-3 วินาที): ประโยคเปิดคลิปที่ดึงดูดคนดูทันที
2. Problem & Feature (4-15 วินาที): จุดเด่นสินค้า และปัญหาที่ช่วยแก้
3. Call To Action (16-25 วินาที): เชิญชวนให้กดลิงก์ในตะกร้า/ไบโอ`;

  return runOpenCodeInference({
    prompt,
    model,
    operation: 'prompt_generation',
    contextName: `Script for ${productName.slice(0, 35)} (${model})`,
  });
}

module.exports = {
  runOpenCodeInference,
  generateProductScriptOpenCode,
};
