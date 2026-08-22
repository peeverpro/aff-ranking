"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Video, ArrowRight, RefreshCw, Trophy, Zap } from "lucide-react";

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
  const [readyVideoId, setReadyVideoId] = useState<number | null>(null);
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
      setRankings(Array.isArray(data) ? data : []);
      setError(null);
    } catch (err: any) {
      setError(err.message || "ไม่สามารถโหลดอันดับสินค้าได้");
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
      setError(err.message || "การคำนวณอันดับล้มเหลว");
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
      if (!res.ok) throw new Error(data.error || "การสร้างร่างสคริปต์ล้มเหลว");

      // Navigate to Hook Studio
      router.push(`/dashboard/hook-studio`);
    } catch (err: any) {
      setError("ข้อผิดพลาดในการร่างสคริปต์: " + err.message);
    } finally {
      setGeneratingId(null);
    }
  };

  // One-click: AI script -> Thai voiceover -> ready video with subtitles
  const handleCreateReadyVideo = async (r: Ranking, idx: number) => {
    const prodId = r.product_id || r.id || (idx + 1);
    setReadyVideoId(prodId);
    setError(null);
    try {
      const res = await fetch(`${API}/api/videos/generate-full`, {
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
      if (!res.ok) throw new Error(data.error || "การสร้างวิดีโอล้มเหลว");

      router.push(`/dashboard/storyboards`);
    } catch (err: any) {
      setError("ข้อผิดพลาดในการสร้างวิดีโอ: " + err.message);
    } finally {
      setReadyVideoId(null);
    }
  };

  const medalColor = (pos: number) => {
    if (pos === 1) return "text-yellow-500 font-bold";
    if (pos === 2) return "text-slate-500 font-bold";
    if (pos === 3) return "text-amber-600 font-bold";
    return "text-slate-500 font-mono";
  };

  const platformColor = (p: string) => {
    return p === "tiktok"
      ? "bg-pink-100 text-pink-600 border border-pink-200"
      : "bg-orange-100 text-orange-600 border border-orange-200";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-amber-100 text-amber-600 border border-amber-200">
                <Trophy className="w-6 h-6" />
              </span>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                อันดับสินค้า
              </h1>
            </div>
            <p className="text-slate-500 text-sm mt-1">
              เลือกสินค้าขายดีอันดับต้นๆ: <span className="text-cyan-600">สร้างวิดีโอสำเร็จรูป</span> = ระบบเขียนสคริปต์ไทย + เสียงพากย์ไทย + ซับไตเติล อัตโนมัติ
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              className="bg-white border border-slate-300 text-slate-900 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 cursor-pointer"
            >
              <option value="all">ทุกแพลตฟอร์ม</option>
              <option value="tiktok">TikTok Shop</option>
              <option value="shopee">Shopee</option>
            </select>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? "animate-spin" : ""}`} />
              {refreshing ? "กำลังคำนวณ..." : "รีเฟรชอันดับ"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-200 rounded-xl p-4 text-red-700 text-sm flex items-center justify-between">
            <div>
              <strong className="font-semibold">ข้อผิดพลาด: </strong> {error}
            </div>
            <button
              onClick={() => fetchRankings(platform)}
              className="underline text-xs hover:text-red-500 ml-4"
            >
              ลองใหม่
            </button>
          </div>
        )}

        {/* Table */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500 font-medium">
                  <th className="px-6 py-4 w-16">#</th>
                  <th className="px-6 py-4">ชื่อสินค้า</th>
                  <th className="px-6 py-4 w-28">แพลตฟอร์ม</th>
                  <th className="px-6 py-4 text-right w-24">ค่าคอม %</th>
                  <th className="px-6 py-4 text-right w-28">ยอดขาย</th>
                  <th className="px-6 py-4 text-right w-28">คะแนน</th>
                  <th className="px-6 py-4 text-right w-64">การดำเนินการ</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-20 text-slate-500">
                      กำลังโหลดอันดับ...
                    </td>
                  </tr>
                ) : rankings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-20 text-slate-500">
                      ยังไม่มีสินค้าที่จัดอันดับ กรุณากด &quot;รีเฟรชอันดับ&quot; ด้านบน
                    </td>
                  </tr>
                ) : (
                  rankings.map((r, idx) => {
                    const prodId = r.product_id || r.id || (idx + 1);
                    const isGen = generatingId === prodId;
                    const isReady = readyVideoId === prodId;

                    return (
                      <tr
                        key={`${r.platform}-${r.rank_position}-${prodId}`}
                        className="border-b border-slate-200 hover:bg-slate-50 transition-colors"
                      >
                        <td className="px-6 py-4">
                          <span className={`text-base ${medalColor(r.rank_position)}`}>
                            {r.rank_position}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-slate-900 font-medium block">
                            {r.name}
                          </span>
                          <span className="text-xs text-slate-500">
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
                        <td className="px-6 py-4 text-right text-emerald-600 font-mono">
                          {parseFloat(r.commission_rate || "0").toFixed(1)}%
                        </td>
                        <td className="px-6 py-4 text-right text-slate-600 font-mono">
                          {(r.sales_count || 0).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="text-indigo-600 font-bold font-mono">
                            {parseFloat(r.score || "0").toFixed(2)}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleStartVideoGen(r, idx)}
                              disabled={isGen || isReady}
                              className="bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-medium px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 disabled:opacity-40"
                              title="เขียนสคริปต์ แล้วไปตรวจ/แก้ไขที่ Studio"
                            >
                              <Sparkles className={`w-3.5 h-3.5 ${isGen ? "animate-spin" : ""}`} />
                              {isGen ? "กำลังร่าง..." : "ร่างสคริปต์วิดีโอ"}
                            </button>
                            <button
                              onClick={() => handleCreateReadyVideo(r, idx)}
                              disabled={isReady || isGen}
                              className="bg-gradient-to-r from-cyan-600 to-teal-600 hover:from-cyan-500 hover:to-teal-500 disabled:opacity-50 text-white text-xs font-bold px-3.5 py-1.5 rounded-lg transition-all shadow-md flex items-center gap-1.5"
                              title="สร้างคลิปพร้อมใช้ทันที: เขียนสคริปต์ไทย + เสียงพากย์ไทย + ซับไตเติล"
                            >
                              <Zap className={`w-3.5 h-3.5 ${isReady ? "animate-spin" : ""}`} />
                              {isReady ? "สร้างคลิป..." : "สร้างวิดีโอสำเร็จรูป"}
                            </button>
                          </div>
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
