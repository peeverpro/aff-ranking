const { GoogleGenAI } = require('@google/genai');
const { logAiUsage } = require('./aiUsageTracker');
const dotenv = require('dotenv');

function getAiClient() {
  dotenv.config({ override: true });
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set in backend/.env');
  }
  return new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
}

// Call Google Gemini live with real token logging
async function runGeminiInference({
  prompt,
  model = 'gemini-3.5-flash',
  operation = 'prompt_generation',
  contextName = 'Live AI Request',
}) {
  const ai = getAiClient();

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  const text = response.text || '';
  const meta = response.usageMetadata || {};

  const promptTokens = meta.promptTokenCount || Math.ceil(prompt.length / 4);
  const completionTokens = meta.candidatesTokenCount || Math.ceil(text.length / 4);
  const totalTokens = meta.totalTokenCount || (promptTokens + completionTokens);

  // Log real token usage into database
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
    tokens: {
      promptTokens,
      completionTokens,
      totalTokens,
    },
    log,
  };
}

// Generate TikTok/Shopee marketing script using real Gemini
async function generateProductScript({
  productName,
  platform = 'tiktok',
  price = '',
}) {
  const prompt = `คุณคือผู้เชี่ยวชาญด้าน Affiliate Marketing บน ${platform.toUpperCase()}
ช่วยแต่งบทสคริปต์วิดีโอสั้น (Short Video Script) ความยาว 20-30 วินาที สำหรับโปรโมทสินค้า:
- ชื่อสินค้า: "${productName}"
${price ? `- ราคา: ${price} บาท` : ''}

รูปแบบผลลัพธ์ที่ต้องการ (ภาษาไทย):
1. Hook (0-3 วินาที): ประโยคเปิดคลิปที่ดึงดูดคนดูทันที
2. Problem & Feature (4-15 วินาที): จุดเด่นสินค้า และปัญหาที่ช่วยแก้
3. Call To Action (16-25 วินาที): เชิญชวนให้กดลิงก์ในตะกร้า/ไบโอ`;

  return runGeminiInference({
    prompt,
    model: 'gemini-3.5-flash',
    operation: 'prompt_generation',
    contextName: `Script for ${productName.slice(0, 35)}`,
  });
}

module.exports = {
  runGeminiInference,
  generateProductScript,
};
