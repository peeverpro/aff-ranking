"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { toPng } from "html-to-image";
import {
  Wand2,
  Link2,
  ImagePlus,
  X,
  Loader2,
  Trash2,
  Edit3,
  Save,
  ExternalLink,
  Sparkles,
  AlertTriangle,
  RefreshCw,
  ClipboardList,
  Clock,
  Camera,
  MessageSquareText,
  Film,
  CheckCircle2,
  XCircle,
  Download,
  Copy,
  Check,
  Video,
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

const emptyScene = (shot: number): Scene => ({
  shot,
  timecode: "",
  scene: "",
  camera: "",
  voiceover: "",
  textOverlay: "",
  productAction: "",
});

export default function HookStudioPage() {
  const [productLink, setProductLink] = useState("");
  const [productName, setName] = useState("");
  const [platform, setPlatform] = useState("auto");
  const [customPrompt, setCustomPrompt] = useState(`Create a professional commercial advertising storyboard infographic based on the uploaded product reference image.

The uploaded image is the PRIMARY PRODUCT REFERENCE.
First, analyze the product shown in the image and identify its:
- product type
- appearance
- design
- materials
- colors
- important features
- functional benefits that can be reasonably inferred
- possible use cases
- visual selling points

Do NOT assume the product is a specific category.
Do NOT change the product into another product.
Do NOT invent features that cannot reasonably be seen or supported by the reference image.

==================================================
STORYBOARD FORMAT
==================================================

Create a professional vertical storyboard infographic in a 3-column × 3-row layout containing 9 scenes.

Overall visual style:
- Premium commercial advertising
- Modern e-commerce campaign
- Clean minimalist composition
- Professional advertising agency presentation
- High-quality realistic product photography
- Natural lighting
- Consistent visual identity
- Strong visual hierarchy
- Clean white or neutral background
- Accent colors should complement the actual product
- Product should remain the main visual focus

The final image should look like a professional creative storyboard prepared for:
TikTok / Instagram Reels / Facebook / Shopee / E-commerce advertising.

==================================================
HEADER
==================================================

At the top of the storyboard, include:

"STORYBOARD"

Subtitle:
"Product Advertising Campaign"

Include small information sections:

TARGET AUDIENCE
Analyze and suggest the most appropriate target audience based on the product.

VIDEO LENGTH
45–60 seconds

PLATFORMS
TikTok / Instagram Reels / Facebook / E-commerce

CAMPAIGN GOAL
Show the product's strongest selling points and encourage purchase.

==================================================
9-SCENE STORY STRUCTURE
==================================================

SCENE 1 — HOOK
Timestamp: 0–3 seconds

Create a visually striking opening shot that immediately attracts attention.

Show the product being used or presented in the most attractive realistic situation.

Focus on the strongest visual selling point.

Headline:
Create a short, powerful advertising hook based on the actual product.

Purpose:
Make viewers stop scrolling.

--------------------------------------------------

SCENE 2 — PRODUCT INTRODUCTION
Timestamp: 3–8 seconds

Clearly introduce the product.

Show the complete product from an attractive angle.

Make the product easy to understand at first glance.

Headline:
"Meet the Product"

Supporting text:
Briefly describe what makes this product interesting.

--------------------------------------------------

SCENE 3 — KEY FEATURE
Timestamp: 8–15 seconds

Identify the most important physical feature of the product.

Use a close-up or detailed product shot.

Highlight the feature visually.

Headline:
Create a short headline describing the key feature.

Supporting text:
Explain the benefit in simple consumer-friendly language.

--------------------------------------------------

SCENE 4 — QUALITY / MATERIAL / TECHNOLOGY
Timestamp: 15–20 seconds

Show the product's material, construction, craftsmanship, technology, texture, finish, or other quality-related detail.

Use macro photography or an extreme close-up when appropriate.

Headline:
"Quality You Can See"

Adapt the wording to the actual product.

--------------------------------------------------

SCENE 5 — MAIN CUSTOMER BENEFIT
Timestamp: 20–28 seconds

Demonstrate how the product benefits the customer.

Show a realistic person using the product naturally when appropriate.

Focus on the practical result rather than simply showing the product.

Headline:
Create a benefit-focused advertising message.

Examples of benefit categories:
comfort / convenience / performance / durability / appearance / safety / efficiency / portability / functionality

Only use benefits appropriate to the actual product.

--------------------------------------------------

SCENE 6 — REAL-LIFE USE CASES
Timestamp: 28–36 seconds

Show 2–3 realistic situations where the product can be used.

Create a visual collage or multiple lifestyle shots.

Show different environments or situations when appropriate.

Headline:
"Made for Everyday Life"

Adapt the headline to the actual product.

--------------------------------------------------

SCENE 7 — PRACTICAL DETAIL
Timestamp: 36–42 seconds

Highlight another useful feature that can influence the purchase decision.

Possible examples:
- ease of use
- portability
- storage
- durability
- comfort
- cleaning
- maintenance
- safety
- flexibility
- functional design

Choose only the feature that actually applies to the product.

Use a close-up or demonstration shot.

Headline:
Create a short benefit-focused message.

--------------------------------------------------

SCENE 8 — OPTIONS / VARIATIONS
Timestamp: 42–48 seconds

If the product has multiple:
- colors
- sizes
- models
- designs
- configurations
- packages
- versions

Show them together.

If there are no visible variations, instead show the product from multiple attractive angles or demonstrate another important selling point.

Headline:
"Choose Your Favorite"

Adapt the wording to the product.

--------------------------------------------------

SCENE 9 — FINAL PRODUCT + CTA
Timestamp: 48–60 seconds

Create a powerful final hero shot.

Show the product in its most attractive presentation.

Use strong commercial lighting and clean composition.

Include a clear purchase call-to-action.

Main headline:
"Ready to Try It?"

CTA button:
"SHOP NOW"

Add 2–3 small supporting selling points based ONLY on information available from the product/reference.

Examples:
"Easy to Use"
"Premium Quality"
"Fast Delivery"

Do not invent claims such as warranty, free shipping, waterproofing, medical benefits, certifications, or guarantees unless they are explicitly provided.

==================================================
TEXT RULES
==================================================

Use short advertising copy.

Avoid long paragraphs.

Each scene should contain:
- Scene number
- Timestamp
- Short headline
- Optional short supporting text

Make all text large, clear and easy to read.

Use professional Thai advertising language if the target market is Thailand.

Do not use excessive text.

==================================================
PRODUCT CONSISTENCY
==================================================

This is extremely important.

The product must remain visually consistent across all 9 scenes.

Preserve:
- exact product shape
- proportions
- colors
- materials
- visible design details
- logos if present
- buttons
- controls
- handles
- pockets
- straps
- packaging
- distinctive features

Do not redesign the product.

Do not add features that are not present.

Do not remove important product features.

Do not change the product into a different model.

==================================================
VISUAL STORYTELLING
==================================================

Use a variety of professional camera angles:

- Hero shot
- Wide shot
- Medium shot
- Close-up
- Macro detail
- Lifestyle shot
- Product-in-use shot
- Product comparison shot
- Final hero shot

The 9 scenes should visually flow as:

HOOK
↓
PRODUCT
↓
FEATURE
↓
QUALITY
↓
BENEFIT
↓
USE CASE
↓
PRACTICAL DETAIL
↓
OPTIONS
↓
CALL TO ACTION

The storyboard should feel like one coherent advertising campaign rather than nine unrelated images.

==================================================
DESIGN
==================================================

Use a clean 3×3 grid.

Each scene should have:
- clearly visible number 1–9
- timestamp
- image
- headline
- short supporting text

Use subtle borders and spacing between panels.

Use consistent typography.

Use premium editorial fashion/e-commerce/catalog aesthetics where appropriate, but adapt the visual style to the actual product.

Do not force a fashion aesthetic onto products that are not fashion products.

==================================================
QUALITY CONTROL
==================================================

Ensure:
- realistic product proportions
- realistic materials
- realistic lighting
- realistic human anatomy
- realistic hands and fingers
- no duplicated objects
- no distorted products
- no floating objects unless intentionally designed
- no random text
- no meaningless icons
- no unnecessary decorations
- no fake logos
- no watermarks
- no invented specifications
- no contradictory information

The final result should look like a professionally designed commercial storyboard and creative brief that could be handed to a video production team.

IMPORTANT:
Analyze the uploaded product first.
Automatically adapt every scene, headline, benefit, lifestyle setting, camera angle and visual treatment to the actual product shown in the reference image.
The template must work for ANY product category.`);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<number | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [generatingImagesId, setGeneratingImagesId] = useState<number | null>(null);

  // Edit state
  const [eProductName, setEProductName] = useState("");
  const [eProductLink, setEProductLink] = useState("");
  const [ePlatform, setEPlatform] = useState("tiktok");
  const [eHookScript, setEHookScript] = useState("");
  const [eScriptText, setEScriptText] = useState("");
  const [eCaption, setECaption] = useState("");
  const [eHashtags, setEHashtags] = useState("");
  const [eStoryboard, setEStoryboard] = useState<Scene[]>([]);

  const file1Ref = useRef<HTMLInputElement | null>(null);
  const file2Ref = useRef<HTMLInputElement | null>(null);

  const fetchProjects = useCallback(async () => {
    const res = await fetch(`${API}/api/hook-studio`);
    if (!res.ok) throw new Error("Failed to fetch projects");
    const list: Project[] = await res.json();
    setProjects(list);
    return list;
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await fetchProjects();
      if (!cancelled) setProjects(list);
    })()
      .catch((err) => setError(errMsg(err) || "โหลดรายการไม่สำเร็จ"))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [fetchProjects]);

  // Poll while storyboard images are being generated in the background (Pollinations sequential)
  useEffect(() => {
    if (!generatingImagesId) return;
    const t = setInterval(async () => {
      try {
        const res = await fetch(`${API}/api/hook-studio`);
        if (!res.ok) throw new Error("Failed to fetch projects");
        const list: Project[] = await res.json();
        setProjects(list);
        const p = list.find((x) => x.id === generatingImagesId);
        const allHaveImages =
          !!p &&
          Array.isArray(p.storyboard) &&
          p.storyboard.length > 0 &&
          p.storyboard.every((s) => !!s.image_url);
        const isDoneOrFailed = !!p && (p.status === 'done' || p.status === 'failed');
        if (allHaveImages || isDoneOrFailed) setGeneratingImagesId(null);
      } catch {
        /* ignore transient errors */
      }
    }, 4000);
    return () => clearInterval(t);
  }, [generatingImagesId]);

  const handleImageFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const incoming = Array.from(files).filter((file) => file.type.startsWith("image/"));
    if (incoming.length === 0) return;

    setSelectedImages((prev) => {
      const merged = [...prev];
      for (const file of incoming) {
        if (!merged.some((existing) => existing.name === file.name && existing.size === file.size)) {
          merged.push(file);
        }
      }
      return merged;
    });

    setImagePreviews((prev) => {
      const next = [...prev];
      for (const file of incoming) {
        if (!selectedImages.some((existing) => existing.name === file.name && existing.size === file.size)) {
          next.push(URL.createObjectURL(file));
        }
      }
      return next;
    });
  };

  const removeSelectedImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => {
      const target = prev[index];
      if (target) URL.revokeObjectURL(target);
      return prev.filter((_, i) => i !== index);
    });
  };

  const detectPlatform = (url?: string) => {
    const u = String(url !== undefined ? url : productLink || "").toLowerCase();
    if (u.includes("shopee")) setPlatform("shopee");
    else if (u.includes("tiktok") || u.includes("vt.")) setPlatform("tiktok");
  };

  const handleSubmit = async () => {
    setError(null);
    if (!productLink.trim()) {
      setError("กรุณาวางลิงก์สินค้าก่อน");
      return;
    }
    setSending(true);
    try {
      const fd = new FormData();
      fd.append("productLink", productLink.trim());
      if (productName.trim()) fd.append("productName", productName.trim());
      fd.append("platform", platform === "auto" ? detectPlatformForSubmit() : platform);
      if (customPrompt.trim()) fd.append("storyboardPrompt", customPrompt.trim());
      selectedImages.forEach((image) => fd.append("images", image));

      const res = await fetch(`${API}/api/hook-studio`, { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้าง Hook ไม่สำเร็จ");

      await fetchProjects();
      if (data.id) setGeneratingImagesId(data.id);
      setProductLink("");
      setName("");
      setPlatform("auto");
      setSelectedImages([]);
      setImagePreviews((prev) => {
        prev.forEach((url) => URL.revokeObjectURL(url));
        return [];
      });
    } catch (err) {
      setError(errMsg(err) || "สร้าง Hook ไม่สำเร็จ");
    } finally {
      setSending(false);
    }
  };

  const detectPlatformForSubmit = () => {
    const u = String(productLink || "").toLowerCase();
    if (u.includes("shopee")) return "shopee";
    return "tiktok";
  };

  const startEdit = (p: Project) => {
    setEditId(p.id);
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

  const cancelEdit = () => {
    setEditId(null);
  };

  const handleSaveEdit = async () => {
    if (!editId) return;
    setSavingEdit(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/hook-studio/${editId}`, {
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
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      setEditId(null);
      await fetchProjects();
    } catch (err) {
      setError(errMsg(err) || "บันทึกไม่สำเร็จ");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("คุณแน่ใจหรือว่าต้องการลบ Hook นี้?")) return;
    setDeletingId(id);
    setError(null);
    try {
      const res = await fetch(`${API}/api/hook-studio/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "ลบไม่สำเร็จ");
      setEditId(null);
      await fetchProjects();
    } catch (err) {
      setError(errMsg(err) || "ลบไม่สำเร็จ");
    } finally {
      setDeletingId(null);
    }
  };

  const handleGenerateImages = async (id: number) => {
    setGeneratingImagesId(id);
    setError(null);
    try {
      const res = await fetch(`${API}/api/hook-studio/${id}/storyboard-images`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "สร้างภาพไม่สำเร็จ");
    } catch (err) {
      setError(errMsg(err) || "สร้างภาพไม่สำเร็จ");
      setGeneratingImagesId(null);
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

  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const infographicRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});

  const handleDownloadInfographic = async (projectId: number, productName: string) => {
    const node = infographicRefs.current[projectId];
    if (!node) return;
    setDownloadingId(projectId);
    try {
      const dataUrl = await toPng(node, {
        quality: 0.98,
        pixelRatio: 2,
        backgroundColor: "#ffffff",
      });
      const link = document.createElement("a");
      link.download = `storyboard_${productName.replace(/\s+/g, "_") || projectId}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error("Download failed:", err);
      alert("ดาวน์โหลดรูปภาพไม่สำเร็จ");
    } finally {
      setDownloadingId(null);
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="p-2 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700">
              <Wand2 className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                Hook Studio — สตอรีบอร์ด + สคริปต์ Hook
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                อัปโหลดรูปสินค้า + วางลิงก์ → AI สร้าง Storyboard 9 ช็อต Infographic สวยแบบโฆษณา พร้อมส่งต่อไปยัง Video Flow
              </p>
            </div>
          </div>
          <button
            onClick={() => fetchProjects().catch((err) => setError(errMsg(err) || "โหลดรายการไม่สำเร็จ"))}
            disabled={loading}
            className="bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-sm font-medium px-4 py-2 rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            รีเฟรช
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-200 rounded-xl p-3">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            {error}
          </div>
        )}

        {/* Input card */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700 border border-indigo-200">
              <ClipboardList className="w-4 h-4" />
            </span>
            <h2 className="text-base font-bold text-slate-900">สร้าง Hook & Storyboard ใหม่</h2>
          </div>

          <label className="block">
            <span className="text-sm font-semibold text-slate-600 mb-1.5 block">
              ลิงก์สินค้า <span className="text-red-600">*</span>
            </span>
            <div className="flex items-center gap-2 bg-white border border-slate-300 rounded-xl focus-within:border-indigo-500 px-4 py-3 transition-colors">
              <Link2 className="w-5 h-5 text-indigo-600 flex-shrink-0" />
              <input
                value={productLink}
                onChange={(e) => {
                  setProductLink(e.target.value);
                  detectPlatform(e.target.value);
                }}
                placeholder="https://vt.tiktok.com/... หรือ https://shopee.co.th/..."
                className="flex-1 bg-transparent outline-none text-slate-900 placeholder:text-slate-400 text-sm"
              />
            </div>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 mb-1 block">
                ชื่อสินค้า (ไม่บังคับ)
              </span>
              <input
                value={productName}
                onChange={(e) => setName(e.target.value)}
                placeholder="เช่น รองเท้าแตะ Cloud Slides สไตล์มินิมอล"
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 transition-colors"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 mb-1 block">
                แพลตฟอร์ม
              </span>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 transition-colors"
              >
                <option value="auto">อัตโนมัติ (ดูจากลิงก์)</option>
                <option value="tiktok">TikTok Shop</option>
                <option value="shopee">Shopee</option>
              </select>
            </label>
          </div>

          <div>
            <span className="text-xs font-semibold text-slate-500 mb-2 block">
              รูปสินค้า (สามารถอัปโหลดได้หลายรูป) — AI จะนำรูปเหล่านี้ไปวางในตาราง Infographic 9 ช่อง
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {imagePreviews.length > 0 ? (
                imagePreviews.map((preview, idx) => (
                  <div key={`${preview}-${idx}`} className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-50 shadow-sm">
                    <img src={preview} alt={`รูปสินค้า ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      onClick={() => removeSelectedImage(idx)}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white hover:bg-red-600 transition-colors cursor-pointer"
                      title="ลบรูปนี้"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              ) : null}

              <button
                onClick={() => file1Ref.current?.click()}
                className="aspect-video rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-400 transition-colors bg-slate-50 flex flex-col items-center justify-center gap-1.5 text-slate-400 hover:text-indigo-600 cursor-pointer"
              >
                <ImagePlus className="w-6 h-6" />
                <span className="text-xs font-medium">อัปโหลดรูปสินค้า</span>
              </button>
            </div>
            <input
              ref={file1Ref}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => handleImageFiles(e.target.files)}
            />
          </div>

          <div>
            <label className="block">
              <span className="text-xs font-semibold text-slate-500 mb-1.5 block">
                Prompt สำหรับสร้าง 9-Scene Storyboard
              </span>
              <textarea
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                rows={6}
                className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-indigo-500 transition-colors resize-y font-mono"
                placeholder="ใส่ prompt สำหรับการ Gen Storyboard 9 ช่อง"
              />
            </label>
          </div>

          <button
            onClick={handleSubmit}
            disabled={sending || selectedImages.length === 0}
            className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            {sending ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" /> AI กำลังวิเคราะห์สินค้าและสร้าง Storyboard Infographic...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" /> สร้าง 9-Scene Storyboard Infographic
              </>
            )}
          </button>
        </div>

        {/* Projects list */}
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Film className="w-5 h-5 text-indigo-600" />
              ผลงาน Storyboard ทั้งหมด
              <span className="text-[10px] bg-indigo-100 text-indigo-700 border border-indigo-200 px-2 py-0.5 rounded-full">
                {projects.length} รายการ
              </span>
            </h2>
          </div>

          {loading ? (
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl text-center py-16 flex items-center justify-center gap-2 text-slate-500 text-sm">
              <Loader2 className="w-5 h-5 animate-spin" /> กำลังโหลด...
            </div>
          ) : projects.length === 0 ? (
            <div className="bg-white border border-slate-200 shadow-sm rounded-2xl text-center py-16 space-y-3">
              <Wand2 className="w-12 h-12 text-slate-400 mx-auto" />
              <h3 className="text-slate-900 font-semibold">ยังไม่มี Storyboard</h3>
              <p className="text-xs text-slate-500">
                อัปโหลดรูปสินค้า + วางลิงก์ด้านบน แล้วกดสร้าง เพื่อให้ AI วิเคราะห์และจัดทำ Storyboard Infographic 9 ช่องให้ทันที
              </p>
            </div>
          ) : (
            projects.map((p) => {
              const isEditing = editId === p.id;
              const isFailed = p.status === "failed";
              const isProcessing = p.status === "processing" || p.status === "generating_images";

              if (isEditing) {
                return (
                  <div key={p.id} className="bg-white border border-indigo-300 shadow-sm rounded-2xl p-6 space-y-5">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Edit3 className="w-4 h-4 text-indigo-600" />
                        แก้ไข Hook & Storyboard #{p.id}
                      </h3>
                      <button
                        onClick={cancelEdit}
                        className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" /> ยกเลิก
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="block sm:col-span-2">
                        <span className="text-xs font-semibold text-slate-500 mb-1 block">ชื่อสินค้า</span>
                        <input
                          value={eProductName}
                          onChange={(e) => setEProductName(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-500 mb-1 block">แพลตฟอร์ม</span>
                        <select
                          value={ePlatform}
                          onChange={(e) => setEPlatform(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                        >
                          <option value="tiktok">TikTok Shop</option>
                          <option value="shopee">Shopee</option>
                        </select>
                      </label>
                    </div>

                    <label className="block">
                      <span className="text-xs font-semibold text-slate-500 mb-1 block">ลิงก์สินค้า</span>
                      <input
                        value={eProductLink}
                        onChange={(e) => setEProductLink(e.target.value)}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                      />
                    </label>

                    <div>
                      <span className="text-xs font-semibold text-amber-600 mb-1.5 block flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" /> Hook Script 2-3 วินาที (ตัวหลัก)
                      </span>
                      <textarea
                        rows={2}
                        value={eHookScript}
                        onChange={(e) => setEHookScript(e.target.value)}
                        className="w-full bg-white border border-amber-300 text-slate-900 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
                      />
                    </div>

                    <div>
                      <span className="text-xs font-semibold text-indigo-600 mb-1.5 block flex items-center gap-1.5">
                        <MessageSquareText className="w-3.5 h-3.5" /> สคริปต์เต็ม (Hook → ดีเทล → CTA)
                      </span>
                      <textarea
                        rows={4}
                        value={eScriptText}
                        onChange={(e) => setEScriptText(e.target.value)}
                        className="w-full bg-white border border-slate-300 text-slate-900 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-semibold text-purple-600 flex items-center gap-1.5">
                          <Camera className="w-3.5 h-3.5" /> สตอรีบอร์ด ({eStoryboard.length} ช็อต)
                        </span>
                        <button
                          onClick={addScene}
                          className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer"
                        >
                          + เพิ่มช็อต
                        </button>
                      </div>
                      <div className="space-y-3">
                        {(Array.isArray(eStoryboard) ? eStoryboard : []).map((s, i) => (
                          <div key={i} className="border border-slate-200 rounded-xl p-3 space-y-2 bg-slate-50">
                            <div className="flex items-center justify-between">
                              <span className="text-[11px] font-bold text-slate-500">ช็อตที่ {i + 1}</span>
                              <button
                                onClick={() => removeScene(i)}
                                className="text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                                title="ลบช็อตนี้"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                value={s.timecode}
                                onChange={(e) => updateScene(i, "timecode", e.target.value)}
                                placeholder="เวลา เช่น 0–3s"
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
                              />
                              <input
                                value={s.camera}
                                onChange={(e) => updateScene(i, "camera", e.target.value)}
                                placeholder="มุมกล้อง"
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
                              />
                              <textarea
                                value={s.scene}
                                onChange={(e) => updateScene(i, "scene", e.target.value)}
                                placeholder="คำอธิบายภาพ/ฉาก"
                                rows={2}
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 sm:col-span-2"
                              />
                              <input
                                value={s.voiceover}
                                onChange={(e) => updateScene(i, "voiceover", e.target.value)}
                                placeholder="เสียงพากย์"
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500 sm:col-span-2"
                              />
                              <input
                                value={s.textOverlay}
                                onChange={(e) => updateScene(i, "textOverlay", e.target.value)}
                                placeholder="Headline ข้อความบนจอ"
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
                              />
                              <input
                                value={s.productAction}
                                onChange={(e) => updateScene(i, "productAction", e.target.value)}
                                placeholder="การแสดงสินค้า"
                                className="w-full bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-indigo-500"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-500 mb-1 block">แคปชั่น</span>
                        <input
                          value={eCaption}
                          onChange={(e) => setECaption(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                        />
                      </label>
                      <label className="block">
                        <span className="text-xs font-semibold text-slate-500 mb-1 block">แฮชแท็ก</span>
                        <input
                          value={eHashtags}
                          onChange={(e) => setEHashtags(e.target.value)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 outline-none focus:border-indigo-500"
                        />
                      </label>
                    </div>

                    <button
                      onClick={handleSaveEdit}
                      disabled={savingEdit}
                      className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white text-sm font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                    >
                      {savingEdit ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" /> กำลังบันทึก...
                        </>
                      ) : (
                        <>
                          <Save className="w-4 h-4" /> บันทึกการแก้ไข
                        </>
                      )}
                    </button>
                  </div>
                );
              }

              return (
                <div key={p.id} className="bg-white border border-slate-200 hover:border-indigo-300 shadow-sm rounded-2xl overflow-hidden transition-all">
                  {/* Card header */}
                  <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{p.product_name || "สินค้า"}</h3>
                        <span className="text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-full uppercase">
                          {p.platform}
                        </span>
                        {isFailed ? (
                          <span className="text-[10px] font-semibold bg-red-100 text-red-700 border border-red-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <XCircle className="w-3 h-3" /> ล้มเหลว
                          </span>
                        ) : isProcessing ? (
                          <span className="text-[10px] font-semibold bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full flex items-center gap-1 animate-pulse">
                            <Loader2 className="w-3 h-3 animate-spin" /> กำลังประมวลผล...
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> เสร็จแล้ว
                          </span>
                        )}
                      </div>
                      <a
                        href={p.product_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-indigo-600 hover:underline flex items-center gap-1 mt-1 truncate"
                      >
                        {p.product_link} <ExternalLink className="w-3 h-3" />
                      </a>
                      <span className="text-[11px] text-slate-400 mt-1 block">
                        สร้างเมื่อ {new Date(p.created_at).toLocaleString("th-TH")}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        onClick={() => handleDownloadInfographic(p.id, p.product_name || `project_${p.id}`)}
                        disabled={downloadingId === p.id || isFailed || isProcessing}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        title="ดาวน์โหลด Infographic เป็นไฟล์รูปภาพ PNG (HD)"
                      >
                        {downloadingId === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                        ดาวน์โหลดรูป HD
                      </button>
                      <button
                        onClick={() => handleCopyVideoFlow(p)}
                        disabled={isFailed || isProcessing}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        title="คัดลอก JSON Format สำหรับส่งต่อให้ Video Flow / Google Workflow"
                      >
                        {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Video className="w-3.5 h-3.5" />}
                        {copiedId === p.id ? "คัดลอก Flow แล้ว!" : "คัดลอก Video Flow"}
                      </button>
                      <button
                        onClick={() => startEdit(p)}
                        disabled={isFailed || isProcessing}
                        className="bg-white hover:bg-indigo-50 text-indigo-600 border border-indigo-200 text-xs font-medium px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> แก้ไข
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deletingId === p.id}
                        className="bg-white hover:bg-red-50 text-red-600 border border-red-200 text-xs font-medium px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {deletingId === p.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        ลบ
                      </button>
                    </div>
                  </div>

                  {isFailed ? (
                    <div className="p-5 text-sm text-red-600 bg-red-50 border-t border-red-100">
                      การสร้าง Hook ล้มเหลว — ลองลบและสร้างใหม่ หรือตรวจสอบ log ที่ backend
                    </div>
                  ) : isProcessing ? (
                    <div className="p-5 text-center py-12 space-y-3 border-t border-slate-100">
                      <Loader2 className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
                      <p className="text-sm font-semibold text-slate-700">AI กำลังวิเคราะห์สินค้าและจัดทำ Storyboard Infographic...</p>
                      <p className="text-xs text-slate-500">กำลังจัดตาราง 9 ช็อตและวิเคราะห์จุดขายสินค้า</p>
                    </div>
                  ) : (
                    <div className="p-5 space-y-6">
                      {/* Hook script highlight */}
                      <div className="p-4 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200">
                        <div className="flex items-center gap-1.5 text-amber-700 text-xs font-bold mb-1.5">
                          <Sparkles className="w-4 h-4" />
                          HOOK เปิดคลิป 2-3 วินาที
                        </div>
                        <p className="text-slate-900 text-base font-semibold leading-relaxed">{p.hook_script}</p>
                      </div>

                      {/* Professional 3x3 Infographic Storyboard Layout (Exact Image 2 Style) */}
                      <div>
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-1.5 text-purple-700 text-xs font-bold">
                            <Camera className="w-4 h-4" />
                            INFOGRAPHIC STORYBOARD (9 SCENES)
                          </div>
                          <span className="text-[11px] text-slate-500">
                            กดปุ่ม &quot;ดาวน์โหลดรูป HD&quot; ด้านบนเพื่อบันทึกเป็นไฟล์รูปภาพ
                          </span>
                        </div>

                        {/* RENDER CONTAINER FOR HTML-TO-IMAGE */}
                        <div
                          ref={(el) => {
                            infographicRefs.current[p.id] = el;
                          }}
                          className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm text-slate-900 font-sans"
                        >
                          {/* INFOGRAPHIC HEADER */}
                          <div className="border-b-2 border-slate-900 pb-5 mb-6">
                            <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-900">
                              STORYBOARD
                            </h2>
                            <p className="text-xs sm:text-sm font-bold text-slate-600 mb-4">
                              Product Advertising Campaign — {p.product_name || "Product"}
                            </p>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                              <div className="border-l-2 border-slate-300 pl-3">
                                <span className="font-bold text-slate-900 uppercase block text-[10px]">TARGET AUDIENCE:</span>
                                <span className="text-slate-700">{p.target_audience || "Men & Women, 18-45, Fashion & Lifestyle Shoppers"}</span>
                              </div>
                              <div className="border-l-2 border-slate-300 pl-3">
                                <span className="font-bold text-slate-900 uppercase block text-[10px]">VIDEO LENGTH:</span>
                                <span className="text-slate-700">{p.video_length || "45–60 seconds"}</span>
                              </div>
                              <div className="border-l-2 border-slate-300 pl-3">
                                <span className="font-bold text-slate-900 uppercase block text-[10px]">CAMPAIGN GOAL:</span>
                                <span className="text-slate-700">{p.campaign_goal || "Highlight maximum comfort and style to drive purchases."}</span>
                              </div>
                            </div>
                          </div>

                          {/* 3x3 GRID SCENES */}
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
                            {(Array.isArray(p.storyboard) && p.storyboard.length > 0
                              ? p.storyboard.slice(0, 9)
                              : Array.from({ length: 9 }).map((_, idx) => emptyScene(idx + 1))
                            ).map((s, idx) => {
                              const sceneNames = [
                                "HOOK",
                                "PRODUCT INTRODUCTION",
                                "KEY FEATURE",
                                "QUALITY / MATERIAL",
                                "MAIN CUSTOMER BENEFIT",
                                "REAL-LIFE USE CASES",
                                "PRACTICAL DETAIL",
                                "OPTIONS / VARIATIONS",
                                "FINAL PRODUCT + CTA",
                              ];
                              const sceneName = sceneNames[idx] || `SCENE ${idx + 1}`;
                              // Prioritize AI-generated scene image, fallback to uploaded images
                              const imgUrl = s.image_url || (
                                (Array.isArray(p.image_urls) && p.image_urls.length > 0)
                                  ? p.image_urls[idx % p.image_urls.length]
                                  : null
                              );

                              return (
                                <div key={idx} className="flex flex-col border border-slate-200 rounded-xl overflow-hidden bg-slate-50/60">
                                  {/* Scene Header */}
                                  <div className="px-3 py-2 border-b border-slate-200 bg-white flex items-center justify-between">
                                    <span className="text-[10px] font-black uppercase text-slate-900 tracking-wide">
                                      SCENE {idx + 1}: {sceneName}
                                    </span>
                                    <span className="text-[10px] font-bold text-slate-500">
                                      {s.timecode || `${idx * 5}–${(idx + 1) * 5}s`}
                                    </span>
                                  </div>

                                  {/* Scene Image Area */}
                                  <div className="aspect-[4/3] bg-slate-200 relative overflow-hidden flex items-center justify-center">
                                    {imgUrl ? (
                                      <img
                                        src={imgUrl.startsWith("http") ? imgUrl : `${API}${imgUrl}`}
                                        alt={`Scene ${idx + 1}`}
                                        className="w-full h-full object-cover"
                                      />
                                    ) : (
                                      <div className="text-center p-3 text-slate-400">
                                        <Camera className="w-6 h-6 mx-auto mb-1 opacity-50" />
                                        <span className="text-[10px]">Product Shot</span>
                                      </div>
                                    )}
                                    {s.camera && (
                                      <span className="absolute bottom-1.5 left-1.5 bg-black/70 text-white text-[9px] px-1.5 py-0.5 rounded font-mono">
                                        {s.camera}
                                      </span>
                                    )}
                                  </div>

                                  {/* Scene Typography & Text */}
                                  <div className="p-3 bg-white flex-1 flex flex-col justify-between space-y-2">
                                    <div>
                                      <h4 className="text-xs font-black uppercase text-slate-900 tracking-tight leading-snug">
                                        {s.textOverlay || s.voiceover || `SCENE ${idx + 1}`}
                                      </h4>
                                      <p className="text-[11px] text-slate-600 mt-1 leading-relaxed line-clamp-2">
                                        {s.supportingText || s.scene || s.productAction || "-"}
                                      </p>
                                    </div>

                                    {s.voiceover && (
                                      <div className="pt-2 border-t border-slate-100">
                                        <span className="text-[9px] font-bold text-amber-700 uppercase block">VOICEOVER:</span>
                                        <p className="text-[10px] text-slate-800 italic line-clamp-2">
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

                      {/* Full script & captions */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white border border-slate-200 rounded-xl p-4">
                          <div className="flex items-center gap-1.5 text-indigo-700 text-xs font-bold mb-2">
                            <MessageSquareText className="w-4 h-4" />
                            สคริปต์วิดีโอเต็ม
                          </div>
                          <pre className="whitespace-pre-wrap text-xs text-slate-700 leading-relaxed font-sans max-h-48 overflow-y-auto">
                            {p.script_text || "-"}
                          </pre>
                        </div>

                        <div className="space-y-3">
                          {p.caption && (
                            <div className="bg-white border border-slate-200 rounded-xl p-4">
                              <span className="text-[11px] font-bold text-slate-500 block mb-1">แคปชั่นโซเชียล</span>
                              <p className="text-xs text-slate-700">{p.caption}</p>
                            </div>
                          )}
                          {p.hashtags && (
                            <div className="bg-white border border-slate-200 rounded-xl p-4">
                              <span className="text-[11px] font-bold text-slate-500 block mb-1">แฮชแท็ก</span>
                              <p className="text-xs text-indigo-600 font-medium">{p.hashtags}</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}