"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toPng } from "html-to-image";
import Link from "next/link";
import {
  Film,
  Search,
  RefreshCw,
  Edit3,
  Trash2,
  Download,
  Video,
  Check,
  ExternalLink,
  Loader2,
  Sparkles,
  AlertTriangle,
  Clock,
  Camera,
  X,
  Save,
  Plus,
  Eye,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Copy,
  FileText,
  Layers,
  MessageSquare,
  Hash,
  Share2,
} from "lucide-react";

const API = "http://localhost:4000";

const errMsg = (err: unknown) =>
  err instanceof Error ? err.message : "เกิดข้อผิดพลาด";

type Scene = {
  shot: number;
  timecode: string;
  scene: string;
  camera: string;
  voiceover: string;
  textOverlay: string;
  supportingText?: string;
  productAction: string;
  image_url?: string;
};

type Project = {
  id: number;
  product_link: string;
  platform: string;
  product_name: string;
  target_audience?: string;
  video_length?: string;
  campaign_goal?: string;
  image_paths: string[];
  image_urls: string[];
  storyboard: Scene[];
  script_text: string;
  hook_script: string;
  caption: string;
  hashtags: string;
  status: string;
  created_at: string;
  updated_at: string;
};

type KlingClip = {
  shot: number;
  taskId?: string;
  fileName: string;
  url: string;
};

const emptyScene = (shot: number): Scene => ({
  shot,
  timecode: "",
  scene: "",
  camera: "",
  voiceover: "",
  textOverlay: "",
  supportingText: "",
  productAction: "",
});

export default function StoryboardsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");

  // Modal / View states
  const [viewProject, setViewProject] = useState<Project | null>(null);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [klingGeneratingId, setKlingGeneratingId] = useState<number | null>(null);
  const [klingClips, setKlingClips] = useState<Record<number, KlingClip[]>>({});
  const [copiedScriptKey, setCopiedScriptKey] = useState<string | null>(null);

  const handleCopyText = (key: string, text?: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedScriptKey(key);
    setTimeout(() => setCopiedScriptKey(null), 2000);
  };

  // Edit fields
  const [eProductName, setEProductName] = useState("");
  const [eProductLink, setEProductLink] = useState("");
  const [ePlatform, setEPlatform] = useState("tiktok");
  const [eHookScript, setEHookScript] = useState("");
  const [eScriptText, setEScriptText] = useState("");
  const [eCaption, setECaption] = useState("");
  const [eHashtags, setEHashtags] = useState("");
  const [eStoryboard, setEStoryboard] = useState<Scene[]>([]);

  const modalInfographicRef = useRef<HTMLDivElement | null>(null);

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/hook-studio`);
      if (!res.ok) throw new Error("โหลดรายการไม่สำเร็จ");
      const data: Project[] = await res.json();
      setProjects(data);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const startEdit = (p: Project) => {
    setEditProject(p);
    setEProductName(p.product_name || "");
    setEProductLink(p.product_link || "");
    setEPlatform(p.platform || "tiktok");
    setEHookScript(p.hook_script || "");
    setEScriptText(p.script_text || "");
    setECaption(p.caption || "");
    setEHashtags(p.hashtags || "");
    setEStoryboard(
      Array.isArray(p.storyboard) && p.storyboard.length
        ? p.storyboard.map((s) => ({ ...emptyScene(s.shot), ...s }))
        : [emptyScene(1)]
    );
  };

  const handleSaveEdit = async () => {
    if (!editProject) return;
    setSavingEdit(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/hook-studio/${editProject.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productName: eProductName,
          productLink: eProductLink,
          platform: ePlatform,
          hookScript: eHookScript,
          scriptText: eScriptText,
          caption: eCaption,
          hashtags: eHashtags,
          storyboard: eStoryboard,
        }),
      });
      if (!res.ok) throw new Error("บันทึกไม่สำเร็จ");
      setEditProject(null);
      await fetchProjects();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("คุณแน่ใจหรือไม่ว่าต้องการลบ Storyboard นี้?")) return;
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`${API}/api/hook-studio/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("ลบไม่สำเร็จ");
      if (viewProject?.id === id) setViewProject(null);
      if (editProject?.id === id) setEditProject(null);
      await fetchProjects();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyVideoFlow = (p: Project) => {
    const payload = {
      project_id: p.id,
      product_name: p.product_name,
      platform: p.platform,
      product_link: p.product_link,
      target_audience: p.target_audience || "",
      video_length: p.video_length || "45–60s",
      campaign_goal: p.campaign_goal || "",
      hook_script: p.hook_script,
      full_script: p.script_text,
      scenes: (p.storyboard || []).map((s) => ({
        shot: s.shot,
        timecode: s.timecode,
        headline: s.textOverlay,
        scene_description: s.scene,
        camera_movement: s.camera,
        voiceover_thai: s.voiceover,
        supporting_text: s.supportingText || "",
        product_action: s.productAction,
      })),
    };
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedId(p.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleGenerateKlingVideo = async (p: Project) => {
    setKlingGeneratingId(p.id);
    setError(null);
    try {
      const res = await fetch(`${API}/api/hook-studio/${p.id}/kling-video`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้างวิดีโอด้วย Kling ไม่สำเร็จ");
      setKlingClips((prev) => ({ ...prev, [p.id]: data.clips || [] }));
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setKlingGeneratingId(null);
      await fetchProjects();
    }
  };

  const handleDownloadInfographic = async (p: Project) => {
    const node = modalInfographicRef.current;
    if (!node) return;
    setDownloadingId(p.id);
    try {
      const dataUrl = await toPng(node, {
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `storyboard_${(p.product_name || `project_${p.id}`).replace(/\s+/g, "_")}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Download failed:", err);
      alert("ดาวน์โหลดรูปภาพไม่สำเร็จ");
    } finally {
      setDownloadingId(null);
    }
  };

  const updateScene = (i: number, field: keyof Scene, value: string) => {
    setEStoryboard((prev) => prev.map((s, idx) => (idx === i ? { ...s, [field]: value } : s)));
  };

  const addScene = () => {
    setEStoryboard((prev) => [...prev, emptyScene(prev.length + 1)]);
  };

  const removeScene = (i: number) => {
    setEStoryboard((prev) => prev.filter((_, idx) => idx !== i));
  };

  const filteredProjects = projects.filter((p) => {
    const matchesSearch =
      (p.product_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.hook_script || "").toLowerCase().includes(search.toLowerCase());
    const matchesPlatform = platformFilter === "all" || p.platform === platformFilter;
    return matchesSearch && matchesPlatform;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-purple-100 border border-purple-200 text-purple-700">
              <Film className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                คลัง Storyboard (Storyboard Library)
              </h1>
              <p className="text-slate-500 text-xs sm:text-sm mt-0.5">
                รายการ Storyboard และสคริปต์ที่บันทึกไว้ทั้งหมด จัดการ แก้ไข ลบ และส่งต่อเป็น Video Flow
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/dashboard/hook-studio"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> สร้างใหม่ (Hook Studio)
            </Link>
            <button
              onClick={fetchProjects}
              disabled={loading}
              className="bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-medium px-3.5 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} /> รีเฟรช
            </button>
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl p-3">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            {error}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ค้นหาชื่อสินค้า หรือ Hook..."
              className="bg-transparent outline-none text-xs text-slate-900 w-full placeholder:text-slate-400"
            />
            {search && (
              <button onClick={() => setSearch("")} className="text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-500 font-medium">แพลตฟอร์ม:</span>
            <select
              value={platformFilter}
              onChange={(e) => setPlatformFilter(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none"
            >
              <option value="all">ทั้งหมด</option>
              <option value="tiktok">TikTok</option>
              <option value="shopee">Shopee</option>
            </select>
          </div>
        </div>

        {/* Storyboard List Table / Cards */}
        {loading ? (
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl text-center py-20 flex flex-col items-center justify-center gap-2 text-slate-500 text-sm">
            <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            <span>กำลังโหลดข้อมูลจาก Database...</span>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="bg-white border border-slate-200 shadow-sm rounded-2xl text-center py-20 space-y-3">
            <Film className="w-12 h-12 text-slate-300 mx-auto" />
            <h3 className="text-slate-900 font-semibold text-sm">ไม่พบ Storyboard</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              ยังไม่มีรายการที่สร้าง หรือไม่ตรงกับเงื่อนไขการค้นหา คุณสามารถกดสร้างใหม่ได้ที่ Hook Studio
            </p>
            <Link
              href="/dashboard/hook-studio"
              className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm"
            >
              <Plus className="w-4 h-4" /> สร้าง Storyboard แรก
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((p) => {
              const previewImg = (Array.isArray(p.image_urls) && p.image_urls.length > 0)
                ? p.image_urls[0]
                : null;
              const sceneCount = Array.isArray(p.storyboard) ? p.storyboard.length : 0;
              const isFailed = p.status === "failed";
              const isProcessing = p.status === "processing" || p.status === "generating_images";

              return (
                <div
                  key={p.id}
                  className="bg-white border border-slate-200 hover:border-purple-300 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  {/* Thumbnail / Header - Click to open modal */}
                  <div
                    onClick={() => setViewProject(p)}
                    className="cursor-pointer group"
                  >
                    <div className="aspect-video bg-slate-100 relative overflow-hidden flex items-center justify-center border-b border-slate-100">
                      {previewImg ? (
                        <img
                          src={`${API}${previewImg}`}
                          alt={p.product_name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="text-center p-4 text-slate-400">
                          <Film className="w-8 h-8 mx-auto mb-1 opacity-40" />
                          <span className="text-[10px]">ไม่มีรูปภาพ</span>
                        </div>
                      )}
                      <span className="absolute top-2.5 left-2.5 bg-black/70 text-white text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                        {p.platform}
                      </span>
                      <span className="absolute top-2.5 right-2.5">
                        {isFailed ? (
                          <span className="bg-red-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> ล้มเหลว
                          </span>
                        ) : isProcessing ? (
                          <span className="bg-amber-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1 animate-pulse">
                            <Loader2 className="w-3 h-3 animate-spin" /> กำลังประมวลผล
                          </span>
                        ) : (
                          <span className="bg-emerald-500/90 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> พร้อมใช้งาน
                          </span>
                        )}
                      </span>
                    </div>

                    {/* Card Content */}
                    <div className="p-4 space-y-3">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-1 group-hover:text-purple-700 transition-colors">
                          {p.product_name || "สินค้าไม่มีชื่อ"}
                        </h3>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {new Date(p.created_at).toLocaleDateString("th-TH", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>

                      {p.hook_script && (
                        <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200">
                          <span className="text-[10px] font-bold text-amber-700 block uppercase mb-0.5 flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Hook
                          </span>
                          <p className="text-xs text-slate-800 line-clamp-2 italic font-medium">
                            &quot;{p.hook_script}&quot;
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                        <span>{sceneCount} ช็อต Storyboard</span>
                        <span>{p.video_length || "45–60s"}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="p-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-1.5">
                    <button
                      onClick={() => setViewProject(p)}
                      className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                      title="ดูสคริปต์ & Infographic"
                    >
                      <Eye className="w-3.5 h-3.5 text-purple-600" /> ดู Infographic
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleGenerateKlingVideo(p)}
                        disabled={klingGeneratingId === p.id}
                        className="bg-white hover:bg-emerald-50 text-emerald-700 border border-slate-200 text-xs p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        title="สร้างวิดีโอด้วย Kling AI"
                      >
                        {klingGeneratingId === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Video className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => handleCopyVideoFlow(p)}
                        className="bg-white hover:bg-indigo-50 text-indigo-700 border border-slate-200 text-xs p-1.5 rounded-lg transition-colors cursor-pointer"
                        title="คัดลอก Video Flow JSON"
                      >
                        {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Video className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        onClick={() => startEdit(p)}
                        className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs p-1.5 rounded-lg transition-colors cursor-pointer"
                        title="แก้ไข"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-indigo-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deletingId === p.id}
                        className="bg-white hover:bg-red-50 text-red-600 border border-slate-200 text-xs p-1.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                        title="ลบ"
                      >
                        {deletingId === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                  {klingClips[p.id]?.length ? (
                    <div className="px-3 pb-3 bg-slate-50 flex flex-wrap gap-1.5">
                      {klingClips[p.id].map((clip) => (
                        <a
                          key={clip.shot}
                          href={`${API}${clip.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-1 rounded-md"
                        >
                          Kling ช็อต {clip.shot}
                        </a>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}

        {/* View Modal (Split Layout: ฝั่งซ้าย Script, ฝั่งขวา Infographic) */}
        {viewProject && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-y-auto animate-modal-backdrop">
            <div className="bg-white border border-slate-200 rounded-3xl max-w-7xl w-full max-h-[94vh] overflow-hidden flex flex-col shadow-2xl relative text-slate-900 animate-modal-content">
              
              {/* Modal Top Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-slate-200 bg-slate-50/90">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 border border-purple-200 text-purple-700 flex items-center justify-center shadow-xs">
                    <Film className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-1">
                        {viewProject.product_name || "สินค้าไม่มีชื่อ"}
                      </h2>
                      <span className="bg-purple-100 text-purple-700 border border-purple-200 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                        {viewProject.platform}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <span className="font-medium">{viewProject.video_length || "45–60s"}</span>
                      <span>•</span>
                      <span>{viewProject.storyboard?.length || 9} ช็อต Storyboard</span>
                      <span>•</span>
                      <span>
                        {new Date(viewProject.created_at).toLocaleDateString("th-TH", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {viewProject.product_link && (
                    <a
                      href={viewProject.product_link}
                      target="_blank"
                      rel="noreferrer"
                      className="bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold px-3 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500" /> ลิงก์สินค้า
                    </a>
                  )}
                  <button
                    onClick={() => handleDownloadInfographic(viewProject)}
                    disabled={downloadingId === viewProject.id}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {downloadingId === viewProject.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Download className="w-3.5 h-3.5" />
                    )}
                    ดาวน์โหลดรูป HD
                  </button>
                  <button
                    onClick={() => setViewProject(null)}
                    className="text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 p-2 rounded-xl transition-colors cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Modal Body: 2-Column Split (Left: Script, Right: Infographic) */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start bg-slate-50/50">
                
                {/* ฝั่งซ้าย: ข้อมูล Script & Details (col-span-5) */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-indigo-600" /> ข้อมูลสคริปต์ & สตอรีบอร์ด
                    </span>
                    <button
                      onClick={() => handleCopyVideoFlow(viewProject)}
                      className="text-[11px] text-indigo-600 hover:text-indigo-700 font-semibold bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      {copiedId === viewProject.id ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                      คัดลอก Video Flow JSON
                    </button>
                  </div>

                  {/* Hook Script */}
                  <div className="bg-gradient-to-br from-amber-50 via-orange-50/40 to-amber-50/20 border border-amber-200 rounded-2xl p-4 shadow-xs space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-amber-800 uppercase flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Hook Script (0–3 วินาทีแรก)
                      </span>
                      <button
                        onClick={() => handleCopyText("hook", viewProject.hook_script)}
                        className="text-[11px] text-amber-800 bg-white hover:bg-amber-100/80 border border-amber-300 font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer shadow-2xs"
                      >
                        {copiedScriptKey === "hook" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                        {copiedScriptKey === "hook" ? "คัดลอกแล้ว" : "คัดลอก"}
                      </button>
                    </div>
                    <p className="text-sm text-slate-900 font-medium leading-relaxed italic bg-white/70 p-2.5 rounded-xl border border-amber-100">
                      &quot;{viewProject.hook_script || "ไม่มี Hook Script"}&quot;
                    </p>
                  </div>

                  {/* Full Voiceover Script */}
                  {viewProject.script_text && (
                    <div className="bg-white border border-indigo-100 rounded-2xl p-4 shadow-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-indigo-900 uppercase flex items-center gap-1.5">
                          <MessageSquare className="w-3.5 h-3.5 text-indigo-600" /> สคริปต์เสียงบรรยายเต็ม (Full Script)
                        </span>
                        <button
                          onClick={() => handleCopyText("full_script", viewProject.script_text)}
                          className="text-[11px] text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 font-semibold px-2 py-0.5 rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          {copiedScriptKey === "full_script" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                          {copiedScriptKey === "full_script" ? "คัดลอกแล้ว" : "คัดลอก"}
                        </button>
                      </div>
                      <div className="bg-slate-50 rounded-xl p-3.5 text-xs text-slate-800 leading-relaxed max-h-36 overflow-y-auto whitespace-pre-line border border-slate-200">
                        {viewProject.script_text}
                      </div>
                    </div>
                  )}

                  {/* Scene-by-Scene Script Breakdown */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
                    <span className="text-xs font-bold text-purple-900 uppercase flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-purple-600" /> สคริปต์แยกตามฉาก ({viewProject.storyboard?.length || 9} ช็อต)
                    </span>

                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                      {(viewProject.storyboard || []).map((s, idx) => (
                        <div
                          key={idx}
                          className="bg-slate-50/70 border border-slate-200 hover:border-purple-300 rounded-xl p-3 space-y-2 transition-all hover:bg-white shadow-2xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold text-purple-700 bg-purple-100 border border-purple-200 px-2 py-0.5 rounded-md">
                              ช็อต {s.shot || idx + 1} • {s.timecode || `${idx * 5}–${(idx + 1) * 5}s`}
                            </span>
                            {s.voiceover && (
                              <button
                                onClick={() => handleCopyText(`scene_${idx}`, s.voiceover)}
                                className="text-[10px] text-slate-500 hover:text-purple-700 flex items-center gap-1 cursor-pointer font-medium"
                              >
                                {copiedScriptKey === `scene_${idx}` ? (
                                  <Check className="w-2.5 h-2.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-2.5 h-2.5" />
                                )}
                                {copiedScriptKey === `scene_${idx}` ? "คัดลอกแล้ว" : "คัดลอกเสียง"}
                              </button>
                            )}
                          </div>

                          {s.textOverlay && (
                            <p className="text-xs font-bold text-slate-900">
                              📌 {s.textOverlay}
                            </p>
                          )}

                          {s.voiceover && (
                            <div className="bg-amber-50/70 border border-amber-200/80 rounded-lg p-2.5">
                              <span className="text-[10px] font-bold text-amber-800 uppercase block mb-0.5">
                                เสียงบรรยาย (Voiceover):
                              </span>
                              <p className="text-xs text-slate-800 italic leading-relaxed">
                                &quot;{s.voiceover}&quot;
                              </p>
                            </div>
                          )}

                          {(s.scene || s.camera || s.productAction) && (
                            <div className="text-[11px] text-slate-600 space-y-0.5 pt-1 border-t border-slate-200/60">
                              {s.scene && <p>🎬 ฉาก: {s.scene}</p>}
                              {s.camera && <p>🎥 มุมกล้อง: {s.camera}</p>}
                              {s.productAction && <p>✨ แอคชั่น: {s.productAction}</p>}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Caption & Hashtags */}
                  {(viewProject.caption || viewProject.hashtags) && (
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-xs">
                      {viewProject.caption && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                              <Share2 className="w-3 h-3 text-rose-500" /> แคปชั่นโพสต์ (Caption)
                            </span>
                            <button
                              onClick={() => handleCopyText("caption", viewProject.caption)}
                              className="text-[10px] text-slate-500 hover:text-slate-700 font-medium flex items-center gap-1 cursor-pointer"
                            >
                              {copiedScriptKey === "caption" ? <Check className="w-2.5 h-2.5 text-emerald-600" /> : <Copy className="w-2.5 h-2.5" />}
                              คัดลอก
                            </button>
                          </div>
                          <p className="text-xs text-slate-800 bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                            {viewProject.caption}
                          </p>
                        </div>
                      )}

                      {viewProject.hashtags && (
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                              <Hash className="w-3 h-3 text-sky-500" /> แฮชแท็ก (Hashtags)
                            </span>
                            <button
                              onClick={() => handleCopyText("hashtags", viewProject.hashtags)}
                              className="text-[10px] text-slate-500 hover:text-slate-700 font-medium flex items-center gap-1 cursor-pointer"
                            >
                              {copiedScriptKey === "hashtags" ? <Check className="w-2.5 h-2.5 text-emerald-600" /> : <Copy className="w-2.5 h-2.5" />}
                              คัดลอก
                            </button>
                          </div>
                          <p className="text-xs text-indigo-700 font-medium bg-indigo-50/40 p-2.5 rounded-xl border border-indigo-100">
                            {viewProject.hashtags}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Campaign Target & Goals Info */}
                  <div className="bg-white border border-slate-200 rounded-2xl p-4 text-xs space-y-2 text-slate-600 shadow-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-500 text-[11px]">กลุ่มเป้าหมาย:</span>
                      <span className="text-right text-slate-800 font-medium">{viewProject.target_audience || "Men & Women, 18-45, Fashion & Lifestyle"}</span>
                    </div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-semibold text-slate-500 text-[11px]">เป้าหมายวิดีโอ:</span>
                      <span className="text-right text-slate-800 font-medium">{viewProject.campaign_goal || "Highlight maximum comfort and style to drive purchases."}</span>
                    </div>
                  </div>
                </div>

                {/* ฝั่งขวา: ภาพ Storyboard Infographic (col-span-7) */}
                <div className="lg:col-span-7 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
                      <Camera className="w-4 h-4 text-emerald-600" /> ภาพ Storyboard Infographic (3x3)
                    </span>
                    <button
                      onClick={() => handleDownloadInfographic(viewProject)}
                      disabled={downloadingId === viewProject.id}
                      className="text-[11px] text-emerald-700 hover:text-emerald-800 font-semibold bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {downloadingId === viewProject.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Download className="w-3 h-3" />
                      )}
                      ดาวน์โหลดภาพ HD
                    </button>
                  </div>

                  {/* RENDER INFOGRAPHIC CONTAINER FOR DOWNLOAD */}
                  <div
                    ref={modalInfographicRef}
                    className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-md text-slate-900 font-sans"
                  >
                    {/* Header */}
                    <div className="border-b-2 border-slate-900 pb-3 mb-4">
                      <h2 className="text-xl sm:text-2xl font-black uppercase tracking-tight text-slate-900">
                        STORYBOARD
                      </h2>
                      <p className="text-xs font-bold text-slate-600 mb-3">
                        Product Advertising Campaign — {viewProject.product_name || "Product"}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                        <div className="border-l-2 border-slate-300 pl-2.5">
                          <span className="font-bold text-slate-900 uppercase block text-[9px]">TARGET AUDIENCE:</span>
                          <span className="text-slate-700 line-clamp-2">{viewProject.target_audience || "Men & Women, 18-45"}</span>
                        </div>
                        <div className="border-l-2 border-slate-300 pl-2.5">
                          <span className="font-bold text-slate-900 uppercase block text-[9px]">VIDEO LENGTH:</span>
                          <span className="text-slate-700">{viewProject.video_length || "45–60 seconds"}</span>
                        </div>
                        <div className="border-l-2 border-slate-300 pl-2.5">
                          <span className="font-bold text-slate-900 uppercase block text-[9px]">CAMPAIGN GOAL:</span>
                          <span className="text-slate-700 line-clamp-2">{viewProject.campaign_goal || "Highlight maximum comfort and style."}</span>
                        </div>
                      </div>
                    </div>

                    {/* 3x3 Scenes Grid */}
                    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                      {(Array.isArray(viewProject.storyboard) && viewProject.storyboard.length > 0
                        ? viewProject.storyboard.slice(0, 9)
                        : Array.from({ length: 9 }).map((_, idx) => emptyScene(idx + 1))
                      ).map((s, idx) => {
                        const sceneNames = [
                          "HOOK",
                          "PRODUCT INTRO",
                          "KEY FEATURE",
                          "QUALITY / MATERIAL",
                          "MAIN BENEFIT",
                          "USE CASES",
                          "PRACTICAL DETAIL",
                          "OPTIONS / STYLES",
                          "FINAL CTA",
                        ];
                        const sceneName = sceneNames[idx] || `SCENE ${idx + 1}`;
                        const imgUrl = (Array.isArray(viewProject.image_urls) && viewProject.image_urls.length > 0)
                          ? viewProject.image_urls[idx % viewProject.image_urls.length]
                          : null;

                        return (
                          <div key={idx} className="flex flex-col border border-slate-200 rounded-xl overflow-hidden bg-slate-50/60 text-slate-900">
                            <div className="px-2 py-1 border-b border-slate-200 bg-white flex items-center justify-between">
                              <span className="text-[9px] font-black uppercase text-slate-900 tracking-wide truncate pr-1">
                                SCENE {idx + 1}: {sceneName}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 whitespace-nowrap">
                                {s.timecode || `${idx * 5}–${(idx + 1) * 5}s`}
                              </span>
                            </div>

                            <div className="aspect-[4/3] bg-slate-200 relative overflow-hidden flex items-center justify-center">
                              {imgUrl ? (
                                <img
                                  src={`${API}${imgUrl}`}
                                  alt={`Scene ${idx + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-center p-2 text-slate-400">
                                  <Camera className="w-5 h-5 mx-auto mb-0.5 opacity-50" />
                                  <span className="text-[9px]">Product Shot</span>
                                </div>
                              )}
                              {s.camera && (
                                <span className="absolute bottom-1 left-1 bg-black/75 text-white text-[8px] px-1 py-0.5 rounded font-mono truncate max-w-[90%]">
                                  {s.camera}
                                </span>
                              )}
                            </div>

                            <div className="p-2 bg-white flex-1 flex flex-col justify-between space-y-1.5 text-left">
                              <div>
                                <h4 className="text-[10px] font-black uppercase text-slate-900 tracking-tight leading-snug line-clamp-2">
                                  {s.textOverlay || s.voiceover || `SCENE ${idx + 1}`}
                                </h4>
                                <p className="text-[9px] text-slate-600 mt-0.5 leading-relaxed line-clamp-2">
                                  {s.supportingText || s.scene || s.productAction || "-"}
                                </p>
                              </div>

                              {s.voiceover && (
                                <div className="pt-1 border-t border-slate-100">
                                  <span className="text-[8px] font-bold text-amber-700 uppercase block">VOICEOVER:</span>
                                  <p className="text-[9px] text-slate-800 italic line-clamp-2">
                                    &quot;{s.voiceover}&quot;
                                  </p>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* Edit Modal */}
        {editProject && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5 shadow-2xl relative">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-indigo-600" />
                  แก้ไข Storyboard #{editProject.id}
                </h3>
                <button
                  onClick={() => setEditProject(null)}
                  className="text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-500 mb-1 block">ชื่อสินค้า</span>
                  <input
                    value={eProductName}
                    onChange={(e) => setEProductName(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-500 mb-1 block">แพลตฟอร์ม</span>
                  <select
                    value={ePlatform}
                    onChange={(e) => setEPlatform(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                  >
                    <option value="tiktok">TikTok Shop</option>
                    <option value="shopee">Shopee</option>
                  </select>
                </label>
              </div>

              <div>
                <span className="text-xs font-semibold text-amber-600 mb-1.5 block flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Hook Script 2-3 วินาที
                </span>
                <textarea
                  rows={2}
                  value={eHookScript}
                  onChange={(e) => setEHookScript(e.target.value)}
                  className="w-full bg-white border border-amber-300 text-slate-900 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                />
              </div>

              <div>
                <span className="text-xs font-semibold text-indigo-600 mb-1.5 block">สคริปต์เต็ม</span>
                <textarea
                  rows={4}
                  value={eScriptText}
                  onChange={(e) => setEScriptText(e.target.value)}
                  className="w-full bg-white border border-slate-300 text-slate-900 rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              {/* Storyboard shots editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-purple-600 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5" /> ช็อต Storyboard ({eStoryboard.length} ช็อต)
                  </span>
                  <button
                    onClick={addScene}
                    className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg font-medium transition-colors"
                  >
                    + เพิ่มช็อต
                  </button>
                </div>
                <div className="space-y-3 max-h-60 overflow-y-auto p-1">
                  {eStoryboard.map((s, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-3 space-y-2 bg-slate-50">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-slate-500">ช็อตที่ {i + 1}</span>
                        <button
                          onClick={() => removeScene(i)}
                          className="text-slate-400 hover:text-red-600"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <input
                          value={s.timecode}
                          onChange={(e) => updateScene(i, "timecode", e.target.value)}
                          placeholder="เวลา เช่น 0–3s"
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        <input
                          value={s.camera}
                          onChange={(e) => updateScene(i, "camera", e.target.value)}
                          placeholder="มุมกล้อง"
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs"
                        />
                        <textarea
                          value={s.scene}
                          onChange={(e) => updateScene(i, "scene", e.target.value)}
                          placeholder="คำอธิบายภาพ/ฉาก"
                          rows={2}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs sm:col-span-2"
                        />
                        <input
                          value={s.voiceover}
                          onChange={(e) => updateScene(i, "voiceover", e.target.value)}
                          placeholder="เสียงพากย์"
                          className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs sm:col-span-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => setEditProject(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={savingEdit}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-md flex items-center gap-1.5"
                >
                  {savingEdit ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  บันทึกการแก้ไข
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
