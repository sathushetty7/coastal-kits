"use server";

import { createClient } from "@/lib/supabase/server";
import {
  createClient as createSupabaseAdminClient,
} from "@supabase/supabase-js";
import { redirect } from "next/navigation";

/*
 * ---------------------------------------------------------
 * SUPABASE ADMIN CLIENT
 * ---------------------------------------------------------
 *
 * Used for server-side referral validation and creating
 * referral activity.
 *
 * IMPORTANT:
 *
 * SUPABASE_SERVICE_ROLE_KEY must NEVER be exposed to the
 * browser.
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

/*
 * =========================================================
 * SIGN IN
 * =========================================================
 */

export async function signIn(
  formData: FormData,
) {
  const supabase =
    await createClient();

  const email = String(
    formData.get("email") ?? "",
  )
    .trim()
    .toLowerCase();

  const password = String(
    formData.get("password") ?? "",
  );

  if (!email) {
    return {
      error:
        "Please enter your email address.",
    };
  }

  if (!password) {
    return {
      error:
        "Please enter your password.",
    };
  }

  const {
    error,
  } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error) {
    console.error(
      "SIGN IN ERROR:",
      error,
    );

    return {
      error: error.message,
    };
  }

  redirect("/");
}

/*
 * =========================================================
 * SIGN UP
 * =========================================================
 */

export async function signUp(
  formData: FormData,
) {
  const supabase =
    await createClient();

  /*
   * ---------------------------------------------------------
   * Read form values
   * ---------------------------------------------------------
   */

  const email = String(
    formData.get("email") ?? "",
  )
    .trim()
    .toLowerCase();

  const password = String(
    formData.get("password") ?? "",
  );

  const fullName = String(
    formData.get("fullName") ?? "",
  ).trim();

  /*
   * ---------------------------------------------------------
   * Referral ID
   * ---------------------------------------------------------
   *
   * Normalize whitespace and capitalization.
   *
   * Example:
   *
   *   ck123abc
   *   CK123ABC
   *
   * are treated consistently.
   */

  const referralCode = String(
    formData.get("referralCode") ?? "",
  )
    .trim()
    .toUpperCase();

  /*
   * ---------------------------------------------------------
   * Basic validation
   * ---------------------------------------------------------
   */

  if (!email) {
    return {
      error:
        "Please enter your email address.",
    };
  }

  if (!password) {
    return {
      error:
        "Please enter a password.",
    };
  }

  if (password.length < 8) {
    return {
      error:
        "Password must be at least 8 characters.",
    };
  }

  if (!fullName) {
    return {
      error:
        "Please enter your full name.",
    };
  }

  /*
   * ---------------------------------------------------------
   * Referral validation
   * ---------------------------------------------------------
   *
   * The user is not authenticated yet, so use the
   * service-role client to validate the referral code.
   */

  let referrerUserId:
    string | null = null;

  if (referralCode) {
    try {
      const adminSupabase =
        createAdminClient();

      const {
        data: referralAccount,
        error:
          referralError,
      } =
        await adminSupabase
          .from(
            "referral_accounts",
          )
          .select(
            "user_id, referral_code",
          )
          .ilike(
            "referral_code",
            referralCode,
          )
          .maybeSingle();

      if (referralError) {
        console.error(
          "REFERRAL LOOKUP ERROR:",
          referralError,
        );

        return {
          error:
            "Unable to verify the referral ID. Please try again.",
        };
      }

      if (!referralAccount) {
        console.error(
          "INVALID REFERRAL CODE:",
          referralCode,
        );

        return {
          error:
            "That referral ID is invalid. Please check it and try again.",
        };
      }

      if (
        !referralAccount.user_id ||
        typeof referralAccount.user_id !==
          "string"
      ) {
        console.error(
          "REFERRAL ACCOUNT HAS NO VALID USER ID:",
          referralAccount,
        );

        return {
          error:
            "That referral ID is invalid. Please check it and try again.",
        };
      }

      referrerUserId =
        referralAccount.user_id;

      console.log(
        "REFERRAL VALIDATED:",
        {
          referralCode,
          referrerUserId,
        },
      );
    } catch (error) {
      console.error(
        "REFERRAL VALIDATION ERROR:",
        error,
      );

      return {
        error:
          "Unable to verify the referral ID. Please try again.",
      };
    }
  }

  /*
   * ---------------------------------------------------------
   * CREATE SUPABASE ACCOUNT
   * ---------------------------------------------------------
   *
   * Store the referral information inside auth metadata.
   *
   * The database trigger:
   *
   * create_referral_account_on_signup
   *
   * will automatically create the user's referral account
   * after auth.users is inserted.
   */

  const {
    data: signUpData,
    error: signUpError,
  } =
    await supabase.auth.signUp({
      email,
      password,

      options: {
        data: {
          full_name:
            fullName,

          referral_code:
            referralCode || null,

          referred_by_user_id:
            referrerUserId,
        },
      },
    });

  if (signUpError) {
    console.error(
      "SIGN UP ERROR:",
      signUpError,
    );

    return {
      error:
        signUpError.message,
    };
  }

  /*
   * ---------------------------------------------------------
   * SAFETY CHECK
   * ---------------------------------------------------------
   */

  if (!signUpData.user) {
    console.error(
      "SIGN UP DID NOT RETURN A USER.",
    );

    return {
      error:
        "Account could not be created. Please try again.",
    };
  }

  const newUserId =
    signUpData.user.id;

  console.log(
    "ACCOUNT CREATED:",
    {
      userId:
        newUserId,

      email:
        signUpData.user.email,

      referralCode:
        referralCode || null,

      referredByUserId:
        referrerUserId,
    },
  );

  /*
   * ---------------------------------------------------------
   * CREATE REFERRAL ACTIVITY
   * ---------------------------------------------------------
   *
   * If B signed up using A's referral ID, create a pending
   * referral activity for A immediately.
   *
   * IMPORTANT:
   *
   * We use the ADMIN client here because the new user may
   * not have an authenticated session yet, especially when
   * email confirmation is enabled.
   *
   * The referral account itself is NOT created here.
   *
   * It is already created automatically by:
   *
   *   create_referral_account_on_signup
   *
   * ---------------------------------------------------------
   *
   * Example:
   *
   * A = referrer
   * B = newly registered user
   *
   * referral_rewards:
   *
   * referrer_user_id  = A
   * referred_user_id  = B
   * order_id          = NULL
   * amount_paise      = 0
   * status            = pending
   *
   * This is what makes B appear in A's referral activity.
   */

  if (referrerUserId) {
    try {
      const adminSupabase =
        createAdminClient();

      /*
       * Prevent duplicate signup activity if this code is
       * ever accidentally executed twice for the same user.
       */

      const {
        data: existingActivity,
        error:
          existingActivityError,
      } =
        await adminSupabase
          .from(
            "referral_rewards",
          )
          .select("id")
          .eq(
            "referrer_user_id",
            referrerUserId,
          )
          .eq(
            "referred_user_id",
            newUserId,
          )
          .is(
            "order_id",
            null,
          )
          .maybeSingle();

      if (existingActivityError) {
        console.error(
          "REFERRAL ACTIVITY CHECK ERROR:",
          existingActivityError,
        );
      } else if (
        existingActivity
      ) {
        console.log(
          "REFERRAL ACTIVITY ALREADY EXISTS:",
          {
            activityId:
              existingActivity.id,

            referrerUserId,

            referredUserId:
              newUserId,
          },
        );
      } else {
        const {
          data:
            referralActivity,
          error:
            referralActivityError,
        } =
          await adminSupabase
            .from(
              "referral_rewards",
            )
            .insert({
              referrer_user_id:
                referrerUserId,

              referred_user_id:
                newUserId,

              order_id:
                null,

              amount_paise:
                0,

              status:
                "pending",
            })
            .select(
              "id, referrer_user_id, referred_user_id, order_id, amount_paise, status, created_at",
            )
            .maybeSingle();

        if (
          referralActivityError
        ) {
          console.error(
            "REFERRAL ACTIVITY CREATION ERROR:",
            referralActivityError,
          );
        } else {
          console.log(
            "REFERRAL ACTIVITY CREATED:",
            referralActivity,
          );
        }
      }
    } catch (error) {
      /*
       * Referral activity failure should NOT prevent the
       * newly registered user from completing signup.
       */

      console.error(
        "REFERRAL ACTIVITY ERROR:",
        error,
      );
    }
  }

  /*
   * ---------------------------------------------------------
   * SUCCESS
   * ---------------------------------------------------------
   *
   * Signup page already displays:
   *
   * "Check your email."
   */

  return {
    success: true,
  };
}

/*
 * =========================================================
 * SIGN OUT
 * =========================================================
 */

export async function signOut() {
  const supabase =
    await createClient();

  await supabase.auth.signOut();

  redirect("/");
}