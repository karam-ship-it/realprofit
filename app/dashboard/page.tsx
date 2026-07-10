"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

type Entry = {
  id: string;
  hustle_name: string;
  entry_date: string;
  revenue: number;
  total_expenses: number;
  profit: number;
  hourly_rate: number | null;
};

type Insight = {
  insight: string;
  tax_set_aside_estimate: number;
};

export default function DashboardPage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [insight, setInsight] = useState<Insight | null>(null);
  const [insightLoading, setInsightLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [subscribed, setSubscribed] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/api/entries")
      .then((res) => res.json())
      .then((data) => {
        if (data.error) setError(data.error);
        else setEntries(data.entries);
      })
      .catch(() => setError("Couldn't load your entries."));

    fetch("/api/insight")
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) setInsight(data);
      })
      .finally(() => setInsightLoading(false));

    fetch("/api/subscription")
      .then((res) => res.json())
      .then((data) => setSubscribed(Boolean(data.subscribed)))
      .catch(() => setSubscribed(false));
  }, []);

  async function handleDelete(id: string) {
    setDeletingId(id);
    const previous = entries;
    setEntries((es) => es?.filter((e) => e.id !== id) ?? es);
    try {
      const res = await fetch(`/api/entries/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
    } catch {
      setEntries(previous);
      setError("Couldn't delete that entry. Try again.");
    } finally {
      setDeletingId(null);
    }
  }

  const totals = entries?.reduce(
    (acc, e) => ({
      revenue: acc.revenue + e.revenue,
      expenses: acc.expenses + e.total_expenses,
      profit: acc.profit + e.profit,
    }),
    { revenue: 0, expenses: 0, profit: 0 }
  );

  const byHustle = entries?.reduce<
    Record<string, { revenue: number; profit: number; count: number }>
  >((acc, e) => {
    const bucket = acc[e.hustle_name] ?? { revenue: 0, profit: 0, count: 0 };
    bucket.revenue += e.revenue;
    bucket.profit += e.profit;
    bucket.count += 1;
    acc[e.hustle_name] = bucket;
    return acc;
  }, {});

  const hustleBreakdown = byHustle
    ? Object.entries(byHustle)
        .map(([name, b]) => ({ name, ...b }))
        .sort((a, b) => a.profit - b.profit)
    : [];

  return (
    <main className="min-h-screen bg-ink px-6 py-10 text-paper md:px-12">
      <div className="mx-auto max-w-3xl">
        <div className="flex items-center justify-between">
          <Link href="/" className="font-display text-lg font-semibold">
            Real Profit
          </Link>
          <div className="flex items-center gap-4">
            {subscribed ? (
              <span className="rounded-full bg-profit/20 px-3 py-1 font-mono text-xs uppercase tracking-widest text-profit">
                ✓ Pro
              </span>
            ) : subscribed === false ? (
              <Link
                href="/upgrade"
                className="font-mono text-xs uppercase tracking-widest text-paper/50 hover:text-paper"
              >
                Upgrade
              </Link>
            ) : null}
            <Link
              href="/log"
              className="rounded-full bg-accent px-4 py-2 font-body text-sm font-medium text-ink hover:bg-accent-dark"
            >
              + Log entry
            </Link>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>

        <h1 className="mt-8 font-display text-2xl font-semibold md:text-3xl">
          Your real numbers
        </h1>

        {error && <p className="mt-4 text-sm text-loss">{error}</p>}

        {totals && entries && entries.length > 0 && (
          <div className="mt-6 grid grid-cols-3 gap-4">
            <div className="paper-card rounded-sm p-4">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-light">
                Revenue
              </p>
              <p className="profit-figure mt-1 font-display text-xl font-semibold">
                ${totals.revenue.toFixed(2)}
              </p>
            </div>
            <div className="paper-card rounded-sm p-4">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-light">
                Expenses
              </p>
              <p className="profit-figure mt-1 font-display text-xl font-semibold text-loss">
                ${totals.expenses.toFixed(2)}
              </p>
            </div>
            <div className="paper-card rounded-sm p-4">
              <p className="font-mono text-xs uppercase tracking-widest text-ink-light">
                Real profit
              </p>
              <p
                className={`profit-figure mt-1 font-display text-xl font-semibold ${
                  totals.profit >= 0 ? "text-profit-dark" : "text-loss"
                }`}
              >
                ${totals.profit.toFixed(2)}
              </p>
            </div>
          </div>
        )}

        {hustleBreakdown.length > 1 && (
          <div className="mt-6">
            <p className="font-mono text-xs uppercase tracking-widest text-paper/50">
              By hustle
            </p>
            <div className="mt-3 divide-y divide-paper/10">
              {hustleBreakdown.map((h) => (
                <div key={h.name} className="flex items-center justify-between py-2.5">
                  <div>
                    <p className="font-body text-sm">{h.name}</p>
                    <p className="font-mono text-xs text-paper/40">
                      {h.count} {h.count === 1 ? "entry" : "entries"}
                    </p>
                  </div>
                  <p
                    className={`profit-figure font-body text-sm ${
                      h.profit >= 0 ? "text-profit" : "text-loss"
                    }`}
                  >
                    ${h.profit.toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6 rounded-sm border-l-2 border-accent bg-accent/10 p-5">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">
            Insight
          </p>
          {insightLoading ? (
            <p className="mt-2 text-sm text-paper/50">Reading your data…</p>
          ) : (
            <>
              <p className="mt-2 text-sm text-paper/90">{insight?.insight}</p>
              {insight && insight.tax_set_aside_estimate > 0 && (
                <p className="mt-3 font-mono text-xs text-paper/50">
                  Rough tax set-aside estimate: $
                  {insight.tax_set_aside_estimate.toFixed(0)} — not tax
                  advice, just a starting point.
                </p>
              )}
            </>
          )}
        </div>

        <div className="mt-8">
          <p className="font-mono text-xs uppercase tracking-widest text-paper/50">
            History
          </p>

          {entries === null && !error && (
            <p className="mt-3 text-sm text-paper/50">Loading…</p>
          )}

          {entries && entries.length === 0 && (
            <p className="mt-3 text-sm text-paper/50">
              No entries yet.{" "}
              <Link href="/log" className="text-accent hover:text-accent-dark">
                Log your first one
              </Link>
              .
            </p>
          )}

          <div className="mt-3 divide-y divide-paper/10">
            {entries?.map((e) => (
              <div key={e.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-body text-sm">{e.hustle_name}</p>
                  <p className="font-mono text-xs text-paper/40">
                    {e.entry_date}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <p
                    className={`profit-figure font-body text-sm ${
                      e.profit >= 0 ? "text-profit" : "text-loss"
                    }`}
                  >
                    ${e.profit.toFixed(2)}
                  </p>
                  <button
                    onClick={() => handleDelete(e.id)}
                    disabled={deletingId === e.id}
                    aria-label={`Delete ${e.hustle_name} entry from ${e.entry_date}`}
                    className="text-paper/30 hover:text-loss disabled:opacity-30"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
