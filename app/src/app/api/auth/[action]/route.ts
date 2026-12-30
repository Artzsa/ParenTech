import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createSession } from "@/lib/auth";
import { sendVerificationOtp } from "@/lib/email";
import bcrypt from "bcryptjs";
import crypto from "crypto";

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

function normalizeEmail(email: unknown): string {
  return typeof email === "string" ? email.trim().toLowerCase() : "";
}

function generateOtp(): string {
  return crypto.randomInt(0, 1_000_000).toString().padStart(6, "0");
}

async function issueVerificationOtp(email: string) {
  const otp = generateOtp();
  const expires = new Date(Date.now() + 10 * 60 * 1000); // 10 menit
  await prisma.verificationToken.upsert({
    where: { email },
    update: { otp, expires },
    create: { email, otp, expires },
  });
  await sendVerificationOtp(email, otp);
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
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const email = normalizeEmail(body.email);
      const password = typeof body.password === "string" ? body.password : "";

      if (!name || !email || !email.includes("@")) {
        return NextResponse.json({ error: "Nama dan email yang valid wajib diisi" }, { status: 400 });
      }
      if (password.length < 6) {
        return NextResponse.json({ error: "Password minimal 6 karakter" }, { status: 400 });
      }

      const existing = await prisma.parent.findUnique({ where: { email } });
      if (existing?.emailVerified) {
        return NextResponse.json({ error: "Email sudah terdaftar" }, { status: 400 });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      if (existing) {
        // Akun belum terverifikasi: perbarui kredensial lalu kirim OTP baru.
        await prisma.parent.update({
          where: { email },
          data: { name, password: hashedPassword },
        });
      } else {
        await prisma.parent.create({
          data: { name, email, password: hashedPassword, emailVerified: null },
        });
      }

      await issueVerificationOtp(email);
      return NextResponse.json({ success: true, needsVerification: true, email });
    }

    if (action === "login") {
      const email = normalizeEmail(body.email);
      const password = typeof body.password === "string" ? body.password : "";
      const parent = email ? await prisma.parent.findUnique({ where: { email } }) : null;

      if (!parent || !(await bcrypt.compare(password, parent.password))) {
        return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
      }

      if (!parent.emailVerified) {
        await issueVerificationOtp(parent.email);
        return NextResponse.json(
          {
            error: "Email belum terverifikasi. Kode OTP baru telah dikirim.",
            needsVerification: true,
            email: parent.email,
          },
          { status: 403 }
        );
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
