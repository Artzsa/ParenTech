import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const age = searchParams.get("age") ? parseInt(searchParams.get("age")!) : null;
    const category = searchParams.get("category");

    // Hanya resep bawaan/global dan resep milik user ini.
    const where: Prisma.RecipeWhereInput = { OR: [{ parentId: null }, { parentId: session.userId }] };
    if (age !== null) {
      where.ageMinMonths = { lte: age };
      where.ageMaxMonths = { gte: age };
    }
    if (category) {
      where.category = category;
    }

    const recipes = await prisma.recipe.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, recipes });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, error: "Gagal mengambil resep" }, { status: 500 });
  }
}
