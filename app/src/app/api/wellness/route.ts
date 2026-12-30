import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { score, notes } = await req.json();

    if (!Number.isInteger(score) || score < 0 || score > 30) {
      return NextResponse.json({ error: "Skor wellness harus bilangan bulat 0-30" }, { status: 400 });
    }

    const log = await prisma.mentalHealthLog.create({
      data: {
        parentId: session.userId,
        score,
        notes,
      },
    });

    return NextResponse.json({ success: true, log });
  } catch {
    return NextResponse.json({ error: "Gagal menyimpan data" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const logs = await prisma.mentalHealthLog.findMany({
      where: { parentId: session.userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ logs });
  } catch {
    return NextResponse.json({ error: "Gagal mengambil data" }, { status: 500 });
  }
}
