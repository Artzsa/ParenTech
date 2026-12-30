import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { getJwtSecretKey } from "@/lib/jwt-secret";
import { prisma } from "@/lib/prisma";

export async function createSession(userId: string) {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const session = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecretKey());

  const cookieStore = await cookies();
  cookieStore.set("parentech_session", session, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  });
}

export async function getSession() {
  const cookieStore = await cookies();
  const session = cookieStore.get("parentech_session")?.value;
  if (!session) return null;

  try {
    const { payload } = await jwtVerify(session, getJwtSecretKey(), {
      algorithms: ["HS256"],
    });
    const userId = payload.userId as string;
    if (!userId) return null;

    // Cabut sesi lama yang diterbitkan sebelum password terakhir diganti
    // (mis. setelah reset password dari perangkat lain).
    const parent = await prisma.parent.findUnique({
      where: { id: userId },
      select: { passwordChangedAt: true },
    });
    if (!parent) return null;
    const issuedAtSec = typeof payload.iat === "number" ? payload.iat : 0;
    if (
      parent.passwordChangedAt &&
      issuedAtSec < Math.floor(parent.passwordChangedAt.getTime() / 1000)
    ) {
      return null;
    }
    return { userId };
  } catch {
    return null;
  }
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete("parentech_session");
}
