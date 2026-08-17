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
    badge: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    tube: "from-emerald-500 to-teal-500",
    quotaTokens: 2000000,
    desc: "OpenAI-compatible AI Gateway & Free Models",
  },
  {
    company: "Google",
    displayName: "Google (Gemini)",
    models: ["Gemini 3.5 Flash", "Gemini 3.7 Flash", "Gemini Pro"],
    icon: "🌐",
    badge: "text-blue-400 bg-blue-500/10 border-blue-500/30",
    tube: "from-blue-500 to-indigo-500",
    quotaTokens: 1000000,
    desc: "Google AI Studio & Multimodal Models",
  },
  {
    company: "Google DeepMind",
    displayName: "Google DeepMind (Veo)",
    models: ["Veo 3.1 Video Gen (9:16 Vertical Video)", "Veo Fast Preview"],
    icon: "✨",
    badge: "text-pink-400 bg-pink-500/10 border-pink-500/30",
    tube: "from-pink-500 to-rose-500",
    quotaTokens: 250000,
    desc: "Generative Video Model for Video Automation",
  },
  {
    company: "Anthropic / OpenAI",
    displayName: "Anthropic & OpenAI",
    models: ["Claude 3.5 Sonnet", "Claude 3.7 Sonnet", "GPT-4o Mini", "GPT-4o"],
    icon: "🟧",
    badge: "text-amber-400 bg-amber-500/10 border-amber-500/30",
    tube: "from-amber-500 to-orange-500",
    quotaTokens: 500000,
    desc: "Advanced Reasoning & Persuasive Copywriting",
  },
];

const PROVIDER_STYLES: Record<string, { badge: string; tube: string; icon: string }> = {
  Google: {
    badge: "text-blue-400 bg-blue-500/10 border-blue-500/30",
    tube: "from-blue-500 to-indigo-500",
    icon: "🌐",
  },
  "Google DeepMind": {
    badge: "text-pink-400 bg-pink-500/10 border-pink-500/30",
    tube: "from-pink-500 to-rose-500",
    icon: "✨",
  },
  OpenCode: {
    badge: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    tube: "from-emerald-500 to-teal-500",
    icon: "🟢",
  },
  OpenAI: {
    badge: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
    tube: "from-emerald-500 to-teal-500",
    icon: "🟢",
  },
  Anthropic: {
    badge: "text-amber-400 bg-amber-500/10 border-amber-500/30",
    tube: "from-amber-500 to-orange-500",
    icon: "🟧",
  },
};

const OPERATION_LABELS: Record<string, string> = {
  prompt_generation: "Prompt Generation",
  video_generation: "Veo Video Render",
  market_analysis: "Market Analysis",
  prompt_optimization: "Prompt Optimization",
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
      if (!res.ok) throw new Error("Failed to fetch AI token metrics");
      const summaryData: AiSummary = await res.json();

      if (summaryData.trend) {
        summaryData.trend = summaryData.trend.map((t) => ({
          ...t,
          displayDate: t.date
            ? new Date(t.date).toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
              })
            : "",
        }));
      }

      setData(summaryData);
    } catch (err: any) {
      setError(err.message || "Failed to load AI token data");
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
      if (!res.ok) throw new Error(result.error || "AI generation failed");

      setGeneratedResult(result);
      await fetchUsage();
    } catch (err: any) {
      setError("AI Generation Error: " + err.message);
    } finally {
      setGenerating(false);
    }
  };

  // Clear mock / Reset logs
  const handleClearLogs = async () => {
    if (!confirm("Are you sure you want to reset all token logs?")) return;
    try {
      await fetch(`${API}/api/ai/usage/clear`, { method: "POST" });
      setGeneratedResult(null);
      await fetchUsage();
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  const copyScript = () => {
    if (!generatedResult?.text) return;
    navigator.clipboard.writeText(generatedResult.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <Cpu className="w-6 h-6" />
              </span>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                AI Token &amp; Provider Monitor
              </h1>
            </div>
            <p className="text-gray-400 text-sm mt-1">
              ตรวจสอบสถานะและสัดส่วนการใช้งาน AI แยกตามเจ้าและโมเดลทั้งหมดที่ระบบรองรับ (Google, OpenCode, DeepMind, Anthropic)
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleClearLogs}
              className="bg-white/5 hover:bg-red-500/10 hover:text-red-400 text-gray-400 border border-white/10 text-xs font-medium px-3.5 py-2.5 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Reset Logs
            </button>

            <button
              onClick={fetchUsage}
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
            {error}
          </div>
        )}

        {/* Real Live AI Studio Box */}
        <div className="bg-gradient-to-br from-blue-950/40 via-indigo-950/20 to-purple-950/30 border border-blue-500/30 rounded-2xl p-6 relative overflow-hidden shadow-2xl space-y-4">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  Live AI Script Studio
                  <span className="text-xs bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/30 font-normal">
                    {selectedProvider === "gemini" ? "🌐 Google Gemini API" : "🟢 OpenCode API (Zen)"}
                  </span>
                </h2>
                <p className="text-xs text-gray-400">
                  ทดสอบสั่ง AI แต่งสคริปต์ขายของจริง ระบบจะยิงตรงไปยัง API Provider ที่เลือก และนับ Token สดๆ
                </p>
              </div>
            </div>

            {/* Provider Switcher */}
            <div className="flex items-center gap-2 bg-black/40 p-1.5 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => {
                  setSelectedProvider("opencode");
                  setSelectedModel("deepseek-v4-flash-free");
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  selectedProvider === "opencode"
                    ? "bg-emerald-600 text-white shadow"
                    : "text-gray-400 hover:text-white"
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
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <span>🌐</span> Google Gemini
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">Product Name</label>
              <input
                type="text"
                value={selectedProduct}
                onChange={(e) => setSelectedProduct(e.target.value)}
                placeholder="e.g. Vitamin C Serum"
                className="w-full bg-black/40 border border-white/15 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">Price (THB)</label>
              <input
                type="text"
                value={customPrice}
                onChange={(e) => setCustomPrice(e.target.value)}
                placeholder="299"
                className="w-full bg-black/40 border border-white/15 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">Target Platform</label>
              <select
                value={selectedPlatform}
                onChange={(e) => setSelectedPlatform(e.target.value)}
                className="w-full bg-black/40 border border-white/15 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
              >
                <option value="tiktok">TikTok Shop (Hook &amp; Viral)</option>
                <option value="shopee">Shopee Affiliate (Feature &amp; Review)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-300 mb-1.5">AI Model</label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full bg-black/40 border border-white/15 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 cursor-pointer"
              >
                {selectedProvider === "opencode" ? (
                  <>
                    <option value="deepseek-v4-flash-free">DeepSeek V4 Flash (Free &amp; Recommended)</option>
                    <option value="nemotron-3.5-lightning-free">Nemotron 3.5 Lightning (Free)</option>
                    <option value="mimo-v2.5-free">Mimo V2.5 (Free)</option>
                    <option value="claude-sonnet-4-5">Claude Sonnet 4.5 (OpenCode Pro)</option>
                    <option value="gpt-5.4-mini">GPT-5.4 Mini (OpenCode Pro)</option>
                    <option value="gemini-3.7-flash">Gemini 3.7 Flash (OpenCode Pro)</option>
                  </>
                ) : (
                  <>
                    <option value="gemini-3.5-flash">Gemini 3.5 Flash (Google AI)</option>
                    <option value="gemini-3.7-flash">Gemini 3.7 Flash (Latest Google)</option>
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
              ? `Calling ${selectedProvider === "opencode" ? "OpenCode" : "Google Gemini"} API...`
              : `✨ Generate Script with Real ${selectedProvider === "opencode" ? "OpenCode" : "Gemini"} AI`}
          </button>

          {/* Generated Result Display */}
          {generatedResult && (
            <div className="mt-5 bg-black/60 border border-white/15 rounded-xl p-5 space-y-3 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-3 gap-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-sm font-semibold text-white">Live AI Output</span>
                  <span className="text-xs text-gray-400 font-mono">({generatedResult.model || selectedModel})</span>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-gray-400">
                    In: <strong className="text-gray-200">{generatedResult.tokens?.promptTokens}</strong>
                  </span>
                  <span>·</span>
                  <span className="text-gray-400">
                    Out: <strong className="text-gray-200">{generatedResult.tokens?.completionTokens}</strong>
                  </span>
                  <span>·</span>
                  <span className="text-indigo-400 font-bold">
                    Total: {generatedResult.tokens?.totalTokens} tok
                  </span>
                  <button
                    onClick={copyScript}
                    className="ml-2 bg-white/10 hover:bg-white/20 text-gray-200 text-xs px-2.5 py-1 rounded flex items-center gap-1 transition-colors"
                  >
                    <Copy className="w-3 h-3" />
                    {copied ? "Copied!" : "Copy"}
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
          <div className="text-center text-gray-500 py-24 animate-pulse">
            Loading AI token analytics...
          </div>
        ) : data ? (
          <>
            {/* Top Metric Stat Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Card 1: Total Real Tokens */}
              <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm font-medium">Total Real Tokens</span>
                  <div className="p-3 rounded-xl bg-blue-500/15 text-blue-400">
                    <Zap className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-white tracking-tight font-mono">
                  {(data.totals?.totalTokens || 0).toLocaleString()}
                </h3>
                <div className="flex items-center gap-3 mt-3 text-xs text-gray-400 border-t border-white/5 pt-3">
                  <span>Input: <strong className="text-gray-200">{data.totals?.totalPromptTokens.toLocaleString()}</strong></span>
                  <span>·</span>
                  <span>Output: <strong className="text-gray-200">{data.totals?.totalCompletionTokens.toLocaleString()}</strong></span>
                </div>
              </div>

              {/* Card 2: Real Estimated Cost */}
              <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm font-medium">Estimated Cost</span>
                  <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400">
                    <Coins className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-baseline gap-2">
                  <h3 className="text-3xl font-bold text-emerald-400 tracking-tight font-mono">
                    ${(data.totals?.totalCostUsd || 0).toFixed(5)}
                  </h3>
                  <span className="text-xs text-gray-400 font-mono">
                    (~฿{data.totals?.totalCostThb.toFixed(2)})
                  </span>
                </div>
                <p className="mt-3 text-xs text-gray-400 border-t border-white/5 pt-3 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  Standard Model Token Rate
                </p>
              </div>

              {/* Card 3: Total AI Requests */}
              <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm font-medium">Real API Requests</span>
                  <div className="p-3 rounded-xl bg-purple-500/15 text-purple-400">
                    <Activity className="w-5 h-5" />
                  </div>
                </div>
                <h3 className="text-3xl font-bold text-white tracking-tight">
                  {(data.totals?.totalCalls || 0).toLocaleString()} <span className="text-sm font-normal text-gray-400">calls</span>
                </h3>
                <p className="mt-3 text-xs text-gray-400 border-t border-white/5 pt-3 flex items-center justify-between">
                  <span>Avg Tokens/Call:</span>
                  <strong className="text-gray-200">
                    {data.totals.totalCalls > 0
                      ? Math.round(data.totals.totalTokens / data.totals.totalCalls).toLocaleString()
                      : 0}
                  </strong>
                </p>
              </div>

              {/* Card 4: Monthly Quota Tube */}
              <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 relative">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-400 text-sm font-medium">Monthly Quota Tube</span>
                  <div className="p-3 rounded-xl bg-pink-500/15 text-pink-400">
                    <Layers className="w-5 h-5" />
                  </div>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-white font-mono">
                    {data.totals.tokenUsedPercent}%
                  </span>
                  <span className="text-xs text-gray-400 font-mono">
                    {(data.totals.totalTokens).toLocaleString()} / {(data.totals.quotaTokens).toLocaleString()} tok
                  </span>
                </div>
                {/* Visual Tube Progress Bar */}
                <div className="w-full bg-gray-900 h-3 rounded-full overflow-hidden mt-3 p-0.5 border border-white/10">
                  <div
                    className="bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-500 h-full rounded-full transition-all duration-700"
                    style={{
                      width: `${Math.min(100, Math.max(2, data.totals.tokenUsedPercent))}%`,
                    }}
                  />
                </div>
                <p className="mt-2 text-xs text-gray-400 flex items-center justify-between">
                  <span>Budget: ${data.totals.totalCostUsd.toFixed(4)} / ${data.totals.budgetUsd}.00</span>
                  <span className="text-emerald-400 font-mono">{data.totals.budgetUsedPercent}%</span>
                </p>
              </div>
            </div>

            {/* Permanent AI Providers & Model Tubes Section: แสดงครบทุกเจ้าและโมเดลตลอดเวลา */}
            <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-indigo-400" />
                    <h3 className="text-lg font-bold text-white">
                      AI Providers &amp; Model Tubes (แสดงครบทุกเจ้าและโมเดลตลอดเวลา)
                    </h3>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    แสดงหลอดสัดส่วนการใช้งานและรายชื่อโมเดลทั้งหมดที่เชื่อมต่อกับระบบ Affiliate
                  </p>
                </div>
                <span className="text-xs text-gray-400 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
                  4 Core AI Providers Supported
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
                      className={`bg-white/[0.02] border rounded-xl p-5 space-y-3.5 transition-all ${
                        isActive
                          ? "border-white/15 bg-white/[0.03]"
                          : "border-white/5 opacity-80 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <span className="text-2xl mt-0.5">{providerDef.icon}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-white font-bold text-base">
                                {providerDef.displayName}
                              </h4>
                              <span
                                className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                                  isActive
                                    ? providerDef.badge
                                    : "text-gray-400 bg-gray-500/10 border-gray-500/20"
                                }`}
                              >
                                {isActive ? `${calls} calls` : "Ready / Idle"}
                              </span>
                            </div>
                            <p className="text-xs text-gray-400 mt-1 line-clamp-2">
                              <strong className="text-gray-300 font-medium">Models:</strong>{" "}
                              {providerDef.models.join(", ")}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-lg font-bold text-white font-mono">
                            {percentOfTotal.toFixed(1)}%
                          </span>
                          <p className="text-[10px] text-gray-400">of total tokens</p>
                        </div>
                      </div>

                      {/* Visual Progress Tube */}
                      <div className="space-y-1.5 pt-1">
                        <div className="flex items-center justify-between text-xs text-gray-300">
                          <span className="font-mono">
                            {tokensUsed.toLocaleString()} tokens used
                          </span>
                          <span className="text-emerald-400 font-mono font-medium">
                            ${costUsd.toFixed(5)}
                          </span>
                        </div>

                        {/* Tube Container */}
                        <div className="w-full bg-gray-900/90 h-3.5 rounded-full overflow-hidden p-0.5 border border-white/10">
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
            <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white">Live AI Invocations Log</h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    ประวัติการเรียกใช้จริงของ Google Gemini &amp; OpenCode API
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400 font-medium text-left">
                      <th className="py-3 px-4">Time</th>
                      <th className="py-3 px-4">Provider (เจ้าไหน)</th>
                      <th className="py-3 px-4">Model Name</th>
                      <th className="py-3 px-4">Operation</th>
                      <th className="py-3 px-4">Context / Prompt Task</th>
                      <th className="py-3 px-4 text-right">Input</th>
                      <th className="py-3 px-4 text-right">Output</th>
                      <th className="py-3 px-4 text-right">Total Tokens</th>
                      <th className="py-3 px-4 text-right">Est. Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.recentLogs.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="text-center text-gray-500 py-12">
                          ยังไม่มีประวัติการเรียกใช้งาน AI
                        </td>
                      </tr>
                    ) : (
                      data.recentLogs.map((log) => {
                        const style = PROVIDER_STYLES[log.company || "OpenCode"] || {
                          badge: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
                          icon: "🟢",
                        };

                        return (
                          <tr
                            key={log.id}
                            className="border-b border-white/5 hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="py-3 px-4 text-gray-400 flex items-center gap-1.5 whitespace-nowrap">
                              <Clock className="w-3 h-3 text-gray-500" />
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

                            <td className="py-3 px-4 text-white font-medium whitespace-nowrap">
                              {log.displayName || log.model}
                            </td>

                            <td className="py-3 px-4 text-gray-300 capitalize whitespace-nowrap">
                              {OPERATION_LABELS[log.operation] || log.operation}
                            </td>

                            <td className="py-3 px-4 text-gray-200 font-medium max-w-xs truncate">
                              {log.context_name || "Live Generation"}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-gray-400">
                              {log.prompt_tokens.toLocaleString()}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-gray-400">
                              {log.completion_tokens.toLocaleString()}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-emerald-400 font-bold">
                              {log.total_tokens.toLocaleString()}
                            </td>

                            <td className="py-3 px-4 text-right font-mono text-emerald-400 font-semibold">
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
