import { z } from "zod";

export const articleSchema = z.object({
  title: z.string().min(8, "Title must be at least 8 characters").max(180),
  excerpt: z.string().max(300).optional(),
  body: z.string().min(50, "Article body is too short"),
  categoryId: z.string().min(1, "Select a category"),
  tags: z.array(z.string()).default([]),
  status: z.enum(["DRAFT", "SCHEDULED", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  isBreaking: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isSticky: z.boolean().default(false),
  scheduledAt: z.string().nullable().optional(),
  featuredImageId: z.string().nullable().optional(),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  seoKeywords: z.string().max(255).optional(),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
});

export type ArticleInput = z.infer<typeof articleSchema>;

export const categorySchema = z.object({
  name: z.string().min(2).max(60),
  description: z.string().max(200).optional(),
});

export const commentSchema = z.object({
  content: z.string().min(2, "Comment is too short").max(2000),
  guestName: z.string().min(2).max(60).optional(),
  guestEmail: z.string().email().optional(),
  articleId: z.string(),
  parentId: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
