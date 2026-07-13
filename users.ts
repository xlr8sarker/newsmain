"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { auth, hasRole } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !hasRole((session.user as any).role, "ADMIN")) {
    throw new Error("Not authorized");
  }
  return session.user as any;
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: "SUPER_ADMIN" | "ADMIN" | "EDITOR" | "REPORTER";
}) {
  const actor = await requireAdmin();
  // Only a Super Admin can create another Admin or Super Admin
  if ((input.role === "ADMIN" || input.role === "SUPER_ADMIN") && actor.role !== "SUPER_ADMIN") {
    throw new Error("Only a Super Admin can assign that role");
  }
  const passwordHash = await bcrypt.hash(input.password, 12);
  await prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash, role: input.role },
  });
  revalidatePath("/admin/users");
}

export async function updateUserRole(id: string, role: string) {
  const actor = await requireAdmin();
  if ((role === "ADMIN" || role === "SUPER_ADMIN") && actor.role !== "SUPER_ADMIN") {
    throw new Error("Only a Super Admin can assign that role");
  }
  await prisma.user.update({ where: { id }, data: { role: role as any } });
  revalidatePath("/admin/users");
}

export async function toggleUserActive(id: string) {
  await requireAdmin();
  const user = await prisma.user.findUniqueOrThrow({ where: { id } });
  await prisma.user.update({ where: { id }, data: { isActive: !user.isActive } });
  revalidatePath("/admin/users");
}
