import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const { email, otp } = await req.json();

    // 1. Cek OTP di DB
    const verification = await prisma.verificationToken.findUnique({
      where: { email }
    });

    if (!verification || verification.otp !== otp || verification.expires < new Date()) {
      return NextResponse.json({ error: "Kode OTP salah atau sudah kadaluarsa" }, { status: 400 });
    }

    // 2. Tandai email terverifikasi & hapus token (Transaction)
    const parent = await prisma.$transaction(async (tx) => {
      const p = await tx.parent.update({
        where: { email },
        data: { emailVerified: new Date() }
      });
      await tx.verificationToken.delete({
        where: { email }
      });
      return p;
    });

    // 3. Login otomatis setelah verifikasi
    await createSession(parent.id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Verification error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
