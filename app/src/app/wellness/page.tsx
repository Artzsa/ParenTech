import WellnessClient from "@/components/WellnessClient";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function WellnessPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const logs = await prisma.mentalHealthLog.findMany({
    where: { parentId: session.userId },
    orderBy: { createdAt: "desc" },
  });

  return <WellnessClient initialLogs={logs.map(l => ({ ...l, createdAt: l.createdAt.toISOString() }))} />;
}
