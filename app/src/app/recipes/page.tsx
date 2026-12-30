import { prisma } from "@/lib/prisma";
import { getAgeInMonths } from "@/lib/who-calculator";
import RecipeClient from "@/components/RecipeClient";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function RecipesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  if (!child) redirect("/settings");

  const ageMonths = getAgeInMonths(child.birthdate);

  // Initial recipes filtered by child's age
  const initialRecipes = await prisma.recipe.findMany({
    where: {
      OR: [{ parentId: null }, { parentId: session.userId }],
      ageMinMonths: { lte: ageMonths + 3 },
      ageMaxMonths: { gte: ageMonths - 3 },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <RecipeClient
      initialRecipes={initialRecipes.map(r => ({
        ...r,
        createdAt: r.createdAt.toISOString(),
      }))}
      childId={child.id}
      childName={child.name}
      ageMonths={ageMonths}
    />
  );
}
