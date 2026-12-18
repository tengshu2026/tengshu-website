import { NextResponse } from "next/server";
import { hashPassword, requireActiveAdmin, verifyPassword } from "@/lib/admin-auth";
import { adminTableRequest } from "@/lib/admin-db";

export async function POST(request: Request) {
  try {
    const { admin } = await requireActiveAdmin();
    if (!admin) return NextResponse.json({ error: "请先登录。" }, { status: 401 });
    const body = await request.json() as { currentPassword?: unknown; newPassword?: unknown };
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    if (newPassword.length < 10 || newPassword.length > 128 || !/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      return NextResponse.json({ error: "新密码至少 10 位，并同时包含字母和数字。" }, { status: 400 });
    }
    if (!verifyPassword(currentPassword, admin.password_hash)) return NextResponse.json({ error: "当前密码不正确。" }, { status: 400 });

    const rows = await adminTableRequest<unknown[]>("admins", {
      method: "PATCH",
      query: { id: `eq.${admin.id}`, select: "id" },
      body: { password_hash: hashPassword(newPassword), must_change_password: false, updated_at: new Date().toISOString() },
    });
    if (!rows.length) return NextResponse.json({ error: "??????????" }, { status: 401 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin password change failed", error);
    return NextResponse.json({ error: "密码修改失败，请稍后重试。" }, { status: 500 });
  }
}



