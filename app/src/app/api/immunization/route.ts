import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { childId, immunizationId, givenAt, location, notes } = await req.json();

    const child = await prisma.child.findFirst({
      where: { id: childId, parentId: session.userId }
    });
    if (!child) return NextResponse.json({ success: false, error: "Akses ditolak" }, { status: 403 });

    const log = await prisma.immunizationLog.upsert({
      where: { childId_immunizationId: { childId, immunizationId } },
      update: {
        givenAt: givenAt ? new Date(givenAt) : null,
        location,
        notes,
      },
      create: {
        childId,
        immunizationId,
        givenAt: givenAt ? new Date(givenAt) : null,
        location,
        notes,
      },
    });

    return NextResponse.json({ success: true, log });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Gagal update imunisasi" }, { status: 500 });
  }
}
