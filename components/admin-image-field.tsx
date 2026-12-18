"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { IMAGE_MIME_TYPES, IMAGE_UPLOAD_HINT, MAX_IMAGE_BYTES } from "@/lib/image-upload";

type Props = { label: string; value: string; required: boolean; onChange: (value: string) => void; onUploadingChange: (uploading: boolean) => void };

export function AdminImageField({ label, value, required, onChange, onUploadingChange }: Props) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [failedPreview, setFailedPreview] = useState<string | null>(null);
  const validPreview = /^(https?:\/\/|\/(?!\/))\S+$/i.test(value);

  async function upload(file?: File) {
    if (!file) return;
    setError(""); setNotice("");
    if (!IMAGE_MIME_TYPES.includes(file.type)) { setError("请选择 JPG、PNG 或 WebP 图片。"); return; }
    if (file.size === 0 || file.size > MAX_IMAGE_BYTES) { setError("请选择非空且不超过 3 MB 的图片。"); return; }
    setUploading(true); onUploadingChange(true);
    try {
      const form = new FormData(); form.append("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body: form, signal: AbortSignal.timeout(50_000) });
      const result = await response.json().catch(() => null);
      if (!response.ok || typeof result?.url !== "string") throw new Error(result?.error || "上传失败，请重试。");
      onChange(result.url); setFailedPreview(null); setNotice("上传成功，图片地址已自动填入。请保存表单以更新前台。");
    } catch (caught) {
      setError(caught instanceof Error && caught.name === "TimeoutError" ? "上传超时，请检查网络后重新选择图片。" : caught instanceof Error ? caught.message : "上传失败，请重试。");
    } finally { setUploading(false); onUploadingChange(false); }
  }

  return <div className="space-y-2 sm:col-span-2" aria-busy={uploading}>
    <label htmlFor={id} className="block text-sm font-medium text-slate-700">{label}{required && <span className="ml-1 text-red-600">*</span>}</label>
    <div className="flex flex-col gap-2 sm:flex-row">
      <input id={id} required={required} value={value} onChange={event => { onChange(event.target.value); setNotice(""); }} placeholder="选择本地图片后自动填写，也可粘贴图片网址" aria-describedby={id + "-help"} className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm outline-none focus:border-blue-600" />
      <input ref={input} type="file" accept={IMAGE_MIME_TYPES.join(",")} hidden aria-label={label + "：选择本地图片"} onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; void upload(file); }} />
      <button type="button" disabled={uploading} onClick={() => input.current?.click()} className="shrink-0 rounded-xl bg-blue-700 px-5 py-3 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50">{uploading ? "正在上传…" : "选择图片"}</button>
    </div>
    <p id={id + "-help"} className="text-xs leading-5 text-slate-500">{IMAGE_UPLOAD_HINT}</p>
    {uploading && <p role="status" className="text-sm text-blue-700">正在上传图片，请稍候…</p>}
    {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    {notice && <p role="status" className="text-sm text-emerald-700">{notice}</p>}
    {validPreview && failedPreview !== value && <Image unoptimized src={value} alt={label + "预览"} width={320} height={200} onError={() => setFailedPreview(value)} className="h-40 w-full max-w-xs rounded-xl border border-slate-200 bg-slate-50 object-contain" />}
    {value && failedPreview === value && <p className="text-xs text-amber-700">图片暂时无法预览，请检查地址或重新上传。</p>}
  </div>;
}
