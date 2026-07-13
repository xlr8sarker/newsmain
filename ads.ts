"use server";

import { revalidatePath } from "next/cache";
import { auth, hasRole } from "@/auth";
import { prisma } from "@/lib/prisma";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || !hasRole((session.user as any).role, "ADMIN")) {
    throw new Error("Not authorized");
  }
}

export async function createAd(input: {
  title: string;
  placement: "HOME_BANNER" | "SIDEBAR" | "ARTICLE_INLINE" | "POPUP";
  imageUrl?: string;
  targetUrl?: string;
  htmlSnippet?: string;
}) {
  await requireAdmin();
  await prisma.advertisement.create({ data: input });
  revalidatePath("/admin/ads");
  revalidatePath("/");
}

export async function toggleAdActive(id: string) {
  await requireAdmin();
  const ad = await prisma.advertisement.findUniqueOrThrow({ where: { id } });
  await prisma.advertisement.update({ where: { id }, data: { isActive: !ad.isActive } });
  revalidatePath("/admin/ads");
  revalidatePath("/");
}

export async function deleteAd(id: string) {
  await requireAdmin();
  await prisma.advertisement.delete({ where: { id } });
  revalidatePath("/admin/ads");
}
