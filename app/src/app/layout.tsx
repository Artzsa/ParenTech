import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import PageTransition from "@/components/PageTransition";

export const metadata: Metadata = {
  title: "ParenTech — The Parenting Engine",
  description:
    "Data Driven, Parent Guided, Child Centered. Pantau tumbuh kembang anak dengan presisi — gaya developer.",
  keywords: ["parenting", "tumbuh kembang", "milestone", "stunting", "WHO", "CDC"],
};

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getAgeInMonths, formatAge } from "@/lib/who-calculator";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getSession();
  let childData = null;

  if (session) {
    try {
      const child = await prisma.child.findFirst({
        where: { parentId: session.userId },
        orderBy: { createdAt: "asc" },
      });
      if (child) {
        const ageMonths = getAgeInMonths(child.birthdate);
        childData = {
          name: child.name,
          ageFormatted: formatAge(ageMonths),
          gender: child.gender === "male" ? "Laki-laki" : "Perempuan",
        };
      }
    } catch (error) {
      // Chip anak di sidebar opsional — jangan sampai error DB mematikan
      // seluruh halaman (termasuk /login) hanya karena layout gagal query.
      console.error("Gagal memuat data anak untuk sidebar:", error);
    }
  }
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Font Google dimuat via <link> karena nama family dipakai langsung di banyak inline style */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={!session ? "no-sidebar" : ""} suppressHydrationWarning>
        <div style={{ display: "flex", minHeight: "100vh" }}>
          {session && <Sidebar child={childData} />}
          <main className="main-content" style={!session ? { padding: 0, marginLeft: 0 } : undefined}>
            <PageTransition>
              {children}
            </PageTransition>
          </main>
        </div>
      </body>
    </html>
  );
}
