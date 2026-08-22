"use client";

import { useEffect, useState, useCallback } from "react";
import {
  Activity,
  RefreshCw,
  CheckCircle2,
  Loader2,
  XCircle,
  CircleDashed,
  Layers,
  Clock,
  AlertTriangle,
} from "lucide-react";

const API = "http://localhost:4000";

type Step = {
  key: string;
  label: string;
  icon: string;
  done: boolean;
  inProgress: boolean;
  failed: boolean;
};

type VideoPipe = {
  id: number;
  product_id: number;
  product_name: string;
  platform: string;
  price: string;
  status: string;
  tts_status: string;
  current_step: string;
  created_at: string;
  updated_at: string;
  steps: Step[];
};

type WorkflowData = {
  steps: { key: string; label: string; icon: string }[];
  counts: Record<string, number>;
  running: VideoPipe[];
  videos: VideoPipe[];
};

const STATUS_BADGE: Record<string, string> = {
  draft_script: "bg-slate-100 text-slate-600 border border-slate-200",
  generating: "bg-amber-100 text-amber-700 border border-amber-200",
  processing: "bg-amber-100 text-amber-700 border border-amber-200",
  completed: "bg-emerald-100 text-emerald-700 border border-emerald-200",
  in_library: "bg-indigo-100 text-indigo-700 border border-indigo-200",
  approved: "bg-cyan-100 text-cyan-700 border border-cyan-200",
  posted: "bg-green-100 text-green-700 border border-green-200",
  failed: "bg-red-100 text-red-700 border border-red-200",
};

const STEP_LABEL: Record<string, string> = {
  script: "สคริปต์",
  voiceover: "พากย์เสียง",
  render: "ประกอบคลิป",
  library: "คลังวิดีโอ",
  posted: "โพสต์แล้ว",
};

const CURRENT_STEP_LABEL: Record<string, string> = {
  script: "รอเขียนสคริปต์",
  voiceover: "รอพากย์ไทย + ซับ",
  render: "รอประกอบคลิป",
  library: "รอเข้าคลัง",
  posted: "โพสต์แล้ว",
  done: "เสร็จสมบูรณ์แล้ว",
};

function StepChip({ step, isCurrent }: { step: Step; isCurrent: boolean }) {
  let style = "bg-slate-100 border-slate-200 text-slate-500";
  let icon = <CircleDashed className="w-4 h-4" />;
  if (step.done) {
    style = "bg-emerald-100 border-emerald-200 text-emerald-700";
    icon = <CheckCircle2 className="w-4 h-4" />;
  } else if (step.inProgress) {
    style = "bg-amber-100 border-amber-200 text-amber-700";
    icon = <Loader2 className="w-4 h-4 animate-spin" />;
  } else if (step.failed) {
    style = "bg-red-100 border-red-200 text-red-700";
    icon = <XCircle className="w-4 h-4" />;
  }
  return (
    <div
      className={`flex-1 min-w-0 flex flex-col gap-1 p-2 rounded-lg border ${style} ${
        isCurrent ? "ring-2 ring-indigo-500/40" : ""
      }`}
    >
      <div className="flex items-center gap-1.5">
        {icon}
        <span className="text-[11px] font-medium truncate">{step.icon} {STEP_LABEL[step.key] || step.label}</span>
      </div>
    </div>
  );
}

export default function WorkflowPage() {
  const [data, setData] = useState<WorkflowData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWorkflow = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/workflow`);
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "โหลดข้อมูลเวิร์กโฟลว์ไม่สำเร็จ");
      // Normalize shape: ensure arrays exist so .map won't throw
      const safe = {
        steps: Array.isArray(json?.steps) ? json.steps : [],
        counts: json?.counts || {},
        running: Array.isArray(json?.running) ? json.running : [],
        videos: Array.isArray(json?.videos) ? json.videos : [],
      };
      setData(safe);
    } catch (err: any) {
      setError(err.message || "ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWorkflow();
    const t = setInterval(fetchWorkflow, 5000);
    return () => clearInterval(t);
  }, [fetchWorkflow]);

  const total = data?.counts.total || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
              สายพานการผลิตวิดีโอ
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              ติดตามว่าแต่ละวิดีโออยู่ขั้นตอนไหน — สคริปต์ → พากย์ไทย → ประกอบคลิป → คลัง → โพสต์
            </p>
          </div>
          <button
            onClick={fetchWorkflow}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-all duration-200 flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            รีเฟรช
          </button>
        </div>

        {error && (
          <div className="bg-red-100 border border-red-200 rounded-xl p-5 text-red-700 text-sm flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            {error}
          </div>
        )}

        {data && (
          <>
            {/* Pipeline summary */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {(Array.isArray(data.steps) ? data.steps : []).map((s) => {
                const cnt = data.counts[s.key] || 0;
                const pct = total ? Math.round((cnt / total) * 100) : 0;
                return (
                  <div
                    key={s.key}
                    className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900">
                        {s.icon} {STEP_LABEL[s.key] || s.label}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        {cnt}/{total}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Running now */}
            <div className="bg-white border border-amber-200 shadow-sm rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Activity className="w-5 h-5 text-amber-600" />
                <h3 className="text-lg font-bold text-slate-900">
                  ตอนนี้กำลังดำเนินการ ({data.running.length})
                </h3>
                {data.running.length > 0 && (
                  <Loader2 className="w-4 h-4 text-amber-600 animate-spin" />
                )}
              </div>
              {(Array.isArray(data.running) ? data.running : []).length === 0 ? (
                <p className="text-slate-500 text-sm">
                  ไม่มีวิดีโอที่กำลังทำงาน — ทุกอย่างเสร็จหรือรอการกด Step ถัดไป
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {(Array.isArray(data.running) ? data.running : []).map((v) => {
                    const active = v.steps.find((s) => s.inProgress);
                    return (
                      <div
                        key={v.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-amber-50 border border-amber-200"
                      >
                        <Loader2 className="w-5 h-5 text-amber-600 animate-spin flex-shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-slate-900 text-sm font-medium truncate">
                            {v.product_name}
                          </p>
                          <p className="text-xs text-amber-700 mt-0.5">
                            กำลัง{active?.icon}{" "}
                            {active ? STEP_LABEL[active.key] || active.label : ""}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Pipeline board */}
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Layers className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-slate-900">
                  สถานะวิดีโอทั้งหมด ({data.videos.length})
                </h3>
              </div>

              {(Array.isArray(data.videos) ? data.videos : []).length === 0 ? (
                <p className="text-slate-500 text-sm">
                  ยังไม่มีวิดีโอ — กด "Create Ready Video" จากหน้ารanking เพื่อเริ่ม
                </p>
              ) : (
                <div className="space-y-3">
                  {(Array.isArray(data.videos) ? data.videos : []).map((v) => {
                    const cur = CURRENT_STEP_LABEL[v.current_step] || v.current_step;
                    const isDone = v.current_step === "done";
                    return (
                      <div
                        key={v.id}
                        className="p-4 rounded-xl bg-slate-50 border border-slate-100"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="text-lg font-bold text-emerald-600">
                              {isDone ? "🗸" : "#"}
                            </span>
                            <div className="min-w-0">
                              <p className="text-slate-900 text-sm font-medium truncate">
                                {v.product_name}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className="text-xs text-slate-500 capitalize">
                                  {v.platform}
                                </span>
                                <span className="text-xs text-slate-500">
                                  {Number(v.price || 0).toLocaleString("th-TH")} บาท
                                </span>
                                <span className="text-xs text-slate-500 flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {new Date(v.updated_at).toLocaleString("th-TH")}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                                STATUS_BADGE[v.status] ||
                                "bg-slate-100 text-slate-600 border border-slate-200"
                              }`}
                            >
                              {v.status}
                            </span>
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                                isDone
                                  ? "bg-green-100 text-green-700 border border-green-200"
                                  : "bg-indigo-100 text-indigo-700 border border-indigo-200"
                              }`}
                            >
                              {isDone ? "✅ เสร็จแล้ว" : `📍 ขั้นตอน: ${cur}`}
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {(Array.isArray(v.steps) ? v.steps : []).map((s) => (
                            <StepChip
                              key={s.key}
                              step={s}
                              isCurrent={v.current_step === s.key}
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </>
        )}

        {loading && !data && (
          <div className="text-center text-slate-500 py-20 animate-pulse">
            กำลังโหลดข้อมูล...
          </div>
        )}
      </div>
    </div>
  );
}