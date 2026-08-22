const fs = require('fs');
const path = require('path');
const { GoogleGenAI } = require('@google/genai');
const { logAiUsage } = require('./aiUsageTracker');
const { getSetting, renderTemplate } = require('./settingsService');
const { analyzeProductPage, buildProductDetails } = require('./productAnalyzer');
const dotenv = require('dotenv');

const MODEL = 'gemini-3.5-flash';

function getAiClient() {
  dotenv.config({ override: true });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set in backend/.env');
  return new GoogleGenAI({ apiKey });
}

function mimeFromPath(p) {
  const ext = path.extname(p).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.gif') return 'image/gif';
  return 'image/jpeg';
}

// Read local image files into Gemini inline parts (base64).
// NOTE: Part is a oneof — never combine `text` and `inlineData` in the same object.
function buildImageParts(imagePaths) {
  const parts = [];
  for (const p of imagePaths || []) {
    try {
      if (!fs.existsSync(p)) continue;
      const data = fs.readFileSync(p).toString('base64');
      parts.push({ text: `ภาพสินค้าที่ผู้ใช้ส่งมา (${path.basename(p)}):` });
      parts.push({ inlineData: { mimeType: mimeFromPath(p), data } });
    } catch (err) {
      console.warn('[Hook Studio] skip image part:', err.message);
    }
  }
  return parts;
}

// Fallback storyboard used when Gemini fails
function fallbackStoryboard(productName, hookScript) {
  return [
    {
      shot: 1,
      timecode: '0:00-0:03',
      scene: `Close-up ของสินค้า ${productName} บนพื้นหลังสะอาด ไฟสตูดิโอสวย เปิดตัวแบบดราม่า`,
      camera: 'Close-up ระยะชิด ใช้ shallow depth of field',
      voiceover: hookScript,
      textOverlay: productName,
      productAction: 'ถือสินค้าขึ้นมาโชว์ทีละชิ้น / หมุนสินค้าให้เห็นมุมต่างๆ',
    },
    {
      shot: 2,
      timecode: '0:03-0:08',
      scene: `โชว์รายละเอียดและจุดเด่นของ ${productName} แบบไม่เฉลยทั้งหมด กระตุ้นความสงสัย`,
      camera: 'Medium shot พร้อม pan ซ้าย-ขวา',
      voiceover: 'ความลับของมันคือ... อยู่ตรงนี้ไง!',
      textOverlay: 'จุดเด่น',
      productAction: 'ชี้/โชว์จุดเด่นสำคัญของสินค้า',
    },
    {
      shot: 3,
      timecode: '0:08-0:15',
      scene: 'ภาพการใช้งานจริง / ช็อต reaction ตื่นเต้น',
      camera: 'Wide shot เห็นทั้งคนใช้และสินค้า',
      voiceover: 'ลองใช้ดูแล้วแบบนี้เลย ดีจริงนะเว้ย',
      textOverlay: 'ของมันต้องมี',
      productAction: 'ใช้สินค้าจริงพร้อมสีหน้า excited',
    },
    {
      shot: 4,
      timecode: '0:15-0:25',
      scene: 'โชว์ดีเทล ขนาด วัสดุ จุดเด่น + ราคา',
      camera: 'Macro close-up สลับกับ full product shot',
      voiceover: 'ขนาดกำลังดี วัสดุดี ราคาแค่นี้เอง เกินคุ้ม!',
      textOverlay: 'ราคา',
      productAction: 'ถือเทียบขนาด / โชว์วัสดุ / ชี้ราคา',
    },
    {
      shot: 5,
      timecode: '0:25-0:28',
      scene: 'CTA ปิดท้าย ดึงไปกดตะกร้า / ลิงก์ในไบโอ',
      camera: 'Close-up สินค้า + ปุ่ม CTA กระพริบ',
      voiceover: 'ของเหลือน้อย รีบกดเลย กดลิงก์ในไบโอ',
      textOverlay: 'กดลิงก์ในไบโอ 🛒',
      productAction: 'ชี้นิ้วไปที่ปุ่ม / โชว์ตะกร้าเหลือง',
    },
  ];
}

// Tolerant JSON parser: strips markdown fences, keeps the first balanced {...} object
function parseJsonRobust(text) {
  let s = String(text || '').trim();
  s = s.replace(/^```(?:json)?/i, '').replace(/```$/i, '').trim();
  const start = s.indexOf('{');
  const end = s.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) return null;
  try {
    return JSON.parse(s.slice(start, end + 1));
  } catch {
    return null;
  }
}

// ===== Storyboard infographic generation =====
// Generates ONE professional 3×3 storyboard infographic image (9 numbered scenes),
// using the uploaded product photo as the primary reference.

// Shorten text for on-image captions (image models mangle long text)
function shortText(s, max = 90) {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  return t.length > max ? `${t.slice(0, max).trimEnd()}...` : t;
}

// Build a strict reference-locked storyboard prompt that keeps the product visually identical across the board.
function buildReferenceLockedStoryboardPrompt({
  scenes = [],
  productName = 'Product',
  platform = 'TikTok',
  hookScript = '',
  referenceSummary = '',
  audience = 'online shoppers',
  angleNotes = '',
  customPrompt = '',
} = {}) {
  const safeProductName = String(productName || 'Product').trim() || 'Product';
  const safePlatform = String(platform || 'TikTok').trim() || 'TikTok';
  const safeAudience = String(audience || 'online shoppers').trim() || 'online shoppers';
  const sceneList = Array.isArray(scenes) ? scenes : [];
  const hookHeadline = shortText(hookScript, 60) || 'Wait for this...';
  const platformLabel = safePlatform.toUpperCase();

  const sceneFlow = [
    'Hook / strongest selling point',
    'Product introduction',
    'Key feature',
    'Quality / material / detail',
    'Main customer benefit',
    'Real-life usage',
    'Practical detail / convenience',
    'Product variation or angle',
    'Final CTA / shop now',
  ];

  const storyGrid = sceneList
    .slice(0, 9)
    .map((scene, index) => {
      const title = sceneFlow[index] || `Scene ${index + 1}`;
      const timecode = scene.timecode || `0:${String(index * 3).padStart(2, '0')}-0:${String((index + 1) * 3).padStart(2, '0')}`;
      const headline = shortText(scene.textOverlay || scene.scene || title, 45) || title;
      const support = shortText(scene.scene || '', 70);
      return `SCENE ${index + 1} — ${title} | Time ${timecode} | Headline: "${headline}"${support ? ` | Supporting text: "${support}"` : ''} | Visual: Keep the exact same product from the reference image; vary only camera angle, framing, and context.`;
    })
    .join('\n');

  const summaryText = referenceSummary
    ? `Reference product details: ${referenceSummary}`
    : 'Use the uploaded product reference images as the sole source of truth for product identity, finish, material, proportions, and brand look.';

  const basePrompt = [
    `Create a premium 3×3 product advertising storyboard infographic for "${safeProductName}".`,
    summaryText,
    'The uploaded product image(s) are the exact reference and must be treated as the only product source of truth.',
    'Keep the same product in every panel: same shape, size, color, finish, material, proportions, product identity, design, logo, packaging, and overall appearance.',
    'Strict rules: do not redesign the product; do not invent a different product; do not change colors, finish, material, or proportions; do not swap in a different object or alternative product; do not change the product into another model or category; keep the same product visually consistent across the entire board.',
    'Create a clean vertical 3-column × 3-row board in a premium e-commerce ad style with white or neutral backgrounds, realistic lighting, elegant composition, strong visual hierarchy, and short readable text.',
    `Platform: ${safePlatform} | Audience: ${safeAudience}`,
    `Scene order:${sceneFlow.map((item, idx) => `\n${idx + 1}. ${item}`).join('')}`,
    `Story grid:${storyGrid || '\n1. Hook / strongest selling point\n2. Product introduction\n3. Key feature\n4. Quality / material / detail\n5. Main customer benefit\n6. Real-life usage\n7. Practical detail / convenience\n8. Product variation or angle\n9. Final CTA / shop now'}`,
    'Visual rules: same product in all scenes; vary only camera angle, framing, and composition; premium commercial product-photo aesthetic; strong focus on the product as the main visual; clean editorial e-commerce layout; short readable text overlays; product remains visually stable throughout the whole board.',
    `Important: ${angleNotes || 'Only change camera framing and context, not the product itself.'}`,
    `Header: large title "STORYBOARD" and subtitle "Product Advertising Campaign". Add small info boxes for Target Audience, Video Length, Platform, and Campaign Goal. Info boxes: Target Audience = ${safeAudience} | Video Length = 45–60 sec | Platform = ${platformLabel} | Campaign Goal = drive clicks and purchase intent.`,
    'AVOID: changing the product, inventing new product features, using different objects, unrealistic redesigns, distorted forms, random product categories, fake logos, inconsistent colors, mismatched materials, or unrelated visuals.',
    `Hook headline candidate: "${hookHeadline}"`,
  ].join('\n\n');

  if (!customPrompt || !String(customPrompt).trim()) return basePrompt;

  return [
    String(customPrompt).trim(),
    '--- PRODUCT LOCK RULES (must enforce) ---',
    basePrompt,
  ].join('\n\n');
}

// Build the full 3×3 infographic prompt from the storyboard scenes
function buildStoryboardInfographicPrompt({ scenes, productName, platform, hookScript, customPrompt = '' }) {
  return buildReferenceLockedStoryboardPrompt({
    scenes,
    productName,
    platform,
    hookScript,
    referenceSummary: 'The uploaded product reference image(s) are the exact product source and must not change in any panel.',
    audience: 'online shoppers',
    angleNotes: 'Only change camera framing and context, not the product itself.',
    customPrompt,
  });
}

// Gemini image models available on the Gemini API.
const GEMINI_IMAGE_MODELS = [
  'gemini-3.1-flash-image',
  'gemini-3.1-flash-image-preview',
  'gemini-2.5-flash-image',
  'gemini-3-pro-image',
];

// Generate a single storyboard infographic with Gemini (generateContent + responseModalities IMAGE).
// If reference product images are provided they are passed in so the model keeps the SAME product look.
async function renderGeminiStoryboardImage({ prompt, outputPath, projectId, shot, imagePaths = [] }) {
  const ai = getAiClient();
  const model = (await getSetting('storyboard.imageModel')) || 'gemini-3.5-flash';
  const candidates = [
    model,
    ...GEMINI_IMAGE_MODELS.filter((m) => m !== model),
  ];

  const imageParts = buildImageParts(imagePaths);
  const instructions =
    imageParts.length > 0
      ? 'Use the reference photos above — the product in the output must be THE SAME product (same shape, color, packaging). Do not invent a different product.'
      : '';

  let lastErr = null;
  for (const m of candidates) {
    try {
      const response = await ai.models.generateContent({
        model: m,
        contents: [
          ...imageParts,
          { text: `${instructions}\n${prompt}`.trim() },
        ],
        config: { responseModalities: ['TEXT', 'IMAGE'] },
      });
      const parts = response.candidates?.[0]?.content?.parts || [];
      const img = parts.find((p) => p.inlineData);
      if (!img?.inlineData?.data) throw new Error('Gemini returned no image part');
      fs.writeFileSync(outputPath, Buffer.from(img.inlineData.data, 'base64'));
      await logAiUsage({
        operation: 'storyboard_image',
        model: m,
        promptTokens: Math.ceil(prompt.length / 4),
        completionTokens: 1,
        contextName: `Storyboard infographic for project #${projectId}`,
        status: 'success',
      });
      return outputPath;
    } catch (err) {
      lastErr = err;
      console.warn(`[Hook Studio] Gemini image model ${m} failed:`, (err.message || '').slice(0, 160));
    }
  }
  throw lastErr || new Error('Gemini image generation failed');
}

// Map uploaded product photos across the 9 scenes (Pure Gemini + Real Product Photos)
async function runStoryboardImageGeneration({ storyboard, productName, platform, hookScript = '', projectId, dir, imagePaths = [], onProgress, customPrompt = '' }) {
  const scenes = Array.isArray(storyboard) && storyboard.length ? storyboard : fallbackStoryboard(productName, hookScript);
  
  const updatedScenes = scenes.map((scene, i) => {
    const shotNum = Number(scene.shot) || i + 1;
    // Map uploaded product images cleanly
    const assignedImage = (imagePaths && imagePaths.length > 0)
      ? `/storage/hook_studio/${path.basename(imagePaths[i % imagePaths.length])}`
      : null;

    return {
      ...scene,
      shot: shotNum,
      image_url: assignedImage,
    };
  });

  if (onProgress) {
    for (let i = 0; i < updatedScenes.length; i++) {
      await onProgress(i, updatedScenes[i]);
    }
  }

  console.log(`[Hook Studio] Storyboard configured for project #${projectId} using real uploaded product photos.`);
  return updatedScenes;
}

// Generate storyboard + hook script + full script from product link & images
async function generateHookStudioContent({ productLink, productName, platform, imagePaths = [] }) {
  const ai = getAiClient();

  // 1) AI อ่านหน้าสินค้าจริงจากลิงก์ (ถ้าเข้าได้)
  let analysis = {};
  try {
    analysis = await analyzeProductPage(productLink);
  } catch (err) {
    console.warn('[Hook Studio] product page analysis failed:', err.message);
  }

  const name = String(productName || analysis.name || 'สินค้าจากลิงก์').slice(0, 490);
  const platformLabel = (platform || 'tiktok').toUpperCase();

  const template = await getSetting('prompt.hookStudio');
  const prompt = renderTemplate(template, {
    platform: platformLabel,
    productName: name,
    priceText: analysis.price != null ? `ราคา ${analysis.price} THB` : '',
    productDetails: buildProductDetails({ name, price: analysis.price }, analysis),
  });

  // 2) ส่ง prompt + ภาพสินค้า (1-2 รูป) ให้ Gemini (ลองสูงสุด 2 ครั้งถ้า JSON parse ไม่ผ่าน)
  const contents = [
    { role: 'user', parts: [...buildImageParts(imagePaths), { text: prompt }] },
  ];

  let rawText = '';
  let lastErr = null;
  let parsed = null;
  for (let attempt = 1; attempt <= 2 && !parsed; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents,
        config: { responseMimeType: 'application/json' },
      });
      rawText = response.text || '{}';
      parsed = parseJsonRobust(rawText);
      if (!parsed) throw new Error('JSON parse failed (robust)');
    } catch (err) {
      lastErr = err;
      console.warn(`[Hook Studio] Gemini attempt ${attempt} failed:`, err.message);
    }
  }

  await logAiUsage({
    operation: 'hook_studio',
    model: MODEL,
    promptTokens: Math.ceil(prompt.length / 4) || 600,
    completionTokens: 700,
    contextName: `Hook Storyboard & Script for ${name.slice(0, 35)}`,
    status: parsed ? 'success' : 'failed',
  });

  if (parsed) {
    const storyboard = Array.isArray(parsed.storyboard)
      ? parsed.storyboard.map((s, i) => ({
          shot: Number(s.shot) || i + 1,
          timecode: String(s.timecode || ''),
          scene: String(s.scene || ''),
          camera: String(s.camera || ''),
          voiceover: String(s.voiceover || ''),
          textOverlay: String(s.textOverlay || ''),
          supportingText: String(s.supportingText || ''),
          productAction: String(s.productAction || ''),
        }))
      : [];

    return {
      productName: name,
      targetAudience: String(parsed.targetAudience || 'Men & Women, Fashion & Lifestyle Shoppers'),
      videoLength: String(parsed.videoLength || '45–60 seconds'),
      campaignGoal: String(parsed.campaignGoal || 'Highlight maximum quality and comfort to drive purchases.'),
      storyboard: storyboard.length ? storyboard : fallbackStoryboard(name, parsed.hookScript || ''),
      hookScript:
        String(parsed.hookScript || '').trim() ||
        `หยุดก่อน! ถ้ากำลังมองหา ${name} รอดูคลิปนี้จนจบเลย`,
      scriptText:
        String(parsed.scriptText || '').trim() ||
        `1. Hook (0-3s): หยุดก่อน! ถ้ากำลังมองหา ${name}\n2. Feature (4-15s): ตัวนี้ตอบโจทย์มาก คุณภาพเกินราคา\n3. CTA (16-25s): กดสั่งซื้อในตะกร้าเหลืองได้เลย!`,
      caption:
        String(parsed.caption || '').trim() || `ไอเทมเด็ดที่ต้องมี! ${name} 🛒✨`,
      hashtags:
        String(parsed.hashtags || '').trim() || `#TikTokShopครีเอเตอร์ #รีวิวสินค้า #${platformLabel}`,
    };
  }

  console.warn('[Hook Studio] Gemini generation failed:', lastErr?.message || 'unknown');
  const hookScript = `หยุดก่อน! ถ้ากำลังมองหา ${name} รอดูคลิปนี้จนจบเลย`;
  return {
    productName: name,
    storyboard: fallbackStoryboard(name, hookScript),
    hookScript,
    scriptText: `1. Hook (0-3s): ${hookScript}\n2. Feature (4-15s): ตัวนี้ตอบโจทย์มาก คุณภาพเกินราคา\n3. CTA (16-25s): กดสั่งซื้อในตะกร้าเหลืองได้เลย!`,
    caption: `ไอเทมเด็ดที่ต้องมี! ${name} 🛒✨`,
    hashtags: `#TikTokShopครีเอเตอร์ #รีวิวสินค้า #${platformLabel}`,
  };
}

module.exports = {
  generateHookStudioContent,
  runStoryboardImageGeneration,
  buildStoryboardInfographicPrompt,
  buildReferenceLockedStoryboardPrompt,
  fallbackStoryboard,
};

// New isolated V2 flow: wrapper that accepts a customPrompt and ensures
// the reference-locked prompt is applied. Keeps original generation logic
// but exposes a distinct entrypoint so the server can route to a separate
// backend path without touching the legacy flow.
async function generateHookStudioContentV2({ productLink, productName, platform, imagePaths = [], customPrompt = '' } = {}) {
  // Reuse existing generator but pass through customPrompt by rendering
  // a short wrapper that existing image generation will respect.
  const base = await generateHookStudioContent({ productLink, productName, platform, imagePaths });
  // Attach the customPrompt for downstream image generation callers.
  return { ...base, customPrompt };
}

module.exports.generateHookStudioContentV2 = generateHookStudioContentV2;