const { GoogleGenAI } = require('@google/genai');
const { logAiUsage } = require('./aiUsageTracker');
const dotenv = require('dotenv');

const FETCH_TIMEOUT_MS = 10000;

function decodeEntities(s) {
  return String(s)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ');
}

function getAiClient() {
  dotenv.config({ override: true });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set in backend/.env');
  return new GoogleGenAI({ apiKey });
}

// Pull readable text out of raw HTML (no cheerio dependency)
function extractReadableText(html) {
  const stripped = String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<head[\s\S]*?<\/head>/gi, ' ')
    .replace(/<nav[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<footer[\s\S]*?<\/footer>/gi, ' ')
    .replace(/<header[\s\S]*?<\/header>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  return decodeEntities(stripped.replace(/\s+/g, ' ').trim()).slice(0, 7000);
}

// Extract the first JSON-LD Product object (TikTok Shop / Shopee often embed it)
function extractJsonLdProduct(html) {
  try {
    const blocks =
      String(html || '').match(
        /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi
      ) || [];
    for (const block of blocks) {
      const raw = block.replace(/<script[^>]*>/i, '').replace(/<\/script>/i, '').trim();
      const parsed = JSON.parse(raw);
      const pool = Array.isArray(parsed) ? parsed : [parsed];
      const product = pool.find((o) => o && o['@type'] === 'Product') || null;
      if (product) {
        const img = Array.isArray(product.image) ? product.image[0] : product.image;
        const price =
          product.offers?.price ??
          product.offers?.lowPrice ??
          (Array.isArray(product.offers) ? product.offers[0]?.price : null) ??
          null;
        return {
          name: product.name || null,
          price: price != null && Number.isFinite(Number(price)) ? Number(price) : null,
          image_url: typeof img === 'string' ? img : null,
        };
      }
    }
  } catch {
    /* not JSON-LD — ignore */
  }
  return null;
}

/**
 * Fetch a product URL, read the page, then ask Gemini to understand the product.
 * Returns a structured summary (fields may be null/empty when unreachable).
 */
async function analyzeProductPage(url) {
  const info = { name: null, price: null, image_url: null, pageText: '' };

  try {
    const res = await fetch(url, {
      redirect: 'follow',
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      headers: {
        'user-agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
        'accept-language': 'th-TH,th;q=0.9,en;q=0.8',
      },
    });
    if (!res.ok) return info;
    const html = await res.text();
    info.pageText = extractReadableText(html);
    const ld = extractJsonLdProduct(html);
    if (ld) {
      info.name = ld.name || null;
      info.price = ld.price;
      info.image_url = ld.image_url || null;
    }
  } catch {
    /* page unreachable — Gemini step will still run on fallback data */
  }

  if (!info.pageText && !info.name) {
    // Nothing readable → no point asking Gemini (JS-rendered / blocked page)
    return info;
  }

  try {
    const ai = getAiClient();
    const prompt = `คุณคือนักวิเคราะห์สินค้าออนไลน์ อ่านเนื้อหาหน้าสินค้าด้านล่าง แล้วสรุปความเข้าใจเกี่ยวกับสินค้าให้ละเอียด
ตอบเป็น JSON เท่านั้น ไม่มีข้อความอื่น รูปแบบ:
{
  "name": "ชื่อสินค้าเต็ม",
  "price": ราคาเป็นตัวเลข หรือ null ถ้าหาไม่เจอ,
  "category": "หมวดหมู่สินค้า",
  "keyFeatures": ["จุดเด่น/สเปคที่สำคัญ 3-6 ข้อ เช่น วัสดุ ขนาด ฟีเจอร์"],
  "materials": "วัสดุที่ทำ",
  "size": "ขนาด/น้ำหนัก",
  "useCase": "วิธีใช้/เหมาะกับใคร",
  "sellPoints": ["เหตุผลที่คนควรซื้อ 2-4 ข้อ"],
  "keywords": ["คำค้นที่คนมักใช้หาสินค้าแบบนี้ 5-8 คำ"]
}
ถ้าเนื้อหาไม่มีข้อมูลสินค้าเลย ให้ตอบ {"name":null,"price":null,"category":null,"keyFeatures":[],"materials":null,"size":null,"useCase":null,"sellPoints":[],"keywords":[]}

เนื้อหาหน้าสินค้า:
${info.pageText || '(ไม่มีเนื้อหาที่อ่านได้)'}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: { responseMimeType: 'application/json' },
    });
    const meta = response.usageMetadata || {};
    await logAiUsage({
      operation: 'product_analysis',
      model: 'gemini-3.5-flash',
      promptTokens: meta.promptTokenCount || 400,
      completionTokens: meta.candidatesTokenCount || 600,
      contextName: `Analyze product page ${String(url).slice(0, 40)}`,
      status: 'success',
    });

    const parsed = JSON.parse(response.text || '{}');
    info.name = info.name || parsed.name || null;
    info.price = info.price ?? (parsed.price != null ? Number(parsed.price) : null) ?? null;
    info.category = parsed.category || null;
    info.keyFeatures = Array.isArray(parsed.keyFeatures) ? parsed.keyFeatures : [];
    info.materials = parsed.materials || null;
    info.size = parsed.size || null;
    info.useCase = parsed.useCase || null;
    info.sellPoints = Array.isArray(parsed.sellPoints) ? parsed.sellPoints : [];
    info.keywords = Array.isArray(parsed.keywords) ? parsed.keywords : [];
  } catch (err) {
    console.warn('[Product Analyzer] Gemini analysis failed:', err.message);
  }

  return info;
}

// Flatten the analysis into a compact Thai block for prompt injection
function buildProductDetails(product, analysis = {}) {
  const parts = [];
  const push = (label, val) => {
    if (val && String(val).trim()) parts.push(`${label}: ${String(val).trim()}`);
  };
  push('ชื่อเต็ม', analysis.name || product?.name);
  push('ราคา', analysis.price != null ? `${analysis.price} THB` : product?.price ? `${product.price} THB` : '');
  push('หมวดหมู่', analysis.category);
  push('จุดเด่น', analysis.keyFeatures?.join(', '));
  push('วัสดุ', analysis.materials);
  push('ขนาด', analysis.size);
  push('การใช้งาน', analysis.useCase);
  push('เหตุผลที่คนควรซื้อ', analysis.sellPoints?.join(', '));
  push('คำค้นยอดนิยม', analysis.keywords?.join(', '));
  return parts.filter(Boolean).join('\n');
}

module.exports = {
  analyzeProductPage,
  buildProductDetails,
  extractReadableText,
  extractJsonLdProduct,
};