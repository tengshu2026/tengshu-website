import { NextResponse } from "next/server";
import { ADMIN_COOKIE, createSession, ensureInitialAdmin, findAdmin, verifyPassword } from "@/lib/admin-auth";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { username?: unknown; password?: unknown };
    const username = typeof body.username === "string" ? body.username.trim() : "";
    const password = typeof body.password === "string" ? body.password : "";
    if (!username || !password || username.length > 80 || password.length > 256) {
      return NextResponse.json({ error: "请输入有效的账号和密码。" }, { status: 400 });
    }

    await ensureInitialAdmin();
    const admin = await findAdmin(username);
    if (!admin || !verifyPassword(password, admin.password_hash)) {
      return NextResponse.json({ error: "账号或密码错误。" }, { status: 401 });
    }

    const { token, maxAge } = createSession(admin.username);
    const response = NextResponse.json({ username: admin.username, mustChangePassword: admin.must_change_password });
    response.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge,
    });
    return response;
  } catch (error) {
    console.error("Admin login failed", error);
    return NextResponse.json({ error: "登录服务暂不可用，请检查服务端数据库配置。" }, { status: 500 });
  }
}
