"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ReferralActivity = {
  id: string;
  referredUserId: string;
  referredUserName: string;
  orderId: string | null;
  amountPaise: number;
  amountShells: number;
  status: string;
  createdAt: string;
  type: "signup" | "purchase" | "other";
};

type ReferralReward = {
  id: string;
  referred_user_id: string;
  order_id: string | null;
  amount_paise: number;
  status: string;
  created_at: string;
};

type ReferralData = {
  code: string;
  balancePaise: number;
  balanceShells: number;
};

export default function ReferralPage() {
  const [referral, setReferral] =
    useState<ReferralData | null>(null);

  const [rewards, setRewards] =
    useState<ReferralReward[]>([]);

  const [activity, setActivity] =
    useState<ReferralActivity[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [copied, setCopied] =
    useState(false);

  const [error, setError] =
    useState("");

  useEffect(() => {
    async function loadReferral() {
      try {
        const response = await fetch(
          "/api/referrals/me",
          {
            cache: "no-store",
          },
        );

        const data =
          await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error ||
              "Unable to load referral information.",
          );
        }

        setReferral(
          data.referral,
        );

        setRewards(
          data.rewards ?? [],
        );

        setActivity(
          data.activity ?? [],
        );
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Unable to load referrals.",
        );
      } finally {
        setLoading(false);
      }
    }

    loadReferral();
  }, []);

  function copyReferralCode() {
    if (!referral?.code) {
      return;
    }

    navigator.clipboard
      .writeText(referral.code)
      .then(() => {
        setCopied(true);

        setTimeout(() => {
          setCopied(false);
        }, 2000);
      })
      .catch(() => {
        setError(
          "Unable to copy referral ID.",
        );
      });
  }

  function copyReferralLink() {
    if (!referral?.code) {
      return;
    }

    const link =
      `${window.location.origin}/account/signup?ref=${encodeURIComponent(
        referral.code,
      )}`;

    navigator.clipboard
      .writeText(link)
      .then(() => {
        setCopied(true);

        setTimeout(() => {
          setCopied(false);
        }, 2000);
      })
      .catch(() => {
        setError(
          "Unable to copy referral link.",
        );
      });
  }

  function formatActivityDate(
    date: string,
  ) {
    return new Date(
      date,
    ).toLocaleDateString(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      },
    );
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
          <div className="animate-pulse">
            <div className="h-3 w-24 rounded bg-black/[0.07]" />

            <div className="mt-12 h-14 w-64 rounded-lg bg-black/[0.07]" />

            <div className="mt-5 h-4 w-full max-w-xl rounded bg-black/[0.05]" />

            <div className="mt-12 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
              <div className="h-[230px] rounded-[28px] bg-black/[0.08]" />
              <div className="h-[300px] rounded-[28px] bg-white ring-1 ring-black/[0.07]" />
            </div>

            <div className="mt-8 h-40 rounded-[24px] bg-white ring-1 ring-black/[0.07]" />

            <div className="mt-8 h-72 rounded-[24px] bg-white ring-1 ring-black/[0.07]" />
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto flex min-h-screen max-w-[900px] items-center px-5 py-12 sm:px-8">
          <div className="w-full border border-red-200 bg-red-50 p-6 sm:p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-red-600/70">
              Something went wrong
            </p>

            <p className="mt-3 text-sm leading-6 text-red-700">
              {error}
            </p>

            <Link
              href="/account"
              className="mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-black transition-opacity hover:opacity-50"
            >
              <span aria-hidden="true">
                ←
              </span>
              Back to My Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!referral) {
    return null;
  }

  /*
   * Only completed referral purchases count
   * as referral rewards.
   */
  const completedReferralRewards =
    activity.filter(
      (item) =>
        item.type ===
        "purchase",
    );

  const visibleActivity =
    activity.filter(
      (item) =>
        item.type ===
          "signup" ||
        item.type ===
          "purchase",
    );

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">

        {/* HEADER */}

        <header>
          <Link
            href="/account"
            className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-black/40 transition-colors duration-200 hover:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-1"
            >
              ←
            </span>

            My Account
          </Link>

          <div className="mt-10 border-b border-black/[0.08] pb-10 sm:mt-12 sm:pb-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/35">
              Coastal Kits
            </p>

            <div className="mt-4 flex flex-col justify-between gap-7 lg:flex-row lg:items-end">
              <div>
                <h1 className="text-[clamp(2.8rem,6vw,5rem)] font-semibold leading-[0.9] tracking-[-0.065em]">
                  C-Shells
                </h1>

                <p className="mt-6 max-w-lg text-sm leading-6 text-black/45 sm:text-[15px]">
                  Share the Coastal Kits experience,
                  earn C-Shells, and use them toward
                  your next order.
                </p>
              </div>

              <div className="flex items-center gap-3 lg:pb-1">
                <div className="h-px w-10 bg-black/15" />

                <p className="text-xs text-black/35">
                  1 C-Shell = ₹1
                </p>
              </div>
            </div>
          </div>
        </header>

               {/* HERO */}

        <section className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_0.6fr] lg:h-[260px]">

          {/* BALANCE */}

          <div className="relative h-[250px] overflow-hidden rounded-[28px] bg-[#111111] p-6 text-white shadow-[0_20px_60px_rgba(0,0,0,0.11)] sm:p-7 lg:h-full">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/[0.07]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/[0.05]"
            />

            <div className="relative flex h-full flex-col justify-between">

              <div className="flex items-start justify-between gap-6">

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-white/40">
                    Available balance
                  </p>

                  <h2 className="mt-2 text-lg font-medium tracking-[-0.02em] text-white/90">
                    Your C-Shell wallet
                  </h2>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/[0.06]">
                  <img
                    src="/seashell.jpg"
                    alt=""
                    className="h-6 w-6 object-contain invert opacity-80"
                  />
                </div>

              </div>

              <div>
                <div className="flex items-end gap-4">

                  <p className="text-[clamp(3.2rem,6vw,5rem)] font-semibold leading-[0.8] tracking-[-0.08em]">
                    {referral.balanceShells}
                  </p>

                  <p className="pb-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/35">
                    C-Shells
                  </p>

                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-white/[0.09] pt-4 sm:flex-row sm:items-center sm:justify-between">

                <p className="text-xs text-white/45">
                  Ready to use on your next order.
                </p>

                <p className="text-[11px] text-white/25">
                  Coastal Kits rewards
                </p>

              </div>

            </div>
          </div>

          {/* REWARD */}

          <div className="h-[250px] rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_8px_35px_rgba(0,0,0,0.035)] sm:p-7 lg:h-full">

            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/35">
              Referral reward
            </p>

            <div className="mt-7">

              <p className="text-[clamp(2.6rem,5vw,4rem)] font-semibold leading-[0.82] tracking-[-0.065em]">
                Up to 200
              </p>

              <p className="mt-3 text-sm font-medium text-black/45">
                C-Shells per referral
              </p>

            </div>

            <div className="mt-6 border-t border-black/[0.08] pt-4">

              <p className="text-xs leading-5 text-black/45">
                When someone you refer completes
                their first successful purchase,
                you receive a random C-Shell reward
                based on the reward probabilities.
              </p>

            </div>

          </div>

        </section>

        {/* SHARE */}

        <section className="mt-8 rounded-[28px] bg-white p-7 shadow-[0_8px_35px_rgba(0,0,0,0.035)] sm:p-9 lg:p-10">

          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <div className="max-w-xl">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/35">
                Share & earn
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
                Your referral ID
              </h2>

              <p className="mt-3 text-sm leading-6 text-black/45">
                Share your ID with friends when they
                create their Coastal Kits account.
              </p>
            </div>

            <div className="w-full lg:max-w-[470px]">

              <div className="flex min-h-14 items-center gap-3 rounded-xl border border-black/[0.1] bg-[#f5f5f2] p-1.5">

                <div className="min-w-0 flex-1 px-3">
                  <span className="block truncate font-mono text-sm font-semibold tracking-[0.14em] sm:text-base">
                    {referral.code}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copyReferralCode}
                  className="shrink-0 rounded-lg bg-black px-5 py-3 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                >
                  {copied
                    ? "Copied"
                    : "Copy ID"}
                </button>

              </div>

              <button
                type="button"
                onClick={copyReferralLink}
                className="mt-3 flex h-12 w-full items-center justify-center rounded-xl border border-black/[0.1] text-xs font-bold uppercase tracking-[0.13em] text-black transition-all duration-200 hover:border-black hover:bg-black hover:text-white focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                Copy referral link
              </button>

            </div>
          </div>

        </section>

        {/* HOW IT WORKS */}

        <section className="mt-16">

          <div className="max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/35">
              How it works
            </p>

            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
              Invite. Earn. Repeat.
            </h2>
          </div>

          <div className="mt-8 grid overflow-hidden rounded-[28px] border border-black/[0.08] bg-white md:grid-cols-3">

            <div className="p-7 sm:p-9">
              <span className="text-xs font-semibold text-black/25">
                01
              </span>

              <h3 className="mt-10 text-base font-semibold">
                Invite a friend
              </h3>

              <p className="mt-2 text-sm leading-6 text-black/45">
                Share your Referral ID or
                referral link with someone.
              </p>
            </div>

            <div className="border-t border-black/[0.08] p-7 md:border-l md:border-t-0 sm:p-9">
              <span className="text-xs font-semibold text-black/25">
                02
              </span>

              <h3 className="mt-10 text-base font-semibold">
                They create an account
              </h3>

              <p className="mt-2 text-sm leading-6 text-black/45">
                When they sign up using your
                referral, their signup appears
                in your activity.
              </p>
            </div>

            <div className="border-t border-black/[0.08] p-7 md:border-l md:border-t-0 sm:p-9">
              <span className="text-xs font-semibold text-black/25">
                03
              </span>

              <h3 className="mt-10 text-base font-semibold">
                They make their first purchase
              </h3>

              <p className="mt-2 text-sm leading-6 text-black/45">
                Their first successful purchase
                triggers your random C-Shell reward.
              </p>
            </div>

          </div>

          <div className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">

            <p className="text-xs leading-5 text-black/40">
              <span className="mr-2 text-black/60">
                •
              </span>
              Signup alone does not give you
              C-Shells.
            </p>

            <p className="text-xs leading-5 text-black/40">
              <span className="mr-2 text-black/60">
                •
              </span>
              Rewards are issued after the
              referred customer's first successful purchase.
            </p>

            <p className="text-xs leading-5 text-black/40">
              <span className="mr-2 text-black/60">
                •
              </span>
              Referral rewards can be between
              0 and 100 C-Shells.
            </p>

            <p className="text-xs leading-5 text-black/40">
              <span className="mr-2 text-black/60">
                •
              </span>
              A referred customer can generate
              only one referral reward.
            </p>

            <p className="text-xs leading-5 text-black/40">
              <span className="mr-2 text-black/60">
                •
              </span>
              1 C-Shell is worth ₹1.
            </p>

            <p className="text-xs leading-5 text-black/40">
              <span className="mr-2 text-black/60">
                •
              </span>
              Every eligible jersey purchase earns
              10 C-Shells for the buyer.
            </p>

          </div>

        </section>

        {/* ACTIVITY */}

        <section className="mt-16">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-black/35">
                Activity
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
                Your referrals
              </h2>
            </div>

            <span className="text-xs text-black/35">
              {completedReferralRewards.length}{" "}
              reward
              {completedReferralRewards.length === 1
                ? ""
                : "s"}
            </span>

          </div>

          <div className="mt-7 overflow-hidden rounded-[24px] border border-black/[0.08] bg-white">

            {visibleActivity.length === 0 ? (
              <div className="px-6 py-16 text-center sm:px-8">

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f5f2]">
                  <span className="text-lg font-light text-black/40">
                    +
                  </span>
                </div>

                <p className="mt-5 text-sm font-semibold">
                  No referral activity yet.
                </p>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-black/40">
                  Share your Referral ID to get
                  started. Your referrals will
                  appear here as they join and purchase.
                </p>

              </div>
            ) : (
              <div className="divide-y divide-black/[0.07]">

                {visibleActivity.map(
                  (item) => (
                    <div
                      key={item.id}
                      className="group flex gap-4 px-5 py-5 transition-colors duration-200 hover:bg-[#fafaf8] sm:px-7 sm:py-6"
                    >

                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f5f2] text-black/45">

                        {item.type ===
                        "purchase" ? (
                          <span className="text-sm font-semibold">
                            +
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold tracking-[-0.04em]">
                            CK
                          </span>
                        )}

                      </div>

                      <div className="min-w-0 flex-1">

                        {item.type ===
                        "signup" ? (
                          <>
                            <p className="text-sm font-medium leading-5">
                              {item.referredUserName}{" "}
                              signed up using
                              your referral.
                            </p>

                            <p className="mt-1.5 text-xs text-black/35">
                              {formatActivityDate(
                                item.createdAt,
                              )}
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="text-sm font-medium leading-5">
                              You received{" "}
                              <span className="font-semibold">
                                {
                                  item.amountShells
                                }{" "}
                                C-Shells
                              </span>{" "}
                              from{" "}
                              {
                                item.referredUserName
                              }
                            </p>

                            <p className="mt-1.5 text-xs text-black/35">
                              First purchase
                              {" • "}
                              {formatActivityDate(
                                item.createdAt,
                              )}
                            </p>
                          </>
                        )}

                      </div>

                      {item.type ===
                        "purchase" && (
                        <div className="shrink-0 text-right">

                          <p className="text-sm font-semibold">
                            +
                            {
                              item.amountShells
                            }
                          </p>

                          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-black/30">
                            C-Shells
                          </p>

                        </div>
                      )}

                    </div>
                  ),
                )}

              </div>
            )}

          </div>
        </section>

        {/* BRAND FOOTER */}

        <footer className="mt-20 border-t border-black/[0.07] py-12 text-center sm:mt-24">

          <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-black/20">
            Where every thread has a story.
          </p>

        </footer>

      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @media (prefers-reduced-motion: reduce) {
              *,
              *::before,
              *::after {
                scroll-behavior: auto !important;
                transition-duration: 0.01ms !important;
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
              }
            }
          `,
        }}
      />
    </main>
  );
}