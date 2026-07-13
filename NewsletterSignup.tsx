"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

export default function NewsletterSignup() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done">("idle");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    try {
      await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setStatus("done");
      setEmail("");
    } catch {
      setStatus("idle");
    }
  }

  return (
    <section className="rounded-2xl bg-brand text-white px-6 py-10 sm:px-12 sm:py-14 flex flex-col sm:flex-row items-center justify-between gap-6">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <Mail className="w-6 h-6" />
          <h3 className="text-2xl font-extrabold">Stay Informed</h3>
        </div>
        <p className="text-blue-100 max-w-md">
          Get the day's top stories from The Bengal Report delivered straight to your inbox.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="flex w-full sm:w-auto gap-2">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className="rounded-full px-5 py-3 text-ink-soft w-full sm:w-72 outline-none"
        />
        <button
          type="submit"
          disabled={status === "loading"}
          className="rounded-full bg-ink px-6 py-3 font-semibold hover:bg-black transition-colors disabled:opacity-60"
        >
          {status === "done" ? "Subscribed!" : "Subscribe"}
        </button>
      </form>
    </section>
  );
}
