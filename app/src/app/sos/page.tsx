import SOSClient from "@/components/SOSClient";
import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function SOSPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const child = await prisma.child.findFirst({
    where: { parentId: session.userId }
  });

  return <SOSClient ageMonths={child?.birthdate ? Math.floor((new Date().getTime() - new Date(child.birthdate).getTime()) / (1000 * 60 * 60 * 24 * 30.44)) : 12} />;
}
