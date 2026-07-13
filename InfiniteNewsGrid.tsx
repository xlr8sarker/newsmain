"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import NewsCard, { type NewsCardArticle } from "./NewsCard";

export default function InfiniteNewsGrid({
  initialArticles,
  endpoint,
}: {
  initialArticles: NewsCardArticle[];
  endpoint: string;
}) {
  const [articles, setArticles] = useState(initialArticles);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    const nextPage = page + 1;
    const res = await fetch(`${endpoint}?page=${nextPage}`);
    const data = await res.json();
    setArticles((prev) => [...prev, ...data.articles]);
    setHasMore(data.hasMore);
    setPage(nextPage);
    setLoading(false);
  }, [page, hasMore, loading, endpoint]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "400px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {articles.map((a) => (
          <NewsCard key={a.id} article={a} />
        ))}
      </div>
      <div ref={sentinelRef} className="h-10 flex items-center justify-center mt-8">
        {loading && <span className="text-sm text-gray-400">Loading more...</span>}
        {!hasMore && !loading && (
          <span className="text-sm text-gray-400">You've reached the end.</span>
        )}
      </div>
    </div>
  );
}
