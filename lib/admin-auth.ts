import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { adminTableRequest } from "@/lib/admin-db";

export const ADMIN_COOKIE = "altree_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;
const DEFAULT_USERNAME = "admin";
const DEFAULT_PASSWORD = "123456";

export type AdminRecord = {
  id: string;
  username: string;
  password_hash: string;
  must_change_password: boolean;
};
type SessionPayload = { username: string; exp: number };

function sessionSecret() {
  const key = process.env.CLOUDBASE_API_KEY;
  if (!key) throw new Error("管理端服务端配置缺失");
  return createHmac("sha256", key).update("altree-admin-session-v1").digest();
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, encoded: string) {
  const [algorithm, salt, expectedHex] = encoded.split("$");
  if (algorithm !== "scrypt" || !salt || !expectedHex || !/^[a-f0-9]+$/i.test(expectedHex)) return false;
  const expected = Buffer.from(expectedHex, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function createSession(username: string) {
  const payload = Buffer.from(JSON.stringify({ username, exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS } satisfies SessionPayload)).toString("base64url");
  const signature = createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
  return { token: `${payload}.${signature}`, maxAge: SESSION_SECONDS };
}

export function verifySessionToken(token?: string | null): SessionPayload | null {
  if (!token) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;
  const expected = createHmac("sha256", sessionSecret()).update(payload).digest();
  const received = Buffer.from(signature, "base64url");
  if (received.length !== expected.length || !timingSafeEqual(received, expected)) return null;
  try {
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as SessionPayload;
    if (!decoded.username || decoded.exp <= Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch { return null; }
}

export async function getCookieSession() {
  const jar = await cookies();
  return verifySessionToken(jar.get(ADMIN_COOKIE)?.value);
}

export async function findAdmin(username: string) {
  const rows = await adminTableRequest<AdminRecord[]>("admins", {
    query: {
      select: "id,username,password_hash,must_change_password",
      username: `eq.${username}`,
      limit: "1",
    },
  });
  return rows[0] ?? null;
}

export async function ensureInitialAdmin() {
  const existing = await findAdmin(DEFAULT_USERNAME);
  if (existing) return;
  try {
    await adminTableRequest("admins", {
      method: "POST",
      body: {
        username: DEFAULT_USERNAME,
        password_hash: hashPassword(DEFAULT_PASSWORD),
        must_change_password: true,
      },
    });
  } catch (error) {
    // A parallel first login may create the unique admin row first.
    if (!await findAdmin(DEFAULT_USERNAME)) throw error;
  }
}

export async function requireActiveAdmin() {
  const session = await getCookieSession();
  if (!session) return { session: null, admin: null };
  const admin = await findAdmin(session.username);
  if (!admin) return { session: null, admin: null };
  return { session, admin };
}
