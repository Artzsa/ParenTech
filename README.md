# ParenTech — The Parenting Engine 🚀

**Data Driven, Parent Guided, Child Centered.**  
Aplikasi monitoring tumbuh kembang anak berbasis web dengan AI (DeepSeek) untuk deteksi risiko stunting dan checklist milestone CDC.

## Fitur Utama:
- 📊 **Growth Analytics**: Grafik berat/tinggi badan sesuai standar WHO.
- 🎯 **Milestone Engine**: Pantau perkembangan motorik, bahasa, dan sosial anak.
- 🚑 **Smart SOS Triage**: Pengecekan gejala darurat berbasis algoritma medis.
- 🥦 **AI Recipe Ideas**: Ide masakan harian yang disesuaikan dengan usia anak.
- 🌙 **Modern UI**: Light mode yang bersih dan responsif (Mobile & Desktop).

## Setup:
Kode aplikasi ada di folder [`app/`](app/). Ringkasnya:
```bash
cd app
npm install
copy .env.example .env   # lalu isi DATABASE_URL & JWT_SECRET
npm run db:push
npm run db:seed          # WAJIB sekali — tanpa ini halaman Milestone kosong
npm run dev
```
Detailnya di [`app/README.md`](app/README.md).

## Tech Stack:
- **Framework**: Next.js (App Router)
- **Database**: PostgreSQL (Neon.tech) / Prisma ORM
- **AI**: DeepSeek-V3
- **Styling**: Vanilla CSS + Framer Motion
- **Auth**: JWT-based Authentication

---
*Built with ❤️ for parents who love data.*
