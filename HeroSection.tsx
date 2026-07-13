import Link from "next/link";
import Image from "next/image";
import { formatRelativeTime } from "@/lib/utils";
import type { NewsCardArticle } from "./NewsCard";

export default function HeroSection({
  lead,
  secondary,
}: {
  lead: NewsCardArticle;
  secondary: NewsCardArticle[];
}) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Link
        href={`/news/${lead.slug}`}
        className="lg:col-span-2 group block rounded-2xl overflow-hidden bg-white dark:bg-gray-900 shadow-soft"
      >
        <div className="relative aspect-[16/9]">
          <Image
            src={lead.featuredImage?.url ?? "/placeholder-news.jpg"}
            alt={lead.title}
            fill
            priority
            className="object-cover group-hover:scale-[1.02] transition-transform duration-500"
            sizes="(max-width: 1024px) 100vw, 66vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <span className="inline-block bg-brand text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
              {lead.category.name}
            </span>
            <h1 className="text-white font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight mt-3 line-clamp-3">
              {lead.title}
            </h1>
            <p className="text-gray-200 text-sm mt-2">
              {lead.publishedAt && formatRelativeTime(lead.publishedAt)} · {lead.readingTimeMin} min read
            </p>
          </div>
        </div>
      </Link>

      <div className="grid grid-rows-4 gap-4">
        {secondary.map((article) => (
          <Link
            key={article.id}
            href={`/news/${article.slug}`}
            className="flex gap-3 group items-center rounded-xl bg-white dark:bg-gray-900 shadow-card p-2.5"
          >
            <div className="relative w-24 h-16 sm:w-28 sm:h-20 shrink-0 rounded-lg overflow-hidden bg-gray-100">
              <Image
                src={article.featuredImage?.url ?? "/placeholder-news.jpg"}
                alt={article.title}
                fill
                className="object-cover"
                sizes="120px"
              />
            </div>
            <div>
              <span className="text-[11px] font-bold text-brand uppercase tracking-wide">
                {article.category.name}
              </span>
              <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-brand transition-colors">
                {article.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
