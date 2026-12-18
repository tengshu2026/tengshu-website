"use client";

import Link from "next/link";
import { AdminImageField } from "@/components/admin-image-field";
import { useCallback, useEffect, useMemo, useState } from "react";

type Section = "messages" | "products" | "solutions" | "site_info";
type Spec = { label: string; value: string };
type Row = Record<string, unknown> & { id: string };
const NEW_ROW_ID = "__new__";
const SHOP_CATEGORIES = ["无人机整机", "机载载荷", "配件耗材", "服务与方案"];
type FieldDefinition = { key: string; label: string; multiline?: boolean; placeholder?: string; image?: boolean };

const SECTIONS: { id: Section; label: string }[] = [
  { id: "messages", label: "访客留言" },
  { id: "products", label: "产品管理" },
  { id: "solutions", label: "解决方案" },
  { id: "site_info", label: "公司信息" },
];

const PRODUCT_FIELDS: FieldDefinition[] = [
  { key: "name", label: "商品名称" },
  { key: "category", label: "商品分类", placeholder: "例如：无人机整机" },
  { key: "price", label: "价格" },
  { key: "selling", label: "商品卖点", multiline: true },
  { key: "scene", label: "适用场景" },
  { key: "image", label: "商品图片", image: true },
  { key: "tagline", label: "简短介绍" },
  { key: "description", label: "详细介绍", multiline: true },
  { key: "applications", label: "应用场景说明", multiline: true },
  { key: "category_label", label: "分类展示名称" },
  { key: "sort_order", label: "展示顺序" },
];
const SOLUTION_FIELDS: FieldDefinition[] = [
  { key: "name", label: "场景名称" },
  { key: "english", label: "英文名称" },
  { key: "number", label: "序号" },
  { key: "image", label: "场景图片", image: true },
  { key: "intro", label: "场景简介", multiline: true },
  { key: "pain", label: "客户痛点", multiline: true },
  { key: "answer", label: "解决方案", multiline: true },
  { key: "value", label: "方案价值", multiline: true },
  { key: "sort_order", label: "展示顺序" },
];
const SITE_FIELDS: FieldDefinition[] = [
  { key: "company_name", label: "公司名称" },
  { key: "brand_name", label: "品牌名称" },
  { key: "home_slogan", label: "首页主标语", multiline: true },
  { key: "home_intro", label: "首页品牌简介", multiline: true },
  { key: "company_intro", label: "公司简介", multiline: true },
  { key: "vision", label: "公司愿景", multiline: true },
  { key: "phone", label: "联系电话" },
  { key: "email", label: "联系邮箱" },
  { key: "address", label: "公司地址", multiline: true },
  { key: "author_photo", label: "项目作者照片", image: true },
  { key: "author_name", label: "作者姓名" },
  { key: "author_intro", label: "作者介绍", multiline: true },
];

function displayValue(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

function AdminField({ definition, value, onChange, onUploadingChange }: {
  definition: FieldDefinition;
  value: unknown;
  onChange: (value: string) => void;
  onUploadingChange: (uploading: boolean) => void;
}) {
  const required = ["name", "category", "price", "selling", "scene", "image", "number", "english", "intro", "pain", "answer", "value", "company_name", "brand_name"].includes(definition.key);
  if (definition.image) return <AdminImageField label={definition.label} value={displayValue(value)} required={required} onChange={onChange} onUploadingChange={onUploadingChange} />;
  const controlClass = "mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100";
  return (
    <label className="block text-sm font-medium text-slate-700">
      {definition.label}{required && <span className="ml-1 text-red-600">*</span>}
      {definition.key === "category" ? (
        <select required value={displayValue(value)} onChange={event => onChange(event.target.value)} className={controlClass}>
          <option value="">请选择分类</option>
          {displayValue(value) && !SHOP_CATEGORIES.includes(displayValue(value)) && <option value={displayValue(value)}>{displayValue(value)}</option>}
          {SHOP_CATEGORIES.map(category => <option key={category} value={category}>{category}</option>)}
        </select>
      ) : definition.multiline ? (
        <textarea required={required} rows={4} value={displayValue(value)} placeholder={definition.placeholder} onChange={(event) => onChange(event.target.value)} className={`${controlClass} resize-y leading-6`} />
      ) : (
        <input required={required} min={definition.key === "sort_order" ? 0 : undefined} max={definition.key === "sort_order" ? 2147483647 : undefined} step={definition.key === "sort_order" ? 1 : undefined} type={definition.key === "sort_order" ? "number" : "text"} value={displayValue(value)} placeholder={definition.placeholder} onChange={(event) => onChange(event.target.value)} className={controlClass} />
      )}
    </label>
  );
}

export function AdminConsole() {
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [username, setUsername] = useState("admin");
  const [mustChangePassword, setMustChangePassword] = useState(false);
  const [section, setSection] = useState<Section>("messages");
  const [rows, setRows] = useState<Row[]>([]);
  const [newRow, setNewRow] = useState<Row | null>(null);
  const [deleted, setDeleted] = useState<{ resource: Section; row: Row } | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Row>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loginPassword, setLoginPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [operationBusy, setBusy] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const busy = operationBusy || imageUploading;
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const checkSession = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/session", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) { setAuthenticated(false); return; }
      setAuthenticated(Boolean(result.authenticated));
      setUsername(result.username ?? "admin");
      setMustChangePassword(Boolean(result.mustChangePassword));
    } catch {
      setAuthenticated(false);
      setError("暂时无法连接管理端，请检查服务器状态。");
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => { void checkSession(); }, 0);
    return () => window.clearTimeout(timer);
  }, [checkSession]);

  const loadRows = useCallback(async (resource: Section) => {
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch(`/api/admin/data?resource=${resource}`, { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "读取失败");
      const nextRows = result.data as Row[];
      setRows(nextRows);
      setDrafts(Object.fromEntries(nextRows.map((row) => [row.id, { ...row }])));
      setEditingId(null); setNewRow(null);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "读取数据失败。");
    } finally { setBusy(false); }
  }, []);

  useEffect(() => {
    if (!authenticated || mustChangePassword) return;
    const timer = window.setTimeout(() => { void loadRows(section); }, 0);
    return () => window.clearTimeout(timer);
  }, [authenticated, mustChangePassword, section, loadRows]);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password: loginPassword }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "登录失败。");
      setAuthenticated(true); setMustChangePassword(Boolean(result.mustChangePassword)); setLoginPassword(""); setNotice("登录成功。");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "登录失败。"); }
    finally { setBusy(false); }
  }

  async function changePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/password", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ currentPassword, newPassword }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "修改失败。");
      setMustChangePassword(false); setCurrentPassword(""); setNewPassword(""); setNotice("密码已更新。请妥善保管新密码。");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "修改密码失败。"); }
    finally { setBusy(false); }
  }

  function updateDraft(id: string, key: string, value: unknown) {
    setDrafts((current) => ({ ...current, [id]: { ...current[id], [key]: value } }));
  }

  function notifyPublicPages() {
    window.dispatchEvent(new Event("altree:content-updated"));
  }

  function addRow() {
    if (newRow) { setEditingId(NEW_ROW_ID); return; }
    const fields = section === "products" ? PRODUCT_FIELDS : SOLUTION_FIELDS;
    const row: Row = { ...Object.fromEntries(fields.map(field => [field.key, ""])), id: NEW_ROW_ID, sort_order: Math.max(0, ...rows.map(row => Number(row.sort_order ?? 0))) + 1, is_published: true };
    if (section === "products") { row.kind = "shop"; row.specs = []; row.featured = false; }
    if (section === "solutions") row.number = String(rows.length + 1).padStart(2, "0");
    setNewRow(row); setDrafts(current => ({ ...current, [NEW_ROW_ID]: row })); setEditingId(NEW_ROW_ID); setNotice(""); setError("");
  }

  function cancelNew() {
    setNewRow(null); setEditingId(null); setError("");
    setDrafts(current => { const next = { ...current }; delete next[NEW_ROW_ID]; return next; });
  }

  async function deleteRow(row: Row) {
    if (!window.confirm(`确定删除「${String(row.name)}」？删除后前台将不再展示，可撤销最近一次删除。`)) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/data", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource: section, id: row.id }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "删除失败。");
      setDeleted({ resource: section, row: result.data as Row });
      setRows(current => current.filter(item => item.id !== row.id));
      setDrafts(current => { const next = { ...current }; delete next[row.id]; return next; });
      if (editingId === row.id) setEditingId(null);
      setNotice(`已删除「${String(row.name)}」。`); notifyPublicPages();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "删除失败，请重试。"); }
    finally { setBusy(false); }
  }

  async function undoDelete() {
    if (!deleted) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const response = await fetch("/api/admin/data", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource: deleted.resource, id: deleted.row.id, data: deleted.row }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "恢复失败，请重试。");
      const restored = result.data as Row;
      if (section === deleted.resource) {
        setRows(current => [...current, restored].sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0)));
        setDrafts(current => ({ ...current, [restored.id]: restored }));
      }
      setDeleted(null); setNotice("已撤销删除，原记录已恢复。"); notifyPublicPages();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "恢复失败，请重试。"); }
    finally { setBusy(false); }
  }
  async function saveRow(row: Row) {
    const draft = drafts[row.id];
    if (!draft) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const data = { ...draft };
      if (section === "products" || section === "solutions") data.sort_order = Number(data.sort_order ?? 0);
      const creating = row.id === NEW_ROW_ID;
      const response = await fetch("/api/admin/data", { method: creating ? "POST" : "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resource: section, ...(creating ? {} : { id: row.id }), data }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "保存失败。");
      const saved = result.data as Row;
      setRows(current => (creating ? [...current, saved] : current.map(item => item.id === saved.id ? saved : item)).sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0)));
      setDrafts(current => { const next = { ...current, [saved.id]: saved }; delete next[NEW_ROW_ID]; return next; });
      setNewRow(null); setEditingId(null);
      setNotice(creating ? "添加成功。已上架的内容会在前台展示。" : "保存成功，前台内容已更新。"); notifyPublicPages();
    } catch (caught) { setError(caught instanceof Error ? caught.message : "保存失败。"); }
    finally { setBusy(false); }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setNewRow(null); setDeleted(null);
    setAuthenticated(false); setRows([]); setDrafts({}); setEditingId(null); setNotice("已安全退出。"); setError("");
  }

  const visibleRows = useMemo(() => section === "products" ? rows.filter((row) => row.kind === "shop") : rows, [rows, section]);

  if (authenticated === null) return <main className="grid min-h-screen place-items-center bg-slate-50 text-slate-500">正在验证管理员身份…</main>;

  if (!authenticated) return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12 text-slate-900">
      <form onSubmit={login} className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-xl shadow-slate-900/5 sm:p-10">
        <Link href="/" className="text-sm font-semibold tracking-[0.2em] text-blue-700">ALTREE <span className="font-normal tracking-normal text-slate-400">管理后台</span></Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-tight">管理员登录</h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">登录后管理产品、行业方案、公司信息与访客留言。</p>
        <label className="mt-7 block text-sm font-medium">管理员账号<input value={username} onChange={(event) => setUsername(event.target.value)} autoComplete="username" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600" required /></label>
        <label className="mt-4 block text-sm font-medium">密码<input type="password" value={loginPassword} onChange={(event) => setLoginPassword(event.target.value)} autoComplete="current-password" className="mt-2 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600" required /></label>
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        <button disabled={busy} className="mt-6 w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? "正在登录…" : "登录管理后台"}</button>
      </form>
    </main>
  );

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="text-sm font-semibold tracking-[0.2em] text-blue-700">ALTREE <span className="font-normal tracking-normal text-slate-400">管理后台</span></Link>
          <div className="flex items-center gap-3 text-sm"><span className="text-slate-500">{username}</span><button disabled={busy} onClick={() => void logout()} className="rounded-lg border border-slate-300 bg-white px-3 py-2 hover:bg-slate-100">退出登录</button></div>
        </header>
        {mustChangePassword ? (
          <section className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
            <p className="text-xs font-semibold tracking-[0.2em] text-blue-700">ACCOUNT SECURITY</p><h1 className="mt-3 text-2xl font-semibold">请先修改初始密码</h1><p className="mt-2 text-sm leading-6 text-slate-500">新密码至少 10 位，并包含字母和数字。修改完成后才能进入管理功能。</p>
            <form onSubmit={changePassword} className="mt-7 space-y-4">
              <input type="password" placeholder="当前初始密码" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} autoComplete="current-password" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600" required />
              <input type="password" placeholder="新密码（至少 10 位，含字母和数字）" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} autoComplete="new-password" className="w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-600" required />
              {error && <p role="alert" className="text-sm text-red-600">{error}</p>}<button disabled={busy} className="w-full rounded-xl bg-blue-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{busy ? "正在更新…" : "更新密码"}</button>
            </form>
          </section>
        ) : (
          <>
            <div className="mb-8"><p className="text-xs font-semibold tracking-[0.2em] text-blue-700">ALTREE CONTROL CENTER</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">内容管理</h1><p className="mt-2 text-sm text-slate-500">管理公开展示内容并查看访客咨询。</p></div>
            <nav className="mb-6 flex gap-2 overflow-x-auto pb-2">{SECTIONS.map((item) => <button key={item.id} disabled={busy} onClick={() => { if (item.id === section) return; if (newRow && !window.confirm("新增内容尚未保存，确定离开吗？")) return; setRows([]); setDrafts({}); setNewRow(null); setEditingId(null); setBusy(true); setSection(item.id); }} className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-medium ${section === item.id ? "bg-blue-700 text-white" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"}`}>{item.label}</button>)}</nav>
            {error && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}{notice && <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">{notice}</p>}
            {deleted && <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"><p>已删除「{String(deleted.row.name)}」。可撤销最近一次删除；刷新或退出后此入口消失。</p><button type="button" disabled={busy} onClick={() => void undoDelete()} className="rounded-lg border border-amber-300 bg-white px-4 py-2 font-medium disabled:opacity-50">撤销删除</button></div>}
            <section className="space-y-4">
              <div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">{SECTIONS.find((item) => item.id === section)?.label}</h2>{section === "products" && <p className="mt-1 text-sm text-slate-500">共 {visibleRows.length} 款商城商品</p>}</div><div className="flex gap-2">{(section === "products" || section === "solutions") && <button type="button" disabled={busy || Boolean(newRow)} onClick={addRow} className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">{section === "products" ? "添加商品" : "添加解决方案"}</button>}<button disabled={busy || Boolean(newRow)} onClick={() => void loadRows(section)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-100 disabled:opacity-50">刷新</button></div></div>
              {busy && rows.length === 0 ? <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-slate-500">正在读取…</p> : null}
              {!busy && !newRow && visibleRows.length === 0 ? <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">暂无数据</p> : null}
              {(newRow ? [newRow, ...visibleRows] : visibleRows).map((row, index) => {
                const draft = drafts[row.id] ?? row;
                const isOpen = editingId === row.id;
                const fields = section === "products" ? PRODUCT_FIELDS : section === "solutions" ? SOLUTION_FIELDS : SITE_FIELDS;
                const heading = row.id === NEW_ROW_ID ? (section === "products" ? "添加商品" : "添加解决方案") : String(row.name ?? row.company_name ?? `记录 ${index + 1}`);
                return (
                  <article key={row.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    {section === "messages" ? (
                      <div className="p-5 sm:p-6"><div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-semibold">{String(row.name ?? "访客")} {row.company ? <span className="font-normal text-slate-500">· {String(row.company)}</span> : null}</h3><p className="mt-1 text-sm text-slate-500">{String(row.email ?? "")} {row.phone ? `· ${String(row.phone)}` : ""}</p></div><span className="text-xs text-slate-400">{row.created_at ? new Date(String(row.created_at)).toLocaleString("zh-CN") : ""}</span></div><p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{String(row.content ?? "")}</p><p className="mt-3 text-xs text-slate-400">{row.is_read ? "已读" : "未读"}</p></div>
                    ) : (
                      <div className="p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div><h3 className="font-semibold">{heading}</h3><p className="mt-1 text-xs text-slate-500">{section === "products" ? `${String(row.category ?? "")} · ${String(row.price ?? "")}` : section === "solutions" ? String(row.english ?? "") : String(row.phone ?? "")}</p></div>
                          <div className="flex gap-2"><button type="button" disabled={busy} onClick={() => row.id === NEW_ROW_ID ? cancelNew() : setEditingId(isOpen ? null : row.id)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">{row.id === NEW_ROW_ID ? "取消添加" : isOpen ? "收起" : "编辑"}</button>{row.id !== NEW_ROW_ID && (section === "products" || section === "solutions") && <button type="button" disabled={busy} onClick={() => void deleteRow(row)} className="rounded-lg border border-red-200 px-3 py-2 text-sm text-red-700 hover:bg-red-50 disabled:opacity-50">删除</button>}</div>
                        </div>
                        {isOpen && (
                          <form onSubmit={event => { event.preventDefault(); void saveRow(row); }} className="mt-5 border-t border-slate-100 pt-5"><fieldset disabled={busy} className="min-w-0"><p className="mb-4 text-xs text-slate-500">带 * 为必填项。展示顺序越小越靠前；未上架的内容不对访客展示。</p>
                            <div className="grid gap-4 sm:grid-cols-2">
                              {fields.map((definition) => <AdminField key={definition.key} onUploadingChange={setImageUploading} definition={definition} value={draft[definition.key]} onChange={(value) => updateDraft(row.id, definition.key, value)} />)}
                              {section === "products" && <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={Boolean(draft.is_published)} onChange={(event) => updateDraft(row.id, "is_published", event.target.checked)} className="size-4 accent-blue-700" />商品已上架（取消勾选后前台隐藏）</label>}
                              {section === "solutions" && <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={Boolean(draft.is_published)} onChange={(event) => updateDraft(row.id, "is_published", event.target.checked)} className="size-4 accent-blue-700" />前台展示此方案</label>}
                              {section === "products" && row.kind === "catalog" && <label className="flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 text-sm font-medium text-slate-700"><input type="checkbox" checked={Boolean(draft.featured)} onChange={(event) => updateDraft(row.id, "featured", event.target.checked)} className="size-4 accent-blue-700" />首页精选产品</label>}
                            </div>
                            {section === "products" && Array.isArray(draft.specs) && (
                              <div className="mt-5 rounded-2xl bg-slate-50 p-4">
                                <div className="mb-3 flex items-center justify-between"><div><h4 className="text-sm font-semibold">产品参数</h4><p className="mt-1 text-xs text-slate-500">名称和值分别填写</p></div><button type="button" onClick={() => updateDraft(row.id, "specs", [...(draft.specs as Spec[]), { label: "", value: "" }])} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs hover:bg-slate-100">添加参数</button></div>
                                <div className="space-y-3">{(draft.specs as Spec[]).map((spec, specIndex) => <div key={`${row.id}-spec-${specIndex}`} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]"><input aria-label="参数名称" placeholder="参数名称" value={spec.label ?? ""} onChange={(event) => { const specs = [...draft.specs as Spec[]]; specs[specIndex] = { ...spec, label: event.target.value }; updateDraft(row.id, "specs", specs); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600" /><input aria-label="参数值" placeholder="参数值" value={spec.value ?? ""} onChange={(event) => { const specs = [...draft.specs as Spec[]]; specs[specIndex] = { ...spec, value: event.target.value }; updateDraft(row.id, "specs", specs); }} className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-600" /><button type="button" onClick={() => updateDraft(row.id, "specs", (draft.specs as Spec[]).filter((_, itemIndex) => itemIndex !== specIndex))} className="rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50">移除</button></div>)}</div>
                              </div>
                            )}
                            <div className="mt-5 flex justify-end"><button type="submit" className="rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50">{busy ? "正在保存…" : row.id === NEW_ROW_ID ? "保存并添加" : "保存修改"}</button></div>
                          </fieldset></form>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </section>
          </>
        )}
      </div>
    </main>
  );
}


