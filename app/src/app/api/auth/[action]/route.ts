import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import bcrypt from "bcryptjs";

// Helper: build a logout redirect response that properly clears the cookie
function buildLogoutResponse(req: Request) {
  const response = NextResponse.redirect(new URL("/login", req.url));
  // Must match ALL attributes of the original Set-Cookie to guarantee deletion
  response.cookies.set("parentech_session", "", {
    expires: new Date(0),
    maxAge: 0,
    path: "/",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return response;
}

// GET /api/auth/logout — browser navigates here directly (window.location.href)
export async function GET(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;
  if (action === "logout") {
    return buildLogoutResponse(req);
  }
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}

// POST /api/auth/login | register | logout
export async function POST(req: Request, { params }: { params: Promise<{ action: string }> }) {
  const { action } = await params;

  try {
    if (action === "logout") {
      return buildLogoutResponse(req);
    }

    const body = await req.json();

    if (action === "register") {
      const { name, email, password } = body;
      
      const existing = await prisma.parent.findUnique({ where: { email } });
      if (existing) {
        return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      
      // 1. Buat User (Belum Verifikasi)
      await prisma.parent.create({
        data: { name, email, password: hashedPassword },
      });

      // 2. Generate 6 Digit OTP
      const otp = Math.floor(100000 + Math.random() * 900000).toString();
      const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 menit

      // 3. Simpan OTP di DB
      await prisma.verificationToken.upsert({
        where: { email },
        update: { otp, expires },
        create: { email, otp, expires },
      });

      // 4. Kirim Email (Resend)
      if (process.env.RESEND_API_KEY) {
        const { Resend } = await import("resend");
        const resend = new Resend(process.env.RESEND_API_KEY);
        await resend.emails.send({
          from: 'ParenTech <onboarding@resend.dev>',
          to: email,
          subject: 'Kode Verifikasi ParenTech',
          html: `<div style="font-family: sans-serif; padding: 20px;">
            <h2 style="color: #0d9488;">Verifikasi Akun ParenTech</h2>
            <p>Halo ${name},</p>
            <p>Terima kasih telah mendaftar di ParenTech. Gunakan kode OTP berikut untuk memverifikasi akun Anda:</p>
            <div style="font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #0d9488; padding: 20px 0;">${otp}</div>
            <p>Kode ini berlaku selama 10 menit. Jangan berikan kode ini kepada siapapun.</p>
          </div>`
        });
      }

      console.log(`[PARENTECH] OTP for ${email}: ${otp}`);
      return NextResponse.json({ success: true, needsVerification: true, email });
    }

    if (action === "login") {
      const { email, password } = body;
      const parent = await prisma.parent.findUnique({ where: { email } });

      if (!parent || !(await bcrypt.compare(password, parent.password))) {
        return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
      }

      if (!parent.emailVerified) {
        // Generate OTP baru kalau mau login tapi belum verifikasi
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        const expires = new Date(Date.now() + 10 * 60 * 1000);
        await prisma.verificationToken.upsert({
          where: { email },
          update: { otp, expires },
          create: { email, otp, expires },
        });

        // Kirim ulang email
        if (process.env.RESEND_API_KEY) {
          const { Resend } = await import("resend");
          const resend = new Resend(process.env.RESEND_API_KEY);
          await resend.emails.send({
            from: 'ParenTech <onboarding@resend.dev>',
            to: email,
            subject: 'Kode Verifikasi ParenTech',
            html: `<p>Kode OTP Anda: <b>${otp}</b></p>`
          });
        }

        return NextResponse.json({ 
          error: "Email belum diverifikasi", 
          needsVerification: true, 
          email 
        }, { status: 403 });
      }

      await createSession(parent.id);
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("Auth error:", error);
    return NextResponse.json({ error: "Terjadi kesalahan server" }, { status: 500 });
  }
}
