import Link from "next/link";
import { ArrowLeft, FileText } from "lucide-react";

export const metadata = {
  title: "Terms of Service | Aff Ranking",
  description: "Terms of Service and Conditions for Aff Ranking platform (https://aff-ranking.vercel.app)",
};

export default function TermsOfServicePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg text-slate-900">
            <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm font-black">
              AF
            </span>
            <span>Aff Ranking</span>
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> กลับสู่หน้าหลัก
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-6 py-16">
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-sm">
          <div className="border-b border-slate-200 pb-6 mb-8">
            <div className="flex items-center gap-2 text-indigo-600 font-semibold text-xs uppercase tracking-widest">
              <FileText className="w-4 h-4" />
              <span>Legal &amp; Compliance</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
              Terms of Service (ข้อกำหนดการใช้งาน)
            </h1>
            <p className="text-slate-500 text-sm mt-2">
              App Name: <strong className="text-slate-700">Aff Ranking</strong> | Domain: <strong className="text-slate-700">https://aff-ranking.vercel.app</strong> | อัปเดตล่าสุด: 22 สิงหาคม 2569
            </p>
            <p className="text-slate-400 text-xs mt-1 font-mono">
              tiktok-developers-site-verification=1xNtX3v0n3H9D6eYyPD6B1VjlMki0GSy
            </p>
          </div>

          <div className="space-y-8 leading-relaxed text-sm sm:text-base text-slate-600">
            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">1. การยอมรับข้อกำหนด (Acceptance of Terms)</h2>
              <p>
                การเข้าถึงหรือใช้งานแอปพลิเคชันและบริการ <strong>Aff Ranking</strong> (&quot;แพลตฟอร์ม&quot;) ซึ่งรวมถึงการเชื่อมต่อกับระบบภายนอก เช่น TikTok for Developers และ Shopee Affiliate ถือว่าท่านตกลงที่จะปฏิบัติตามข้อกำหนดและเงื่อนไขการใช้งานเหล่านี้ทั้งหมด หากท่านไม่ยอมรับข้อกำหนด กรุณาระงับการใช้งานระบบ
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">2. บริการของ Aff Ranking (Service Description)</h2>
              <p>
                <strong>Aff Ranking</strong> เป็นแพลตฟอร์มช่วยอำนวยความสะดวกสำหรับ Affiliate Creator โดยมีฟังก์ชันหลักประกอบด้วย:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2">
                <li>การจัดอันดับและวิเคราะห์ข้อมูลแนวโน้มสินค้าขายดีสำหรับทำ Affiliate</li>
                <li>เครื่องมือช่วยร่างสคริปต์วิดีโอ (Hook Script) และ Storyboard 9 ช็อตด้วย AI</li>
                <li>ระบบพากย์เสียงภาษาไทยอัตโนมัติ (Text-to-Speech) และจัดวางซับไตเติล</li>
                <li>แดชบอร์ดติดตามสถานะสายพานการผลิตเนื้อหา (Workflow Pipeline)</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">3. การเชื่อมต่อกับ TikTok API (TikTok API Integration)</h2>
              <p>
                <strong>Aff Ranking</strong> ทำงานร่วมกับ <strong>TikTok for Developers API</strong> อย่างเคร่งครัดตามข้อตกลงนักพัฒนา:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2">
                <li>การเชื่อมต่อบัญชีใช้ระบบยืนยันตัวตนมาตรฐาน OAuth 2.0 โดยผู้ใช้เป็นผู้ให้ความยินยอมโดยตรง</li>
                <li>ระบบจะร้องขอเฉพาะสิทธิ์ที่จำเป็นต่อการใช้งานตามที่ได้รับอนุญาตเท่านั้น</li>
                <li>ไม่มีการเข้าถึงหรือจัดเก็บรหัสผ่านส่วนตัวของผู้ใช้บนระบบของเรา</li>
                <li>ผู้ใช้สามารถยกเลิกการอนุญาตเชื่อมต่อได้ทุกเมื่อผ่านการตั้งค่าบัญชี TikTok ของตนเอง</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">4. ข้อกำหนดการใช้งานอย่างถูกต้อง (Acceptable Use Policy)</h2>
              <p>
                ผู้ใช้ตกลงว่าจะไม่ใช้บริการของ <strong>Aff Ranking</strong> เพื่อวัตถุประสงค์ดังต่อไปนี้:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2">
                <li>สร้างหรือเผยแพร่เนื้อหาที่ละเมิดทรัพย์สินทางปัญญา ลิขสิทธิ์ หรือเครื่องหมายการค้าของผู้อื่น</li>
                <li>เผยแพร่เนื้อหาที่เป็นเท็จ หลอกลวง สแปม หรือขัดต่อแนวปฏิบัติชุมชน (Community Guidelines) ของ TikTok</li>
                <li>พยายามเจาะระบบ ส่งไวรัส หรือรบกวนความเสถียรของเซิร์ฟเวอร์และ API</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">5. ทรัพย์สินทางปัญญา (Intellectual Property)</h2>
              <p>
                เนื้อหา สคริปต์ วิดีโอ และสื่อทั้งหมดที่ผู้ใช้สร้างขึ้นผ่านเครื่องมือของ <strong>Aff Ranking</strong> ถือเป็นกรรมสิทธิ์ของผู้ใช้แต่เพียงผู้เดียว ทางแพลตฟอร์มไม่มีการอ้างสิทธิ์ความเป็นเจ้าของในผลงานสร้างสรรค์ของผู้ใช้
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">6. การจำกัดความรับผิด (Limitation of Liability)</h2>
              <p>
                บริการนี้จัดให้ตามสภาพ (&quot;AS IS&quot;) ทางเราไม่รับประกันว่าการใช้งานจะไม่มีการหยุดชะงัก หรือปราศจากข้อผิดพลาดอันเนื่องมาจากการปรับปรุงระบบของแพลตฟอร์มบุคคลที่สาม (เช่น TikTok หรือ Shopee) ทั้งนี้ Aff Ranking จะไม่รับผิดชอบต่อความเสียหายทางธุรกิจที่เกิดจากปัจจัยภายนอกดังกล่าว
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">7. ช่องทางติดต่อ (Contact Information)</h2>
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm space-y-1">
                <p><strong>แอปพลิเคชัน:</strong> Aff Ranking</p>
                <p><strong>เว็บไซต์:</strong> <a href="https://aff-ranking.vercel.app" className="text-indigo-600 hover:underline">https://aff-ranking.vercel.app</a></p>
                <p><strong>อีเมลสนับสนุน:</strong> <span className="font-mono text-indigo-600">support@aff-ranking.vercel.app</span></p>
              </div>
            </section>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 border-t border-slate-800 text-center text-xs">
        <p>© {new Date().getFullYear()} Aff Ranking. All rights reserved. | <Link href="/privacy-policy" className="text-indigo-400 hover:underline">Privacy Policy</Link></p>
      </footer>
    </div>
  );
}
