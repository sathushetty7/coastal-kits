import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.error(
        "C-SHELL BALANCE AUTH ERROR:",
        userError,
      );
    }

    if (!user) {
      return NextResponse.json({
        balancePaise: 0,
      });
    }

    const {
      data: account,
      error,
    } = await supabase
      .from("referral_accounts")
      .select("balance_paise")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error(
        "C-SHELL BALANCE ERROR:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load C-Shell balance.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      balancePaise: Number(
        account?.balance_paise ?? 0,
      ),
    });
  } catch (error) {
    console.error(
      "C-SHELL BALANCE ROUTE ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Unable to load C-Shell balance.",
      },
      { status: 500 },
    );
  }
}