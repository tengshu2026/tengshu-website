import "server-only";

type AdminRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  query?: Record<string, string>;
  body?: unknown;
};

function getConfig() {
  const env = process.env.NEXT_PUBLIC_CLOUDBASE_ENV;
  const apiKey = process.env.CLOUDBASE_API_KEY;
  if (!env || !apiKey) throw new Error("CloudBase 管理端服务端配置缺失");
  return {
    apiKey,
    baseUrl: `https://${env}.api.tcloudbasegateway.com/v1/rdb/rest`,
  };
}

export async function adminTableRequest<T>(table: string, options: AdminRequestOptions = {}): Promise<T> {
  if (!/^[a-z_]+$/.test(table)) throw new Error("Invalid admin table name");
  const { apiKey, baseUrl } = getConfig();
  const url = new URL(`${baseUrl}/${table}`);
  for (const [key, value] of Object.entries(options.query ?? {})) url.searchParams.set(key, value);

  const response = await fetch(url, {
    method: options.method ?? "GET",
    cache: "no-store",
    redirect: "error",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      Accept: "application/json",
      "Content-Type": "application/json",
      "Accept-Profile": "public",
      "Content-Profile": "public",
      ...(options.method === "POST" || options.method === "PATCH" || options.method === "DELETE" ? { Prefer: "return=representation" } : {}),
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    signal: AbortSignal.timeout(15_000),
  });

  const responseText = await response.text();
  if (!response.ok) {
    console.error("CloudBase admin REST request failed", {
      table,
      method: options.method ?? "GET",
      status: response.status,
    });
    throw new Error(`CloudBase admin REST request failed (${response.status})`);
  }
  if (!responseText) return [] as T;
  try {
    return JSON.parse(responseText) as T;
  } catch {
    throw new Error("CloudBase admin REST returned invalid JSON");
  }
}
