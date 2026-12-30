import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { generateRecipeWithAI } from "@/lib/ai";
import { STATIC_RECIPES } from "@/lib/static-data";
import { getAgeInMonths } from "@/lib/who-calculator";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { childId } = await req.json();

    const child = await prisma.child.findFirst({
      where: { id: childId, parentId: session.userId }
    });
    if (!child) return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });

    // Usia dihitung di server dari birthdate — jangan percaya angka dari client.
    const ageMonths = getAgeInMonths(child.birthdate);

    // Generate recipe using AI or Fallback
    let aiRecipe;
    try {
      if (!process.env.DEEPSEEK_API_KEY || process.env.DEEPSEEK_API_KEY === "masukkan_api_key_disini") {
        throw new Error("No API Key");
      }
      aiRecipe = await generateRecipeWithAI(ageMonths, child.name, child.allergies);
    } catch (aiError) {
      console.warn("AI Generation failed, using fallback:", aiError);
      // Filter recipes that don't contain allergies (simple check)
      const safeRecipes = STATIC_RECIPES.filter(r => {
        if (!child.allergies) return true;
        const allergyList = child.allergies.toLowerCase().split(",").map(s => s.trim());
        return !allergyList.some(a => r.ingredients.toLowerCase().includes(a));
      });
      if (safeRecipes.length === 0) {
        // Jangan pernah menyerahkan resep yang tidak lolos filter alergi.
        return NextResponse.json(
          { success: false, error: "Tidak ada resep bawaan yang aman untuk alergi anak. Coba lagi nanti atau konsultasikan ke ahli gizi." },
          { status: 422 }
        );
      }
      aiRecipe = safeRecipes[Math.floor(Math.random() * safeRecipes.length)];
    }

    // Save to database so user can see it in their list.
    // parentId diisi agar resep personal ini hanya terlihat oleh pemiliknya.
    const recipe = await prisma.recipe.create({
      data: {
        parentId: session.userId,
        title: aiRecipe.title,
        category: aiRecipe.category,
        ingredients: aiRecipe.ingredients,
        instructions: aiRecipe.instructions,
        calories: aiRecipe.calories,
        prepTime: aiRecipe.prepTime,
        ageMinMonths: Math.max(0, ageMonths - 2),
        ageMaxMonths: ageMonths + 2,
      },
    });

    return NextResponse.json({ success: true, recipe });
  } catch (err: unknown) {
    console.error("Generation Error:", err);
    return NextResponse.json({ success: false, error: "Gagal memproses permintaan" }, { status: 500 });
  }
}
