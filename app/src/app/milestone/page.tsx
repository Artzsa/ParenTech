import { prisma } from "@/lib/prisma";
import { getAgeInMonths } from "@/lib/who-calculator";
import MilestoneClient from "@/components/MilestoneClient";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function MilestonePage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  if (!child) redirect("/settings");

  const ageMonths = getAgeInMonths(child.birthdate);

  const allMilestones = await prisma.milestone.findMany({
    orderBy: [{ ageMonthMin: "asc" }, { order: "asc" }],
  });

  const milestoneLogs = await prisma.milestoneLog.findMany({
    where: { childId: child.id },
  });

  const achievedMap: Record<string, boolean> = {};
  milestoneLogs.forEach((log) => {
    achievedMap[log.milestoneId] = log.achieved;
  });

  return (
    <MilestoneClient
      milestones={allMilestones}
      achievedMap={achievedMap}
      childId={child.id}
      ageMonths={ageMonths}
    />
  );
}
