import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import crypto from "crypto";

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    // 1. Cek email
    const parent = await prisma.parent.findUnique({ where: { email } });
    if (!parent) {
      // Demi keamanan, tetap kirim sukses meski email tidak ada
      return NextResponse.json({ success: true, message: "Jika email terdaftar, instruksi reset akan dikirim." });
    }

    // 2. Generate token & expiry
    const token = crypto.randomBytes(32).toString("hex");
    const expires = new Date(Date.now() + 3600000); // 1 jam

    // 3. Simpan di DB
    await prisma.passwordResetToken.upsert({
      where: { email },
      update: { token, expires },
      create: { email, token, expires },
    });

    // 4. Kirim Email (Resend)
    const resetUrl = `${new URL(req.url).origin}/reset-password/${token}`;
    await sendPasswordResetEmail(email, resetUrl);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
