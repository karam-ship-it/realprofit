"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { UserButton } from "@clerk/nextjs";

type Entry = {
  hustle_name: string;
  revenue: number;
  total_expenses: number;
  profit: number;
  hourly_rate: number | null;
};

const initialForm = {
  hustle_name: "",
  entry_date: new Date().toISOString().slice(0, 10),
  revenue: "",
  materials_cost: "",
  platform_fees: "",
  mileage: "",
  other_expenses: "",
  hours_worked: "",
  notes: "",
};

function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  name: string;
  value: string;
  onChange: (name: string, value: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="font-mono text-xs uppercase tracking-widest text-paper/50">
        {label}
      </span>
      <input
        type={type}
        inputMode={type === "number" ? "decimal" : undefined}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(name, e.target.value)}
        className="mt-1.5 w-full rounded-sm border border-paper/20 bg-ink px-3 py-2 font-body text-sm text-paper placeholder:text-paper/30 focus:border-accent focus:outline-none"
      />
    </label>
  );
}

export default function LogPage() {
  const router = useRouter();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<Entry | null>(null);

  function update(name: string, value: string) {
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubmit() {
    if (!form.hustle_name.trim()) {
      setError("Give this hustle a name (e.g. \"Etsy shop\", \"DoorDash\").");
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.status === 402) {
        router.push("/upgrade");
      } else if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data.entry);
        setForm({ ...initialForm, hustle_name: form.hustle_name });
      }
    } catch {
      setError("Couldn't reach the server. Check your connection.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-ink px-6 py-10 text-paper md:px-12">
      <div className="mx-auto max-w-xl">
        <div className="flex items-center justify-between">
          <Link href="/" className="font-display text-lg font-semibold">
            Real Profit
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/dashboard"
              className="font-mono text-xs uppercase tracking-widest text-accent hover:text-accent-dark"
            >
              Dashboard →
            </Link>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>

        <h1 className="mt-8 font-display text-2xl font-semibold leading-snug md:text-3xl">
          Log an entry
        </h1>
        <p className="mt-2 text-sm text-paper/60">
          One sale, one shift, one gig. Whatever it costs you to find out —
          put it in.
        </p>

        <div className="mt-8 space-y-4">
          <Field
            label="Hustle name"
            name="hustle_name"
            value={form.hustle_name}
            onChange={update}
            placeholder="Etsy shop, DoorDash, freelance client…"
          />
          <Field
            label="Date"
            name="entry_date"
            type="date"
            value={form.entry_date}
            onChange={update}
          />
          <Field
            label="Revenue ($)"
            name="revenue"
            type="number"
            value={form.revenue}
            onChange={update}
            placeholder="0.00"
          />
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Materials ($)"
              name="materials_cost"
              type="number"
              value={form.materials_cost}
              onChange={update}
              placeholder="0.00"
            />
            <Field
              label="Platform fees ($)"
              name="platform_fees"
              type="number"
              value={form.platform_fees}
              onChange={update}
              placeholder="0.00"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Field
              label="Miles driven"
              name="mileage"
              type="number"
              value={form.mileage}
              onChange={update}
              placeholder="0"
            />
            <Field
              label="Other expenses ($)"
              name="other_expenses"
              type="number"
              value={form.other_expenses}
              onChange={update}
              placeholder="0.00"
            />
          </div>
          <Field
            label="Hours worked"
            name="hours_worked"
            type="number"
            value={form.hours_worked}
            onChange={update}
            placeholder="0"
          />

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full rounded-full bg-accent px-6 py-3 font-body text-sm font-medium text-ink hover:bg-accent-dark disabled:opacity-40"
          >
            {loading ? "Calculating…" : "Save entry"}
          </button>
        </div>

        {error && <p className="mt-4 font-body text-sm text-loss">{error}</p>}

        {result && (
          <div className="paper-card mt-8 rounded-sm p-6 shadow-2xl">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-light">
              {result.hustle_name}
            </p>
            <div className="mt-3 flex items-baseline justify-between">
              <p className="font-body text-sm text-ink-light">Real profit</p>
              <p
                className={`profit-figure font-display text-2xl font-semibold ${
                  result.profit >= 0 ? "text-profit-dark" : "text-loss"
                }`}
              >
                ${result.profit.toFixed(2)}
              </p>
            </div>
            {result.hourly_rate !== null && (
              <p className="mt-1 text-right text-xs text-ink-light">
                ${result.hourly_rate.toFixed(2)}/hr
              </p>
            )}
            <Link
              href="/dashboard"
              className="mt-6 block rounded-full bg-ink px-6 py-3 text-center font-body text-sm font-medium text-paper hover:bg-ink/80"
            >
              See the full picture
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
