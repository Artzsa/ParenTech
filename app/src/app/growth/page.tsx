import { prisma } from "@/lib/prisma";
import { getAgeInMonths } from "@/lib/who-calculator";
import GrowthClient from "@/components/GrowthClient";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function GrowthPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  if (!child) redirect("/settings");

  const ageMonths = getAgeInMonths(child.birthdate);

  const growthLogs = await prisma.growthLog.findMany({
    where: { childId: child.id },
    orderBy: { measuredAt: "asc" },
  });

  return (
    <GrowthClient
      child={{
        ...child,
        birthdate: child.birthdate.toISOString(),
        createdAt: child.createdAt.toISOString(),
        updatedAt: child.updatedAt.toISOString(),
      }}
      ageMonths={ageMonths}
      growthLogs={growthLogs.map((g) => ({
        ...g,
        measuredAt: g.measuredAt.toISOString(),
        createdAt: g.createdAt.toISOString(),
      }))}
    />
  );
}
