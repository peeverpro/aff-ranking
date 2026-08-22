import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import {
  LayoutDashboard,
  Trophy,
  Film,
  Wand2,
  Sparkles,
  Coins,
  Activity,
  Settings2,
} from "lucide-react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Aff Ranking",
    template: "%s | Aff Ranking",
  },
  description: "Aff Ranking — ระบบจัดอันดับสินค้า Affiliate และสร้างวิดีโออัตโนมัติด้วย AI สำหรับ TikTok และ Shopee",
  metadataBase: new URL("https://aff-ranking.vercel.app"),
  openGraph: {
    title: "Aff Ranking",
    description: "ระบบจัดอันดับสินค้า Affiliate และสร้างวิดีโออัตโนมัติด้วย AI",
    siteName: "Aff Ranking",
    type: "website",
  },
  other: {
    "tiktok-developers-site-verification": "1xNtX3v0n3H9D6eYyPD6B1VjlMki0GSy",
    "tiktok:site_verification": "tiktok-developers-site-verification=1xNtX3v0n3H9D6eYyPD6B1VjlMki0GSy",
  },
};

const NAV = [
  { href: "/dashboard", label: "ภาพรวม", icon: LayoutDashboard, dot: "bg-indigo-400" },
  { href: "/dashboard/rankings", label: "อันดับสินค้า", icon: Trophy, dot: "bg-emerald-400" },
  { href: "/dashboard/hook-studio", label: "Hook Studio", icon: Wand2, dot: "bg-rose-400" },
  { href: "/dashboard/storyboards", label: "คลัง Storyboard", icon: Film, dot: "bg-purple-500" },
  { href: "/dashboard/ai-usage", label: "การใช้โทเคน AI", icon: Coins, dot: "bg-indigo-400" },
  { href: "/dashboard/workflow", label: "สายพานงาน", icon: Activity, dot: "bg-amber-400" },
  { href: "/dashboard/settings", label: "ตั้งค่า", icon: Settings2, dot: "bg-slate-400" },
];

function SidebarNav({ mobile = false }: { mobile?: boolean }) {
  const linkClass = (mobile: boolean) =>
    mobile
      ? "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-bold text-slate-600 border border-slate-200 bg-white hover:text-slate-900 hover:bg-slate-100 transition-colors whitespace-nowrap"
      : "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-bold text-slate-600 border border-slate-200 bg-white hover:text-slate-900 hover:bg-slate-100 transition-colors";
  return (
    <nav className={mobile ? "flex items-center gap-1 overflow-x-auto" : "flex flex-col gap-1"}>
      {NAV.map((item) => (
        <Link key={item.href} href={item.href} className={linkClass(mobile)}>
          <item.icon className="w-4 h-4 text-slate-400 shrink-0" />
          <span className="flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`}></span>
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 font-bold text-lg text-slate-900">
      <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm font-black">
        AF
      </span>
      <span>Aff Ranking</span>
    </Link>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="th"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-slate-50 text-slate-800">
        <div className="min-h-screen flex">
          {/* Desktop sidebar */}
          <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 w-64 border-r border-slate-200 bg-white/90 backdrop-blur z-50">
            <div className="px-5 h-16 flex items-center border-b border-slate-200">
              <Brand />
            </div>
            <div className="flex-1 px-3 py-4 overflow-y-auto">
              <SidebarNav />
            </div>
            <div className="px-5 py-4 border-t border-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs text-slate-500 font-mono">Backend :4000</span>
            </div>
          </aside>

          {/* Mobile top bar */}
          <header className="lg:hidden fixed top-0 inset-x-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur">
            <div className="h-14 px-4 flex items-center justify-between gap-4">
              <Brand />
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs text-slate-500 font-mono">:4000</span>
              </div>
            </div>
            <div className="px-3 pb-2">
              <SidebarNav mobile />
            </div>
          </header>

          <main className="flex-1 lg:ml-64 lg:pt-0 pt-[92px]">{children}</main>
        </div>
      </body>
    </html>
  );
}
