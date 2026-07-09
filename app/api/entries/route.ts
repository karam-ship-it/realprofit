import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";
import { isSubscribed } from "@/lib/entitlement";
import { FREE_ENTRY_LIMIT } from "@/lib/constants";

// Rough IRS standard business mileage rate. Used only to estimate gas/wear
// cost per mile — not tax advice, just a reasonable default.
const MILEAGE_RATE = 0.7;

function withProfit(entry: {
  revenue: number;
  materials_cost: number;
  platform_fees: number;
  mileage: number;
  other_expenses: number;
  hours_worked: number;
}) {
  const mileage_cost = entry.mileage * MILEAGE_RATE;
  const total_expenses =
    entry.materials_cost + entry.platform_fees + mileage_cost + entry.other_expenses;
  const profit = entry.revenue - total_expenses;
  const hourly_rate = entry.hours_worked > 0 ? profit / entry.hours_worked : null;

  return { ...entry, mileage_cost, total_expenses, profit, hourly_rate };
}

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { data, error } = await supabaseAdmin
    .from("entries")
    .select("*")
    .eq("user_id", userId)
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch entries:", error);
    return NextResponse.json({ error: "Couldn't load entries." }, { status: 500 });
  }

  return NextResponse.json({ entries: data.map(withProfit) });
}

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const body = await req.json();
  const {
    hustle_name,
    entry_date,
    revenue,
    materials_cost,
    platform_fees,
    mileage,
    other_expenses,
    hours_worked,
    notes,
  } = body;

  if (!hustle_name || typeof hustle_name !== "string") {
    return NextResponse.json({ error: "Missing hustle name." }, { status: 400 });
  }

  const [{ count }, subscribed] = await Promise.all([
    supabaseAdmin
      .from("entries")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId),
    isSubscribed(userId),
  ]);

  if (!subscribed && (count ?? 0) >= FREE_ENTRY_LIMIT) {
    return NextResponse.json(
      { error: "Free limit reached.", paywall: true },
      { status: 402 }
    );
  }

  const numericFields = {
    revenue: Number(revenue) || 0,
    materials_cost: Number(materials_cost) || 0,
    platform_fees: Number(platform_fees) || 0,
    mileage: Number(mileage) || 0,
    other_expenses: Number(other_expenses) || 0,
    hours_worked: Number(hours_worked) || 0,
  };

  const { data, error } = await supabaseAdmin
    .from("entries")
    .insert({
      user_id: userId,
      hustle_name,
      entry_date: entry_date || new Date().toISOString().slice(0, 10),
      notes: notes || null,
      ...numericFields,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to save entry:", error);
    return NextResponse.json({ error: "Couldn't save entry." }, { status: 500 });
  }

  return NextResponse.json({ entry: withProfit(data) });
}
