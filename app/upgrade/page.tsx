"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function UpgradePage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/subscription")
      .then((res) => res.json())
      .then((data) => setSubscribed(Boolean(data.subscribed)))
      .catch(() => setSubscribed(false));
  }, []);

  async function handleSubscribe() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/checkout", { method: "POST" });
      const data = await res.json();
      if (!res.ok || !data.url) {
        setError(data.error || "Something went wrong.");
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Couldn't reach the server. Check your connection.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink px-6 py-10 text-paper md:px-12">
      <div className="mx-auto max-w-md">
        <Link href="/" className="font-display text-lg font-semibold">
          Real Profit
        </Link>

        {subscribed ? (
          <div className="paper-card mt-8 rounded-sm p-8 text-center shadow-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-profit-dark">
              ✓ You're subscribed
            </p>
            <p className="mt-3 font-display text-xl font-semibold">
              Unlimited tracking is active
            </p>
            <Link
              href="/dashboard"
              className="mt-6 inline-block rounded-full bg-accent px-6 py-3 font-body text-sm font-medium text-ink hover:bg-accent-dark"
            >
              Go to dashboard
            </Link>
          </div>
        ) : (
          <>
            <div className="paper-card mt-8 rounded-sm p-8 shadow-2xl">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-light">
                Unlimited tracking
              </p>
              <p className="mt-2 font-display text-3xl font-semibold">
                $7.99<span className="text-lg font-normal text-ink-light">/mo</span>
              </p>
              <ul className="mt-6 space-y-2 text-sm text-ink/80">
                <li>Unlimited logged entries</li>
                <li>Weekly AI profit insights</li>
                <li>Full history across every hustle</li>
                <li>Cancel anytime</li>
              </ul>
              <button
                onClick={handleSubscribe}
                disabled={loading || subscribed === null}
                className="mt-8 w-full rounded-full bg-accent px-6 py-3 font-body text-sm font-medium text-ink hover:bg-accent-dark disabled:opacity-40"
              >
                {loading ? "Redirecting…" : "Subscribe"}
              </button>
              {error && <p className="mt-4 text-sm text-loss">{error}</p>}
            </div>

            <p className="mt-6 text-center text-xs text-paper/40">
              Your first 5 entries are free. Subscribe to keep going.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
