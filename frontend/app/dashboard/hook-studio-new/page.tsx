"use client";

import React, { useState } from "react";
import { Sparkles, ImagePlus, Loader2 } from "lucide-react";

const API = "http://localhost:4000";

export default function HookStudioNewPage() {
  const [productLink, setProductLink] = useState("");
  const [productName, setProductName] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [project, setProject] = useState(null as any);
  const [error, setError] = useState("");
  const pollRef = React.useRef<number | null>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const list = e.target.files;
    if (!list) return;
    setFiles(Array.from(list));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!productLink) return setError("กรุณาวางลิงก์สินค้า");
    const form = new FormData();
    form.append('productLink', productLink);
    form.append('productName', productName || '');
    form.append('platform', 'auto');
    form.append('storyboardPrompt', prompt || '');
    for (const f of files) form.append('images', f);
    try {
      setLoading(true);
      const res = await fetch(`${API}/api/hook-studio-new`, { method: 'POST', body: form });
      if (!res.ok) throw new Error(await res.text());
      const json = await res.json();
      setProject(json);
      // start polling for updates
      startPolling(json.id);
    } catch (err: any) {
      setError(err?.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const fetchProject = async (id: number) => {
    try {
      const res = await fetch(`${API}/api/hook-studio/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setProject(data);
      if (data.status && data.status !== 'processing' && data.status !== 'processing_new') {
        stopPolling();
      }
    } catch (err) {
      // ignore
    }
  };

  const startPolling = (id: number) => {
    stopPolling();
    fetchProject(id);
    const t = window.setInterval(() => fetchProject(id), 3000);
    pollRef.current = t;
  };

  const stopPolling = () => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  };

  // cleanup on unmount
  React.useEffect(() => {
    return () => stopPolling();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 flex items-center gap-2"><Sparkles /> Hook Studio (New)</h1>
      <form onSubmit={submit} className="space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm font-medium">Product link</label>
          <input className="mt-1 p-2 w-full border" value={productLink} onChange={(e) => setProductLink(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Product name (optional)</label>
          <input className="mt-1 p-2 w-full border" value={productName} onChange={(e) => setProductName(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium">Upload reference images (1-5)</label>
          <input className="mt-1" type="file" multiple accept="image/*" onChange={handleFiles} />
        </div>
        <div>
          <label className="block text-sm font-medium">Custom storyboard prompt (optional)</label>
          <textarea className="mt-1 p-2 w-full border" rows={6} value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        </div>
        <div>
          <button className="px-4 py-2 bg-emerald-500 text-white rounded" disabled={loading}>
            {loading ? <Loader2 className="inline-block animate-spin" /> : 'Create (New Flow)'}
          </button>
        </div>
      </form>

      {error && <div className="mt-4 text-red-600">{error}</div>}

      {project && (
        <div className="mt-6 border p-4 bg-white max-w-2xl">
          <h2 className="font-bold">Project created</h2>
          <pre className="text-sm mt-2">{JSON.stringify(project, null, 2)}</pre>
          <p className="text-xs text-slate-500 mt-2">The generation runs in background; polling for updates.</p>

          {project.status && project.status === 'processing_new' && (
            <div className="mt-3 text-sm">Status: processing (please wait)...</div>
          )}

          {project.status && project.status === 'completed' && (
            <div className="mt-4">
              <h3 className="font-semibold">Storyboard infographic</h3>
              <div className="mt-2">
                <img src={`${API}/storage/hook_studio/storyboard_${project.id}_infographic.jpg`} alt="storyboard" style={{maxWidth: '360px', width: '100%'}} />
              </div>

              <h3 className="font-semibold mt-4">Hook script</h3>
              <pre className="mt-2 bg-slate-50 p-2 text-sm">{project.hook_script || project.script_text || 'No script generated'}</pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
