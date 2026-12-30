// Pengiriman email transaksional via Resend.
// Jika RESEND_API_KEY belum di-set, fungsi hanya mencatat ke log saat development
// agar alur tetap bisa dites tanpa mengirim email sungguhan.

const FROM = "ParenTech <onboarding@resend.dev>";

async function sendEmail(to: string, subject: string, html: string) {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV !== "production") {
      console.log(`[email:dev] ${subject} -> ${to}`);
    } else {
      console.warn("RESEND_API_KEY belum di-set; email tidak terkirim ke", to);
    }
    return;
  }

  const { Resend } = await import("resend");
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({ from: FROM, to, subject, html });
  if (error) {
    console.error("Gagal mengirim email via Resend:", error);
  }
}

export async function sendVerificationOtp(email: string, otp: string) {
  await sendEmail(
    email,
    "Kode Verifikasi ParenTech",
    `<div style="font-family: sans-serif; padding: 20px; color: #334155;">
      <h2 style="color: #0d9488;">Verifikasi Email ParenTech</h2>
      <p>Masukkan kode berikut untuk memverifikasi akun Anda:</p>
      <p style="font-size: 2rem; font-weight: bold; letter-spacing: 0.3em; color: #0d9488;">${otp}</p>
      <p>Kode ini berlaku 10 menit.</p>
    </div>`
  );
}

export async function sendPasswordResetEmail(email: string, resetUrl: string) {
  await sendEmail(
    email,
    "Reset Password ParenTech",
    `<div style="font-family: sans-serif; padding: 20px; color: #334155;">
      <h2 style="color: #0d9488;">Reset Password ParenTech</h2>
      <p>Kami menerima permintaan untuk mereset password akun ParenTech Anda. Klik tombol di bawah untuk melanjutkannya:</p>
      <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #0d9488; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0;">Reset Password Saya</a>
      <p>Link ini akan kadaluarsa dalam 1 jam.</p>
      <p>Jika Anda tidak merasa meminta ini, abaikan saja email ini.</p>
    </div>`
  );
}
