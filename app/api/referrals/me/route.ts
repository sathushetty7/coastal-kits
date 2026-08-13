import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  createClient as createSupabaseAdminClient,
} from "@supabase/supabase-js";

/*
 * ---------------------------------------------------------
 * SUPABASE ADMIN CLIENT
 * ---------------------------------------------------------
 */

function createAdminClient() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (
    !supabaseUrl ||
    !serviceRoleKey
  ) {
    throw new Error(
      "Supabase admin environment variables are not configured.",
    );
  }

  return createSupabaseAdminClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}

export async function GET() {
  try {
    /*
     * ---------------------------------------------------------
     * AUTHENTICATION
     * ---------------------------------------------------------
     */

    const supabase =
      await createClient();

    const {
      data: { user },
    } =
      await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        {
          error:
            "You must be signed in.",
        },
        { status: 401 },
      );
    }

    /*
     * ---------------------------------------------------------
     * REFERRAL ACCOUNT
     * ---------------------------------------------------------
     */

    const {
      data: account,
      error: accountError,
    } =
      await supabase
        .from("referral_accounts")
        .select(
          `
            id,
            referral_code,
            referred_by_user_id,
            balance_paise,
            created_at
          `,
        )
        .eq(
          "user_id",
          user.id,
        )
        .maybeSingle();

    if (accountError) {
      console.error(
        "REFERRAL ACCOUNT ERROR:",
        accountError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load referral account.",
        },
        { status: 500 },
      );
    }

    if (!account) {
      return NextResponse.json(
        {
          error:
            "Referral account not found.",
        },
        { status: 404 },
      );
    }

    /*
     * ---------------------------------------------------------
     * ADMIN CLIENT
     * ---------------------------------------------------------
     */

    const adminSupabase =
      createAdminClient();

    /*
     * ---------------------------------------------------------
     * REFERRAL ACTIVITY
     * ---------------------------------------------------------
     *
     * Every referral_rewards row belongs to this referrer.
     *
     * pending + order_id NULL
     *     = referred customer signed up,
     *       but has not completed first purchase.
     *
     * approved/paid + order_id present
     *     = referred customer completed first purchase
     *       and the referrer received C-Shells.
     */

    const {
      data: rewards,
      error: rewardsError,
    } =
      await adminSupabase
        .from("referral_rewards")
        .select(
          `
            id,
            referrer_user_id,
            referred_user_id,
            order_id,
            amount_paise,
            status,
            created_at
          `,
        )
        .eq(
          "referrer_user_id",
          user.id,
        )
        .order(
          "created_at",
          {
            ascending: false,
          },
        );

    if (rewardsError) {
      console.error(
        "REFERRAL REWARDS ERROR:",
        rewardsError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load referral activity.",
        },
        { status: 500 },
      );
    }

    /*
     * ---------------------------------------------------------
     * GET REFERRED USER IDS
     * ---------------------------------------------------------
     */

    const referredUserIds =
      (rewards ?? [])
        .map(
          (reward) =>
            reward.referred_user_id,
        )
        .filter(
          (
            id,
          ): id is string =>
            typeof id === "string" &&
            id.length > 0,
        );

    /*
     * ---------------------------------------------------------
     * LOAD REFERRED USER PROFILES
     * ---------------------------------------------------------
     */

    let profiles:
      {
        id: string;
        full_name: string | null;
      }[] = [];

    if (
      referredUserIds.length > 0
    ) {
      const {
        data: profileData,
        error: profileError,
      } =
        await adminSupabase
          .from("profiles")
          .select(
            `
              id,
              full_name
            `,
          )
          .in(
            "id",
            referredUserIds,
          );

      if (profileError) {
        console.error(
          "REFERRED USER PROFILE ERROR:",
          profileError,
        );
      } else {
        profiles =
          profileData ?? [];
      }
    }

    /*
     * ---------------------------------------------------------
     * CREATE PROFILE MAP
     * ---------------------------------------------------------
     */

    const profileMap =
      new Map<
        string,
        string | null
      >();

    for (const profile of profiles) {
      profileMap.set(
        profile.id,
        profile.full_name,
      );
    }

    /*
     * ---------------------------------------------------------
     * BUILD FRONTEND ACTIVITY
     * ---------------------------------------------------------
     *
     * IMPORTANT:
     *
     * We keep signup and first purchase as DIFFERENT
     * activity states.
     */

    const activity =
      (rewards ?? []).map(
        (reward) => {
          const amountPaise =
            Number(
              reward.amount_paise ?? 0,
            );

          const referredUserName =
            reward.referred_user_id
              ? profileMap.get(
                  reward.referred_user_id,
                ) ??
                "Coastal Kits User"
              : "Coastal Kits User";

          const isCompletedPurchase =
            Boolean(
              reward.order_id,
            ) &&
            (
              reward.status ===
                "approved" ||
              reward.status ===
                "paid" ||
              reward.status ===
                "rewarded"
            );

          const isSignup =
            !reward.order_id &&
            reward.status ===
              "pending";

          return {
            id:
              reward.id,

            referredUserId:
              reward.referred_user_id,

            referredUserName,

            orderId:
              reward.order_id,

            amountPaise,

            amountShells:
              Math.min(
                100,
                Math.floor(
                  amountPaise / 100,
                ),
              ),

            status:
              reward.status,

            createdAt:
              reward.created_at,

            /*
             * Frontend uses this to decide
             * exactly what message to display.
             */

            type:
              isCompletedPurchase
                ? "purchase"
                : isSignup
                ? "signup"
                : "other",
          };
        },
      );

    /*
     * ---------------------------------------------------------
     * BALANCE
     * ---------------------------------------------------------
     */

    const balancePaise =
      Number(
        account.balance_paise ?? 0,
      );

    /*
     * ---------------------------------------------------------
     * RESPONSE
     * ---------------------------------------------------------
     *
     * Keep `rewards` unchanged for compatibility.
     *
     * Add the improved `activity` separately.
     */

    return NextResponse.json({
      success: true,

      referral: {
        code:
          account.referral_code,

        balancePaise,

        balanceShells:
          Math.floor(
            balancePaise / 100,
          ),
      },

      rewards:
        rewards ?? [],

      activity,
    });
  } catch (error) {
    console.error(
      "REFERRAL API ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          "Something went wrong while loading referrals.",
      },
      { status: 500 },
    );
  }
}