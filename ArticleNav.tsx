import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type NavArticle = { slug: string; title: string } | null;

export default function ArticleNav({ prev, next }: { prev: NavArticle; next: NavArticle }) {
  if (!prev && !next) return null;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-10 pt-6 border-t border-gray-100 dark:border-gray-800">
      {prev ? (
        <Link
          href={`/news/${prev.slug}`}
          className="flex items-center gap-2 group rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-900"
        >
          <ChevronLeft className="w-5 h-5 shrink-0 text-gray-400" />
          <div>
            <p className="text-xs text-gray-400">Previous</p>
            <p className="font-semibold text-sm line-clamp-1 group-hover:text-brand">{prev.title}</p>
          </div>
        </Link>
      ) : (
        <div />
      )}
      {next && (
        <Link
          href={`/news/${next.slug}`}
          className="flex items-center gap-2 justify-end text-right group rounded-xl p-3 hover:bg-gray-50 dark:hover:bg-gray-900"
        >
          <div>
            <p className="text-xs text-gray-400">Next</p>
            <p className="font-semibold text-sm line-clamp-1 group-hover:text-brand">{next.title}</p>
          </div>
          <ChevronRight className="w-5 h-5 shrink-0 text-gray-400" />
        </Link>
      )}
    </div>
  );
}
