// One-time, idempotent setup using the existing server-only service_role key.
async function main() {
  const { loadEnvConfig } = await import("@next/env");
loadEnvConfig(process.cwd());
  const env = process.env.NEXT_PUBLIC_CLOUDBASE_ENV;
  const key = process.env.CLOUDBASE_API_KEY;
  const bucket = process.env.CLOUDBASE_STORAGE_BUCKET || "altree-images";
  if (!env || !key || !/^[a-z0-9_-]+$/.test(bucket)) throw new Error("Missing or invalid server configuration");
  const base = "https://" + env + ".api.tcloudbasegateway.com";
  const headers = { Authorization: "Bearer " + key, "Content-Type": "application/json" };
  async function request(path, options = {}) {
    const res = await fetch(base + path, { ...options, headers, redirect: "error", signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(path + " failed (" + res.status + ")");
    const body = await res.text();
    return body ? JSON.parse(body) : null;
  }
  const buckets = await request("/v1/storages/bucket/");
  const existing = buckets.find(item => item.id === bucket);
  if (existing && !existing.public) throw new Error("Configured image bucket is private; choose a dedicated public image bucket.");
  if (!existing) {
    await request("/v1/storages/bucket/", { method: "POST", body: JSON.stringify({ id: bucket, name: bucket, public: true, file_size_limit: 3 * 1024 * 1024, allowed_mime_types: ["image/webp"] }) });
  }
  console.log("Public image bucket ready: " + bucket);
  try {
    await request("/v1/rdb/rest/site_info?select=id,author_photo,author_name,author_intro&limit=1");
    console.log("Author fields verified through the REST API.");
  } catch {
    console.error("Author fields are not accessible. Run sql/003_author_profile.sql in the CloudBase SQL editor and retry.");
    process.exitCode = 1;
  }
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
