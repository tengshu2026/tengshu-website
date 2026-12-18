import "server-only";
import { randomUUID } from "node:crypto";

export async function storeImage(bytes: Buffer): Promise<string> {
  const env = process.env.NEXT_PUBLIC_CLOUDBASE_ENV;
  const apiKey = process.env.CLOUDBASE_API_KEY;
  const bucket = process.env.CLOUDBASE_STORAGE_BUCKET || "altree-images";
  if (!env || !apiKey || !/^[a-z0-9_-]+$/.test(bucket)) throw new Error("Invalid image storage configuration");
  const url = new URL(
    "/v1/storages/object/" + bucket + "/" + randomUUID() + ".webp",
    "https://" + env + ".api.tcloudbasegateway.com",
  );
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + apiKey, "Content-Type": "image/webp", "Cache-Control": "max-age=31536000", "x-upsert": "false" },
    body: new Uint8Array(bytes),
    redirect: "error",
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error("CloudBase image upload failed (" + response.status + ")");
  return url.toString();
}
