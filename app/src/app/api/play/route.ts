import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { getAgeInMonths } from "@/lib/who-calculator";
import OpenAI from "openai";
import { STATIC_PLAY_IDEAS } from "@/lib/static-data";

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

    // Prompt yang lebih cerdas dan spesifik gizi/perkembangan
    const prompt = `
      Anda adalah pakar stimulasi tumbuh kembang anak (pediatric stimulation expert).
      Berikan 3 ide bermain/aktivitas stimulasi untuk anak bernama ${child.name} berusia ${ageMonths} bulan.
      
      KONTEKS SEKARANG:
      - Lokasi: ${location}
      - Waktu tersedia: ${duration} menit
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

    let ideas = [];
    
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
      ideas = getStaticFallback(location, ageMonths);
    }

    // Save logs
    if (save && ideas.length > 0) {
      await prisma.playLog.createMany({
        data: ideas.slice(0, 1).map((idea: any) => ({
          childId: child.id,
          title: idea.title,
          desc: idea.desc,
          category: idea.category,
          location,
          duration: parseInt(duration),
        }))
      });
    }

    return NextResponse.json({ success: true, ideas });
  } catch (error: any) {
    console.error("Play generator error:", error);
    return NextResponse.json({ error: error.message || "Failed to generate ideas" }, { status: 500 });
  }
}

function getStaticFallback(location: string, ageMonths: number) {
  return STATIC_PLAY_IDEAS;
}
