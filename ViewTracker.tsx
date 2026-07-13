"use client";

import { useEffect, useRef } from "react";
import { incrementArticleViews } from "@/actions/news";

export default function ViewTracker({ articleId }: { articleId: string }) {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    incrementArticleViews(articleId).catch(() => {});
  }, [articleId]);

  return null;
}
