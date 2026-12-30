import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calculateGrowth, getAgeInMonthsAt } from "@/lib/who-calculator";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { childId, weight, height, headCirc, measuredAt } = await req.json();

    const child = await prisma.child.findFirst({ 
      where: { id: childId, parentId: session.userId } 
    });
    if (!child) return NextResponse.json({ success: false, error: "Anak tidak ditemukan atau akses ditolak" }, { status: 404 });

    const weightNum = parseFloat(weight);
    const heightNum = parseFloat(height);
    const measuredDate = new Date(measuredAt);
    if (
      !Number.isFinite(weightNum) || weightNum <= 0 ||
      !Number.isFinite(heightNum) || heightNum <= 0 ||
      Number.isNaN(measuredDate.getTime()) ||
      measuredDate.getTime() < new Date(child.birthdate).getTime() ||
      measuredDate.getTime() > Date.now() + 24 * 60 * 60 * 1000
    ) {
      return NextResponse.json(
        { success: false, error: "Data pengukuran tidak valid (berat/tinggi harus positif dan tanggal ukur masuk akal)" },
        { status: 400 }
      );
    }

    const ageMonthsAtMeasurement = getAgeInMonthsAt(child.birthdate, measuredDate);

    const growth = calculateGrowth(
      ageMonthsAtMeasurement,
      parseFloat(weight),
      parseFloat(height),
      child.gender as "male" | "female"
    );

    const log = await prisma.growthLog.create({
      data: {
        childId,
        weight: parseFloat(weight),
        height: parseFloat(height),
        headCirc: headCirc ? parseFloat(headCirc) : null,
        measuredAt: measuredDate,
        zScoreBBU: growth.zScoreBBU,
        zScoreTBU: growth.zScoreTBU,
        zScoreBBTB: growth.zScoreBBTB,
        status: growth.overallStatus,
      },
    });

    return NextResponse.json({ success: true, log, growth });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Gagal simpan data pertumbuhan" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await req.json();
    
    // Verify log belongs to user's child
    const log = await prisma.growthLog.findFirst({
      where: { id, child: { parentId: session.userId } }
    });

    if (!log) return NextResponse.json({ success: false, error: "Data tidak ditemukan" }, { status: 404 });

    await prisma.growthLog.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Gagal hapus data" }, { status: 500 });
  }
}
