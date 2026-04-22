import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const child = await prisma.child.findFirst({
      where: { parentId: session.userId },
      include: { reminders: true },
    });

    return NextResponse.json({ success: true, reminders: child?.reminders || [] });
  } catch (err) {
    return NextResponse.json({ error: "Gagal mengambil data" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { childId, reminders } = await req.json();

    const child = await prisma.child.findFirst({
      where: { id: childId, parentId: session.userId }
    });
    if (!child) return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });

    // Delete existing and recreate (simple approach for settings)
    await prisma.reminder.deleteMany({ where: { childId } });
    
    await prisma.reminder.createMany({
      data: reminders.map((r: any) => ({
        childId,
        type: r.type,
        time: r.time,
        interval: r.interval,
        isActive: r.isActive,
      })),
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Gagal menyimpan pengingat" }, { status: 500 });
  }
}
