import Link from "next/link";
import { prisma } from "@/lib/prisma";
import NewsCard from "./NewsCard";

export default async function CategoryBlock({
  categorySlug,
  categoryName,
}: {
  categorySlug: string;
  categoryName: string;
}) {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED", category: { slug: categorySlug } },
    orderBy: { publishedAt: "desc" },
    take: 4,
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      publishedAt: true,
      readingTimeMin: true,
      category: { select: { name: true, slug: true } },
      featuredImage: { select: { url: true, altText: true } },
    },
  });

  if (articles.length === 0) return null;

  return (
    <section>
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-2xl font-extrabold">{categoryName}</h2>
        <Link
          href={`/category/${categorySlug}`}
          className="text-sm font-semibold text-brand hover:underline"
        >
          View all →
        </Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {articles.map((a) => (
          <NewsCard key={a.id} article={a} />
        ))}
      </div>
    </section>
  );
}
