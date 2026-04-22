import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const secretKey = process.env.JWT_SECRET || "parentech-super-secret-key-for-dev";
const key = new TextEncoder().encode(secretKey);

export default async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // Logout must ALWAYS pass through — never redirect back to /
  if (path === "/api/auth/logout") {
    return NextResponse.next();
  }

  // Other auth API paths and public pages
  const isPublicPath = 
    path === "/login" || 
    path === "/register" || 
    path.startsWith("/forgot-password") || 
    path.startsWith("/reset-password") ||
    path.startsWith("/verify-email") ||
    path.startsWith("/api/auth");

  const session = req.cookies.get("parentech_session")?.value;

  if (isPublicPath) {
    // If authenticated user tries to visit /login or /register, send to dashboard
    if (session) {
      try {
        await jwtVerify(session, key);
        return NextResponse.redirect(new URL("/", req.url));
      } catch {
        // Invalid/expired session — let them stay on the public path
      }
    }
    return NextResponse.next();
  }

  // Protected path — require valid session
  if (!session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  try {
    await jwtVerify(session, key);
    return NextResponse.next();
  } catch {
    return NextResponse.redirect(new URL("/login", req.url));
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
