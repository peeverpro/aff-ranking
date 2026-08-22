import Link from "next/link";
import { ArrowLeft, Shield } from "lucide-react";

export const metadata = {
  title: "Privacy Policy | Aff Ranking",
  description: "Privacy Policy and Data Protection Policy for Aff Ranking platform (https://aff-ranking.vercel.app)",
};

export default function PrivacyPolicyPage() {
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
              <Shield className="w-4 h-4" />
              <span>Legal &amp; Compliance</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 mt-2">
              Privacy Policy (นโยบายความเป็นส่วนตัว)
            </h1>
            <p className="text-slate-500 text-sm mt-2">
              App Name: <strong className="text-slate-700">Aff Ranking</strong> | Domain: <strong className="text-slate-700">https://aff-ranking.vercel.app</strong> | อัปเดตล่าสุด: 22 สิงหาคม 2569
            </p>
          </div>

          <div className="space-y-8 leading-relaxed text-sm sm:text-base text-slate-600">
            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">1. ข้อมูลที่เราเก็บรวบรวม (Information We Collect)</h2>
              <p>
                เมื่อคุณใช้งาน <strong>Aff Ranking</strong> และเชื่อมต่อบัญชีบุคคลที่สาม (รวมถึง TikTok for Developers / TikTok Shop / Shopee Affiliate) เราอาจเก็บรวบรวมข้อมูลต่อไปนี้:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2">
                <li><strong>ข้อมูลบัญชี (Account Data):</strong> ข้อมูลโปรไฟล์สาธารณะพื้นฐาน (Display Name, Open ID, Avatar) ที่ได้รับผ่านการอนุญาต TikTok OAuth</li>
                <li><strong>ข้อมูลการใช้งาน (Usage Data):</strong> บันทึกประวัติการสร้าง Storyboard, สคริปต์วิดีโอ และการใช้โทเคน AI ภายในระบบ</li>
                <li><strong>ตัวชี้วัดวิดีโอและแคมเปญ (Analytics &amp; Campaign Metrics):</strong> ยอดดู (Views), อัตราการคลิก (Clicks), และยอดสั่งซื้อ Affiliate ที่ดึงผ่าน TikTok API เพื่อประมวลผลบนแดชบอร์ด</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">2. วัตถุประสงค์การใช้ข้อมูล (How We Use Information)</h2>
              <p>เราใช้ข้อมูลที่ได้รับเพื่อวัตถุประสงค์ดังต่อไปนี้เท่านั้น:</p>
              <ul className="list-disc pl-6 mt-3 space-y-2">
                <li>ให้บริการ วิเคราะห์ และจัดอันดับสินค้า Affiliate ตามความต้องการของผู้ใช้</li>
                <li>สร้างสคริปต์ Storyboard และวิดีโอโปรโมตสินค้าด้วย AI</li>
                <li>เผยแพร่วิดีโอไปยังบัญชี TikTok ของผู้ใช้ตามคำสั่งและความยินยอมของผู้ใช้โดยตรง</li>
                <li>แสดงสถิติและประสิทธิภาพของเนื้อหาเพื่อช่วยผู้ใช้ตัดสินใจเลือกสินค้า</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">3. นโยบายการคุ้มครองข้อมูลและ TikTok Developer Terms</h2>
              <p>
                <strong>Aff Ranking</strong> ปฏิบัติตามนโยบายข้อมูลนักพัฒนา TikTok (TikTok Developer Terms of Service &amp; Partner Policy) อย่างเคร่งครัด:
              </p>
              <ul className="list-disc pl-6 mt-3 space-y-2">
                <li><strong>เราไม่ขาย ให้เช่า หรือส่งต่อข้อมูลส่วนตัวหรือข้อมูลจาก TikTok ให้กับบุคคลที่สามหรือตัวแทนโฆษณาใดๆ ทั้งสิ้น</strong></li>
                <li>Access Token และข้อมูลรับรองความถูกต้องจะถูกจัดเก็บด้วยการเข้ารหัสความปลอดภัยระดับสูง และมีอายุจำกัดตามมาตรฐาน OAuth 2.0</li>
                <li>ข้อมูลจะถูกใช้งานเฉพาะเพื่อการทำงานของฟังก์ชันที่ผู้ใช้อนุญาตเท่านั้น</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">4. การเพิกถอนสิทธิ์และการลบข้อมูล (Data Deletion &amp; Revocation)</h2>
              <p>
                ผู้ใช้สามารถเพิกถอนสิทธิ์การเข้าถึงของ <strong>Aff Ranking</strong> ได้ทุกเมื่อผ่านเมนูการตั้งค่า <em>Security &amp; Permissions &gt; Apps &amp; Services</em> ในแอปพลิเคชัน TikTok ของท่าน
              </p>
              <p className="mt-3">
                หากท่านต้องการขอลบข้อมูลบัญชีและข้อมูลที่เกี่ยวข้องทั้งหมดอย่างถาวรจากระบบ สามารถส่งคำขอได้ที่: <span className="text-indigo-600 font-mono font-semibold">support@aff-ranking.vercel.app</span>
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-slate-900 mb-3">5. การติดต่อเรา (Contact Us)</h2>
              <p>
                หากท่านมีข้อสงสัยเกี่ยวกับนโยบายความเป็นส่วนตัวหรือการคุ้มครองข้อมูล กรุณาติดต่อทีมงาน <strong>Aff Ranking</strong> ได้ที่:
              </p>
              <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm space-y-1">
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
        <p>© {new Date().getFullYear()} Aff Ranking. All rights reserved. | <Link href="/terms-of-service" className="text-indigo-400 hover:underline">Terms of Service</Link></p>
      </footer>
    </div>
  );
}
