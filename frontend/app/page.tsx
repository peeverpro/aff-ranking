import Link from "next/link";
import {
  TrendingUp,
  Video,
  Music2,
  Clock,
  ArrowRight,
  BarChart3,
  Zap,
  Shield,
  Globe,
  CheckCircle2,
  Star,
  Layers,
  Wand2,
  Film,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 font-sans">
      <div id="tiktok-developers-site-verification" className="hidden">
        tiktok-developers-site-verification=1xNtX3v0n3H9D6eYyPD6B1VjlMki0GSy
      </div>

      {/* ─── Navigation ─── */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-slate-900">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm font-black">
              AF
            </span>
            <span>Aff Ranking</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-slate-900 transition-colors">ฟีเจอร์</a>
            <a href="#how-it-works" className="hover:text-slate-900 transition-colors">วิธีการทำงาน</a>
            <a href="#about" className="hover:text-slate-900 transition-colors">เกี่ยวกับเรา</a>
            <a href="#faq" className="hover:text-slate-900 transition-colors">คำถามที่พบบ่อย</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 text-white text-sm font-semibold hover:bg-indigo-500 transition-colors"
            >
              เข้าสู่แดชบอร์ด <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* ─── Hero Section ─── */}
      <section className="max-w-7xl mx-auto px-6 py-20 md:py-28">
        <div className="text-center max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-2 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-full px-4 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            แพลตฟอร์ม Affiliate Marketing อัจฉริยะ
          </span>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 leading-tight">
            Aff Ranking
          </h1>
          <p className="mt-2 text-2xl sm:text-3xl font-semibold text-indigo-600">
            ยกระดับการทำ Affiliate ด้วย AI
          </p>
          <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            ค้นหาสินค้าขายดีจาก TikTok และ Shopee วิเคราะห์อันดับสินค้าเรียลไทม์
            สร้างสคริปต์โฆษณา สร้างวิดีโอคอนเทนต์ พากย์เสียงไทย
            และจัดการสายพานการผลิตได้อัตโนมัติในที่เดียว
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/dashboard"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-indigo-600 px-8 text-white font-semibold hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-200"
            >
              เริ่มต้นใช้งานฟรี <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-white border border-slate-200 px-8 text-slate-700 font-medium hover:bg-slate-50 transition-colors"
            >
              ดูฟีเจอร์ทั้งหมด
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> ฟรีไม่มีค่าใช้จ่าย
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> รองรับ TikTok Shop
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> รองรับ Shopee Affiliate
            </span>
          </div>
        </div>
      </section>

      {/* ─── Features Section ─── */}
      <section id="features" className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">ฟีเจอร์หลัก</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-slate-900">
              เครื่องมือครบวงจรสำหรับ Affiliate Creator
            </h2>
            <p className="mt-3 text-slate-600 max-w-2xl mx-auto">
              Aff Ranking รวบรวมเครื่องมือทั้งหมดที่คุณต้องการไว้ในแพลตฟอร์มเดียว
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: TrendingUp,
                color: "bg-indigo-100 text-indigo-600",
                title: "อันดับสินค้าขายดี",
                desc: "วิเคราะห์แนวโน้มและคะแนนสินค้าเรียลไทม์จาก TikTok Shop และ Shopee เพื่อเลือกสินค้า Affiliate ที่คุ้มค่าที่สุด",
              },
              {
                icon: Wand2,
                color: "bg-rose-100 text-rose-600",
                title: "Hook Studio",
                desc: "สร้าง Hook Script, Storyboard 9 ช็อต, แคปชั่น และแฮชแท็กอัตโนมัติด้วย AI เพียงใส่ลิงก์สินค้า",
              },
              {
                icon: Video,
                color: "bg-purple-100 text-purple-600",
                title: "สร้างวิดีโอด้วย AI",
                desc: "สร้างสคริปต์และคลิปวิดีโอโฆษณาพร้อมภาพ Infographic สำหรับ TikTok ได้โดยอัตโนมัติ",
              },
              {
                icon: Music2,
                color: "bg-pink-100 text-pink-600",
                title: "พากย์เสียงภาษาไทย",
                desc: "สร้างเสียงพากย์ไทยอัตโนมัติด้วยเทคโนโลยี Text-to-Speech พร้อมซับไตเติลประกอบ",
              },
              {
                icon: Film,
                color: "bg-purple-100 text-purple-600",
                title: "คลัง Storyboard",
                desc: "จัดเก็บและจัดการ Storyboard ทั้งหมดในคลังส่วนตัว พร้อมดาวน์โหลด Infographic HD",
              },
              {
                icon: Clock,
                color: "bg-emerald-100 text-emerald-600",
                title: "สายพานการผลิต",
                desc: "ติดตามสถานะทุกขั้นตอนตั้งแต่สคริปต์จนถึงพร้อมโพสต์ในหน้าจอเดียว",
              },
            ].map((f, i) => (
              <div key={i} className="bg-slate-50 border border-slate-200 rounded-2xl p-6 hover:shadow-md transition-shadow">
                <div className={`w-12 h-12 rounded-xl ${f.color} flex items-center justify-center`}>
                  <f.icon className="w-6 h-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ─── */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">วิธีการทำงาน</span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-slate-900">
              4 ขั้นตอนง่ายๆ สู่คอนเทนต์ Affiliate
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { step: "01", title: "วางลิงก์สินค้า", desc: "ใส่ลิงก์สินค้าจาก TikTok Shop หรือ Shopee ระบบจะดึงข้อมูลสินค้าให้อัตโนมัติ", icon: Globe },
              { step: "02", title: "AI สร้างสคริปต์", desc: "AI วิเคราะห์สินค้าและสร้าง Hook Script, Storyboard 9 ช็อต, แคปชั่น และแฮชแท็ก", icon: Zap },
              { step: "03", title: "สร้างวิดีโอ", desc: "ระบบประกอบวิดีโอจาก Storyboard พากย์เสียงไทย ใส่ซับไตเติล และเอฟเฟกต์", icon: Layers },
              { step: "04", title: "พร้อมโพสต์", desc: "ดาวน์โหลดวิดีโอพร้อมแคปชั่นและแฮชแท็ก พร้อมโพสต์ลง TikTok ได้ทันที", icon: Star },
            ].map((s, i) => (
              <div key={i} className="relative bg-white border border-slate-200 rounded-2xl p-6 text-center">
                <div className="text-4xl font-black text-indigo-100 mb-3">{s.step}</div>
                <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
                  <s.icon className="w-6 h-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Platform Support ─── */}
      <section className="bg-indigo-600 py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              รองรับแพลตฟอร์มชั้นนำ
            </h2>
            <p className="mt-3 text-indigo-200 max-w-xl mx-auto">
              เชื่อมต่อกับแพลตฟอร์ม E-Commerce และ Social Media ที่คุณใช้อยู่
            </p>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-8">
            {[
              { name: "TikTok Shop", desc: "ดึงข้อมูลสินค้า คอมมิชชั่น และโพสต์วิดีโอ" },
              { name: "Shopee Affiliate", desc: "วิเคราะห์อันดับสินค้าและแนวโน้มยอดขาย" },
              { name: "Google AI (Gemini)", desc: "สร้างสคริปต์ Hook และ Storyboard อัจฉริยะ" },
            ].map((p, i) => (
              <div key={i} className="bg-white/10 backdrop-blur rounded-2xl p-6 text-center min-w-[220px] border border-white/20">
                <h3 className="text-lg font-bold text-white">{p.name}</h3>
                <p className="mt-2 text-sm text-indigo-200">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Statistics ─── */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: "แพลตฟอร์มที่รองรับ", value: "3+" },
              { label: "ฟีเจอร์หลัก", value: "6+" },
              { label: "ขั้นตอน Pipeline", value: "5" },
              { label: "ค่าใช้จ่าย", value: "ฟรี" },
            ].map((s, i) => (
              <div key={i} className="p-4">
                <div className="text-3xl sm:text-4xl font-bold text-indigo-600">{s.value}</div>
                <div className="mt-2 text-sm text-slate-600 font-medium">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── About ─── */}
      <section id="about" className="py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div>
              <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">เกี่ยวกับเรา</span>
              <h2 className="mt-3 text-3xl font-bold text-slate-900">
                Aff Ranking คืออะไร?
              </h2>
              <p className="mt-4 text-slate-600 leading-relaxed">
                Aff Ranking เป็นแพลตฟอร์มที่ออกแบบมาเพื่อช่วยให้ Affiliate Creator
                สามารถค้นหาสินค้าที่มีศักยภาพ สร้างคอนเทนต์วิดีโอคุณภาพสูง
                และจัดการสายพานการผลิตได้อย่างมีประสิทธิภาพ
              </p>
              <p className="mt-3 text-slate-600 leading-relaxed">
                เราใช้เทคโนโลยี AI ล่าสุดจาก Google Gemini ในการวิเคราะห์สินค้า
                สร้างสคริปต์โฆษณาที่เข้ากับเทรนด์ไทย และออกแบบ Storyboard
                ที่เหมาะสมกับ TikTok อัตโนมัติ เพื่อลดเวลาและเพิ่มประสิทธิภาพ
                ให้กับ Creator ทุกคน
              </p>
              <div className="mt-6 flex flex-col gap-3">
                {[
                  "วิเคราะห์สินค้า Affiliate ด้วย AI เรียลไทม์",
                  "สร้าง Storyboard 9 ช็อตพร้อมสคริปต์อัตโนมัติ",
                  "รองรับ TikTok Shop และ Shopee Affiliate",
                  "ดาวน์โหลด Infographic HD ได้ทันที",
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 rounded-3xl p-8">
              <div className="space-y-4">
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">Dashboard วิเคราะห์ภาพรวม</div>
                      <div className="text-xs text-slate-500">ติดตามยอดวิว คลิก และ Conversion</div>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
                      <Wand2 className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">Hook Studio อัจฉริยะ</div>
                      <div className="text-xs text-slate-500">สร้าง Hook ที่ดึงดูดใน 3 วินาทีแรก</div>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <Film className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">คลัง Storyboard</div>
                      <div className="text-xs text-slate-500">จัดเก็บ Storyboard ทั้งหมดในที่เดียว</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── FAQ ─── */}
      <section id="faq" className="bg-white border-y border-slate-200 py-20">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-sm font-semibold text-indigo-600 uppercase tracking-wider">FAQ</span>
            <h2 className="mt-3 text-3xl font-bold text-slate-900">คำถามที่พบบ่อย</h2>
          </div>
          <div className="space-y-4">
            {[
              {
                q: "Aff Ranking ใช้งานฟรีจริงหรือ?",
                a: "ใช่ครับ Aff Ranking ให้บริการฟรีสำหรับ Affiliate Creator ทุกคน ไม่มีค่าใช้จ่ายแอบแฝง",
              },
              {
                q: "รองรับแพลตฟอร์มอะไรบ้าง?",
                a: "ปัจจุบันรองรับ TikTok Shop และ Shopee Affiliate โดยใช้ AI จาก Google Gemini ในการสร้างคอนเทนต์",
              },
              {
                q: "ข้อมูลส่วนตัวของฉันปลอดภัยไหม?",
                a: "เราปฏิบัติตามนโยบายข้อมูลนักพัฒนา TikTok อย่างเคร่งครัด ไม่ขาย ให้เช่า หรือแลกเปลี่ยนข้อมูลกับบุคคลที่สาม คุณสามารถอ่านรายละเอียดได้ที่หน้านโยบายความเป็นส่วนตัว",
              },
              {
                q: "สามารถยกเลิกการเชื่อมต่อบัญชีได้ไหม?",
                a: "ได้ครับ คุณสามารถเพิกถอนการเข้าถึงของ Aff Ranking ได้ตลอดเวลาผ่านการตั้งค่า Security & Permissions ใน TikTok",
              },
              {
                q: "Hook Studio ทำงานอย่างไร?",
                a: "เพียงใส่ลิงก์สินค้าและอัพโหลดรูปภาพ AI จะสร้าง Hook Script, Storyboard 9 ช็อต, แคปชั่น และแฮชแท็กให้อัตโนมัติภายในไม่กี่วินาที",
              },
            ].map((item, i) => (
              <details key={i} className="group bg-slate-50 border border-slate-200 rounded-xl p-5">
                <summary className="cursor-pointer font-semibold text-slate-900 flex items-center justify-between">
                  {item.q}
                  <span className="text-indigo-400 group-open:rotate-45 transition-transform text-xl font-light">+</span>
                </summary>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ─── */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
            เริ่มต้นสร้างคอนเทนต์ Affiliate กับ Aff Ranking วันนี้
          </h2>
          <p className="mt-4 text-slate-600 max-w-xl mx-auto">
            ใช้เครื่องมือ AI ช่วยวิเคราะห์สินค้า สร้างสคริปต์ และผลิตวิดีโอได้ฟรี
          </p>
          <Link
            href="/dashboard"
            className="mt-8 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-indigo-600 px-8 text-white font-semibold hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-200"
          >
            เข้าสู่แดชบอร์ด <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ─── Footer ─── */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 font-bold text-lg text-white mb-3">
                <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm font-black">
                  AF
                </span>
                <span>Aff Ranking</span>
              </div>
              <p className="text-sm leading-relaxed max-w-md">
                Aff Ranking เป็นแพลตฟอร์มจัดอันดับสินค้า Affiliate และสร้างวิดีโอคอนเทนต์
                อัตโนมัติด้วย AI สำหรับ TikTok Shop และ Shopee Affiliate Creator
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-3">แพลตฟอร์ม</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/dashboard" className="hover:text-white transition-colors">แดชบอร์ด</Link></li>
                <li><Link href="/dashboard/rankings" className="hover:text-white transition-colors">อันดับสินค้า</Link></li>
                <li><Link href="/dashboard/hook-studio" className="hover:text-white transition-colors">Hook Studio</Link></li>
                <li><Link href="/dashboard/storyboards" className="hover:text-white transition-colors">คลัง Storyboard</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold text-sm mb-3">กฎหมายและนโยบาย</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/privacy-policy" className="hover:text-white transition-colors">นโยบายความเป็นส่วนตัว</Link></li>
                <li><Link href="/terms-of-service" className="hover:text-white transition-colors">ข้อกำหนดการใช้งาน</Link></li>
              </ul>
              <h4 className="text-white font-semibold text-sm mt-6 mb-3">ติดต่อ</h4>
              <ul className="space-y-2 text-sm">
                <li className="font-mono">support@aff-ranking.vercel.app</li>
              </ul>
            </div>
          </div>
          <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
            <p>© {new Date().getFullYear()} Aff Ranking. สงวนลิขสิทธิ์ทุกประการ.</p>
            <div className="flex items-center gap-4">
              <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
