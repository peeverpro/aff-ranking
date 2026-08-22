# Affiliate Video & Ranking System — ความสามารถปัจจุบัน

ระบบอัตโนมัติสำหรับ Affiliate (TikTok Shop / Shopee) — เลือกสินค้าขายดี → เขียนสคริปต์รีวิวไทย → สร้างวิดีโอพากย์เสียงไทย + ซับไตเติล → จัดการโพสต์/ติดตามยอด performance

---

## 1. สถาปัตยกรรมโดยรวม

| Layer | เทคโนโลยี |
|-------|-----------|
| Frontend | Next.js (App Router) + Tailwind CSS + Recharts |
| Backend | Node.js + Express (`http://localhost:4000`) |
| Database | **Supabase (PostgreSQL ฟรี)** — migration ผ่าน `npm run migrate` |
| Cache | Redis (ถ้าไม่มีในเครื่อง → fallback เป็น in-memory อัตโนมัติ) |
| รองรับ API | Gemini (Google Veo video), OpenCode API (AI), TikTok/Shopee Affiliate |

---

## 2. หน้าเว็บ (Menu บนสุด)

### 📊 Overview (`/dashboard`)
- ดูภาพรวม Performance Analytics แบบเรียลไทม์
- การ์ดสถิติ 4 ตัว: **Total Posts / Views / Clicks / Conversions**
- กราฟแนวโน้ม 7 วัน (Views & Clicks)
- ตาราง Top Performing Products
- ปุ่ม **Sync Analytics** (ดึงยอดจาก TikTok/Shopee)

### 🏆 Rankings (`/dashboard/rankings`)
- แสดงอันดับสินค้า + ราคา + ค่านายหน้า (commission) แบบเรียลไทม์
- **⚡ Create Ready Video** (ปุ่มหน้าแถวสินค้า) — 1 คลิกสร้างวิดีโอรีวิวไทยทั้งชุด:
  1. ระบบ AI เขียนสคริปต์รีวิวภาษาไทย 3 ช่วง (Hook 0-3s / Feature&Benefit 4-15s / CTA 16-25s)
  2. สังเคราะห์เสียงพากย์ไทย + สร้างซับไตเติล (.srt)
  3. ประกอบคลิป 1080x1920 mashup พร้อมพากย์ + ซับ
  4. เข้าคลังวิดีโอ (Video Library) ทันที

### 🎬 Video Review (`/dashboard/review`)
Workflow 7 ขั้นตอนในหน้าเดียว (3 แท็บ):

- **แท็บ 1 — Script & Veo Prompt Review**
  - เลือกสินค้า → แก้ไข/บันทึกสคริปต์ และ prompt สำหรับ Google Veo
  - **🎙 Thai AI Voiceover** — เลือกเสียง (Premwadee = หญิง / Niwat = ชาย) → กด Generate → พรีวิวเสียงพากย์ไทย + ซับ
  - **🎬 Render Final Video** — ประกอบคลิปวิดีโอสุดท้ายพร้อมพากย์ไทย + ฟอนต์ภาษาไทย (Tahoma)
  - **🚀 Approve & Generate with Google Veo 3.1** — สร้างคลิปจริงจาก Gemini Veo

- **แท็บ 2 — Video Library (คลังคลิป)**
  - รายการวิดีโอทั้งหมด + สถานะ (เรียบร้อย/โพสต์แล้ว) + ป้าย "🎙 พากย์ไทย + ซับ"
  - เล่นพรีวิว, จัดการ (ลบ), ส่งเข้า Pre-Post

- **แท็บ 3 — Pre-Post & Caption Approval**
  - ตรวจสอบวิดีโอ, เขียน/แก้ Caption + #hashtags
  - กด **Approve & Post** → สถานะเป็น "Posted"

### 🤖 AI Tokens (`/dashboard/ai-usage`)
- ติดตามการใช้ Token/ค่าใช้จ่ายของโมเดล AI แต่ละตัว
- ดูอัตราการใช้ quota (%) ต่อโมเดล, จัดการ/รีเซ็ต usage

### 📈 Workflow (`/dashboard/workflow`)
- ติดตามความก้าวหน้าของสายพานวิดีโอแบบเรียลไทม์ (poll 5 วิ): สคริปต์ → พากย์ → ประกอบคลิป → คลัง → โพสต์
- ดูจำนวนผลงาน + วิดีโอที่กำลังรัน

### 🔗 Import Link (`/dashboard/link`)
- วางลิงก์สินค้า (TikTok Shop / Shopee) + ภาพสินค้า + เสียง → กด Send → ระบบวิเคราะห์สินค้าและรันสายพานอัตโนมัติ
- **AI อ่านหน้าสินค้าจริง**: ระบบ fetch หน้าเว็บของลิงก์ → Gemini อ่านทำความเข้าใจสินค้า (ชื่อเต็ม/ราคา/จุดเด่น/วัสดุ/ขนาด/คำค้น) → ใส่เข้า prompt สร้างสคริปต์ผ่านตัวแปร `${productDetails}`
- เลือก **Template background** ได้จาก dropdown (มีค่าเริ่มต้นจากหน้า Templates)
- เช็คสถานะรายขั้นตอนสด (สคริปต์/พากย์+ซับ/ประกอบคลิป/คลัง/โพสต์) + พรีวิวคลิปเมื่อเสร็จ

### 🎞 Templates (`/dashboard/templates`)
- สร้าง/แก้/ลบเทมเพลต background วิดีโอ (สาร 3 แบบ)
- สไตล์ background: **ภาพสินค้า Ken Burns** / **ไล่สี Gradient** (เลือกสีได้) / **Veo สร้างคลิปจาก prompt**
- prompt ของแบบ Veo แทรกตัวแปรจากลิงก์ที่ Import ได้: `${productName}` `${productPrice}` `${platform}` `${imageUrl}` + พรีวิว prompt แบบเรียลไทม์
- แต่ละ template ตั้งเป็นค่าเริ่มต้น (ใช้เมื่อ Import Link ไม่ได้เลือก) — สั่งงาน CREATE/PUT/DELETE ผ่าน `/api/templates`
- หน้านี้ยังดู/แก้ **settings หมวดอื่นทั้งหมด** (TTS / Video / Prompt ฯลฯ) ได้ในหน้าเดียว

### ⚙️ Settings (`/dashboard/settings`)
- แก้ config + prompt ทุกส่วน (TTS, Video, Prompt) → มีผลทันที ไม่ต้อง restart
- เก็บในตาราง `app_settings` บน Supabase (category/group แยกตามฟีเจอร์)

---

## 3. API หลัก (Backend :4000)

### วิดีโอ/สคริปต์
| Method | Endpoint | ฟังก์ชัน |
|--------|----------|----------|
| POST | `/api/videos/generate-full` | สร้างวิดีโอรีวิวไทยทั้งชุด (script → TTS → render) |
| POST | `/api/videos/draft-script` | จด draft สคริปต์จาก AI |
| POST | `/api/videos/generate` | สร้างวิดีโอจาก Veo |
| PATCH | `/api/videos/:id/script` | บันทึก/แก้สคริปต์ |
| PATCH | `/api/videos/:id/review` | บันทึก caption/hashtags |
| POST | `/api/videos/:id/approve-to-veo` | อนุมัติไป Veo |
| POST | `/api/videos/:id/render-final` | ประกอบคลิปสุดท้าย (+TTS อัตโนมัติถ้ายังไม่มี) |
| POST | `/api/videos/:id/approve-post` | อนุมัติโพสต์ |
| GET | `/api/videos` | รายการวิดีโอทั้งหมด |
| DELETE | `/api/videos/:id` | ลบวิดีโอ |

### เสียงพากย์ไทย (TTS)
| Method | Endpoint | ฟังก์ชัน |
|--------|----------|----------|
| GET | `/api/tts/voices` | รายการเสียงไทย (Premwadee/Niwat) |
| POST | `/api/videos/:id/voiceover` | สังเคราะห์พากย์ไทย + สร้าง .srt |

> 💡 TTS ใช้ **Microsoft Edge Read Aloud** (edge-tts-universal) — ฟรี ไม่ต้องใช้ API key

### อื่นๆ
- `/api/rankings` — อันดับสินค้า, `/api/collect`, `/api/rank` — เก็บ/จัดอันดับสินค้า
- `/api/analytics/sync`, `/api/analytics/summary` — Sync + สรุปยอด
- `/api/ai/generate`, `/api/ai/usage` — AI proxy + นับ token
- `/api/stock-videos*` — CRUD ฟุตเทจสต็อก
- `/api/settings` — GET/PUT แก้ config/prompt (หมวด = group ใน catalog)
- `/api/templates` — CRUD เทมเพลต background (image/gradient/video) + ตั้งค่า default
- `/api/workflow` — สถานะสุดท้ายของสายพานวิดีโอ
- `/api/links/submit` — วางลิงก์สินค้า → สร้างวิดีโออัตโนมัติ (เลือก template ได้)
- `/health` — เช็คสถานะ backend

---

## 4. งานที่เพิ่งเสร็จ (สายพาน "พากย์ไทยเต็มระบบ")

1. ย้าย Database ขึ้น **Supabase จริง** เรียบร้อย (เจอ Connection string ผ่าน direct IPv6: `db.<ref>.supabase.co:5432`, รัน migrate ครบ) ✅
2. ระบบ **Thai AI Voiceover**: สคริปต์ไทย 3 ช่วง → เสียงพากย์ (เลือกหญิง/ชาย) → ซับไตเติล .srt ✅
3. **Final Video Renderer**: ต่อคลิปเป็น 1080x1920 + เสียง + ซับ (ฟอนต์ไทย) → วิดีโอพร้อมโพสต์ ✅
4. ปุ่ม **⚡ Create Ready Video** 1 คลิกจากหน้ารanking ✅
5. **Settings** กลาง: แก้ prompt/TTS/video config ได้ทุกส่วน ไม่ต้อง restart ✅
6. **Import Link + Workflow tracker** ✅
7. **Background Video Templates** (`/dashboard/templates`) + เลือกตอน Import Link ✅
8. **ลบซับไตเติลแบบ burn-in** ออกจากวิดีโอ (`voiceoverAssembler.js`) ✅

---

## 5. วิธีรัน

```bash
# Backend (port 4000) — โหลด config จาก backend/.env
cd backend
npm run migrate        # ถ้าจะรัน migration ใหม่
node server.js

# Frontend (port 3000)
cd frontend
npm run dev
```

เปิดเบราว์เซอร์ → `http://localhost:3000`