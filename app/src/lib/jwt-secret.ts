// Sumber kebenaran tunggal untuk secret JWT.
// Sengaja tanpa import `next/headers` agar aman dipakai di Proxy (edge runtime)
// maupun di route handler/server component.

const DEV_FALLBACK_SECRET = "parentech-dev-only-do-not-use-in-production";

let cachedKey: Uint8Array | null = null;

export function getJwtSecretKey(): Uint8Array {
  if (cachedKey) return cachedKey;

  const secret = process.env.JWT_SECRET;
  if (secret) {
    cachedKey = new TextEncoder().encode(secret);
    return cachedKey;
  }

  if (process.env.NODE_ENV === "production") {
    // Jangan pernah jatuh ke secret bawaan di production: siapa pun yang tahu
    // secret itu bisa memalsukan sesi user mana pun.
    throw new Error(
      "JWT_SECRET wajib di-set di production. Tambahkan ke environment variable aplikasi."
    );
  }

  cachedKey = new TextEncoder().encode(DEV_FALLBACK_SECRET);
  return cachedKey;
}
