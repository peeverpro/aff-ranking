"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Video, ArrowRight, RefreshCw, Trophy } from "lucide-react";

type Ranking = {
  rank_position: number;
  product_id?: number;
  id?: number;
  name: string;
  platform: string;
  price: string;
  commission_rate: string;
  sales_count: number;
  score: string;
};

const API = "http://localhost:4000";

export default function RankingsPage() {
  const router = useRouter();
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [generatingId, setGeneratingId] = useState<number | null>(null);
  const [platform, setPlatform] = useState("all");
  const [error, setError] = useState<string | null>(null);

  const fetchRankings = async (p = "all") => {
    try {
      const url =
        p === "all"
          ? `${API}/api/rankings`
          : `${API}/api/rankings?platform=${p}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setRankings(data);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to fetch rankings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchRankings(platform);
  }, [platform]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await fetch(`${API}/api/rank`, { method: "POST" });
      await fetchRankings(platform);
    } catch (err: any) {
      setError(err.message || "Ranking calculation failed");
    } finally {
      setRefreshing(false);
    }
  };

  // Step 1: Draft script & Veo prompt -> Jump to Review Studio Step 2
  const handleStartVideoGen = async (r: Ranking, idx: number) => {
    const prodId = r.product_id || r.id || (idx + 1);
    setGeneratingId(prodId);
    setError(null);
    try {
      const res = await fetch(`${API}/api/videos/draft-script`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: prodId,
          productName: r.name,
          platform: r.platform,
          price: r.price,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Draft creation failed");

      // Navigate smoothly to Review Studio
      router.push(`/dashboard/review?step=script&videoId=${data.id}`);
    } catch (err: any) {
      setError("Draft Error: " + err.message);
    } finally {
      setGeneratingId(null);
    }
  };

  const medalColor = (pos: number) => {
    if (pos === 1) return "text-yellow-400 font-bold";
    if (pos === 2) return "text-gray-300 font-bold";
    if (pos === 3) return "text-amber-600 font-bold";
    return "text-gray-500 font-mono";
  };

  const platformColor = (p: string) => {
    return p === "tiktok"
      ? "bg-pink-500/10 text-pink-400 border-pink-500/20"
      : "bg-orange-500/10 text-orange-400 border-orange-500/20";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Trophy className="w-6 h-6" />
              </span>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                Product Rankings
              </h1>
            </div>
            <p className="text-gray-400 text-sm mt-1">
              เลือกสินค้าขายดีอันดับต้นๆ เพื่อเริ่มกระบวนการสร้างวิดีโอด้วย Google Veo 3.1
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="bg-white/5 border border-white/10 text-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 cursor-pointer"
            >
              <option value="all">All Platforms</option>
              <option value="tiktok">TikTok Shop</option>
              <option value="shopee">Shopee</option>
            </select>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "Ranking..." : "Refresh Rankings"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm flex items-center justify-between">
            <div>
              <strong className="font-semibold">Error: </strong> {error}
            </div>
            <button
              onClick={() => fetchRankings(platform)}
              className="underline text-xs hover:text-red-300 ml-4"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10 text-left text-gray-400 font-medium">
                  <th className="px-6 py-4 w-16">#</th>
                  <th className="px-6 py-4">Product Name</th>
                  <th className="px-6 py-4 w-28">Platform</th>
                  <th className="px-6 py-4 text-right w-24">Comm %</th>
                  <th className="px-6 py-4 text-right w-28">Sales</th>
                  <th className="px-6 py-4 text-right w-28">Score</th>
                  <th className="px-6 py-4 text-right w-44">Action (Step 1)</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-20 text-gray-500">
                      Loading rankings...
                    </td>
                  </tr>
                ) : rankings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-20 text-gray-500">
                      No products ranked yet. Click &quot;Refresh Rankings&quot; above.
                    </td>
                  </tr>
                ) : (
                  rankings.map((r, idx) => {
                    const prodId = r.product_id || r.id || (idx + 1);
                    const isGen = generatingId === prodId;

                    return (
                      <tr
                        key={`${r.platform}-${r.rank_position}-${prodId}`}
                        className="border-b border-white/5 hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className={`text-base ${medalColor(r.rank_position)}`}>
                            {r.rank_position}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-white font-medium block">
                            {r.name}
                          </span>
                          <span className="text-xs text-gray-400">
                            ฿{r.price || "299"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${platformColor(r.platform)}`}
                          >
                            {r.platform}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right text-emerald-400 font-mono">
                          {parseFloat(r.commission_rate || "0").toFixed(1)}%
                        </td>
                        <td className="px-6 py-4 text-right text-gray-300 font-mono">
                          {(r.sales_count || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-indigo-400 font-bold font-mono">
                            {parseFloat(r.score || "0").toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <button
                            onClick={() => handleStartVideoGen(r, idx)}
                            disabled={isGen}
                            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-medium px-3.5 py-1.5 rounded-lg transition-all shadow-md flex items-center gap-1.5 ml-auto"
                          >
                            <Sparkles className={`w-3.5 h-3.5 ${isGen ? "animate-spin" : ""}`} />
                            {isGen ? "Drafting..." : "Draft Veo Video"}
                            <ArrowRight className="w-3 h-3 ml-0.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
