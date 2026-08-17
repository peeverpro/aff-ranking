import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  title: "Affiliate Video & Ranking System",
  description: "Automated Affiliate Product Ranking & Video Generation System",
  other: {
    "tiktok-developers-site-verification": "TQSREvQwy7AiiVBFoJhUJ2OCgEVz5ODd",
    "tiktok:site_verification": "tiktok-developers-site-verification=TQSREvQwy7AiiVBFoJhUJ2OCgEVz5ODd",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gray-950 text-gray-100">
        <header className="border-b border-white/10 bg-gray-950/80 backdrop-blur sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/dashboard" className="flex items-center gap-2.5 font-bold text-lg text-white">
                <span className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white text-sm font-black">
                  AF
                </span>
                <span>Aff Ranking</span>
              </Link>

              <nav className="flex items-center gap-1">
                <Link
                  href="/dashboard"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Overview
                </Link>
                <Link
                  href="/dashboard/rankings"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Rankings
                </Link>
                <Link
                  href="/dashboard/review"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Video Review
                </Link>
                <Link
                  href="/dashboard/stock"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                  Stock Videos
                </Link>
                <Link
                  href="/dashboard/ai-usage"
                  className="px-3.5 py-1.5 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-400"></span>
                  AI Tokens
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span className="text-xs text-gray-400 font-mono">Backend :4000</span>
            </div>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}
