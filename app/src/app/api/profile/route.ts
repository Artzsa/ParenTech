import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(req: Request) {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { parentName, childName, childBirthdate, childGender, childAllergies } = body;

    // Update parent
    if (parentName) {
      await prisma.parent.update({
        where: { id: session.userId },
        data: { name: parentName },
      });
    }

    // Update or create child
    if (childName && childBirthdate && childGender) {
      const parent = await prisma.parent.findUnique({
        where: { id: session.userId },
        include: { children: true },
      });

      if (parent && parent.children.length > 0) {
        // Update first child
        await prisma.child.update({
          where: { id: parent.children[0].id },
          data: {
            name: childName,
            birthdate: new Date(childBirthdate),
            gender: childGender,
            allergies: childAllergies,
          },
        });
      } else {
        // Create child
        await prisma.child.create({
          data: {
            parentId: session.userId,
            name: childName,
            birthdate: new Date(childBirthdate),
            gender: childGender,
            allergies: childAllergies,
          },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Gagal menyimpan pengaturan" }, { status: 500 });
  }
}
