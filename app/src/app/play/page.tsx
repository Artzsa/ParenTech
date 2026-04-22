import PlayClient from "@/components/PlayClient";
import { prisma } from "@/lib/prisma";
import { getAgeInMonths } from "@/lib/who-calculator";

import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function PlayPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  if (!child) redirect("/settings");

  const ageMonths = getAgeInMonths(child.birthdate);

  const playLogs = await prisma.playLog.findMany({
    where: { childId: child.id },
    orderBy: { createdAt: "desc" },
    take: 20,
  });

  return (
    <PlayClient
      childId={child.id}
      childName={child.name}
      ageMonths={ageMonths}
      playLogs={playLogs.map((p) => ({
        ...p,
        benefit: p.benefit || null,
        createdAt: p.createdAt.toISOString(),
      }))}
    />
  );
}
