"use client";

import { useState, useTransition } from "react";
import { submitComment } from "@/actions/comments";
import { formatRelativeTime } from "@/lib/utils";

type CommentUser = { name: string; image: string | null } | null;
type CommentT = {
  id: string;
  content: string;
  createdAt: string | Date;
  user: CommentUser;
  guestName: string | null;
  replies: CommentT[];
};

export default function CommentSection({
  articleId,
  comments,
}: {
  articleId: string;
  comments: CommentT[];
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [content, setContent] = useState("");
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await submitComment({
        articleId,
        content,
        guestName: name,
        guestEmail: email,
      });
      if (result.success) {
        setMessage("Thanks! Your comment is awaiting moderation.");
        setContent("");
      } else {
        setMessage(result.error ?? "Something went wrong.");
      }
    });
  }

  return (
    <section className="mt-14">
      <h2 className="text-xl font-extrabold mb-5">
        Comments {comments.length > 0 && `(${comments.length})`}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-3 mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            required
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-gray-200 dark:border-gray-800 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand"
          />
          <input
            required
            type="email"
            placeholder="Your email (not published)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-gray-200 dark:border-gray-800 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand"
          />
        </div>
        <textarea
          required
          rows={4}
          placeholder="Share your thoughts..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="w-full rounded-xl border border-gray-200 dark:border-gray-800 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-brand resize-none"
        />
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-brand text-white px-6 py-2.5 text-sm font-semibold hover:bg-brand-600 transition-colors disabled:opacity-60"
          >
            {pending ? "Posting..." : "Post Comment"}
          </button>
          {message && <p className="text-sm text-gray-500">{message}</p>}
        </div>
      </form>

      <div className="space-y-6">
        {comments.map((c) => (
          <CommentItem key={c.id} comment={c} />
        ))}
        {comments.length === 0 && (
          <p className="text-sm text-gray-400">Be the first to comment.</p>
        )}
      </div>
    </section>
  );
}

function CommentItem({ comment }: { comment: CommentT }) {
  const authorName = comment.user?.name ?? comment.guestName ?? "Anonymous";
  return (
    <div className="border-b border-gray-100 dark:border-gray-800 pb-5">
      <div className="flex items-center gap-2 mb-1.5">
        <span className="font-semibold text-sm">{authorName}</span>
        <span className="text-xs text-gray-400">
          {formatRelativeTime(comment.createdAt)}
        </span>
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-300">{comment.content}</p>
      {comment.replies?.length > 0 && (
        <div className="pl-5 mt-4 space-y-4 border-l-2 border-gray-100 dark:border-gray-800">
          {comment.replies.map((r) => (
            <CommentItem key={r.id} comment={r} />
          ))}
        </div>
      )}
    </div>
  );
}
