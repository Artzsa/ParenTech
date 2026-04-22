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

    // 4. Kirim Email (Resend)
    const resetUrl = `${new URL(req.url).origin}/reset-password/${token}`;
    
    if (process.env.RESEND_API_KEY) {
      const { Resend } = await import("resend");
      const resend = new Resend(process.env.RESEND_API_KEY);
      
      await resend.emails.send({
        from: 'ParenTech <onboarding@resend.dev>', // Pakai default Resend dulu kalau belum punya domain
        to: email,
        subject: 'Reset Password ParenTech',
        html: `
          <div style="font-family: sans-serif; padding: 20px; color: #334155;">
            <h2 style="color: #0d9488;">Reset Password ParenTech</h2>
            <p>Halo,</p>
            <p>Kami menerima permintaan untuk mereset password akun ParenTech Anda. Klik tombol di bawah untuk melanjutkannya:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #0d9488; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0;">Reset Password Saya</a>
            <p>Link ini akan kadaluarsa dalam 1 jam.</p>
            <p>Jika Anda tidak merasa meminta ini, abaikan saja email ini.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin-top: 40px;" />
            <p style="font-size: 0.8rem; color: #94a3b8;">ParenTech — The Parenting Engine</p>
          </div>
        `
      });
    }

    console.log(`[PARENTECH] Reset Password Link generated for ${email}`);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
