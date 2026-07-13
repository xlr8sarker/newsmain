"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { commentSchema } from "@/lib/validations";

export async function submitComment(formData: {
  articleId: string;
  content: string;
  guestName?: string;
  guestEmail?: string;
  parentId?: string;
}) {
  const parsed = commentSchema.safeParse(formData);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.errors[0]?.message };
  }

  const session = await auth();
  const data = parsed.data;

  if (!session?.user && (!data.guestName || !data.guestEmail)) {
    return { success: false as const, error: "Name and email are required" };
  }

  const article = await prisma.article.findUnique({ where: { id: data.articleId } });
  if (!article) return { success: false as const, error: "Article not found" };

  await prisma.comment.create({
    data: {
      content: data.content,
      articleId: data.articleId,
      parentId: data.parentId,
      userId: session?.user ? (session.user as any).id : null,
      guestName: session?.user ? null : data.guestName,
      guestEmail: session?.user ? null : data.guestEmail,
      approved: false, // held for moderation by an editor/admin
    },
  });

  revalidatePath(`/news/${article.slug}`);
  return { success: true as const };
}
