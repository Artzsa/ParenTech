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
      
      const parent = await prisma.parent.create({
        data: { name, email, password: hashedPassword, emailVerified: new Date() }, // Langsung tandai verifikasi
      });

      await createSession(parent.id);
      return NextResponse.json({ success: true });
    }

    if (action === "login") {
      const { email, password } = body;
      const parent = await prisma.parent.findUnique({ where: { email } });

      if (!parent || !(await bcrypt.compare(password, parent.password))) {
        return NextResponse.json({ error: "Email atau password salah" }, { status: 401 });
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
