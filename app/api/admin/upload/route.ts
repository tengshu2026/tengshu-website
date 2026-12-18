import { NextResponse } from "next/server";
import sharp from "sharp";
import { requireActiveAdmin } from "@/lib/admin-auth";
import { storeImage } from "@/lib/cloudbase-storage";
import { IMAGE_MIME_TYPES, MAX_IMAGE_BYTES } from "@/lib/image-upload";

export const runtime = "nodejs";
const MAX_REQUEST_BYTES = MAX_IMAGE_BYTES + 64 * 1024;

// Bound the streamed body as well as Content-Length before parsing multipart data.
async function readForm(request: Request): Promise<FormData> {
  if (Number(request.headers.get("content-length")) > MAX_REQUEST_BYTES) throw new RangeError("Too large");
  if (!request.body) throw new TypeError("Empty body");
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > MAX_REQUEST_BYTES) { await reader.cancel(); throw new RangeError("Too large"); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return new Response(new Uint8Array(Buffer.concat(chunks)), {
    headers: { "Content-Type": request.headers.get("content-type") || "" },
  }).formData();
}

export async function POST(request: Request) {
  try {
    const { admin } = await requireActiveAdmin();
    if (!admin) return NextResponse.json({ error: "请先登录。" }, { status: 401 });
    if (admin.must_change_password) return NextResponse.json({ error: "请先修改初始密码。" }, { status: 403 });
    if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({ error: "请求来源不正确。" }, { status: 403 });
    let form: FormData;
    try { form = await readForm(request); }
    catch (error) {
      const oversized = error instanceof RangeError;
      return NextResponse.json({ error: oversized ? "图片不能超过 3 MB。" : "无法读取图片，请重新选择。" }, { status: oversized ? 413 : 400 });
    }
    const file = form.get("file");
    if (!(file instanceof File) || !file.size || !IMAGE_MIME_TYPES.includes(file.type)) return NextResponse.json({ error: "请选择 JPG、PNG 或 WebP 图片。" }, { status: 400 });
    if (file.size > MAX_IMAGE_BYTES) return NextResponse.json({ error: "图片不能超过 3 MB。" }, { status: 413 });
    let output: Buffer;
    try {
      const image = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000, failOn: "warning" });
      const metadata = await image.metadata();
      if (!["jpeg", "png", "webp"].includes(metadata.format ?? "") || (metadata.pages ?? 1) > 1) throw new Error("Unsupported image");
      // Normalize orientation and strip EXIF, including GPS data, from public images.
      output = await image.rotate().resize({ width: 2560, height: 2560, fit: "inside", withoutEnlargement: true }).webp({ quality: 88 }).toBuffer();
    } catch {
      return NextResponse.json({ error: "图片无法识别、损坏或尺寸过大，请选择普通 JPG、PNG、WebP 静态照片。" }, { status: 400 });
    }
    if (output.length > MAX_IMAGE_BYTES) return NextResponse.json({ error: "图片处理后仍超过 3 MB，请选择较小的图片。" }, { status: 413 });
    const url = await storeImage(output);
    return NextResponse.json({ url }, { status: 201 });
  } catch (error) {
    console.error("Admin image upload failed", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "图片上传失败，请稍后重试或检查云存储配置。原图片未被替换。" }, { status: 500 });
  }
}
