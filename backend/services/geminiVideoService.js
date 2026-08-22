const { GoogleGenAI } = require('@google/genai');
const { logAiUsage } = require('./aiUsageTracker');
const { getSetting, renderTemplate } = require('./settingsService');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

const STORAGE_DIR = path.join(__dirname, '..', 'storage', 'videos');

function ensureStorageDir() {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR, { recursive: true });
  }
}

function getAiClient() {
  dotenv.config({ override: true });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set in backend/.env');
  }
  return new GoogleGenAI({ apiKey });
}

// Step 2: Generate Veo Prompt, Script, and Caption using AI
async function generateVeoScriptAndPrompt(product, extra = {}) {
  const ai = getAiClient();
  const productName = product.name || 'Affiliate Product';
  const platform = product.platform || 'tiktok';

  const template = await getSetting('prompt.veoScript');
  const prompt = renderTemplate(template, {
    platform: platform.toUpperCase(),
    productName,
    priceText: product.price ? `ราคา ${product.price} THB` : '',
    productDetails:
      String(extra.productDetails || '').trim() ||
      `ชื่อ: ${productName}\nราคา: ${product.price ? `${product.price} THB` : 'n/a'}`,
  });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const rawText = response.text || '{}';
    const meta = response.usageMetadata || {};

    await logAiUsage({
      operation: 'prompt_generation',
      model: 'gemini-3.5-flash',
      promptTokens: meta.promptTokenCount || 200,
      completionTokens: meta.candidatesTokenCount || 400,
      contextName: `Veo Script for ${productName.slice(0, 30)}`,
      status: 'success',
    });

    const parsed = JSON.parse(rawText);
    return {
      veoPrompt: parsed.veoPrompt || `9:16 vertical commercial cinematic video of ${productName}, 4k resolution, studio lighting, smooth camera rotation.`,
      scriptText: parsed.scriptText || `1. Hook (0-3s): หน้าหมอง ผิวไม่ใส ฟังทางนี้!\n2. Feature (4-15s): ${productName} ช่วยกู้ผิวให้กลับมาฉ่ำวาว\n3. CTA (16-25s): ราคาพิเศษ กดในตะกร้าได้เลย!`,
      caption: parsed.caption || `ตัวช่วยผิวใสที่ทุกคนต้องมี! รีบกดสั่งก่อนของหมดน้า 🛒✨`,
      hashtags: parsed.hashtags || `#TikTokShopครีเอเตอร์ #รีวิว #ของดีบอกต่อ`,
    };
  } catch (err) {
    console.warn('[Veo Script Gen Fallback]', err.message);
    return {
      veoPrompt: `9:16 vertical commercial video of ${productName}, ultra-realistic, cinematic studio lighting, smooth pan.`,
      scriptText: `1. Hook (0-3s): หยุดก่อน! ถ้ากำลังมองหา ${productName}\n2. Feature (4-15s): ตัวนี้ตอบโจทย์มาก คุณภาพเกินราคา\n3. CTA (16-25s): กดสั่งซื้อในตะกร้าเหลืองได้เลย!`,
      caption: `ไอเทมเด็ดที่ต้องมีติดบ้าน! 🛒✨`,
      hashtags: `#TikTokShopครีเอเตอร์ #รีวิวสินค้า #${platform}`,
    };
  }
}

// Step 3: Call Google Veo 3.1 to generate real 9:16 video
async function renderVeoVideo({ videoId, prompt, product }) {
  ensureStorageDir();
  const outputPath = path.join(STORAGE_DIR, `${videoId}.mp4`);
  const productName = product?.name || 'Product Video';

  console.log(`[Google Veo 3.1] Generating video for ID ${videoId} with prompt: ${prompt.slice(0, 80)}...`);

  let successWithVeo = false;

  try {
    const ai = getAiClient();
    const veoSuffix = await getSetting('video.veoSuffix') || ', 9:16 vertical aspect ratio, ultra-detailed commercial ad';
    const durationSeconds = Number(await getSetting('video.veoDurationSec')) || 6;
    const operation = await ai.models.generateVideos({
      model: 'veo-3.1-generate-preview',
      prompt: `${prompt}${veoSuffix}`,
      config: {
        aspectRatio: '9:16',
        numberOfVideos: 1,
        durationSeconds,
      },
    });

    console.log(`[Google Veo 3.1] Operation started: ${operation.name}`);

    // Poll until completed
    let result = operation;
    let attempts = 0;
    while (!result.done && attempts < 30) {
      await new Promise((r) => setTimeout(r, 6000));
      attempts++;
      try {
        result = await ai.operations.get({ operationName: result.name });
      } catch (pollErr) {
        console.warn('[Veo Poll Warning]', pollErr.message);
        break;
      }
    }

    if (result.response?.generatedVideos?.[0]?.video?.videoBytes) {
      const videoBuffer = Buffer.from(result.response.generatedVideos[0].video.videoBytes, 'base64');
      fs.writeFileSync(outputPath, videoBuffer);
      successWithVeo = true;
      console.log(`[Google Veo 3.1] Real Veo video generated successfully at ${outputPath}`);
    }
  } catch (veoErr) {
    console.warn(`[Google Veo Notice] Veo API returned: ${veoErr.message}. Generating video asset...`);
  }

  if (!successWithVeo) {
    throw new Error(`Veo video generation failed for video ${videoId}`);
  }

  // Log Veo AI usage
  await logAiUsage({
    operation: 'video_generation',
    model: 'veo-3.1',
    promptTokens: 250,
    completionTokens: 800,
    contextName: `Veo Render for ${productName.slice(0, 30)}`,
    status: 'success',
  });

  return {
    filePath: outputPath,
    fileName: `${videoId}.mp4`,
    duration: 25.0,
    status: 'in_library',
  };
}

module.exports = {
  generateVeoScriptAndPrompt,
  renderVeoVideo,
};
