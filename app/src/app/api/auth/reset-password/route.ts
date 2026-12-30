import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { token, password } = await req.json();

    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json({ error: "Password minimal 6 karakter" }, { status: 400 });
    }
    if (typeof token !== "string" || !token) {
      return NextResponse.json({ error: "Token tidak valid" }, { status: 400 });
    }

    // 1. Validasi token
    const resetRecord = await prisma.passwordResetToken.findUnique({
      where: { token }
    });

    if (!resetRecord || resetRecord.expires < new Date()) {
      return NextResponse.json({ error: "Token tidak valid atau sudah kadaluarsa" }, { status: 400 });
    }

    // 2. Hash password baru
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Update password user & hapus token (Transaction)
    await prisma.$transaction([
      prisma.parent.update({
        where: { email: resetRecord.email },
        data: { password: hashedPassword, passwordChangedAt: new Date() }
      }),
      prisma.passwordResetToken.delete({
        where: { token }
      })
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
