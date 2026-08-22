const pool = require('../config/db');

// ---------------------------------------------------------------------------
// Central catalog of editable settings. Defaults mirror the hardcoded values
// that used to live inside each service.
// ---------------------------------------------------------------------------
const CATALOG = [
  {
    key: 'tts.defaultVoice',
    group: 'TTS (เสียงพากย์ไทย)',
    label: 'เสียงพากย์ไทยเริ่มต้น',
    type: 'select',
    options: ['th-TH-PremwadeeNeural', 'th-TH-NiwatNeural'],
    default: 'th-TH-PremwadeeNeural',
    hint: 'เสียงที่ระบบจะใช้เมื่อไม่ได้เลือกเสียงเอง',
  },
  {
    key: 'tts.rate',
    group: 'TTS (เสียงพากย์ไทย)',
    label: 'ความเร็วเสียง (rate)',
    type: 'text',
    default: '+5%',
    hint: 'ค่า ffmpeg/edge-tts rate เช่น +5% (เร็วกว่า) / -10% (ช้าลง)',
  },
  {
    key: 'video.ctaText',
    group: 'Video (ตัวคลิป)',
    label: 'ข้อความ CTA ท้ายคลิป',
    type: 'text',
    default: 'กดลิงก์ในไบโอ 🛒',
    hint: 'ข้อความที่ burn ท้ายวิดีโอ',
  },
  {
    key: 'video.veoSuffix',
    group: 'Video (ตัวคลิป)',
    label: 'คำต่อท้าย prompt ที่ส่งให้ Google Veo',
    type: 'text',
    default: ', 9:16 vertical aspect ratio, ultra-detailed commercial ad, with natural Thai voiceover narration and Thai text overlays showing product name, price and call-to-action',
    hint: 'ต่อท้าย veoPrompt ก่อนส่ง Veo ทุกครั้ง',
  },
  {
    key: 'video.veoDurationSec',
    group: 'Video (ตัวคลิป)',
    label: 'ความยาวคลิป Veo (วินาที)',
    type: 'number',
    default: 6,
  },
  {
    key: 'prompt.veoScript',
    group: 'Prompt — สร้างสคริปต์/Veo (Gemini)',
    label: 'Prompt หลัก (Veo Prompt + สคริปต์ไทย + แคปชั่น + hashtag)',
    type: 'textarea',
    default: `คุณคือผู้กำกับโฆษณาวิดีโอสั้นและนักการตลาดมือโปรสำหรับ \${platform} Shop
ต้องการสร้างวิดีโอโปรโมทสินค้า: "\${productName}" \${priceText}

ข้อมูลสินค้าที่วิเคราะห์จากหน้าสินค้าจริง:
\${productDetails}

ช่วยเขียนสคริปต์ให้ละเอียดแบบ VIRAL TikTok (ภาษาไทย) เรียงตามไทม์โค้ดเป็นช่วง 6 ช่วง:
[0:00-0:03] HOOK — ประโยคเปิด 2-3 วิ ดึงคนดูหยุดปัด (แนว: สุ่มลุ้น / relatable / ทาย-ชาเลนจ์) ใส่คำพูด + ซับไตเติล
[0:03-0:08] Curiosity — โชว์สินค้าแบบยังไม่เฉลยทั้งหมด กระตุ้นความสงสัย
[0:08-0:15] จุดพีค — โชว์ไฮไลต์/reaction จริง/ตอนแกะหรือเปิด ทำให้คนดูตื่นเต้น
[0:15-0:20] โชว์ดีเทล — ขนาด วัสดุ จุดเด่น การใช้งาน จากข้อมูลสินค้าจริงด้านบน พูดเร็วกระชับ
[0:20-0:25] Social proof / FOMO — ยอดขาย/ความหายาก/ของเหลือน้อย
[0:25-0:28] CTA ปิดท้าย — ดึงไปกดตะกร้าเหลือง/ลิงก์ในไบโอ

ตอบกลับเป็น JSON เท่านั้นในรูปแบบนี้:
{
  "veoPrompt": "Prompt ภาษาอังกฤษสำหรับส่งให้ Google Veo 3.1 AI สร้างวิดีโอแนวตั้ง 9:16 ความยาว 20-30 วินาที เน้นความสมจริง คุณภาพระดับ 4K Commercial มีมุมกล้อง Cinematic Close-up แสงสตูดิโอสวยงาม ใช้จุดเด่น/วัสดุ/คอนเซ็ปต์ของสินค้าจริงด้านบน — วิดีโอต้องมีเสียงพากย์ภาษาไทยประกอบคำบรรยายของสคริปต์ และมีตัวหนังสือภาษาไทยบนจอ (ชื่อสินค้า ราคา และข้อความกระตุ้นให้กดซื้อ/CTA) อย่างชัดเจน อ่านง่าย",
  "scriptText": "บทพูดภาษาไทยทั้งหมด 1 ฉบับ เรียงตาม 6 ช่วงด้านบน (ใส่ทิศการถ่าย/การแสดงในวงเล็บ) ความยาวพูดรวม 20-30 วิ ใช้ข้อมูลสินค้าจริง (ขนาด วัสดุ จุดเด่น) ด้านบน",
  "caption": "แคปชั่นสั้นๆ สำหรับโพสต์ลงโซเชียล มีอีโมจิ ใส่คำค้นยอดนิยม/คำค้นจากสินค้าจริง เช่น สุ่ม/ซีเคร็ต/unbox แล้วกระตุ้นการสั่งซื้อ",
  "hashtags": "#TikTokShopครีเอเตอร์ #รีวิวของดี #ของมันต้องมี #ป้ายยา"
}`,
    hint: 'ตัวแปรที่ใช้ได้: \${platform} \${productName} \${priceText} \${productDetails} — \${productDetails} = รายละเอียดสินค้าที่ AI อ่านจากหน้าสินค้าจริง',
  },
  {
    key: 'storyboard.imageProvider',
    group: 'Hook Studio (ภาพสตอรีบอร์ด)',
    label: 'ผู้ให้บริการสร้างภาพ',
    type: 'select',
    options: ['gemini'],
    default: 'gemini',
    hint: 'ใช้ Gemini สำหรับสร้างภาพ Storyboard',
  },
  {
    key: 'storyboard.imageModel',
    group: 'Hook Studio (ภาพสตอรีบอร์ด)',
    label: 'โมเดลสร้างภาพสตอรีบอร์ด (Gemini)',
    type: 'text',
    default: 'gemini-3.5-flash',
    hint: 'ใช้โมเดลภาพ Gemini ที่รองรับสำหรับสร้างภาพ Storyboard',
  },
  {
    key: 'prompt.hookStudio',
    group: 'Prompt — Hook Studio (Storyboard + Hook Script)',
    label: 'Prompt สร้าง Storyboard + Hook Script 2-3 วินาที',
    type: 'textarea',
    default: `Create a professional commercial advertising storyboard infographic based on the uploaded product reference image.

The uploaded image is the PRIMARY PRODUCT REFERENCE.
First, analyze the product shown in the image and identify its:
- product type
- appearance
- design
- materials
- colors
- important features
- functional benefits that can be reasonably inferred
- possible use cases
- visual selling points

Do NOT assume the product is a specific category.
Do NOT change the product into another product.
Do NOT invent features that cannot reasonably be seen or supported by the reference image.

Product to advertise: "\${productName}"
Platform: \${platform}
\${priceText}

Product details for reference:
\${productDetails}

==================================================
9-SCENE STORY STRUCTURE REQUIRED:
==================================================
SCENE 1 — HOOK (0–3s): Visually striking opening shot, strongest visual selling point. Headline: Short powerful hook.
SCENE 2 — PRODUCT INTRODUCTION (3–8s): Complete product attractive angle. Headline: "Meet the Product"
SCENE 3 — KEY FEATURE (8–15s): Most important physical feature, close-up/detailed. Headline: Key feature name.
SCENE 4 — QUALITY / MATERIAL / TECHNOLOGY (15–20s): Material, craftsmanship, texture, finish. Headline: "Quality You Can See"
SCENE 5 — MAIN CUSTOMER BENEFIT (20–28s): Demonstrate benefit in action / practical result. Headline: Benefit message.
SCENE 6 — REAL-LIFE USE CASES (28–36s): 2–3 realistic lifestyle situations. Headline: "Made for Everyday Life"
SCENE 7 — PRACTICAL DETAIL (36–42s): Useful feature influencing purchase (durability, easy clean, portability). Headline: Practical benefit.
SCENE 8 — OPTIONS / VARIATIONS (42–48s): Colors, sizes, variations or multiple angles. Headline: "Choose Your Favorite"
SCENE 9 — FINAL PRODUCT + CTA (48–60s): Final hero shot + call to action. Headline: "Ready to Try It?" / CTA: "SHOP NOW"

Return ONLY valid JSON in this exact structure:
{
  "targetAudience": "Suggested target audience (e.g. Men & Women, 18-45, Fashion & Comfort Seekers)",
  "videoLength": "45–60 seconds",
  "campaignGoal": "Highlight maximum comfort and style to drive purchases.",
  "hookScript": "Short 2–3 second hook in Thai",
  "scriptText": "Full video script from Scene 1 to Scene 9",
  "caption": "Short social media caption with emoji",
  "hashtags": "#TikTokShop #รีวิว #ของมันต้องมี",
  "storyboard": [
    {
      "shot": 1,
      "timecode": "0–3s",
      "scene": "Visual description of the scene",
      "camera": "Camera angle and movement",
      "voiceover": "Spoken voiceover line in Thai",
      "textOverlay": "Short English/Thai headline text overlay",
      "supportingText": "Short supporting text explanation",
      "productAction": "How product is used or displayed"
    },
    {
      "shot": 2,
      "timecode": "3–8s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    },
    {
      "shot": 3,
      "timecode": "8–15s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    },
    {
      "shot": 4,
      "timecode": "15–20s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    },
    {
      "shot": 5,
      "timecode": "20–28s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    },
    {
      "shot": 6,
      "timecode": "28–36s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    },
    {
      "shot": 7,
      "timecode": "36–42s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    },
    {
      "shot": 8,
      "timecode": "42–48s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    },
    {
      "shot": 9,
      "timecode": "48–60s",
      "scene": "...",
      "camera": "...",
      "voiceover": "...",
      "textOverlay": "...",
      "supportingText": "...",
      "productAction": "..."
    }
  ]
}`,
    hint: 'ตัวแปรที่ใช้ได้: \${platform} \${productName} \${priceText} \${productDetails} — \${productDetails} = รายละเอียดสินค้าที่ AI อ่านจากหน้าสินค้า/ภาพ',
  },
  {
    key: 'prompt.productScript',
    group: 'Prompt — สคริปต์รีวิว (Gemini/OpenCode/OpenRouter)',
    label: 'Prompt สคริปต์รีวิว 3 ช่วง',
    type: 'textarea',
    default: `คุณคือผู้เชี่ยวชาญด้าน Affiliate Marketing บน \${platform}
ช่วยแต่งบทสคริปต์วิดีโอสั้น (Short Video Script) ความยาว 20-30 วินาที สำหรับโปรโมทสินค้า:
- ชื่อสินค้า: "\${productName}"
\${priceLine}

รูปแบบผลลัพธ์ที่ต้องการ (ภาษาไทย):
1. Hook (0-3 วินาที): ประโยคเปิดคลิปที่ดึงดูดคนดูทันที
2. Problem & Feature (4-15 วินาที): จุดเด่นสินค้า และปัญหาที่ช่วยแก้
3. Call To Action (16-25 วินาที): เชิญชวนให้กดลิงก์ในตะกร้า/ไบโอ`,
    hint: 'ตัวแปรที่ใช้ได้: \${platform} \${productName} \${priceLine}',
  },
  {
    key: 'prompt.clip.hook',
    group: 'Prompt — คลิปย่อย (assembler 3 ช็อต)',
    label: 'Clip 1: Hook (เปิดคลิป)',
    type: 'textarea',
    default: `Close-up shot of \${name} on a clean white surface, dramatic lighting, product reveal moment, Thai text overlay showing "\${name}", vertical 9:16 format, cinematic quality`,
  },
  {
    key: 'prompt.clip.showcase',
    group: 'Prompt — คลิปย่อย (assembler 3 ช็อต)',
    label: 'Clip 2: Showcase (โชว์จุดเด่น)',
    type: 'textarea',
    default: `Hands demonstrating \${name} in use, showing key features, smooth camera movement, warm lifestyle setting, price tag "\${price} บาท" visible, vertical 9:16 format`,
  },
  {
    key: 'prompt.clip.cta',
    group: 'Prompt — คลิปย่อย (assembler 3 ช็อต)',
    label: 'Clip 3: CTA (ปิดท้าย)',
    type: 'textarea',
    default: `Split screen showing \${name} with glowing "กดลิงก์ในไบโอ" call-to-action text, upbeat energy, confetti particles, vertical 9:16 format, engaging ending`,
  },
];

// ---------------------------------------------------------------------------
// Cache + DB access
// ---------------------------------------------------------------------------
let cache = null;

async function getSettingsMap() {
  if (cache) return cache;
  try {
    const { rows } = await pool.query('SELECT key, value FROM app_settings');
    cache = new Map(rows.map((r) => [r.key, r.value]));
  } catch {
    cache = new Map();
  }
  return cache;
}

async function getSetting(key, fallback) {
  const map = await getSettingsMap();
  if (map.has(key)) return map.get(key);
  if (fallback !== undefined) return fallback;
  const found = CATALOG.find((c) => c.key === key);
  return found ? found.default : undefined;
}

async function setSettings(updates) {
  for (const [key, value] of Object.entries(updates || {})) {
    await pool.query(
      `INSERT INTO app_settings (key, value, updated_at)
       VALUES ($1, $2::jsonb, NOW())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
      [key, JSON.stringify(value)]
    );
  }
  cache = null;
  await getSettingsMap();
}

async function getCatalog() {
  const map = await getSettingsMap();
  return CATALOG.map((c) => ({ ...c, value: map.has(c.key) ? map.get(c.key) : c.default }));
}

async function getTtsSettings() {
  const [voice, rate] = await Promise.all([getSetting('tts.defaultVoice'), getSetting('tts.rate')]);
  return { voice, rate: rate || '+5%' };
}

// ---------------------------------------------------------------------------
// Prompt template rendering: replace ${placeholder} inside a template string
// ---------------------------------------------------------------------------
function renderTemplate(tpl, vars) {
  return String(tpl).replace(/\$\{(\w+)\}/g, (m, key) => (key in vars ? String(vars[key]) : m));
}

module.exports = {
  CATALOG,
  getSetting,
  setSettings,
  getCatalog,
  getTtsSettings,
  renderTemplate,
  refreshSettings: () => {
    cache = null;
    return getSettingsMap();
  },
};
