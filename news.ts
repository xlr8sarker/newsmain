"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth, hasRole } from "@/auth";
import { prisma } from "@/lib/prisma";
import { articleSchema, type ArticleInput } from "@/lib/validations";
import { toSlug, calcReadingTime } from "@/lib/utils";

type ActionResult =
  | { success: true; slug: string }
  | { success: false; error: string };

async function requireEditor() {
  const session = await auth();
  if (!session?.user || !hasRole((session.user as any).role, "REPORTER")) {
    throw new Error("Not authorized");
  }
  return session.user as any;
}

async function uniqueSlug(base: string, ignoreId?: string) {
  let slug = toSlug(base);
  let attempt = 0;
  // guarantee uniqueness by suffixing -2, -3, ... on collision
  while (
    await prisma.article.findFirst({
      where: { slug, ...(ignoreId ? { NOT: { id: ignoreId } } : {}) },
    })
  ) {
    attempt += 1;
    slug = `${toSlug(base)}-${attempt + 1}`;
  }
  return slug;
}

export async function createArticle(input: ArticleInput): Promise<ActionResult> {
  const user = await requireEditor();
  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;

  // Reporters can only save drafts; Editors and above may publish directly.
  const status =
    data.status === "PUBLISHED" && !hasRole(user.role, "EDITOR") ? "DRAFT" : data.status;

  const slug = await uniqueSlug(data.title);

  const article = await prisma.article.create({
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      body: data.body,
      status,
      isBreaking: hasRole(user.role, "EDITOR") ? data.isBreaking : false,
      isFeatured: hasRole(user.role, "EDITOR") ? data.isFeatured : false,
      isSticky: hasRole(user.role, "EDITOR") ? data.isSticky : false,
      readingTimeMin: calcReadingTime(data.body),
      publishedAt: status === "PUBLISHED" ? new Date() : null,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      authorId: user.id,
      categoryId: data.categoryId,
      featuredImageId: data.featuredImageId || null,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      seoKeywords: data.seoKeywords,
      canonicalUrl: data.canonicalUrl || null,
      tags: {
        create: data.tags.map((tagId) => ({ tag: { connect: { id: tagId } } })),
      },
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/news");
  return { success: true, slug: article.slug };
}

export async function updateArticle(
  id: string,
  input: ArticleInput
): Promise<ActionResult> {
  const user = await requireEditor();
  const parsed = articleSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message ?? "Invalid input" };
  }
  const data = parsed.data;

  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) return { success: false, error: "Article not found" };

  // Reporters may only edit their own drafts
  if (!hasRole(user.role, "EDITOR") && existing.authorId !== user.id) {
    return { success: false, error: "Not authorized to edit this article" };
  }

  const status =
    data.status === "PUBLISHED" && !hasRole(user.role, "EDITOR") ? existing.status : data.status;

  const slug =
    existing.title !== data.title ? await uniqueSlug(data.title, id) : existing.slug;

  await prisma.tagsOnArticles.deleteMany({ where: { articleId: id } });

  await prisma.article.update({
    where: { id },
    data: {
      title: data.title,
      slug,
      excerpt: data.excerpt,
      body: data.body,
      status,
      isBreaking: hasRole(user.role, "EDITOR") ? data.isBreaking : existing.isBreaking,
      isFeatured: hasRole(user.role, "EDITOR") ? data.isFeatured : existing.isFeatured,
      isSticky: hasRole(user.role, "EDITOR") ? data.isSticky : existing.isSticky,
      readingTimeMin: calcReadingTime(data.body),
      publishedAt:
        status === "PUBLISHED" && !existing.publishedAt ? new Date() : existing.publishedAt,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      categoryId: data.categoryId,
      featuredImageId: data.featuredImageId || null,
      seoTitle: data.seoTitle,
      seoDescription: data.seoDescription,
      seoKeywords: data.seoKeywords,
      canonicalUrl: data.canonicalUrl || null,
      tags: {
        create: data.tags.map((tagId) => ({ tag: { connect: { id: tagId } } })),
      },
    },
  });

  revalidatePath("/");
  revalidatePath(`/news/${slug}`);
  revalidatePath("/admin/news");
  return { success: true, slug };
}

export async function deleteArticle(id: string) {
  const user = await requireEditor();
  const existing = await prisma.article.findUnique({ where: { id } });
  if (!existing) throw new Error("Not found");
  if (!hasRole(user.role, "EDITOR") && existing.authorId !== user.id) {
    throw new Error("Not authorized");
  }
  await prisma.article.delete({ where: { id } });
  revalidatePath("/admin/news");
  revalidatePath("/");
}

export async function toggleArticleFlag(
  id: string,
  flag: "isBreaking" | "isFeatured" | "isSticky"
) {
  const user = await requireEditor();
  if (!hasRole(user.role, "EDITOR")) throw new Error("Not authorized");
  const existing = await prisma.article.findUniqueOrThrow({ where: { id } });
  await prisma.article.update({
    where: { id },
    data: { [flag]: !existing[flag] },
  });
  revalidatePath("/");
  revalidatePath("/admin/news");
}

export async function incrementArticleViews(id: string) {
  // Public action — no auth required, called from the article page.
  await prisma.article.update({
    where: { id },
    data: { views: { increment: 1 } },
  });
}
