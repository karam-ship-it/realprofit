import Anthropic from "@anthropic-ai/sdk";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase";

const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MILEAGE_RATE = 0.7;

const SYSTEM_PROMPT = `You are a blunt, numbers-first advisor for someone running a side hustle (reselling, freelancing, gig driving, etc). You will be given a JSON list of their logged entries (each with hustle name, date, revenue, expenses, hours worked, and computed profit).

Find the single most useful, specific pattern in the data — which hustle, day, or expense category is quietly costing them the most — and say it plainly. Do not just restate totals they can already see on their dashboard.

Respond ONLY with valid JSON, no markdown fences, in exactly this shape:

{
  "insight": "<2-3 sentences, specific, name actual hustle names/numbers from the data, tell them exactly what to do about it>",
  "tax_set_aside_estimate": <number, 25-30% of their total profit across all entries, rounded to nearest dollar>
}

Rules:
- If there isn't enough data yet (fewer than 3 entries), say so plainly and encourage logging more instead of inventing a pattern.
- Never invent numbers that aren't derivable from the data given.
- Be direct, not motivational-poster encouraging.`;

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  const { data: entries, error } = await supabaseAdmin
    .from("entries")
    .select("*")
    .eq("user_id", userId)
    .order("entry_date", { ascending: false })
    .limit(60);

  if (error) {
    console.error("Failed to fetch entries for insight:", error);
    return NextResponse.json({ error: "Couldn't load entries." }, { status: 500 });
  }

  if (!entries || entries.length === 0) {
    return NextResponse.json({
      insight: "Log your first entry to start seeing what's really going on with your profit.",
      tax_set_aside_estimate: 0,
    });
  }

  const summarized = entries.map((e) => {
    const mileage_cost = e.mileage * MILEAGE_RATE;
    const total_expenses = e.materials_cost + e.platform_fees + mileage_cost + e.other_expenses;
    const profit = e.revenue - total_expenses;
    return {
      hustle: e.hustle_name,
      date: e.entry_date,
      day_of_week: new Date(e.entry_date + "T00:00:00").toLocaleDateString("en-US", {
        weekday: "long",
      }),
      revenue: e.revenue,
      total_expenses,
      profit,
      hours_worked: e.hours_worked,
      hourly_rate: e.hours_worked > 0 ? profit / e.hours_worked : null,
    };
  });

  try {
    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: JSON.stringify(summarized) }],
    });

    const textBlock = message.content.find((block) => block.type === "text");
    const raw = textBlock && "text" in textBlock ? textBlock.text : "{}";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Insight generation failed:", err);
    return NextResponse.json(
      { error: "Couldn't generate an insight right now. Try again." },
      { status: 500 }
    );
  }
}
