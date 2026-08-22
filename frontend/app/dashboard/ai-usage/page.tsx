"use client";

import { useEffect, useState, useCallback } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Cpu,
  Coins,
  Activity,
  Zap,
  RefreshCw,
  Sparkles,
  Layers,
  Clock,
  ArrowUpRight,
  ShieldCheck,
  Send,
  Trash2,
  CheckCircle2,
  Copy,
} from "lucide-react";

const API = "http://localhost:4000";

type ModelStat = {
  model: string;
  displayName: string;
  company: string;
  badgeColor: string;
  tokens: number;
  promptTokens: number;
  completionTokens: number;
  costUsd: number;
  calls: number;
  quotaTokens: number;
  percentOfTotal: number;
  usedPercentage: number;
};

type ProviderStat = {
  company: string;
  models: string[];
  tokens: number;
  costUsd: number;
  calls: number;
  percentOfTotal: number;
  usedPercentage: number;
  quotaTokens: number;
};

type TrendPoint = {
  date: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  costUsd: number;
  calls: number;
  displayDate?: string;
};

type AiLog = {
  id: number;
  operation: string;
  model: string;
  company?: string;
  displayName?: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  estimated_cost_usd: string;
  context_name: string;
  status: string;
  created_at: string;
};

type AiSummary = {
  totals: {
    totalCalls: number;
    totalPromptTokens: number;
    totalCompletionTokens: number;
    totalTokens: number;
    totalCostUsd: number;
    totalCostThb: number;
    quotaTokens: number;
    tokenUsedPercent: number;
    budgetUsd: number;
    budgetUsedPercent: number;
  };
  providers: ProviderStat[];
  models: ModelStat[];
  trend: TrendPoint[];
  recentLogs: AiLog[];
};

const PERMANENT_PROVIDERS = [
  {
    company: "OpenCode",
    displayName: "OpenCode (Zen)",
    models: ["DeepSeek V4 Flash (Free)", "Nemotron 3.5 (Free)", "Claude Sonnet 4.5", "GPT-5.4 Mini"],
    icon: "🟢",
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    tube: "from-emerald-500 to-teal-500",
    quotaTokens: 2000000,
    desc: "OpenAI-compatible AI Gateway & Free Models",
  },
  {
    company: "Google",
    displayName: "Google (Gemini)",
    models: ["Gemini 3.5 Flash", "Gemini 3.7 Flash", "Gemini Pro"],
    icon: "🌐",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    tube: "from-blue-500 to-indigo-500",
    quotaTokens: 1000000,
    desc: "Google AI Studio & Multimodal Models",
  },
  {
    company: "Google DeepMind",
    displayName: "Google DeepMind (Veo)",
    models: ["Veo 3.1 Video Gen (9:16 Vertical Video)", "Veo Fast Preview"],
    icon: "✨",
    badge: "bg-pink-100 text-pink-700 border-pink-200",
    tube: "from-pink-500 to-rose-500",
    quotaTokens: 250000,
    desc: "Generative Video Model for Video Automation",
  },
  {
    company: "Anthropic / OpenAI",
    displayName: "Anthropic & OpenAI",
    models: ["Claude 3.5 Sonnet", "Claude 3.7 Sonnet", "GPT-4o Mini", "GPT-4o"],
    icon: "🟧",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    tube: "from-amber-500 to-orange-500",
    quotaTokens: 500000,
    desc: "Advanced Reasoning & Persuasive Copywriting",
  },
];

const PROVIDER_STYLES: Record<string, { badge: string; tube: string; icon: string }> = {
  Google: {
    badge: "bg-blue-100 text-blue-700 border-blue-200",
    tube: "from-blue-500 to-indigo-500",
    icon: "🌐",
  },
  "Google DeepMind": {
    badge: "bg-pink-100 text-pink-700 border-pink-200",
    tube: "from-pink-500 to-rose-500",
    icon: "✨",
  },
  OpenCode: {
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    tube: "from-emerald-500 to-teal-500",
    icon: "🟢",
  },
  OpenAI: {
    badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
    tube: "from-emerald-500 to-teal-500",
    icon: "🟢",
  },
  Anthropic: {
    badge: "bg-amber-100 text-amber-700 border-amber-200",
    tube: "from-amber-500 to-orange-500",
    icon: "🟧",
  },
};

const OPERATION_LABELS: Record<string, string> = {
  prompt_generation: "การสร้าง Prompt",
  video_generation: "การเรนเดอร์วิดีโอ Veo",
  market_analysis: "การวิเคราะห์ตลาด",
  prompt_optimization: "การปรับปรุง Prompt",
};

export default function AiUsagePage() {
  const [data, setData] = useState<AiSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Live Studio Form
  const [selectedProduct, setSelectedProduct] = useState("Vitamin C Serum 30ml");
  const [customPrice, setCustomPrice] = useState("299");
  const [selectedPlatform, setSelectedPlatform] = useState("tiktok");
  const [selectedProvider, setSelectedProvider] = useState("opencode");
  const [selectedModel, setSelectedModel] = useState("deepseek-v4-flash-free");

  const [generatedResult, setGeneratedResult] = useState<{
    text: string;
    model?: string;
    provider?: string;
    tokens: { promptTokens: number; completionTokens: number; totalTokens: number };
    costUsd?: number;
  } | null>(null);

  const fetchUsage = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/ai/usage`);
      if (!res.ok) throw new Error("ไม่สามารถโหลดข้อมูลเมตริกโทเคน AI ได้");
      const summaryData: AiSummary = await res.json();

      // Normalize shapes to avoid runtime .map errors
      summaryData.trend = Array.isArray(summaryData.trend)
        ? summaryData.trend.map((t) => ({
            ...t,
            displayDate: t.date
              ? new Date(t.date).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "",
          }))
        : [];
      summaryData.providers = Array.isArray(summaryData.providers) ? summaryData.providers : [];
      summaryData.models = Array.isArray(summaryData.models) ? summaryData.models : [];
      summaryData.recentLogs = Array.isArray(summaryData.recentLogs) ? summaryData.recentLogs : [];
      const defaultTotals = {
        totalCalls: 0,
        totalPromptTokens: 0,
        totalCompletionTokens: 0,
        totalTokens: 0,
        totalCostUsd: 0,
        totalCostThb: 0,
        quotaTokens: 0,
        tokenUsedPercent: 0,
        budgetUsd: 0,
        budgetUsedPercent: 0,
      };
      summaryData.totals = Object.assign(defaultTotals, summaryData.totals || {});

      setData(summaryData);
    } catch (err: any) {
      setError(err.message || "ไม่สามารถโหลดข้อมูลโทเคน AI ได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsage();
  }, [fetchUsage]);

  // Live AI Generation Call
  const handleGenerateRealAi = async () => {
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/ai/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_name: selectedProduct,
          platform: selectedPlatform,
          price: customPrice,
          provider: selectedProvider,
          model: selectedModel,
        }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error || "การสร้าง AI ล้มเหลว");

      setGeneratedResult(result);
      await fetchUsage();
    } catch (err: any) {
      setError("ข้อผิดพลาดการสร้าง AI: " + err.message);
    } finally {
      setGenerating(false);
    }
  };

  // Clear mock / Reset logs
  const handleClearLogs = async () => {
    if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการรีเซ็ตบันทึกโทเคนทั้งหมด?")) return;
    try {
      await fetch(`${API}/api/ai/usage/clear`, { method: "POST" });
      setGeneratedResult(null);
      await fetchUsage();
    } catch (err: any) {
      alert("ข้อผิดพลาด: " + err.message);
    }
  };

  const copyScript = () => {
    if (!generatedResult?.text) return;
    navigator.clipboard.writeText(generatedResult.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-blue-100 border border-blue-200 text-blue-600">
                <Cpu className="w-6 h-6" />
              </span>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                มอนิเตอร์โทเคนและผู้ให้บริการ AI
              </h1>
            </div>
            <p className="text-slate-500 text-sm mt-1">
              ตรวจสอบสถานะและสัดส่วนการใช้งาน AI แยกตามเจ้าและโมเดลทั้งหมดที่ระบบรองรับ (Google, OpenCode, DeepMind, Anthropic)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleClearLogs}
              className="bg-white hover:bg-red-50 hover:text-red-600 text-slate-600 border border-slate-200 text-xs font-medium px-3.5 py-2.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              ล้างบันทึก
            </button>

            <button
              onClick={fetchUsage}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              รีเฟรช
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-200 rounded-xl p-4 text-red-600 text-sm">
            {error}
          </div>
        )}

        {/* Real Live AI Studio Box */}
        <div className="bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 border border-blue-200 rounded-2xl p-6 relative overflow-hidden shadow-sm space-y-4">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-blue-100 text-blue-600">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  สตูดิโอสคริปต์ AI แบบสด
                  <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200 font-normal">
                    {selectedProvider === "gemini" ? "🌐 Google Gemini API" : "🟢 OpenCode API (Zen)"}
                  </span>
                </h2>
                <p className="text-xs text-slate-500">
                  ทดสอบสั่ง AI แต่งสคริปต์ขายของจริง ระบบจะยิงตรงไปยัง API Provider ที่เลือก และนับ Token สดๆ
                </p>
              </div>
            </div>

            {/* Provider Switcher */}
            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("opencode");
                  setSelectedModel("deepseek-v4-flash-free");
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedProvider === "opencode"
                    ? "bg-emerald-600 text-white shadow"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>🟢</span> OpenCode API
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("gemini");
                  setSelectedModel("gemini-3.5-flash");
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedProvider === "gemini"
                    ? "bg-blue-600 text-white shadow"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <span>🌐</span> Google Gemini
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">ชื่อสินค้า</label>
              <input
                type="text"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                placeholder="e.g. Vitamin C Serum"
                className="w-full bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">ราคา (บาท)</label>
              <input
                type="text"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                placeholder="299"
                className="w-full bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">แพลตฟอร์มเป้าหมาย</label>
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
              >
                <option value="tiktok">TikTok Shop (โปรโมทแบบไวรัล)</option>
                <option value="shopee">Shopee Affiliate (รีวิวและแนะนำสินค้า)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1.5">โมเดล AI</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-white border border-slate-200 text-slate-900 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
              >
                {selectedProvider === "opencode" ? (
                  <>
                    <option value="deepseek-v4-flash-free">DeepSeek V4 Flash (ฟรี &amp; แนะนำ)</option>
                    <option value="nemotron-3.5-lightning-free">Nemotron 3.5 Lightning (ฟรี)</option>
                    <option value="mimo-v2.5-free">Mimo V2.5 (ฟรี)</option>
                    <option value="claude-sonnet-4-5">Claude Sonnet 4.5 (OpenCode Pro)</option>
                    <option value="gpt-5.4-mini">GPT-5.4 Mini (OpenCode Pro)</option>
                    <option value="gemini-3.7-flash">Gemini 3.7 Flash (OpenCode Pro)</option>
                  </>
                ) : (
                  <>
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash (Google AI)</option>
                    <option value="gemini-3.7-flash">Gemini 3.7 Flash (Google เวอร์ชันล่าสุด)</option>
                  </>
                )}
              </select>
            </div>
          </div>

          <button
            onClick={handleGenerateRealAi}
            disabled={generating || !selectedProduct}
            className={`w-full sm:w-auto font-medium text-sm px-6 py-2.5 rounded-lg transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer ${
              selectedProvider === "opencode"
                ? "bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white"
                : "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white"
            } disabled:opacity-50`}
          >
            <Send className={`w-4 h-4 ${generating ? "animate-spin" : ""}`} />
            {generating
              ? `กำลังเรียกใช้ ${selectedProvider === "opencode" ? "OpenCode" : "Google Gemini"} API...`
              : `✨ สร้างสคริปต์ด้วย AI ${selectedProvider === "opencode" ? "OpenCode" : "Gemini"} จริง`}
          </button>

          {/* Generated Result Display */}
          {generatedResult && (
            <div className="mt-5 bg-black/60 border border-white/15 rounded-xl p-5 space-y-3 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-3 gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-semibold text-white">ผลลัพธ์ AI แบบสด</span>
                  <span className="text-xs text-gray-400 font-mono">({generatedResult.model || selectedModel})</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-gray-400">
                    เข้า: <strong className="text-gray-200">{generatedResult.tokens?.promptTokens}</strong>
                  </span>
                  <span>·</span>
                  <span className="text-gray-400">
                    ออก: <strong className="text-gray-200">{generatedResult.tokens?.completionTokens}</strong>
                  </span>
                  <span>·</span>
                  <span className="text-indigo-400 font-bold">
                    รวม: {generatedResult.tokens?.totalTokens} tok
                  </span>
                  <button
                    onClick={copyScript}
                    className="ml-2 bg-white/10 hover:bg-white/20 text-gray-200 text-xs px-2.5 py-1 rounded flex items-center gap-1 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? "คัดลอกแล้ว!" : "คัดลอก"}
                  </button>
                </div>
              </div>

              <div className="text-sm text-gray-200 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto pr-2 font-sans">
                {generatedResult.text}
              </div>
            </div>
          )}
        </div>

        {loading && !data ? (
          <div className="text-center text-slate-500 py-24 animate-pulse">
            กำลังโหลดข้อมูลการวิเคราะห์โทเคน AI...
          </div>
        ) : data ? (
          <>
            {/* Top Metric Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Total Real Tokens */}
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-500 text-sm font-medium">รวมโทเคน AI จริง</span>
                  <div className="p-3 rounded-xl bg-blue-100 text-blue-600">
                    <Zap className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-slate-900 tracking-tight font-mono">
                  {(data.totals?.totalTokens || 0).toLocaleString()}
                </h3>
                <div className="flex items-center gap-3 mt-3 text-xs text-slate-500 border-t border-slate-100 pt-3">
                  <span>เข้า: <strong className="text-slate-700">{data.totals?.totalPromptTokens.toLocaleString()}</strong></span>
                  <span>·</span>
                  <span>ออก: <strong className="text-slate-700">{data.totals?.totalCompletionTokens.toLocaleString()}</strong></span>
                </div>
              </div>

              {/* Card 2: Real Estimated Cost */}
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-500 text-sm font-medium">ค่าใช้จ่ายโดยประมาณ</span>
                  <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
                    <Coins className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-3xl font-bold text-emerald-600 tracking-tight font-mono">
                    ${(data.totals?.totalCostUsd || 0).toFixed(5)}
                  </h3>
                  <span className="text-xs text-slate-500 font-mono">
                    (~฿{data.totals?.totalCostThb.toFixed(2)})
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500 border-t border-slate-100 pt-3 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
                  อัตราคิดค่าโทเคนตามโมเดลมาตรฐาน
                </p>
              </div>

              {/* Card 3: Total AI Requests */}
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-500 text-sm font-medium">จำนวนคำขอ API จริง</span>
                  <div className="p-3 rounded-xl bg-purple-100 text-purple-600">
                    <Activity className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-slate-900 tracking-tight">
                  {(data.totals?.totalCalls || 0).toLocaleString()} <span className="text-sm font-normal text-slate-500">ครั้ง</span>
                </h3>
                <p className="mt-3 text-xs text-slate-500 border-t border-slate-100 pt-3 flex items-center justify-between">
                  <span>โทเคนเฉลี่ย/ครั้ง:</span>
                  <strong className="text-slate-700">
                    {data.totals.totalCalls > 0
                      ? Math.round(data.totals.totalTokens / data.totals.totalCalls).toLocaleString()
                      : 0}
                  </strong>
                </p>
              </div>

              {/* Card 4: Monthly Quota Tube */}
              <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-slate-500 text-sm font-medium">โควตาแบบหลอดรายเดือน</span>
                  <div className="p-3 rounded-xl bg-pink-100 text-pink-600">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-slate-900 font-mono">
                    {data.totals.tokenUsedPercent}%
                  </span>
                  <span className="text-xs text-slate-500 font-mono">
                    {(data.totals.totalTokens).toLocaleString()} / {(data.totals.quotaTokens).toLocaleString()} tok
                  </span>
                </div>
                {/* Visual Tube Progress Bar */}
                <div className="w-full bg-slate-200 h-3 rounded-full overflow-hidden mt-3 p-0.5 border border-slate-200">
                  <div
                    className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(2, data.totals.tokenUsedPercent))}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500 flex items-center justify-between">
                  <span>งบประมาณ: ${data.totals.totalCostUsd.toFixed(4)} / ${data.totals.budgetUsd}.00</span>
                  <span className="text-emerald-600 font-mono">{data.totals.budgetUsedPercent}%</span>
                </p>
              </div>
            </div>

            {/* Permanent AI Providers & Model Tubes Section: แสดงครบทุกเจ้าและโมเดลตลอดเวลา */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-slate-200 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-600" />
                    <h3 className="text-lg font-bold text-slate-900">
                      ผู้ให้บริการ AI &amp; หลอดโมเดล (แสดงครบทุกเจ้าและโมเดลตลอดเวลา)
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    แสดงหลอดสัดส่วนการใช้งานและรายชื่อโมเดลทั้งหมดที่เชื่อมต่อกับระบบ Affiliate
                  </p>
                </div>
                <span className="text-xs text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                  รองรับผู้ให้บริการ AI หลัก 4 เจ้า
                </span>
              </div>

              {/* Permanent 4 Provider Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {PERMANENT_PROVIDERS.map((providerDef) => {
                  // Find real stats for this provider from backend data
                  const realStat = (data.providers || []).find(
                    (p) =>
                      p.company.toLowerCase().includes(providerDef.company.toLowerCase()) ||
                      providerDef.company.toLowerCase().includes(p.company.toLowerCase())
                  );

                  const tokensUsed = realStat?.tokens || 0;
                  const costUsd = realStat?.costUsd || 0;
                  const calls = realStat?.calls || 0;
                  const percentOfTotal = realStat?.percentOfTotal || 0;
                  const isActive = calls > 0;

                  return (
                    <div
                      key={providerDef.company}
                      className={`bg-white border rounded-xl p-5 space-y-3.5 transition-all ${
                        isActive
                          ? "border-slate-200 bg-white"
                          : "border-slate-100 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl mt-0.5">{providerDef.icon}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-slate-900 font-bold text-base">
                                {providerDef.displayName}
                              </h4>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                  isActive
                                    ? providerDef.badge
                                    : "text-slate-500 bg-slate-100 border-slate-200"
                                }`}
                              >
                                {isActive ? `${calls} ครั้ง` : "พร้อมใช้งาน / ไม่มีการใช้งาน"}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                              <strong className="text-slate-600 font-medium">โมเดล:</strong>{" "}
                              {providerDef.models.join(", ")}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-lg font-bold text-slate-900 font-mono">
                            {percentOfTotal.toFixed(1)}%
                          </span>
                          <p className="text-[10px] text-slate-500">ของโทเคนทั้งหมด</p>
                        </div>
                      </div>

                      {/* Visual Progress Tube */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-xs text-slate-600">
                          <span className="font-mono">
                            {tokensUsed.toLocaleString()} โทเคนที่ใช้ไป
                          </span>
                          <span className="text-emerald-600 font-mono font-medium">
                            ${costUsd.toFixed(5)}
                          </span>
                        </div>

                        {/* Tube Container */}
                        <div className="w-full bg-slate-200 h-3.5 rounded-full overflow-hidden p-0.5 border border-slate-200">
                          <div
                            className={`bg-gradient-to-r ${providerDef.tube} h-full rounded-full transition-all duration-700`}
                            style={{
                              width: `${
                                isActive ? Math.min(100, Math.max(3, percentOfTotal)) : 0
                              }%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live Logs Table */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">บันทึกการเรียกใช้ AI แบบเรียลไทม์</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    ประวัติการเรียกใช้จริงของ Google Gemini &amp; OpenCode API
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-medium text-left">
                      <th className="py-3 px-4">เวลา</th>
                      <th className="py-3 px-4">ผู้ให้บริการ (เจ้าไหน)</th>
                      <th className="py-3 px-4">ชื่อโมเดล</th>
                      <th className="py-3 px-4">ประเภทการใช้งาน</th>
                      <th className="py-3 px-4">บริบท / งาน Prompt</th>
                      <th className="py-3 px-4 text-right">อินพุต</th>
                      <th className="py-3 px-4 text-right">เอาต์พุต</th>
                      <th className="py-3 px-4 text-right">โทเคนรวม</th>
                      <th className="py-3 px-4 text-right">ค่าใช้จ่ายโดยประมาณ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentLogs.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-slate-500 py-12">
                          ยังไม่มีประวัติการเรียกใช้งาน AI
                        </td>
                      </tr>
                    ) : (
                      data.recentLogs.map((log) => {
                        const style = PROVIDER_STYLES[log.company || "OpenCode"] || {
                          badge: "bg-emerald-100 text-emerald-700 border-emerald-200",
                          icon: "🟢",
                        };

                        return (
                          <tr
                            key={log.id}
                            className="border-b border-slate-100 hover:bg-slate-50 transition-colors"
                          >
                            <td className="py-3 px-4 text-slate-500 flex items-center gap-1.5 whitespace-nowrap">
                              <Clock className="w-3 h-3 text-slate-500" />
                              {new Date(log.created_at).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                              })}
                            </td>

                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-semibold ${style.badge}`}>
                                <span>{style.icon}</span>
                                {log.company || "OpenCode"}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-slate-900 font-medium whitespace-nowrap">
                              {log.displayName || log.model}
                            </td>

                            <td className="py-3 px-4 text-slate-600 capitalize whitespace-nowrap">
                              {OPERATION_LABELS[log.operation] || log.operation}
                            </td>

                            <td className="py-3 px-4 text-slate-700 font-medium max-w-xs truncate">
                              {log.context_name || "การสร้างแบบสด"}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-slate-500">
                              {log.prompt_tokens.toLocaleString()}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-slate-500">
                              {log.completion_tokens.toLocaleString()}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-emerald-600 font-bold">
                              {log.total_tokens.toLocaleString()}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-emerald-600 font-semibold">
                              ${parseFloat(log.estimated_cost_usd || "0").toFixed(5)}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
