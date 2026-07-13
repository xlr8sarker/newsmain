import Link from "next/link";
import Image from "next/image";
import { formatRelativeTime } from "@/lib/utils";

export type NewsCardArticle = {
  id: string;
  slug: string;
  title: string;
  excerpt?: string | null;
  publishedAt?: Date | string | null;
  readingTimeMin: number;
  category: { name: string; slug: string };
  featuredImage?: { url: string; altText?: string | null } | null;
};

export default function NewsCard({
  article,
  variant = "default",
}: {
  article: NewsCardArticle;
  variant?: "default" | "horizontal" | "compact";
}) {
  const image = article.featuredImage?.url ?? "/placeholder-news.jpg";

  if (variant === "compact") {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="flex gap-3 group items-start"
      >
        <div className="relative w-20 h-16 shrink-0 rounded-lg overflow-hidden bg-gray-100">
          <Image src={image} alt={article.title} fill className="object-cover" sizes="80px" />
        </div>
        <div>
          <p className="text-sm font-semibold leading-snug line-clamp-2 group-hover:text-brand transition-colors">
            {article.title}
          </p>
          {article.publishedAt && (
            <p className="text-xs text-gray-400 mt-1">
              {formatRelativeTime(article.publishedAt)}
            </p>
          )}
        </div>
      </Link>
    );
  }

  if (variant === "horizontal") {
    return (
      <Link
        href={`/news/${article.slug}`}
        className="flex gap-4 group rounded-2xl overflow-hidden bg-white dark:bg-gray-900 shadow-card hover:shadow-soft transition-shadow p-3"
      >
        <div className="relative w-32 sm:w-44 aspect-[4/3] shrink-0 rounded-xl overflow-hidden bg-gray-100">
          <Image src={image} alt={article.title} fill className="object-cover" sizes="180px" />
        </div>
        <div className="flex flex-col justify-center">
          <span className="text-xs font-bold text-brand uppercase tracking-wide">
            {article.category.name}
          </span>
          <h3 className="font-bold text-base sm:text-lg leading-snug mt-1 line-clamp-2 group-hover:text-brand transition-colors">
            {article.title}
          </h3>
          {article.excerpt && (
            <p className="text-sm text-gray-500 mt-1 line-clamp-2 hidden sm:block">
              {article.excerpt}
            </p>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={`/news/${article.slug}`}
      className="group block rounded-2xl overflow-hidden bg-white dark:bg-gray-900 shadow-card hover:shadow-soft transition-all hover:-translate-y-0.5"
    >
      <div className="relative aspect-[16/10] bg-gray-100">
        <Image
          src={image}
          alt={article.featuredImage?.altText ?? article.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
      </div>
      <div className="p-4">
        <span className="text-xs font-bold text-brand uppercase tracking-wide">
          {article.category.name}
        </span>
        <h3 className="font-bold text-lg leading-snug mt-2 line-clamp-2 group-hover:text-brand transition-colors">
          {article.title}
        </h3>
        <div className="flex items-center gap-2 mt-3 text-xs text-gray-400">
          {article.publishedAt && <span>{formatRelativeTime(article.publishedAt)}</span>}
          <span>·</span>
          <span>{article.readingTimeMin} min read</span>
        </div>
      </div>
    </Link>
  );
}
