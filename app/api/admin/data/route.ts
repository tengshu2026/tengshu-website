import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireActiveAdmin } from "@/lib/admin-auth";
import { adminTableRequest } from "@/lib/admin-db";

const TABLES = new Set(["messages", "products", "solutions", "site_info"]);
const EDITABLE_FIELDS: Record<string, Set<string>> = {
  products: new Set(["kind", "name", "category", "category_label", "tagline", "description", "applications", "featured", "is_published", "specs", "price", "selling", "scene", "image", "sort_order"]),
  solutions: new Set(["number", "name", "english", "image", "intro", "pain", "answer", "value", "sort_order", "is_published"]),
  site_info: new Set(["company_name", "brand_name", "home_slogan", "home_intro", "company_intro", "vision", "phone", "email", "address", "author_photo", "author_name", "author_intro"]),
};

export async function GET(request: Request) {
  try {
    const { admin } = await requireActiveAdmin();
    if (!admin) return NextResponse.json({ error: "请先登录。" }, { status: 401 });
    if (admin.must_change_password) return NextResponse.json({ error: "首次登录请先修改密码。" }, { status: 403 });
    const resource = new URL(request.url).searchParams.get("resource") ?? "";
    if (!TABLES.has(resource)) return NextResponse.json({ error: "未知数据类型。" }, { status: 400 });
    const query: Record<string, string> = { select: "*" };
    if (resource === "messages") query.order = "created_at.desc";
    else if (resource !== "site_info") query.order = "sort_order.asc";
    const data = await adminTableRequest<unknown[]>(resource, { query });
    return NextResponse.json({ data });
  } catch (error) {
    console.error("Admin data read failed", error);
    return NextResponse.json({ error: "数据读取失败，请检查数据库配置。" }, { status: 500 });
  }
}

function validateFields(resource: string, data: Record<string, unknown>, creating: boolean): string | null {
  const required: Record<string, string[]> = {
    products: creating ? ["name", "category", "price", "selling", "scene", "image"] : ["name", "category", "image"],
    solutions: ["number", "name", "english", "image", "intro", "pain", "answer", "value"],
    site_info: ["company_name", "brand_name"],
  };
  const labels: Record<string, string> = { name: "名称", category: "分类", price: "价格", selling: "卖点", scene: "适用场景", image: "图片地址", number: "序号", english: "英文名称", intro: "简介", pain: "客户痛点", answer: "解决方案", value: "方案价值", company_name: "公司名称", brand_name: "品牌名称" };
  for (const key of required[resource] ?? []) {
    if ((creating || key in data) && (typeof data[key] !== "string" || !data[key].trim())) return `请填写${labels[key] ?? key}。`;
  }
  for (const [key, value] of Object.entries(data)) {
    if (key === "sort_order") {
      if (!Number.isInteger(value) || Number(value) < 0 || Number(value) > 2147483647) return "展示顺序必须是 0 到 2147483647 之间的整数。";
    } else if (key === "is_published" || key === "featured") {
      if (typeof value !== "boolean") return "展示状态格式不正确。";
    } else if (key === "specs") {
      if (!Array.isArray(value) || value.length > 50 || value.some(item => !item || typeof item !== "object" || typeof item.label !== "string" || !item.label.trim() || typeof item.value !== "string" || !item.value.trim())) return "请完整填写每条参数的名称和值，或移除空参数（最多 50 条）。";
    } else if (value !== null && (typeof value !== "string" || value.length > 20000)) return "字段内容格式不正确或过长。";
  }
  if (resource === "products" && "kind" in data && !["shop", "catalog"].includes(String(data.kind))) return "商品类型不正确。";
  if (typeof data.image === "string" && !/^(https?:\/\/|\/(?!\/))\S+$/i.test(data.image)) return "图片地址须为 http(s) 链接或以 / 开头的站内路径，不能包含空格。";
  if (typeof data.author_photo === "string" && data.author_photo && !/^(https?:\/\/|\/(?!\/))\S+$/i.test(data.author_photo)) return "作者照片地址须为 http(s) 链接或站内路径。";
  return null;
}

async function mutate(request: Request, method: "POST" | "PATCH" | "DELETE") {
  try {
    const { admin } = await requireActiveAdmin();
    if (!admin) return NextResponse.json({ error: "请先登录。" }, { status: 401 });
    if (admin.must_change_password) return NextResponse.json({ error: "首次登录请先修改密码。" }, { status: 403 });
    const body = await request.json() as { resource?: unknown; id?: unknown; data?: unknown };
    const resource = typeof body.resource === "string" ? body.resource : "";
    const id = typeof body.id === "string" ? body.id : "";
    if (!Object.hasOwn(EDITABLE_FIELDS, resource) || (method !== "PATCH" && !["products", "solutions"].includes(resource))) return NextResponse.json({ error: "此内容不支持该操作。" }, { status: 400 });
    if ((method !== "POST" || id) && !/^[a-zA-Z0-9_-]{1,120}$/.test(id)) return NextResponse.json({ error: "记录编号不正确。" }, { status: 400 });
    const origin = request.headers.get("origin");
    if (origin && origin !== new URL(request.url).origin) return NextResponse.json({ error: "请求来源不正确。" }, { status: 403 });
    if (method === "DELETE") {
      const rows = await adminTableRequest<unknown[]>(resource, { method, query: { id: `eq.${id}` } });
      if (!rows.length) return NextResponse.json({ error: "记录不存在或已被删除。" }, { status: 404 });
      return NextResponse.json({ success: true, data: rows[0] });
    }
    if (typeof body.data !== "object" || body.data === null || Array.isArray(body.data)) return NextResponse.json({ error: "提交的数据格式不正确。" }, { status: 400 });
    const data = Object.fromEntries(Object.entries(body.data).filter(([key]) => EDITABLE_FIELDS[resource].has(key)));
    if (Object.keys(data).length === 0) return NextResponse.json({ error: "没有可保存的字段。" }, { status: 400 });
    if (method === "POST") {
      data.sort_order ??= 0;
      data.is_published ??= true;
      if (resource === "products") { data.kind = "shop"; data.specs ??= []; data.featured ??= false; }
    }
    const validationError = validateFields(resource, data, method === "POST");
    if (validationError) return NextResponse.json({ error: validationError }, { status: 400 });
    if (resource === "site_info" && ["author_name", "author_intro", "author_photo"].some(key => key in data)) {
      try {
        await adminTableRequest("site_info", { query: { select: "id,author_name,author_intro,author_photo", limit: "1" } });
      } catch {
        return NextResponse.json({ error: "暂时无法保存作者信息。请确认已在 CloudBase SQL 编辑器执行 sql/003_author_profile.sql，新增作者字段后重试；如已执行，请检查数据库连接。" }, { status: 503 });
      }
    }
    data.updated_at = new Date().toISOString();
    if (method === "POST") data.id = id || randomUUID();
    const rows = await adminTableRequest<unknown[]>(resource, { method, ...(method === "PATCH" ? { query: { id: `eq.${id}` } } : {}), body: data });
    if (!rows.length) return NextResponse.json({ error: "记录不存在或已被删除。" }, { status: 404 });
    return NextResponse.json({ success: true, data: rows[0] }, { status: method === "POST" ? 201 : 200 });
  } catch (error) {
    if (error instanceof SyntaxError) return NextResponse.json({ error: "提交的数据格式不正确。" }, { status: 400 });
    console.error("Admin data mutation failed", error);
    return NextResponse.json({ error: "保存失败，请检查字段内容后重试。" }, { status: 500 });
  }
}

export async function POST(request: Request) { return mutate(request, "POST"); }
export async function PATCH(request: Request) { return mutate(request, "PATCH"); }
export async function DELETE(request: Request) { return mutate(request, "DELETE"); }
