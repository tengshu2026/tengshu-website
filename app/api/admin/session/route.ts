import { NextResponse } from "next/server";
import { requireActiveAdmin } from "@/lib/admin-auth";

export async function GET() {
  try {
    const { admin } = await requireActiveAdmin();
    if (!admin) return NextResponse.json({ authenticated: false }, { status: 401 });
    return NextResponse.json({ authenticated: true, username: admin.username, mustChangePassword: admin.must_change_password });
  } catch (error) {
    console.error("Admin session check failed", error);
    return NextResponse.json({ error: "无法校验管理端登录状态。" }, { status: 500 });
  }
}
