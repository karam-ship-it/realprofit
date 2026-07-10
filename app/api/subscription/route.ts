import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { isSubscribed } from "@/lib/entitlement";

export async function GET() {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  }

  return NextResponse.json({ subscribed: await isSubscribed(userId) });
}
