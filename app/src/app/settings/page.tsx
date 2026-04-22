import { prisma } from "@/lib/prisma";
import SettingsClient from "@/components/SettingsClient";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const parent = await prisma.parent.findUnique({
    where: { id: session.userId },
    include: { children: true },
  });

  if (!parent) {
    redirect("/login");
  }

  const child = parent.children[0] || null;

  return (
    <SettingsClient
      parent={{ name: parent.name, email: parent.email }}
      child={
        child
          ? {
              name: child.name,
              gender: child.gender,
              birthdate: child.birthdate.toISOString(),
              allergies: child.allergies,
            }
          : null
      }
    />
  );
}
