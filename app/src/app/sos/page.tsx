import SOSClient from "@/components/SOSClient";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getAgeInMonths } from "@/lib/who-calculator";

export default async function SOSPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId }
  });

  const ageMonths = child ? getAgeInMonths(child.birthdate) : 0;
  return <SOSClient ageMonths={ageMonths} />;
}
