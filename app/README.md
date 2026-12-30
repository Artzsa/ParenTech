# ParenTech — App

Aplikasi monitoring tumbuh kembang anak: milestone CDC, growth analytics WHO,
imunisasi, resep MPASI (AI DeepSeek), ide bermain, SOS triage, dan wellness orang tua.

## Setup

```bash
npm install
cp .env.example .env   # Windows: copy .env.example .env
```

Isi `.env`:

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | PostgreSQL (mis. Neon). **Wajib.** Schema memakai `provider = "postgresql"`, jadi file `dev.db` SQLite lama tidak dipakai. |
| `JWT_SECRET` | **Wajib di production.** Tanpa ini aplikasi menolak berjalan di production (tidak ada fallback secret). |
| `DEEPSEEK_API_KEY` | Opsional. Tanpa ini, resep & ide bermain memakai data statis. |
| `RESEND_API_KEY` | Opsional. Tanpa ini, OTP/reset password hanya dicatat ke log (development). |

### Database

```bash
npm run db:push   # buat/ sesuaikan tabel dari prisma/schema.prisma
npm run db:seed   # isi milestone (61), imunisasi, dan resep bawaan
```

> **Penting:** `db:seed` wajib dijalankan sekali di database yang dituju
> (mis. Neon), kalau tidak halaman Milestone akan kosong karena tabel
> `Milestone` belum terisi. Seed bersifat idempotent — aman dijalankan ulang,
> tidak menghapus data anak/pengguna yang sudah ada.

### Jalankan

```bash
npm run dev
```

Buka http://localhost:3000 — daftar akun, verifikasi OTP yang dikirim ke email,
lalu lengkapi profil anak di Pengaturan.

## Catatan deploy

- `npm run build` **tidak** menjalankan `prisma db push` lagi. Jalankan
  `prisma db push`/`migrate deploy` sebagai langkah terpisah sebelum deploy.
- Setelah perubahan `prisma/schema.prisma`, jalankan `npm run db:push` di environment yang dituju.

## Stack

Next.js 16 (App Router, `src/proxy.ts`), React 19, TypeScript, Prisma 5 + PostgreSQL,
JWT (`jose`) + bcryptjs, DeepSeek, Resend, Framer Motion, Recharts, Tailwind CSS 4.
