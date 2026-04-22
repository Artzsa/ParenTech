import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { childId, milestoneId, achieved } = await req.json();

    const child = await prisma.child.findFirst({
      where: { id: childId, parentId: session.userId }
    });
    if (!child) return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 403 });

    const log = await prisma.milestoneLog.upsert({
      where: { childId_milestoneId: { childId, milestoneId } },
      update: {
        achieved,
        achievedAt: achieved ? new Date() : null,
      },
      create: {
        childId,
        milestoneId,
        achieved,
        achievedAt: achieved ? new Date() : null,
      },
    });

    return NextResponse.json({ success: true, log });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Gagal update milestone" }, { status: 500 });
  }
}
