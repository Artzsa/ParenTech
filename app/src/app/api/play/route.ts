import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getAgeInMonths } from "@/lib/who-calculator";
import OpenAI from "openai";
import { STATIC_PLAY_IDEAS } from "@/lib/static-data";

interface PlayIdeaResult {
  title: string;
  desc: string;
  category: string;
  benefit?: string;
}

const openai = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || "dummy",
  baseURL: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com",
});

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { childId, location, duration, save } = body;

    const child = await prisma.child.findFirst({ 
      where: { id: childId, parentId: session.userId } 
    });
    if (!child) return NextResponse.json({ error: "Child not found" }, { status: 404 });

    const ageMonths = getAgeInMonths(child.birthdate);
    const locationSafe = typeof location === "string" && location ? location : "rumah";
    const parsedDuration = parseInt(duration, 10);
    const safeDuration = Number.isFinite(parsedDuration)
      ? Math.min(240, Math.max(1, parsedDuration))
      : 15;

    // Prompt yang lebih cerdas dan spesifik gizi/perkembangan
    const prompt = `
      Anda adalah pakar stimulasi tumbuh kembang anak (pediatric stimulation expert).
      Berikan 3 ide bermain/aktivitas stimulasi untuk anak bernama ${child.name} berusia ${ageMonths} bulan.
      
      KONTEKS SEKARANG:
      - Lokasi: ${locationSafe}
      - Waktu tersedia: ${safeDuration} menit
      - Gender: ${child.gender}
      
      PANDUAN STIMULASI:
      - Aktivitas harus mendukung salah satu aspek: Motorik Kasar, Motorik Halus, Bahasa, Sosial, atau Kognitif.
      - Gunakan metode yang mendukung pencapaian milestone anak seusianya (berdasarkan standar WHO/Kemenkes).
      - Utamakan "Low Prep" (menggunakan barang sehari-hari di ${location}).
      
      KEMBALIKAN DALAM FORMAT JSON (array of objects):
      [
        { 
          "title": "Nama Aktivitas", 
          "desc": "Penjelasan detail cara main", 
          "category": "motor_kasar atau motor_halus atau bahasa atau sosial atau kognitif",
          "benefit": "Manfaat spesifik untuk perkembangan anak"
        }
      ]
      Pastikan hanya mengembalikan JSON murni.
    `;

    let ideas: PlayIdeaResult[] = [];
    
    if (process.env.DEEPSEEK_API_KEY) {
      const response = await openai.chat.completions.create({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: "You are a professional child development expert. Return JSON array." },
          { role: "user", content: prompt }
        ],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content;
      if (content) {
        const parsed = JSON.parse(content);
        // Handle both possible structures
        ideas = Array.isArray(parsed) ? parsed : (parsed.ideas || Object.values(parsed)[0]);
        if (!Array.isArray(ideas)) ideas = [parsed];
      }
    } else {
      ideas = getStaticFallback();
    }

    // Save logs (semua ide, termasuk benefit) dan kembalikan baris tersimpan
    // agar client memakai id asli dari database — bukan id karangan.
    const savedLogs: Array<{
      id: string; childId: string; title: string; desc: string; benefit: string | null;
      location: string; duration: number; category: string; isFav: boolean; createdAt: string;
    }> = [];
    if (save && ideas.length > 0) {
      for (const idea of ideas) {
        const log = await prisma.playLog.create({
          data: {
            childId: child.id,
            title: idea.title,
            desc: idea.desc,
            benefit: idea.benefit ?? null,
            category: idea.category,
            location: locationSafe,
            duration: safeDuration,
          },
        });
        savedLogs.push({ ...log, createdAt: log.createdAt.toISOString() });
      }
      savedLogs.reverse();
    }

    return NextResponse.json({ success: true, ideas, logs: savedLogs });
  } catch (error: unknown) {
    console.error("Play generator error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to generate ideas" },
      { status: 500 }
    );
  }
}

// PATCH /api/play — toggle favorit milik user sendiri
export async function PATCH(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id, isFav } = await req.json();
    if (!id || typeof isFav !== "boolean") {
      return NextResponse.json({ error: "Payload tidak valid" }, { status: 400 });
    }

    const log = await prisma.playLog.findFirst({
      where: { id, child: { parentId: session.userId } },
    });
    if (!log) return NextResponse.json({ error: "Data tidak ditemukan" }, { status: 404 });

    const updated = await prisma.playLog.update({
      where: { id },
      data: { isFav },
    });
    return NextResponse.json({
      success: true,
      log: { ...updated, createdAt: updated.createdAt.toISOString() },
    });
  } catch (error) {
    console.error("Play toggle fav error:", error);
    return NextResponse.json({ error: "Gagal memperbarui favorit" }, { status: 500 });
  }
}

function getStaticFallback() {
  return STATIC_PLAY_IDEAS;
}
