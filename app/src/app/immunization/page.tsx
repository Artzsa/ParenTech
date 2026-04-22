import { prisma } from "@/lib/prisma";
import { getAgeInMonths } from "@/lib/who-calculator";
import ImmunizationClient from "@/components/ImmunizationClient";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function ImmunizationPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId },
    orderBy: { createdAt: "asc" },
  });
  if (!child) redirect("/settings");

  const ageMonths = getAgeInMonths(child.birthdate);

  const allVaccines = await prisma.immunization.findMany({
    orderBy: { scheduleAge: "asc" },
  });

  const logs = await prisma.immunizationLog.findMany({
    where: { childId: child.id },
  });

  return (
    <ImmunizationClient
      vaccines={allVaccines}
      logs={logs.map(l => ({
        ...l,
        givenAt: l.givenAt?.toISOString() || null,
        createdAt: l.createdAt.toISOString(),
        updatedAt: l.updatedAt.toISOString(),
      }))}
      childId={child.id}
      ageMonths={ageMonths}
    />
  );
}
