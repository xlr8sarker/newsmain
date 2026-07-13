"use server";

import { revalidatePath } from "next/cache";
import { auth, hasRole } from "@/auth";
import { prisma } from "@/lib/prisma";
import { toSlug } from "@/lib/utils";

async function requireEditor() {
  const session = await auth();
  if (!session?.user || !hasRole((session.user as any).role, "EDITOR")) {
    throw new Error("Not authorized");
  }
}

export async function createCategory(name: string, description?: string) {
  await requireEditor();
  const slug = toSlug(name);
  await prisma.category.create({ data: { name, slug, description } });
  revalidatePath("/admin/categories");
}

export async function updateCategory(id: string, name: string, description?: string) {
  await requireEditor();
  await prisma.category.update({
    where: { id },
    data: { name, slug: toSlug(name), description },
  });
  revalidatePath("/admin/categories");
}

export async function deleteCategory(id: string) {
  await requireEditor();
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
}

export async function reorderCategory(id: string, sortOrder: number) {
  await requireEditor();
  await prisma.category.update({ where: { id }, data: { sortOrder } });
  revalidatePath("/admin/categories");
}
