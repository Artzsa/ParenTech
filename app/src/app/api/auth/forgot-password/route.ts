import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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

    // 4. Kirim Email (Logika Resend di sini nanti)
    const resetUrl = `${new URL(req.url).origin}/reset-password/${token}`;
    console.log(`[PARENTECH] Reset Password Link for ${email}: ${resetUrl}`);

    // TODO: Implement Resend here
    /*
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: 'ParenTech <noreply@parentech.id>',
      to: email,
      subject: 'Reset Password ParenTech',
      html: `<p>Klik link berikut untuk reset password Anda:</p><a href="${resetUrl}">${resetUrl}</a>`
    });
    */

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
