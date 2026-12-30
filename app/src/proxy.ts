import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";
import { getJwtSecretKey } from "@/lib/jwt-secret";

// Next.js 16: middleware digantikan proxy (lihat node_modules/next/dist/docs).
export default async function proxy(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Logout harus selalu lolos — jangan sampai redirect loop kembali ke "/".
  if (path === "/api/auth/logout") {
    return NextResponse.next();
  }

  // Semua API diteruskan ke route handler masing-masing.
  // Route handler sudah mengecek sesi lewat getSession() dan menjawab 401 JSON,
  // jadi jangan redirect API request ke halaman /login (respons HTML akan
  // merusak fetch().json() di client).
  if (path.startsWith("/api/")) {
    return NextResponse.next();
  }

  // Halaman publik yang boleh dibuka siapa pun, termasuk user yang sudah login
  // (mis. membuka link reset password dari email saat masih punya sesi lama).
  const isPublicPath =
    path === "/login" ||
    path === "/register" ||
    path.startsWith("/forgot-password") ||
    path.startsWith("/reset-password") ||
    path.startsWith("/verify-email");

  const session = req.cookies.get("parentech_session")?.value;

  if (isPublicPath) {
    // User yang sudah login dan membuka /login atau /register -> dashboard.
    // Halaman reset/verify tetap boleh dibuka.
    if (session && (path === "/login" || path === "/register")) {
      try {
        await jwtVerify(session, getJwtSecretKey());
        return NextResponse.redirect(new URL("/", req.url));
      } catch {
        // Sesi tidak valid/kadaluarsa — biarkan tetap di halaman publik.
      }
    }
    return NextResponse.next();
  }

  // Halaman terproteksi — wajib sesi valid.
  if (!session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    await jwtVerify(session, getJwtSecretKey());
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match semua path kecuali file statis:
     * - _next/static, _next/image (aset build)
     * - favicon.ico dan aset publik berekstensi (.svg, .png, .jpg, .webp, .txt)
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|txt|xml)$).*)",
  ],
};
