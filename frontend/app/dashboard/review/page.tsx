"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Film,
  Sparkles,
  Play,
  Pause,
  Trash2,
  CheckCircle2,
  ArrowRight,
  Download,
  Copy,
  Layers,
  Send,
  Clock,
  ExternalLink,
  Edit3,
  RefreshCw,
  Check,
  Video,
  X,
  Volume2,
} from "lucide-react";

const API = "http://localhost:4000";

type VideoItem = {
  id: number;
  product_id: number;
  status: string; // 'draft_script', 'generating', 'in_library', 'approved', 'posted'
  file_path: string | null;
  script_text: string | null;
  veo_prompt: string | null;
  caption: string | null;
  hashtags: string | null;
  thumbnail_url: string | null;
  product_name: string;
  platform: string;
  price: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
};

function StudioContent() {
  const searchParams = useSearchParams();
  const initialStep = searchParams.get("step") || "library";
  const initialVideoId = searchParams.get("videoId");

  // Studio Tab State: 'script' | 'library' | 'prepost'
  const [activeTab, setActiveTab] = useState<string>(
    initialStep === "script" ? "script" : initialStep === "prepost" ? "prepost" : "library"
  );

  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [modalVideo, setModalVideo] = useState<VideoItem | null>(null);

  // Script Editing State (Step 2)
  const [editPrompt, setEditPrompt] = useState("");
  const [editScript, setEditScript] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editHashtags, setEditHashtags] = useState("");
  const [approvingVeo, setApprovingVeo] = useState(false);

  // Pre-Post State (Step 6 & 7)
  const [postingVideo, setPostingVideo] = useState(false);
  const [copiedCaption, setCopiedCaption] = useState(false);

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API}/api/videos`);
      if (!res.ok) throw new Error("Failed to fetch video library");
      const list: VideoItem[] = await res.json();
      setVideos(list);

      // Auto-select video if videoId in query
      if (initialVideoId) {
        const found = list.find((v) => v.id === parseInt(initialVideoId));
        if (found) {
          setSelectedVideo(found);
          setEditPrompt(found.veo_prompt || "");
          setEditScript(found.script_text || "");
          setEditCaption(found.caption || "");
          setEditHashtags(found.hashtags || "");
        }
      } else if (list.length > 0 && !selectedVideo) {
        setSelectedVideo(list[0]);
        setEditPrompt(list[0].veo_prompt || "");
        setEditScript(list[0].script_text || "");
        setEditCaption(list[0].caption || "");
        setEditHashtags(list[0].hashtags || "");
      }
    } catch (err: any) {
      console.error(err.message);
    } finally {
      setLoading(false);
    }
  }, [initialVideoId]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  // Select video item
  const handleSelectVideo = (v: VideoItem, tabTarget?: string) => {
    setSelectedVideo(v);
    setEditPrompt(v.veo_prompt || "");
    setEditScript(v.script_text || "");
    setEditCaption(v.caption || "");
    setEditHashtags(v.hashtags || "");
    if (tabTarget) setActiveTab(tabTarget);
  };

  // Step 2: Save Script Draft
  const handleSaveScript = async () => {
    if (!selectedVideo) return;
    try {
      const res = await fetch(`${API}/api/videos/${selectedVideo.id}/script`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          veoPrompt: editPrompt,
          scriptText: editScript,
          caption: editCaption,
          hashtags: editHashtags,
        }),
      });
      if (res.ok) {
        alert("Script & Prompt changes saved!");
        await fetchVideos();
      }
    } catch (err: any) {
      alert("Save error: " + err.message);
    }
  };

  // Step 3: Approve to Google Veo 3.1
  const handleApproveToVeo = async () => {
    if (!selectedVideo) return;
    setApprovingVeo(true);
    try {
      // First save any prompt edits
      await fetch(`${API}/api/videos/${selectedVideo.id}/script`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          veoPrompt: editPrompt,
          scriptText: editScript,
          caption: editCaption,
          hashtags: editHashtags,
        }),
      });

      // Call Veo 3.1 generation
      const res = await fetch(`${API}/api/videos/${selectedVideo.id}/approve-to-veo`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Veo generation failed");

      alert(`Google Veo 3.1 video created successfully and added to Video Library!`);
      await fetchVideos();
      setActiveTab("library");
    } catch (err: any) {
      alert("Veo Generation Error: " + err.message);
    } finally {
      setApprovingVeo(false);
    }
  };

  // Step 5: Delete Video
  const handleDeleteVideo = async (id: number) => {
    if (!confirm("Are you sure you want to delete this video from the library?")) return;
    try {
      await fetch(`${API}/api/videos/${id}`, { method: "DELETE" });
      await fetchVideos();
      if (selectedVideo?.id === id) {
        setSelectedVideo(null);
      }
    } catch (err: any) {
      alert("Delete Error: " + err.message);
    }
  };

  // Step 7: Final Post Approval
  const handleApprovePost = async () => {
    if (!selectedVideo) return;
    setPostingVideo(true);
    try {
      // Update caption if edited
      await fetch(`${API}/api/videos/${selectedVideo.id}/caption`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: editCaption, hashtags: editHashtags }),
      });

      const res = await fetch(`${API}/api/videos/${selectedVideo.id}/approve-post`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Post approval failed");

      alert("Video approved and posted successfully! Analytics tracking activated.");
      await fetchVideos();
      setActiveTab("library");
    } catch (err: any) {
      alert("Post Error: " + err.message);
    } finally {
      setPostingVideo(false);
    }
  };

  const handleCopyCaption = () => {
    const fullText = `${editCaption}\n\n${editHashtags}`;
    navigator.clipboard.writeText(fullText);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  // Video URL helper
  const getVideoSrc = (v?: VideoItem | null) => {
    if (!v) return null;
    return `${API}/storage/videos/${v.id}.mp4`;
  };

  const libraryVideos = videos.filter((v) => ["in_library", "approved", "posted"].includes(v.status));
  const draftVideos = videos.filter((v) => v.status === "draft_script");

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <Video className="w-6 h-6" />
              </span>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                AI Video Production Studio (Google Veo 3.1)
              </h1>
            </div>
            <p className="text-gray-400 text-sm mt-1">
              ระบบสร้างวิดีโอ 7 ขั้นตอน: AI Draft Prompt ➔ ตรวจแก้สคริปต์ ➔ ส่ง Veo Gen ➔ คลังวิดีโอ ➔ ตรวจ Caption ➔ Approve Post
            </p>
          </div>

          <button
            onClick={fetchVideos}
            disabled={loading}
            className="bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* 7-Step Workflow Navigation Tabs */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-white/[0.02] p-2 rounded-2xl border border-white/5">
          {/* Tab 1: Script & Prompt Review */}
          <button
            onClick={() => setActiveTab("script")}
            className={`p-4 rounded-xl text-left transition-all relative overflow-hidden flex items-start gap-3.5 ${
              activeTab === "script"
                ? "bg-gradient-to-br from-indigo-950/80 to-purple-950/80 border border-indigo-500/40 shadow-lg"
                : "bg-white/[0.02] hover:bg-white/5 border border-transparent"
            }`}
          >
            <span className="p-2.5 rounded-lg bg-indigo-500/20 text-indigo-400 font-bold text-sm">
              Step 1-2
            </span>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Script &amp; Veo Prompt Review
                {draftVideos.length > 0 && (
                  <span className="text-[10px] bg-indigo-500 text-white px-2 py-0.5 rounded-full">
                    {draftVideos.length} drafts
                  </span>
                )}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                ตรวจสอบ/แก้ไขสคริปต์และ Prompt ก่อนส่งให้ Google Veo 3.1
              </p>
            </div>
          </button>

          {/* Tab 2: Video Library & Inventory */}
          <button
            onClick={() => setActiveTab("library")}
            className={`p-4 rounded-xl text-left transition-all relative overflow-hidden flex items-start gap-3.5 ${
              activeTab === "library"
                ? "bg-gradient-to-br from-purple-950/80 to-pink-950/80 border border-purple-500/40 shadow-lg"
                : "bg-white/[0.02] hover:bg-white/5 border border-transparent"
            }`}
          >
            <span className="p-2.5 rounded-lg bg-purple-500/20 text-purple-400 font-bold text-sm">
              Step 4-5
            </span>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Video Library (คลังคลิป)
                <span className="text-[10px] bg-purple-500/30 text-purple-300 px-2 py-0.5 rounded-full">
                  {libraryVideos.length} videos
                </span>
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                คลังคลิปที่ Veo เจนเสร็จแล้ว เปิดดูพรีวิว, ลบ, หรือเตรียมโพสต์
              </p>
            </div>
          </button>

          {/* Tab 3: Pre-Post & Caption Approval */}
          <button
            onClick={() => setActiveTab("prepost")}
            className={`p-4 rounded-xl text-left transition-all relative overflow-hidden flex items-start gap-3.5 ${
              activeTab === "prepost"
                ? "bg-gradient-to-br from-emerald-950/80 to-teal-950/80 border border-emerald-500/40 shadow-lg"
                : "bg-white/[0.02] hover:bg-white/5 border border-transparent"
            }`}
          >
            <span className="p-2.5 rounded-lg bg-emerald-500/20 text-emerald-400 font-bold text-sm">
              Step 6-7
            </span>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                Pre-Post &amp; Caption Review
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">
                ตรวจเช็คแคปชั่น, แท็กตะกร้า และกด Approve โพสต์ / ดาวน์โหลด MP4
              </p>
            </div>
          </button>
        </div>

        {/* TAB 1: SCRIPT & VEO PROMPT REVIEW (Step 2 -> Step 3) */}
        {activeTab === "script" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column: Draft Queue */}
            <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-bold text-white">Pending Script Drafts</h3>
                <span className="text-xs text-gray-400">{draftVideos.length} items</span>
              </div>

              {draftVideos.length === 0 ? (
                <div className="text-center py-12 text-gray-500 text-xs space-y-2">
                  <p>ยังไม่มี Draft สคริปต์ที่รอตรวจ</p>
                  <p className="text-indigo-400">
                    ไปที่หน้า <strong>Rankings</strong> แล้วกด &quot;Draft Veo Video&quot; เพื่อเริ่มต้น
                  </p>
                </div>
              ) : (
                <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
                  {draftVideos.map((v) => (
                    <div
                      key={v.id}
                      onClick={() => handleSelectVideo(v)}
                      className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                        selectedVideo?.id === v.id
                          ? "bg-indigo-600/20 border-indigo-500/60 shadow"
                          : "bg-white/[0.02] border-white/5 hover:border-white/15"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-xs font-bold text-white line-clamp-1">
                            {v.product_name}
                          </h4>
                          <span className="text-[10px] text-gray-400 mt-0.5 block capitalize">
                            Platform: {v.platform} • ฿{v.price || "299"}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded-full">
                          Draft
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Column: Prompt & Script Editor (Step 2) */}
            <div className="lg:col-span-2 bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 space-y-5">
              {selectedVideo ? (
                <>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs bg-indigo-500/20 text-indigo-300 px-2.5 py-0.5 rounded-full border border-indigo-500/30 font-medium">
                          Step 2: Script &amp; Prompt Review
                        </span>
                        <h2 className="text-lg font-bold text-white">{selectedVideo.product_name}</h2>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        ตรวจสอบและแก้ไขข้อความ Prompt ภาษาอังกฤษสำหรับส่งให้ Google Veo 3.1 และสคริปต์ภาษาไทย
                      </p>
                    </div>
                  </div>

                  {/* Veo Prompt Field */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-indigo-300 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        Google Veo 3.1 Visual Prompt (Prompt สำหรับสร้างภาพวิดีโอ 9:16)
                      </label>
                      <span className="text-[11px] text-gray-500 font-mono">English Commercial Prompt</span>
                    </div>
                    <textarea
                      rows={3}
                      value={editPrompt}
                      onChange={(e) => setEditPrompt(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 text-white rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/50 font-mono"
                    />
                  </div>

                  {/* Voiceover Script Field */}
                  <div>
                    <label className="block text-xs font-semibold text-purple-300 mb-1.5">
                      Voiceover / Subtitle Script (สคริปต์คำพูด 3 ช่วง: Hook 0-3s, Feature 4-15s, CTA 16-25s)
                    </label>
                    <textarea
                      rows={4}
                      value={editScript}
                      onChange={(e) => setEditScript(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 text-white rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500/50 leading-relaxed font-sans"
                    />
                  </div>

                  {/* Caption & Hashtags preview */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-1">Post Caption</label>
                      <input
                        type="text"
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-1">Hashtags</label>
                      <input
                        type="text"
                        value={editHashtags}
                        onChange={(e) => setEditHashtags(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 text-white rounded-lg px-3 py-2 text-xs focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handleSaveScript}
                      className="w-full sm:w-auto bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 text-xs font-medium px-4 py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Save Changes
                    </button>

                    <button
                      type="button"
                      onClick={handleApproveToVeo}
                      disabled={approvingVeo}
                      className="w-full sm:w-auto bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 disabled:opacity-50 text-white text-xs font-semibold px-6 py-2.5 rounded-lg transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                      <Sparkles className={`w-4 h-4 ${approvingVeo ? "animate-spin" : ""}`} />
                      {approvingVeo ? "Rendering Video with Google Veo 3.1..." : "🚀 Approve & Generate with Google Veo 3.1"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-24 text-gray-500">
                  เลือกสินค้าทางด้านซ้ายเพื่อตรวจและแก้ไขสคริปต์
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: VIDEO LIBRARY & INVENTORY (Step 4 & Step 5) */}
        {activeTab === "library" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Film className="w-5 h-5 text-purple-400" />
                  Video Library &amp; Inventory (คลังวิดีโอทั้งหมด)
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  วิดีโอที่เรนเดอร์เสร็จแล้ว สามารถเปิดดูพรีวิว, ลบคลิปที่ไม่ต้องการ, หรือส่งต่อไปตรวจสอบก่อนโพสต์ได้
                </p>
              </div>
            </div>

            {libraryVideos.length === 0 ? (
              <div className="bg-white/[0.02] border border-white/5 rounded-2xl text-center py-24 space-y-3">
                <Film className="w-12 h-12 text-gray-600 mx-auto" />
                <h3 className="text-white font-semibold">ยังไม่มีวิดีโอในคลัง</h3>
                <p className="text-xs text-gray-500">
                  เลือกสินค้าในหน้า Rankings และกด &quot;Draft Veo Video&quot; เพื่อสร้างคลิปใหม่
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {libraryVideos.map((v) => {
                  const isPosted = v.status === "posted";

                  return (
                    <div
                      key={v.id}
                      className="group bg-white/[0.03] backdrop-blur border border-white/10 hover:border-purple-500/40 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 shadow-xl"
                    >
                      {/* Video Container (9:16 Vertical) with Live Video Tag */}
                      <div className="relative aspect-[9/16] bg-black overflow-hidden flex items-center justify-center">
                        <video
                          src={`${API}/storage/videos/${v.id}.mp4`}
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                          muted
                          playsInline
                          loop
                          onMouseOver={(e) => (e.currentTarget as HTMLVideoElement).play().catch(() => {})}
                          onMouseOut={(e) => (e.currentTarget as HTMLVideoElement).pause()}
                        />

                        {/* Top Badges */}
                        <div className="absolute top-3 left-3 pointer-events-none">
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                              isPosted
                                ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                                : "bg-purple-500/20 text-purple-400 border-purple-500/30"
                            }`}
                          >
                            {isPosted ? "Posted" : "Ready in Library"}
                          </span>
                        </div>

                        {/* Play Button Overlay -> Opens Modal Preview */}
                        <button
                          onClick={() => setModalVideo(v)}
                          className="absolute w-12 h-12 rounded-full bg-purple-600/90 hover:bg-purple-500 text-white flex items-center justify-center shadow-lg transition-transform transform group-hover:scale-110 cursor-pointer"
                          title="Open Video Player"
                        >
                          <Play className="w-5 h-5 fill-current ml-0.5" />
                        </button>
                      </div>

                      {/* Card Bottom Details */}
                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <h3 className="text-white font-bold text-xs line-clamp-1">
                            {v.product_name}
                          </h3>
                          <p className="text-[11px] text-gray-400 line-clamp-2 mt-1">
                            {v.caption || "คลิปวิดีโอโปรโมทสินค้า TikTok Shop"}
                          </p>
                        </div>

                        <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                          <button
                            onClick={() => handleSelectVideo(v, "prepost")}
                            className="text-xs text-purple-400 hover:text-purple-300 font-semibold flex items-center gap-1 cursor-pointer"
                          >
                            Review &amp; Post <ArrowRight className="w-3 h-3" />
                          </button>

                          <button
                            onClick={() => handleDeleteVideo(v.id)}
                            className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg transition-colors cursor-pointer"
                            title="Delete video"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PRE-POST & CAPTION APPROVAL (Step 6 & Step 7) */}
        {activeTab === "prepost" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: 9:16 Real Video Player inside TikTok Simulator */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center bg-black/60 border border-white/10 rounded-2xl p-6">
              <div className="w-full max-w-[320px] aspect-[9/16] bg-black rounded-2xl overflow-hidden border-2 border-white/15 shadow-2xl relative flex flex-col justify-between">
                {/* Real HTML5 Video Player */}
                {selectedVideo ? (
                  <video
                    src={`${API}/storage/videos/${selectedVideo.id}.mp4`}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full text-gray-500">
                    <Film className="w-12 h-12 mb-2" />
                    <span>No video selected</span>
                  </div>
                )}

                {/* TikTok Header Overlay */}
                <div className="flex items-center justify-between text-xs text-white p-4 z-10 pointer-events-none bg-gradient-to-b from-black/60 to-transparent">
                  <span className="font-semibold text-[11px] opacity-90">Following | For You</span>
                  <span className="bg-black/60 px-2 py-0.5 rounded text-[10px] font-mono">9:16</span>
                </div>

                {/* TikTok Bottom UI Overlay */}
                <div className="space-y-1.5 p-4 z-10 pointer-events-none bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                  <div className="flex items-center gap-1.5 bg-yellow-500 text-black px-2.5 py-1 rounded-md text-[11px] font-bold w-fit shadow-md">
                    <span>🛒</span> {selectedVideo?.product_name || "สั่งซื้อในตะกร้าเหลือง"}
                  </div>
                  <p className="text-white text-xs font-semibold line-clamp-2 leading-tight drop-shadow">
                    {editCaption}
                  </p>
                  <p className="text-yellow-300 text-[10px] line-clamp-1 drop-shadow">{editHashtags}</p>
                </div>
              </div>
            </div>

            {/* Right: Caption Studio & Final Approve (Step 6 & 7) */}
            <div className="lg:col-span-7 bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-6 space-y-5">
              <div className="border-b border-white/10 pb-4">
                <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-500/30 font-medium">
                  Step 6 &amp; 7: Pre-Post &amp; Final Approval
                </span>
                <h2 className="text-xl font-bold text-white mt-1.5">
                  {selectedVideo?.product_name || "Select a video from Library"}
                </h2>
                <p className="text-xs text-gray-400 mt-0.5">
                  ตรวจสอบความถูกต้องของแคปชั่นและแฮชแท็ก จากนั้นกดดาวน์โหลดไฟล์ MP4 หรือกด Approve เพื่อโพสต์
                </p>
              </div>

              {selectedVideo ? (
                <div className="space-y-4">
                  {/* Viral Caption Input */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      Viral Post Caption (แคปชั่นดึงดูดคนดู)
                    </label>
                    <textarea
                      rows={3}
                      value={editCaption}
                      onChange={(e) => setEditCaption(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 text-white rounded-xl p-3 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    />
                  </div>

                  {/* Hashtags Input */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-300 mb-1.5">
                      Trending Hashtags
                    </label>
                    <input
                      type="text"
                      value={editHashtags}
                      onChange={(e) => setEditHashtags(e.target.value)}
                      className="w-full bg-black/50 border border-white/15 text-white rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    />
                  </div>

                  {/* Product Affiliate Details */}
                  <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="text-gray-500 block">Platform</span>
                      <strong className="text-white capitalize">{selectedVideo.platform}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Target Price</span>
                      <strong className="text-emerald-400">฿{selectedVideo.price || "299"}</strong>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Status</span>
                      <strong className="text-indigo-400 capitalize">{selectedVideo.status}</strong>
                    </div>
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleCopyCaption}
                      className="bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-4 py-2.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedCaption ? "Copied Caption!" : "Copy Caption & Tags"}
                    </button>

                    <a
                      href={getVideoSrc(selectedVideo) || "#"}
                      download={`affiliate_video_${selectedVideo.id}.mp4`}
                      className="bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-4 py-2.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Download .MP4 File
                    </a>
                  </div>

                  {/* Step 7 Approve Post Button */}
                  <div className="pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={handleApprovePost}
                      disabled={postingVideo}
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white text-sm font-bold py-3 rounded-xl transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className={`w-5 h-5 ${postingVideo ? "animate-spin" : ""}`} />
                      {postingVideo ? "Processing Post..." : "✅ Step 7: Approve & Post Video Now"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-20 text-gray-500 text-sm">
                  กรุณาเลือกวิดีโอจากแท็บ <strong>Video Library</strong> เพื่อตรวจสอบและกด Approve โพสต์
                </div>
              )}
            </div>
          </div>
        )}

        {/* Video Player Modal Popup */}
        {modalVideo && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-white/15 rounded-2xl overflow-hidden max-w-md w-full shadow-2xl space-y-3 p-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h4 className="text-sm font-bold text-white line-clamp-1">{modalVideo.product_name}</h4>
                <button
                  onClick={() => setModalVideo(null)}
                  className="text-gray-400 hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 9:16 Video Player */}
              <div className="aspect-[9/16] bg-black rounded-xl overflow-hidden shadow-inner">
                <video
                  src={`${API}/storage/videos/${modalVideo.id}.mp4`}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  onClick={() => {
                    handleSelectVideo(modalVideo, "prepost");
                    setModalVideo(null);
                  }}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-medium flex items-center gap-1.5 cursor-pointer"
                >
                  Proceed to Review &amp; Post <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <a
                  href={`${API}/storage/videos/${modalVideo.id}.mp4`}
                  download={`video_${modalVideo.id}.mp4`}
                  className="text-gray-400 hover:text-white flex items-center gap-1"
                >
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function VideoProductionStudioPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-950 p-6 flex items-center justify-center text-gray-500 text-sm">
          Loading AI Video Production Studio...
        </div>
      }
    >
      <StudioContent />
    </Suspense>
  );
}
