"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Film,
  UploadCloud,
  Play,
  Trash2,
  Filter,
  Search,
  Sparkles,
  CheckCircle2,
  Clock,
  Layers,
  Zap,
  Tag,
  Plus,
  X,
  ExternalLink,
  RefreshCw,
} from "lucide-react";

const API = "http://localhost:4000";

type StockVideo = {
  id: number;
  title: string;
  category: string;
  duration_seconds: number;
  aspect_ratio: string;
  file_path: string;
  thumbnail_url: string | null;
  tags: string | null;
  source: string;
  created_at: string;
};

const CATEGORIES = [
  { id: "all", label: "All Assets", icon: "🎬" },
  { id: "hook", label: "Hook (0-3s)", icon: "⚡" },
  { id: "beauty", label: "Beauty & Skin", icon: "💄" },
  { id: "tech", label: "Tech & Gadget", icon: "💻" },
  { id: "lifestyle", label: "Lifestyle & Unbox", icon: "📦" },
  { id: "outro_cta", label: "CTA Outro (ชี้ตะกร้า)", icon: "🎯" },
];

const CATEGORY_COLORS: Record<string, string> = {
  hook: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  beauty: "bg-pink-500/15 text-pink-400 border-pink-500/30",
  tech: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  lifestyle: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  outro_cta: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  showcase: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
};

export default function StockVideosPage() {
  const [videos, setVideos] = useState<StockVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  // Upload Modal State
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadCategory, setUploadCategory] = useState("hook");
  const [uploadTags, setUploadTags] = useState("");
  const [uploadDuration, setUploadDuration] = useState("4.5");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Preview Modal State
  const [previewVideo, setPreviewVideo] = useState<StockVideo | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const fetchStockVideos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${API}/api/stock-videos?category=${selectedCategory}&search=${encodeURIComponent(search)}`
      );
      if (!res.ok) throw new Error("Failed to fetch stock videos");
      const list = await res.json();
      setVideos(list);
    } catch (err: any) {
      setError(err.message || "Could not load stock video assets");
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, search]);

  useEffect(() => {
    fetchStockVideos();
  }, [fetchStockVideos]);

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile && !uploadTitle) {
      alert("Please select a video file (.mp4)");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      if (selectedFile) {
        formData.append("video", selectedFile);
      }
      formData.append("title", uploadTitle || selectedFile?.name || "Untitled Stock Clip");
      formData.append("category", uploadCategory);
      formData.append("duration", uploadDuration);
      formData.append("tags", uploadTags);

      const res = await fetch(`${API}/api/stock-videos/upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");
      
      setIsUploadOpen(false);
      setSelectedFile(null);
      setUploadTitle("");
      setUploadTags("");
      await fetchStockVideos();
    } catch (err: any) {
      alert("Upload Error: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to remove this stock video?")) return;
    try {
      await fetch(`${API}/api/stock-videos/${id}`, { method: "DELETE" });
      await fetchStockVideos();
    } catch (err: any) {
      alert("Delete Error: " + err.message);
    }
  };

  const totalDuration = videos.reduce((acc, v) => acc + (parseFloat(String(v.duration_seconds)) || 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                <Film className="w-6 h-6" />
              </span>
              <h1 className="text-3xl font-bold text-white tracking-tight">
                Stock Video & Footage Library
              </h1>
            </div>
            <p className="text-gray-400 text-sm mt-1">
              คลังวิดีโอสต็อก B-Roll, Hook เปิดคลิป, และ CTA ชี้ตะกร้า สำหรับนำไปประกอบวิดีโอ Affiliate
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsUploadOpen(true)}
              className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-all shadow-lg flex items-center gap-2"
            >
              <UploadCloud className="w-4 h-4" />
              Upload Stock Clip
            </button>

            <button
              onClick={fetchStockVideos}
              disabled={loading}
              className="bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10 text-sm font-medium px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2"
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

        {/* Stats Summary Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-400">Total Stock Clips</p>
              <h3 className="text-2xl font-bold text-white mt-1 font-mono">{videos.length} <span className="text-sm font-normal text-gray-400">assets</span></h3>
            </div>
            <div className="p-3 rounded-xl bg-purple-500/15 text-purple-400">
              <Film className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-400">Total Footage Time</p>
              <h3 className="text-2xl font-bold text-white mt-1 font-mono">{totalDuration.toFixed(1)} <span className="text-sm font-normal text-gray-400">sec</span></h3>
            </div>
            <div className="p-3 rounded-xl bg-blue-500/15 text-blue-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-400">Standard Aspect Ratio</p>
              <h3 className="text-2xl font-bold text-indigo-400 mt-1 font-mono">9:16 <span className="text-sm font-normal text-gray-400">Vertical</span></h3>
            </div>
            <div className="p-3 rounded-xl bg-indigo-500/15 text-indigo-400">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          <div className="bg-white/[0.03] backdrop-blur border border-white/10 rounded-2xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-gray-400">AI Cost Saved</p>
              <h3 className="text-2xl font-bold text-emerald-400 mt-1 font-mono">~75% <span className="text-xs text-gray-400">efficiency</span></h3>
            </div>
            <div className="p-3 rounded-xl bg-emerald-500/15 text-emerald-400">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Category Tabs & Search */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/[0.02] border border-white/5 p-3 rounded-2xl">
          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto w-full md:w-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-1.5 ${
                  selectedCategory === cat.id
                    ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                    : "bg-white/5 text-gray-400 hover:text-gray-200 hover:bg-white/10"
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search footage, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-black/40 border border-white/10 text-gray-200 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
            />
          </div>
        </div>

        {/* Stock Video Grid (9:16 Vertical Cards) */}
        {loading ? (
          <div className="text-center text-gray-500 py-24 animate-pulse">
            Loading stock video assets...
          </div>
        ) : videos.length === 0 ? (
          <div className="text-center text-gray-500 py-20 bg-white/[0.02] border border-white/5 rounded-2xl space-y-3">
            <Film className="w-10 h-10 text-gray-600 mx-auto" />
            <p className="text-base font-medium text-gray-400">No stock videos found</p>
            <p className="text-xs text-gray-500">Upload custom clips or choose another category filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {videos.map((v) => (
              <div
                key={v.id}
                className="group bg-white/[0.03] backdrop-blur border border-white/10 hover:border-indigo-500/40 rounded-2xl overflow-hidden flex flex-col transition-all duration-300 shadow-xl"
              >
                {/* 9:16 Video Thumbnail Container */}
                <div className="relative aspect-[9/16] max-h-80 bg-gray-950 overflow-hidden flex items-center justify-center">
                  {v.thumbnail_url ? (
                    <img
                      src={v.thumbnail_url}
                      alt={v.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-black text-gray-600 gap-2">
                      <Film className="w-8 h-8" />
                      <span className="text-xs font-mono">9:16 Vertical</span>
                    </div>
                  )}

                  {/* Dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40 pointer-events-none" />

                  {/* Badges on Thumbnail */}
                  <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                    <span
                      className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-md ${
                        CATEGORY_COLORS[v.category] || "bg-gray-500/20 text-gray-300 border-gray-500/30"
                      }`}
                    >
                      {v.category.toUpperCase()}
                    </span>
                  </div>

                  <span className="absolute top-3 right-3 bg-black/70 backdrop-blur border border-white/20 text-white font-mono text-[11px] px-2 py-0.5 rounded-md flex items-center gap-1">
                    <Clock className="w-3 h-3 text-indigo-400" />
                    {parseFloat(String(v.duration_seconds)).toFixed(1)}s
                  </span>

                  {/* Play Button Overlay */}
                  <button
                    onClick={() => setPreviewVideo(v)}
                    className="w-12 h-12 rounded-full bg-indigo-600/90 hover:bg-indigo-500 text-white flex items-center justify-center shadow-lg transition-transform transform group-hover:scale-110"
                  >
                    <Play className="w-5 h-5 fill-current ml-0.5" />
                  </button>

                  <span className="absolute bottom-3 left-3 text-[10px] text-gray-300 bg-black/60 px-2 py-0.5 rounded font-mono">
                    9:16 • {v.source}
                  </span>
                </div>

                {/* Card Info */}
                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="text-white font-semibold text-sm leading-snug line-clamp-2">
                      {v.title}
                    </h3>
                    {v.tags && (
                      <p className="text-xs text-gray-400 mt-1 line-clamp-1 flex items-center gap-1">
                        <Tag className="w-3 h-3 text-gray-500" />
                        {v.tags}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                    <button
                      onClick={() => setPreviewVideo(v)}
                      className="text-xs text-indigo-400 hover:text-indigo-300 font-medium flex items-center gap-1"
                    >
                      <Play className="w-3 h-3" />
                      Preview
                    </button>

                    <button
                      onClick={() => handleDelete(v.id)}
                      className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg transition-colors"
                      title="Delete asset"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Upload Modal */}
        {isUploadOpen && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-white/15 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative">
              <button
                onClick={() => setIsUploadOpen(false)}
                className="absolute top-5 right-5 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <UploadCloud className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white">Upload New Stock Footage</h3>
                  <p className="text-xs text-gray-400">เพิ่มคลิปวิดีโอแนวตั้ง (9:16) เข้าสู่คลังตัดต่อ</p>
                </div>
              </div>

              <form onSubmit={handleUploadSubmit} className="space-y-4">
                {/* File Dropzone */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-white/15 hover:border-indigo-500/50 rounded-xl p-6 text-center cursor-pointer bg-white/[0.02] transition-colors"
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="video/mp4,video/quicktime,video/webm"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setSelectedFile(e.target.files[0]);
                        if (!uploadTitle) setUploadTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ""));
                      }
                    }}
                  />
                  <Film className="w-8 h-8 text-indigo-400 mx-auto mb-2" />
                  <p className="text-sm font-medium text-white">
                    {selectedFile ? selectedFile.name : "Click to choose .mp4 video file"}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">Recommended: 9:16 Vertical, max 50MB</p>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Asset Title</label>
                  <input
                    type="text"
                    value={uploadTitle}
                    onChange={(e) => setUploadTitle(e.target.value)}
                    placeholder="e.g. Unboxing Parcel Fast Motion"
                    className="w-full bg-black/50 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Category</label>
                    <select
                      value={uploadCategory}
                      onChange={(e) => setUploadCategory(e.target.value)}
                      className="w-full bg-black/50 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:outline-none cursor-pointer"
                    >
                      <option value="hook">Hook (0-3s Reaction/Action)</option>
                      <option value="showcase">Product Showcase</option>
                      <option value="beauty">Beauty & Skincare</option>
                      <option value="tech">Tech & Gadgets</option>
                      <option value="lifestyle">Lifestyle & Unboxing</option>
                      <option value="outro_cta">CTA Outro (ชี้ตะกร้าเหลือง)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-300 mb-1">Duration (Seconds)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={uploadDuration}
                      onChange={(e) => setUploadDuration(e.target.value)}
                      placeholder="4.5"
                      className="w-full bg-black/50 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">Tags (Comma-separated)</label>
                  <input
                    type="text"
                    value={uploadTags}
                    onChange={(e) => setUploadTags(e.target.value)}
                    placeholder="e.g. unboxing, yellow_basket, skincare"
                    className="w-full bg-black/50 border border-white/10 text-white rounded-lg px-3 py-2 text-sm focus:outline-none"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsUploadOpen(false)}
                    className="flex-1 bg-white/5 hover:bg-white/10 text-gray-300 text-sm font-medium py-2.5 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={uploading}
                    className="flex-1 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 text-white text-sm font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {uploading ? "Uploading..." : "Save to Stock Library"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Video Preview Modal */}
        {previewVideo && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="bg-gray-900 border border-white/15 rounded-2xl max-w-sm w-full p-5 space-y-4 shadow-2xl relative">
              <button
                onClick={() => setPreviewVideo(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                <h3 className="text-base font-bold text-white">{previewVideo.title}</h3>
                <p className="text-xs text-gray-400 mt-0.5 capitalize">
                  Category: {previewVideo.category} • {previewVideo.duration_seconds}s
                </p>
              </div>

              {/* Player Container */}
              <div className="aspect-[9/16] bg-black rounded-xl overflow-hidden flex items-center justify-center border border-white/10">
                {previewVideo.thumbnail_url ? (
                  <img
                    src={previewVideo.thumbnail_url}
                    alt={previewVideo.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-gray-500 text-xs flex flex-col items-center gap-2">
                    <Film className="w-8 h-8" />
                    <span>9:16 Video Preview</span>
                  </div>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    alert(`Selected "${previewVideo.title}" for video assembly!`);
                    setPreviewVideo(null);
                  }}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Use in Video Pipeline
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
