"use server";

import { revalidatePath } from "next/cache";
import { auth, hasRole } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function updateSettings(input: {
  siteName: string;
  tagline: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  youtubeUrl?: string;
  instagramUrl?: string;
  footerText?: string;
  gaMeasurementId?: string;
  adsenseClientId?: string;
}) {
  const session = await auth();
  if (!session?.user || !hasRole((session.user as any).role, "SUPER_ADMIN")) {
    throw new Error("Not authorized");
  }
  await prisma.setting.upsert({
    where: { id: "singleton" },
    create: { id: "singleton", ...input },
    update: input,
  });
  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
}
