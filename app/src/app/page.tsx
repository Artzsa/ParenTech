import { prisma } from "@/lib/prisma";
import { getAgeInMonths, formatAge } from "@/lib/who-calculator";
import DashboardClient from "@/components/DashboardClient";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

async function getDashboardData() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  if (!child) redirect("/settings");

  const ageMonths = getAgeInMonths(child.birthdate);

  // Milestones relevan untuk usia saat ini (range ±6 bulan)
  const relevantMilestones = await prisma.milestone.findMany({
    where: {
      ageMonthMin: { lte: ageMonths + 3 },
      ageMonthMax: { gte: ageMonths - 6 },
    },
    orderBy: [{ ageMonthMin: "asc" }, { order: "asc" }],
  });

  const milestoneLogs = await prisma.milestoneLog.findMany({
    where: { childId: child.id },
  });

  const achievedSet = new Set(
    milestoneLogs.filter((l) => l.achieved).map((l) => l.milestoneId)
  );

  const totalMilestones = relevantMilestones.length;
  const achievedCount = relevantMilestones.filter((m) =>
    achievedSet.has(m.id)
  ).length;
  const progressPct =
    totalMilestones > 0 ? Math.round((achievedCount / totalMilestones) * 100) : 0;

  // Red flags: milestone dengan isRedFlag=true yang belum dicapai pada usia yang sudah lewat
  const redFlags = relevantMilestones.filter(
    (m) =>
      m.isRedFlag &&
      !achievedSet.has(m.id) &&
      m.ageMonthMax < ageMonths
  );

  // Latest growth log
  const latestGrowth = await prisma.growthLog.findFirst({
    where: { childId: child.id },
    orderBy: { measuredAt: "desc" },
  });

  // Upcoming milestones (belum dicapai, dalam range usia sekarang)
  const upcomingMilestones = relevantMilestones
    .filter(
      (m) =>
        !achievedSet.has(m.id) &&
        m.ageMonthMin <= ageMonths + 2 &&
        m.ageMonthMax >= ageMonths - 2
    )
    .slice(0, 3);

  // Immunization summary
  const totalMandatoryVaccines = await prisma.immunization.count({ where: { type: "wajib" } });
  const achievedVaccinesCount = await prisma.immunizationLog.count({
    where: { childId: child.id, immunization: { type: "wajib" }, givenAt: { not: null } }
  });

  return {
    child: {
      ...child,
      birthdate: child.birthdate.toISOString(),
    },
    ageMonths,
    ageFormatted: formatAge(ageMonths),
    totalMilestones,
    achievedCount,
    progressPct,
    redFlags: redFlags.map((m) => ({ ...m })),
    latestGrowth: latestGrowth
      ? {
          ...latestGrowth,
          measuredAt: latestGrowth.measuredAt.toISOString(),
          createdAt: latestGrowth.createdAt.toISOString(),
        }
      : null,
    upcomingMilestones: upcomingMilestones.map((m) => ({ ...m })),
    immunization: {
      achievedCount: achievedVaccinesCount,
      totalCount: totalMandatoryVaccines,
    },
    recommendedRecipe: await prisma.recipe.findFirst({
      where: {
        OR: [{ parentId: null }, { parentId: session.userId }],
        ageMinMonths: { lte: ageMonths },
        ageMaxMonths: { gte: ageMonths },
      },
      orderBy: { createdAt: "desc" }
    })
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  return <DashboardClient data={data} />;
}
