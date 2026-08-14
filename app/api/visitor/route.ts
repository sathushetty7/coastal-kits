import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

export async function POST() {
  const cookieStore = await cookies();

  let visitorId =
    cookieStore.get("coastal_visitor_id")?.value;

  if (!visitorId) {
    visitorId = crypto.randomUUID();
  }

  const supabase = createAdminClient();

  const { error } = await supabase
    .from("anonymous_visitors")
    .upsert(
      {
        visitor_id: visitorId,
        last_seen_at: new Date().toISOString(),
      },
      {
        onConflict: "visitor_id",
      },
    );

  if (error) {
    console.error(
      "VISITOR TRACKING ERROR:",
      error,
    );

    return NextResponse.json(
      { error: "Failed to track visitor" },
      { status: 500 },
    );
  }

  const response = NextResponse.json({
    success: true,
  });

  if (!cookieStore.get("coastal_visitor_id")) {
    response.cookies.set(
      "coastal_visitor_id",
      visitorId,
      {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      },
    );
  }

  return response;
}