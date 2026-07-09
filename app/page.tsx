import Link from "next/link";
import { SignedIn, SignedOut } from "@clerk/nextjs";

export default function Home() {
  return (
    <main className="min-h-screen bg-ink text-paper">
      <nav className="flex items-center justify-between px-6 py-6 md:px-12">
        <span className="font-display text-xl font-semibold tracking-tight">
          Real Profit
        </span>
        <div className="flex items-center gap-6 font-body text-sm">
          <SignedOut>
            <Link href="/sign-in" className="text-paper/70 hover:text-paper">
              Log in
            </Link>
            <Link
              href="/sign-up"
              className="rounded-full bg-accent px-4 py-2 font-medium text-ink hover:bg-accent-dark"
            >
              Log your first sale
            </Link>
          </SignedOut>
          <SignedIn>
            <Link
              href="/dashboard"
              className="rounded-full bg-accent px-4 py-2 font-medium text-ink hover:bg-accent-dark"
            >
              Go to dashboard
            </Link>
          </SignedIn>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-2 md:px-12 md:py-24">
        <div className="flex flex-col justify-center">
          <span className="font-mono text-xs uppercase tracking-widest text-accent">
            For side hustlers &amp; gig workers
          </span>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight md:text-5xl">
            You made $2,400 this month.
            <br />
            Did you actually profit?
          </h1>
          <p className="mt-6 max-w-md font-body text-paper/70">
            Revenue isn&apos;t profit. Real Profit tracks what you spend on
            materials, platform fees, gas, and time — so every sale or shift
            shows you the number that actually matters: what you kept.
          </p>
          <div className="mt-8 flex gap-4">
            <SignedOut>
              <Link
                href="/sign-up"
                className="rounded-full bg-accent px-6 py-3 font-body text-sm font-medium text-ink hover:bg-accent-dark"
              >
                Start tracking — free
              </Link>
            </SignedOut>
            <SignedIn>
              <Link
                href="/dashboard"
                className="rounded-full bg-accent px-6 py-3 font-body text-sm font-medium text-ink hover:bg-accent-dark"
              >
                Go to dashboard
              </Link>
            </SignedIn>
          </div>
        </div>

        {/* Signature element: a real-looking entry card with the profit math shown */}
        <div className="paper-card rounded-sm p-6 shadow-2xl md:p-8">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-light">
            Etsy — Saturday market
          </p>
          <p className="mt-2 font-display text-lg font-semibold">
            Handmade candle restock
          </p>
          <div className="mt-6 space-y-2 font-mono text-sm">
            <div className="flex justify-between text-ink-light">
              <span>Revenue</span>
              <span className="profit-figure">$340.00</span>
            </div>
            <div className="flex justify-between text-ink-light">
              <span>Materials</span>
              <span className="profit-figure">-$88.00</span>
            </div>
            <div className="flex justify-between text-ink-light">
              <span>Platform fees</span>
              <span className="profit-figure">-$27.20</span>
            </div>
            <div className="flex justify-between text-ink-light">
              <span>Gas &amp; mileage</span>
              <span className="profit-figure">-$14.50</span>
            </div>
          </div>
          <div className="mt-4 rounded-sm border-l-2 border-profit bg-profit/10 p-4">
            <div className="flex items-center justify-between">
              <p className="font-medium text-profit-dark">Real profit</p>
              <p className="profit-figure font-display text-xl text-profit-dark">
                $210.30
              </p>
            </div>
            <p className="mt-1 font-body text-xs text-ink-light">
              $26.29/hr across your 8-hour shift — 38% below your average.
            </p>
          </div>
        </div>
      </section>

      <section className="border-t border-paper/10 px-6 py-16 md:px-12">
        <div className="mx-auto max-w-6xl">
          <span className="font-mono text-xs uppercase tracking-widest text-accent">
            How it works
          </span>
          <div className="mt-6 grid gap-8 md:grid-cols-3">
            <div>
              <p className="font-display text-lg font-semibold">
                Log the real numbers
              </p>
              <p className="mt-2 text-sm text-paper/70">
                Every sale or shift: what you brought in, what it cost you in
                materials, fees, mileage, and hours.
              </p>
            </div>
            <div>
              <p className="font-display text-lg font-semibold">
                See your true profit
              </p>
              <p className="mt-2 text-sm text-paper/70">
                We do the math instantly — real profit, effective hourly
                rate, and a rough tax set-aside estimate.
              </p>
            </div>
            <div>
              <p className="font-display text-lg font-semibold">
                Get the pattern, not just the number
              </p>
              <p className="mt-2 text-sm text-paper/70">
                Your dashboard surfaces what&apos;s actually dragging your
                margin down — a specific hustle, day, or expense.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
