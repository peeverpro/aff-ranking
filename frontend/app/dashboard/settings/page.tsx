"use client";

import { useEffect, useState, useCallback } from "react";
import { Save, Settings2, Loader2, CheckCircle2, AlertTriangle, RotateCcw } from "lucide-react";

const API = "http://localhost:4000";

type SettingItem = {
  key: string;
  group: string;
  label: string;
  type: string;
  options?: string[];
  default: string | number;
  hint?: string;
  value: string | number;
};

type Catalog = SettingItem[];

export default function SettingsPage() {
  const [catalog, setCatalog] = useState<Catalog>([]);
  const [values, setValues] = useState<Record<string, string | number>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API}/api/settings`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "โหลด settings ไม่สำเร็จ");
      // Backend may return array or object; normalize to catalog array
      const catalogArray = Array.isArray(data?.catalog) ? data.catalog : Array.isArray(data) ? data : [];
      setCatalog(catalogArray);
      const init: Record<string, string | number> = {};
      for (const item of catalogArray) init[item.key] = item.value;
      setValues(init);
    } catch (err: any) {
      setError(err.message || "Could not connect to backend server");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch(`${API}/api/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updates: values }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "บันทึกไม่สำเร็จ");
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: any) {
      setError(err.message || "บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  };

  const groups: string[] = [];
  for (const item of (Array.isArray(catalog) ? catalog : [])) if (!groups.includes(item.group)) groups.push(item.group);

  const renderField = (item: SettingItem) => {
    const value = values[item.key] ?? item.default;
    if (item.type === "select" && item.options) {
      return (
        <select
          value={String(value)}
          onChange={(e) => setValues((v) => ({ ...v, [item.key]: e.target.value }))}
          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 transition-colors"
        >
          {item.options.map((o) => (
            <option key={o} value={o}>
              {o === "th-TH-PremwadeeNeural" ? "👩 Premwadee (หญิง)" : o === "th-TH-NiwatNeural" ? "👨 Niwat (ชาย)" : o}
            </option>
          ))}
        </select>
      );
    }
    if (item.type === "number") {
      return (
        <input
          type="number"
          value={value as number}
          onChange={(e) => setValues((v) => ({ ...v, [item.key]: Number(e.target.value) }))}
          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 transition-colors"
        />
      );
    }
    if (item.type === "textarea") {
      return (
        <textarea
          value={value as string}
          rows={8}
          onChange={(e) => setValues((v) => ({ ...v, [item.key]: e.target.value }))}
          className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono leading-relaxed outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 transition-colors resize-y"
        />
      );
    }
    return (
      <input
        value={value as string}
        onChange={(e) => setValues((v) => ({ ...v, [item.key]: e.target.value }))}
        className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/40 transition-colors"
      />
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-white to-slate-200 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-3">
              <Settings2 className="w-7 h-7 text-indigo-600" /> ตั้งค่า
            </h1>
            <p className="text-slate-500 text-sm mt-1">
              ตั้งค่า config และ prompt ของทุกส่วน — ระบบจะใช้ค่าที่ตั้งไว้ทันที (ไม่ต้อง restart)
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const defs: Record<string, string | number> = {};
                for (const it of catalog) defs[it.key] = it.default;
                setValues(defs);
              }}
              title="รีเซ็ตเป็นค่าเริ่มต้น (แล้วกด Save)"
              className="bg-white hover:bg-slate-100 text-slate-500 text-sm p-2.5 rounded-lg border border-slate-200 hover:border-slate-300 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-all duration-200 flex items-center gap-2"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> กำลังบันทึก...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> บันทึกทั้งหมด
                </>
              )}
            </button>
          </div>
        </div>

        {saved && (
          <div className="flex items-center gap-2 text-emerald-600 text-sm bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3">
            <CheckCircle2 className="w-4 h-4" /> บันทึกเรียบร้อย — มีผลกับ pipeline ตัวถัดไปทันที
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-500/10 border border-red-500/30 rounded-xl p-3">
            <AlertTriangle className="w-4 h-4 text-red-600" /> {error}
          </div>
        )}

        {loading ? (
          <div className="text-center text-slate-500 py-20 animate-pulse">กำลังโหลดตั้งค่า...</div>
        ) : catalog.length === 0 ? (
          <div className="text-slate-500 p-10 text-center">ยังไม่มีตั้งค่า — กดรีเฟรช หรือลองดู ../api/settings</div>
        ) : (
          groups.map((group) => (
            <div key={group} className="bg-white border border-slate-200 shadow-sm rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-bold text-slate-900 border-b border-slate-200 pb-2">{group}</h3>
              <div className="space-y-5">
                {catalog
                  .filter((item) => item.group === group)
                  .map((item) => (
                    <div key={item.key}>
                      <div className="flex items-baseline justify-between gap-3 mb-1.5">
                        <label className="text-sm font-semibold text-slate-700">{item.label}</label>
                        <code className="text-[10px] text-slate-500 font-mono">{item.key}</code>
                      </div>
                      {renderField(item)}
                      {item.hint && <p className="text-[11px] text-slate-500 mt-1">{item.hint}</p>}
                    </div>
                  ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}