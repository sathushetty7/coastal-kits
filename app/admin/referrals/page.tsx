import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import ProbabilitySettingsForm, {
  type ProbabilityFormState,
} from "./ProbabilitySettingsForm";

const DEFAULT_PROBABILITIES = {
  range_0_10: 5,
  range_10_20: 30,
  range_20_40: 45,
  range_40_60: 15,
  range_60_100: 5,
};

type ProbabilitySettings = {
  id: string | null;
  range_0_10: number;
  range_10_20: number;
  range_20_40: number;
  range_40_60: number;
  range_60_100: number;
  updated_at: string | null;
};

export default async function AdminReferralsPage() {
  const supabase = await createClient();

  /*
   * =========================================================
   * AUTHENTICATION
   * =========================================================
   */

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/account/login");
  }

  /*
   * =========================================================
   * ADMIN CHECK
   * =========================================================
   */

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  /*
   * =========================================================
   * LOAD SETTINGS THROUGH SECURITY-DEFINER RPC
   * =========================================================
   *
   * We DO NOT directly query the protected probability
   * settings table here.
   *
   * The RPC performs the admin check inside PostgreSQL.
   */

  const {
    data: settingsData,
    error: settingsError,
  } = await supabase.rpc(
    "get_admin_referral_probability_settings",
  );

  if (settingsError) {
    console.error(
      "REFERRAL PROBABILITY LOAD ERROR:",
      settingsError,
    );

    throw new Error(settingsError.message);
  }

  const row = Array.isArray(settingsData)
    ? settingsData[0]
    : settingsData;

  const probability: ProbabilitySettings = row
    ? {
        id: row.id ?? null,

        range_0_10: Number(row.range_0_10),

        range_10_20: Number(row.range_10_20),

        range_20_40: Number(row.range_20_40),

        range_40_60: Number(row.range_40_60),

        range_60_100: Number(row.range_60_100),

        updated_at: row.updated_at ?? null,
      }
    : {
        id: null,

        ...DEFAULT_PROBABILITIES,

        updated_at: null,
      };

  /*
   * =========================================================
   * TOTAL
   * =========================================================
   */

  const probabilityTotal =
    probability.range_0_10 +
    probability.range_10_20 +
    probability.range_20_40 +
    probability.range_40_60 +
    probability.range_60_100;

  /*
   * =========================================================
   * SERVER ACTION
   * =========================================================
   */

  async function saveProbabilities(
    previousState: ProbabilityFormState,
    formData: FormData,
  ): Promise<ProbabilityFormState> {
    "use server";

    /*
     * IMPORTANT:
     *
     * Do NOT put redirect() inside a try/catch.
     *
     * We don't need redirect here at all.
     */

    const supabase = await createClient();

    /*
     * -------------------------------------------------------
     * AUTHENTICATION
     * -------------------------------------------------------
     */

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: "You must be signed in.",
      };
    }

    /*
     * -------------------------------------------------------
     * ADMIN CHECK
     * -------------------------------------------------------
     */

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (!profile || profile.role !== "admin") {
      return {
        success: false,
        message:
          "You do not have permission to change referral settings.",
      };
    }

    /*
     * -------------------------------------------------------
     * READ FORM VALUES
     * -------------------------------------------------------
     */

    const range0To10 = Number(
      formData.get("range_0_10"),
    );

    const range10To20 = Number(
      formData.get("range_10_20"),
    );

    const range20To40 = Number(
      formData.get("range_20_40"),
    );

    const range40To60 = Number(
      formData.get("range_40_60"),
    );

    const range60To100 = Number(
      formData.get("range_60_100"),
    );

    const values = [
      range0To10,
      range10To20,
      range20To40,
      range40To60,
      range60To100,
    ];

    /*
     * -------------------------------------------------------
     * VALIDATE NUMBERS
     * -------------------------------------------------------
     */

    for (const value of values) {
      if (
        !Number.isInteger(value) ||
        value < 0 ||
        value > 100
      ) {
        return {
          success: false,
          message:
            "Each probability must be a whole number between 0 and 100.",
        };
      }
    }

    /*
     * -------------------------------------------------------
     * VALIDATE TOTAL
     * -------------------------------------------------------
     */

    const total =
      range0To10 +
      range10To20 +
      range20To40 +
      range40To60 +
      range60To100;

    if (total !== 100) {
      return {
        success: false,
        message:
          `Invalid probabilities. The total must be exactly 100%. Current total: ${total}%.`,
      };
    }

    /*
     * -------------------------------------------------------
     * SAVE THROUGH SUPABASE RPC
     * -------------------------------------------------------
     *
     * This is the important part.
     *
     * We no longer directly INSERT/UPDATE the protected
     * table from this server action.
     */

    const { error: updateError } = await supabase.rpc(
      "admin_update_referral_probability_settings",
      {
        p_range_0_10: range0To10,

        p_range_10_20: range10To20,

        p_range_20_40: range20To40,

        p_range_40_60: range40To60,

        p_range_60_100: range60To100,
      },
    );

    if (updateError) {
      console.error(
        "REFERRAL PROBABILITY SAVE ERROR:",
        updateError,
      );

      return {
        success: false,
        message: updateError.message,
      };
    }

    /*
     * -------------------------------------------------------
     * REVALIDATE PAGE
     * -------------------------------------------------------
     */

    revalidatePath("/admin/referrals");

    return {
      success: true,
      message:
        "Referral probability settings saved successfully.",
    };
  }

  /*
   * =========================================================
   * PAGE
   * =========================================================
   */

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111] selection:bg-black selection:text-white">
      <div className="mx-auto w-full max-w-[1180px] px-5 py-7 sm:px-7 sm:py-10 lg:px-10 lg:py-14">
        {/* TOP NAV */}

        <div className="mb-10 flex items-center justify-between gap-4">
          <a
            href="/admin"
            className="group inline-flex items-center gap-2 text-[13px] font-medium tracking-[-0.01em] text-black/50 transition-colors duration-200 hover:text-black focus:outline-none focus-visible:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>
            <span>Admin Dashboard</span>
          </a>

          <div className="hidden items-center gap-2 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-black/60" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
              Coastal Kits Admin
            </span>
          </div>
        </div>

        {/* HERO HEADER */}

        <header className="relative overflow-hidden border-b border-black/[0.09] pb-10 sm:pb-12">
          <div className="max-w-[820px]">
            <div className="mb-5 flex items-center gap-3">
              <span className="text-[10px] font-bold uppercase tracking-[0.28em] text-black/35">
                Referral Program
              </span>

              <span className="h-px w-8 bg-black/15" />

              <span className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/25">
                C-Shell Rewards
              </span>
            </div>

            <h1 className="text-[clamp(2.6rem,6vw,4.8rem)] font-semibold leading-[0.95] tracking-[-0.055em] text-black">
              Referrals
            </h1>

            <p className="mt-6 max-w-[680px] text-[15px] leading-7 tracking-[-0.01em] text-black/48 sm:text-[16px]">
              Shape how Coastal Kits rewards customers who
              bring new members into the community. Configure
              the probability distribution behind first-order
              referral rewards.
            </p>
          </div>

          <div className="pointer-events-none absolute -bottom-8 right-0 hidden select-none text-[110px] font-semibold leading-none tracking-[-0.08em] text-black/[0.025] lg:block">
            C/S
          </div>
        </header>

        {/* REFERRAL OVERVIEW */}

        <section className="mt-8 overflow-hidden rounded-[24px] bg-[#111111] text-white shadow-[0_20px_60px_-35px_rgba(0,0,0,0.45)] sm:mt-10">
          <div className="px-6 py-7 sm:px-9 sm:py-9 lg:px-10 lg:py-10">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-[650px]">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/35">
                    Program Overview
                  </span>

                  <span className="h-px w-7 bg-white/15" />
                </div>

                <h2 className="mt-4 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                  How referrals work
                </h2>

                <p className="mt-3 max-w-[590px] text-sm leading-6 text-white/45">
                  The reward system is designed around a
                  customer's first successful order, keeping
                  referral incentives meaningful without
                  rewarding repeat purchases.
                </p>
              </div>

              <div className="shrink-0 border-l border-white/10 pl-5 lg:max-w-[190px]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/30">
                  Maximum Reward
                </p>

                <p className="mt-2 text-3xl font-semibold tracking-[-0.04em]">
                  100
                  <span className="ml-1.5 text-sm font-medium text-white/35">
                    C-Shells
                  </span>
                </p>
              </div>
            </div>

            <div className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
              <OverviewItem
                index="01"
                title="Successful order"
                text="C-Shell rewards are handled after successful payment."
              />

              <OverviewItem
                index="02"
                title="Referral reward"
                text="When a referred customer completes their first successful order, the referrer receives a random reward determined by the probabilities below."
              />
            </div>
          </div>
        </section>

        {/* PROBABILITY SETTINGS */}

        <section className="mt-6 overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_18px_55px_-42px_rgba(0,0,0,0.45)] sm:mt-7">
          <div className="p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-start lg:justify-between">
              <div className="max-w-[650px]">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
                    C-Shell Rewards
                  </span>

                  <span className="h-px w-7 bg-black/10" />
                </div>

                <h2 className="mt-4 text-2xl font-semibold tracking-[-0.035em] sm:text-[28px]">
                  Referral Reward Probability
                </h2>

                <p className="mt-3 text-sm leading-6 text-black/45">
                  Choose how frequently each reward range is
                  selected when a referred customer completes
                  their first successful order.
                </p>
              </div>

              <div className="shrink-0 rounded-full border border-black/[0.08] bg-[#f7f7f4] px-4 py-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/40">
                  5 Reward Bands
                </span>
              </div>
            </div>

            {/* EXPLANATION */}

            <div className="mt-8 grid gap-0 overflow-hidden rounded-2xl border border-black/[0.07] bg-[#f7f7f4] md:grid-cols-[1fr_auto]">
              <div className="p-5 sm:p-6">
                <p className="text-[13px] font-semibold tracking-[-0.01em]">
                  How the probability works
                </p>

                <p className="mt-2 max-w-[650px] text-xs leading-5 text-black/45">
                  The system first selects one reward range
                  according to these percentages. It then
                  randomly chooses the actual C-Shell reward
                  inside that range.
                </p>
              </div>

              <div className="border-t border-black/[0.07] px-5 py-5 md:border-l md:border-t-0 md:px-7 md:py-6">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                  Technical Maximum
                </p>

                <p className="mt-1.5 text-lg font-semibold tracking-[-0.025em]">
                  100
                  <span className="ml-1 text-xs font-medium text-black/35">
                    C-Shells
                  </span>
                </p>
              </div>
            </div>

            {/* FORM */}

            <div className="mt-8">
              <ProbabilitySettingsForm
                action={saveProbabilities}
                range0To10={probability.range_0_10}
                range10To20={probability.range_10_20}
                range20To40={probability.range_20_40}
                range40To60={probability.range_40_60}
                range60To100={probability.range_60_100}
              />
            </div>

            {/* TOTAL */}

            <div
              className={`mt-7 flex flex-col gap-3 rounded-2xl px-5 py-4 transition-colors duration-200 sm:flex-row sm:items-center sm:justify-between ${
                probabilityTotal === 100
                  ? "bg-[#111111] text-white"
                  : "border border-red-200 bg-red-50 text-red-700"
              }`}
            >
              <div>
                <p
                  className={`text-[10px] font-semibold uppercase tracking-[0.2em] ${
                    probabilityTotal === 100
                      ? "text-white/35"
                      : "text-red-600/60"
                  }`}
                >
                  Configuration Status
                </p>

                <p className="mt-1 text-sm font-medium">
                  {probabilityTotal === 100
                    ? "Probability distribution is correctly balanced."
                    : "Probability distribution requires adjustment."}
                </p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-semibold tracking-[-0.04em]">
                  {probabilityTotal}
                </span>

                <span
                  className={`text-sm ${
                    probabilityTotal === 100
                      ? "text-white/40"
                      : "text-red-500/60"
                  }`}
                >
                  %
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* CURRENT CONFIGURATION */}

        <section className="mt-6 overflow-hidden rounded-[24px] border border-black/[0.07] bg-white sm:mt-7">
          <div className="p-6 sm:p-8 lg:p-10">
            <div className="flex flex-col gap-2 border-b border-black/[0.07] pb-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
                  Current Configuration
                </p>

                <h2 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
                  Reward distribution
                </h2>
              </div>

              <p className="text-xs text-black/35">
                Total allocation{" "}
                <span className="font-semibold text-black/65">
                  {probabilityTotal}%
                </span>
              </p>
            </div>

            <div className="mt-2">
              <SummaryRow
                range="0–10 C-Shells"
                probability={probability.range_0_10}
              />

              <SummaryRow
                range="10–20 C-Shells"
                probability={probability.range_10_20}
              />

              <SummaryRow
                range="20–40 C-Shells"
                probability={probability.range_20_40}
              />

              <SummaryRow
                range="40–60 C-Shells"
                probability={probability.range_40_60}
              />

              <SummaryRow
                range="60–100 C-Shells"
                probability={probability.range_60_100}
              />
            </div>
          </div>
        </section>

        {/* RULES */}

        <section className="mt-6 overflow-hidden rounded-[24px] border border-black/[0.07] bg-white sm:mt-7">
          <div className="p-6 sm:p-8 lg:p-10">
            <div className="max-w-[650px]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
                Referral Rules
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
                Program principles
              </h2>

              <p className="mt-2 text-sm leading-6 text-black/40">
                These rules define when a referral becomes
                eligible for a C-Shell reward.
              </p>
            </div>

            <div className="mt-7 divide-y divide-black/[0.07] border-y border-black/[0.07]">
              <Rule
                number="01"
                title="Signup does not give C-Shells"
                text="When customer B signs up using customer A's referral code, A receives no immediate referral reward."
              />

              <Rule
                number="02"
                title="Only B's first order counts"
                text="Customer A can receive a referral reward only when customer B completes their first successful order."
              />

              <Rule
                number="03"
                title="Only one referral reward"
                text="Customer A cannot receive another referral reward from B's later orders."
              />

              <Rule
                number="04"
                title="Technical maximum is 100 C-Shells"
                text="The actual referral reward can never exceed 100 C-Shells."
              />
            </div>
          </div>
        </section>

        {/* FOOTER NOTE */}

        <div className="flex flex-col gap-2 px-1 pb-4 pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-black/25">
            Coastal Kits
          </p>

          <p className="text-xs text-black/25">
            Referral configuration is managed securely by
            administrators.
          </p>
        </div>
      </div>

      {/* PREMIUM MICRO-INTERACTIONS */}

      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          main section {
            animation: coastalReveal 520ms cubic-bezier(0.22, 1, 0.36, 1) both;
          }

          main section:nth-of-type(2) {
            animation-delay: 40ms;
          }

          main section:nth-of-type(3) {
            animation-delay: 80ms;
          }

          main section:nth-of-type(4) {
            animation-delay: 120ms;
          }
        }

        @keyframes coastalReveal {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </main>
  );
}

/*
 * =========================================================
 * OVERVIEW ITEM
 * =========================================================
 */

function OverviewItem({
  index,
  title,
  text,
}: {
  index: string;
  title: string;
  text: string;
}) {
  return (
    <div className="group bg-white/[0.035] p-5 transition-colors duration-200 hover:bg-white/[0.055] sm:p-6">
      <div className="flex items-start justify-between gap-5">
        <p className="text-[10px] font-semibold tracking-[0.2em] text-white/25">
          {index}
        </p>

        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-white/25 transition-transform duration-200 group-hover:scale-125"
        />
      </div>

      <p className="mt-7 text-sm font-semibold tracking-[-0.01em]">
        {title}
      </p>

      <p className="mt-2 text-sm leading-6 text-white/42">
        {text}
      </p>
    </div>
  );
}

/*
 * =========================================================
 * SUMMARY ROW
 * =========================================================
 */

function SummaryRow({
  range,
  probability,
}: {
  range: string;
  probability: number;
}) {
  return (
    <div className="group grid grid-cols-[1fr_auto] items-center gap-6 border-b border-black/[0.07] py-5 last:border-0">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <span className="truncate text-sm font-medium tracking-[-0.01em] text-black/65">
            {range}
          </span>

          <span className="hidden h-px flex-1 bg-black/[0.06] sm:block" />
        </div>

        <div className="mt-3 h-1 overflow-hidden rounded-full bg-black/[0.05]">
          <div
            className="h-full rounded-full bg-black transition-all duration-500"
            style={{
              width: `${Math.min(Math.max(probability, 0), 100)}%`,
            }}
          />
        </div>
      </div>

      <span className="min-w-[52px] text-right text-sm font-semibold tracking-[-0.01em] text-black">
        {probability}%
      </span>
    </div>
  );
}

/*
 * =========================================================
 * RULE
 * =========================================================
 */

function Rule({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <div className="group grid grid-cols-[34px_1fr] gap-4 py-5 sm:grid-cols-[46px_1fr] sm:gap-5 sm:py-6">
      <span className="pt-0.5 text-[10px] font-semibold tracking-[0.18em] text-black/25 transition-colors duration-200 group-hover:text-black/50">
        {number}
      </span>

      <div className="max-w-[760px]">
        <p className="text-sm font-semibold tracking-[-0.01em] text-black/80">
          {title}
        </p>

        <p className="mt-1.5 text-sm leading-6 text-black/40">
          {text}
        </p>
      </div>
    </div>
  );
}