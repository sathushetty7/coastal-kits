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
  const [referral, setReferral] = useState<ReferralData | null>(null);
  const [rewards, setRewards] = useState<ReferralReward[]>([]);
  const [activity, setActivity] = useState<ReferralActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [oceanMode, setOceanMode] = useState(false);

  /*
   * Detect Ocean Mode from the existing
   * html.ocean-mode class.
   *
   * This page does NOT force Ocean Mode by itself.
   */
  useEffect(() => {
    function syncOceanMode() {
      const enabled =
        document.documentElement.classList.contains("ocean-mode");

      setOceanMode(enabled);
    }

    syncOceanMode();

    const observer = new MutationObserver(() => {
      syncOceanMode();
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    async function loadReferral() {
      try {
        const response = await fetch("/api/referrals/me", {
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.error || "Unable to load referral information.",
          );
        }

        setReferral(data.referral);
        setRewards(data.rewards ?? []);
        setActivity(data.activity ?? []);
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
        setError("Unable to copy referral ID.");
      });
  }

  function copyReferralLink() {
    if (!referral?.code) {
      return;
    }

    const link = `${window.location.origin}/account/signup?ref=${encodeURIComponent(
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
        setError("Unable to copy referral link.");
      });
  }

  function formatActivityDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  /*
   * =========================================================
   * LOADING
   * =========================================================
   */

  if (loading) {
    return (
      <main
        className={
          oceanMode
            ? "relative min-h-screen overflow-hidden bg-[#031c24] text-[#eafcff]"
            : "relative min-h-screen overflow-hidden bg-[#f5f5f2] text-[#111111]"
        }
      >
        {oceanMode && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-48 top-40 h-[520px] w-[520px] rounded-full border border-[#63dbe5]/[0.035]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-56 top-20 h-[700px] w-[700px] rounded-full border border-[#63dbe5]/[0.035]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-[55%] h-[420px] w-[420px] -translate-x-1/2 rounded-full border border-[#63dbe5]/[0.025]"
            />
          </>
        )}

        <div className="relative mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
          <div className="animate-pulse">
            <div
              className={
                oceanMode
                  ? "h-3 w-28 rounded-full bg-[#67d5df]/[0.08]"
                  : "h-3 w-28 rounded-full bg-black/[0.07]"
              }
            />

            <div
              className={
                oceanMode
                  ? "mt-12 h-16 w-64 rounded-xl bg-[#67d5df]/[0.08]"
                  : "mt-12 h-16 w-64 rounded-xl bg-black/[0.07]"
              }
            />

            <div
              className={
                oceanMode
                  ? "mt-6 h-4 w-full max-w-xl rounded-full bg-[#67d5df]/[0.05]"
                  : "mt-6 h-4 w-full max-w-xl rounded-full bg-black/[0.05]"
              }
            />

            <div className="mt-12 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
              <div
                className={
                  oceanMode
                    ? "h-[250px] rounded-[28px] border border-[#67d5df]/[0.08] bg-[#062832]"
                    : "h-[250px] rounded-[28px] bg-black/[0.08]"
                }
              />

              <div
                className={
                  oceanMode
                    ? "h-[250px] rounded-[28px] border border-[#67d5df]/[0.08] bg-[#062832]"
                    : "h-[250px] rounded-[28px] bg-white ring-1 ring-black/[0.07]"
                }
              />
            </div>

            <div
              className={
                oceanMode
                  ? "mt-8 h-44 rounded-[28px] border border-[#67d5df]/[0.08] bg-[#062832]"
                  : "mt-8 h-44 rounded-[28px] bg-white ring-1 ring-black/[0.07]"
              }
            />

            <div
              className={
                oceanMode
                  ? "mt-8 h-72 rounded-[28px] border border-[#67d5df]/[0.08] bg-[#062832]"
                  : "mt-8 h-72 rounded-[28px] bg-white ring-1 ring-black/[0.07]"
              }
            />

            <div
              className={
                oceanMode
                  ? "mt-8 h-80 rounded-[28px] border border-[#67d5df]/[0.08] bg-[#062832]"
                  : "mt-8 h-80 rounded-[28px] bg-white ring-1 ring-black/[0.07]"
              }
            />
          </div>
        </div>
      </main>
    );
  }

  /*
   * =========================================================
   * ERROR
   * =========================================================
   */

  if (error) {
    return (
      <main
        className={
          oceanMode
            ? "relative min-h-screen overflow-hidden bg-[#031c24] text-[#eafcff]"
            : "relative min-h-screen overflow-hidden bg-[#f5f5f2] text-[#111111]"
        }
      >
        {oceanMode && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-48 top-40 h-[520px] w-[520px] rounded-full border border-[#63dbe5]/[0.035]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-56 top-20 h-[700px] w-[700px] rounded-full border border-[#63dbe5]/[0.035]"
            />
          </>
        )}

        <div className="relative mx-auto flex min-h-screen max-w-[900px] items-center px-5 py-12 sm:px-8">
          <div
            className={
              oceanMode
                ? "w-full rounded-[24px] border border-red-400/[0.14] bg-[#062832] p-6 shadow-[0_25px_70px_rgba(0,0,0,0.18)] sm:p-8"
                : "w-full border border-red-200 bg-red-50 p-6 sm:p-8"
            }
          >
            <p
              className={
                oceanMode
                  ? "text-[10px] font-bold uppercase tracking-[0.24em] text-red-300/60"
                  : "text-[10px] font-bold uppercase tracking-[0.24em] text-red-600/70"
              }
            >
              Something went wrong
            </p>

            <p
              className={
                oceanMode
                  ? "mt-3 text-sm leading-6 text-red-200/75"
                  : "mt-3 text-sm leading-6 text-red-700"
              }
            >
              {error}
            </p>

            <Link
              href="/account"
              className={
                oceanMode
                  ? "group mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#8edbe3] transition-colors hover:text-[#c6f6fa]"
                  : "group mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-black transition-opacity hover:opacity-50"
              }
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-1"
              >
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

  const completedReferralRewards = activity.filter(
    (item) => item.type === "purchase",
  );

  const visibleActivity = activity.filter(
    (item) =>
      item.type === "signup" ||
      item.type === "purchase",
  );

  /*
   * =========================================================
   * MAIN PAGE
   * =========================================================
   */

  return (
    <main
      className={
        oceanMode
          ? "relative min-h-screen overflow-hidden bg-[#031c24] text-[#eafcff]"
          : "relative min-h-screen overflow-hidden bg-[#f5f5f2] text-[#111111]"
      }
    >
      {oceanMode && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-56 top-56 h-[620px] w-[620px] rounded-full border border-[#63dbe5]/[0.035]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-64 top-16 h-[760px] w-[760px] rounded-full border border-[#63dbe5]/[0.035]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-28 top-[780px] h-[380px] w-[380px] rounded-full border border-[#63dbe5]/[0.025]"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/3 top-[1450px] h-[460px] w-[460px] rounded-full border border-[#63dbe5]/[0.02]"
          />
        </>
      )}

      <div className="relative mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
        {/* =================================================
            HEADER
        ================================================= */}

        <header className="!bg-transparent">
          <Link
            href="/account"
            className={
              oceanMode
                ? "group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-[#8fcbd3]/55 transition-colors duration-200 hover:text-[#72dce6]"
                : "group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-black/40 transition-colors duration-200 hover:text-black"
            }
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-1"
            >
              ←
            </span>

            My Account
          </Link>

          <div
            className={
              oceanMode
                ? "mt-10 !bg-transparent border-b border-[#67d5df]/[0.10] pb-10 sm:mt-12 sm:pb-12"
                : "mt-10 !bg-transparent border-b border-black/[0.08] pb-10 sm:mt-12 sm:pb-12"
            }
          >
            <p
              className={
                oceanMode
                  ? "text-[10px] font-bold uppercase tracking-[0.3em] text-[#66c7d2]/45"
                  : "text-[10px] font-bold uppercase tracking-[0.3em] text-black/35"
              }
            >
              Coastal Kits
            </p>

            <div className="mt-4 flex flex-col justify-between gap-7 !bg-transparent lg:flex-row lg:items-end">
              <div className="!bg-transparent">
                <h1
                  className={
                    oceanMode
                      ? "text-[clamp(2.8rem,6vw,5rem)] !bg-transparent font-semibold leading-[0.9] tracking-[-0.065em] text-[#edfafd]"
                      : "text-[clamp(2.8rem,6vw,5rem)] !bg-transparent font-semibold leading-[0.9] tracking-[-0.065em] text-[#111111]"
                  }
                >
                  C-Shells
                </h1>

                <p
                  className={
                    oceanMode
                      ? "mt-6 max-w-lg text-sm leading-6 text-[#9acbd2]/55 sm:text-[15px]"
                      : "mt-6 max-w-lg text-sm leading-6 text-black/45 sm:text-[15px]"
                  }
                >
                  Share the Coastal Kits experience,
                  earn C-Shells, and use them toward
                  your next order.
                </p>
              </div>

              <div className="flex items-center gap-3 !bg-transparent lg:pb-1">
                <div
                  className={
                    oceanMode
                      ? "h-px w-10 bg-[#67d5df]/20"
                      : "h-px w-10 bg-black/15"
                  }
                />

                <p
                  className={
                    oceanMode
                      ? "text-xs text-[#8fcbd3]/45"
                      : "text-xs text-black/35"
                  }
                >
                  1 C-Shell = ₹1
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* =================================================
            HERO
        ================================================= */}

        <section className="mt-8 grid gap-5 lg:grid-cols-[1.4fr_0.6fr]">
          {/* BALANCE */}

          <div
            className={
              oceanMode
                ? "relative min-h-[250px] overflow-hidden rounded-[28px] border border-[#67d5df]/[0.10] bg-gradient-to-br from-[#073640] via-[#062a34] to-[#041f28] p-6 shadow-[0_25px_70px_rgba(0,0,0,0.20)] sm:p-7"
                : "relative min-h-[250px] overflow-hidden rounded-[28px] bg-[#111111] p-6 text-white shadow-[0_20px_60px_rgba(0,0,0,0.11)] sm:p-7"
            }
          >
            {oceanMode && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#67dce7]/[0.075]"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-[#67dce7]/[0.05]"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-28 -left-20 h-64 w-64 rounded-full border border-[#67dce7]/[0.025]"
                />
              </>
            )}

            <div className="relative flex min-h-[202px] flex-col justify-between">
              <div className="flex items-start justify-between gap-6">
                <div>
                  <p
                    className={
                      oceanMode
                        ? "text-[10px] font-bold uppercase tracking-[0.26em] text-[#67c9d4]/50"
                        : "text-[10px] font-bold uppercase tracking-[0.26em] text-white/40"
                    }
                  >
                    Available balance
                  </p>

                  <h2
                    className={
                      oceanMode
                        ? "mt-2 text-lg font-medium tracking-[-0.02em] text-[#eafcff]/90"
                        : "mt-2 text-lg font-medium tracking-[-0.02em] text-white/90"
                    }
                  >
                    Your C-Shell wallet
                  </h2>
                </div>

                {/* ACTUAL IMAGE: public/seashell.png */}

                <div
                  className={
                    oceanMode
                      ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#67d5df]/[0.12] bg-[#67dce7]/[0.055]"
                      : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06]"
                  }
                >
                  <img
                    src="/seashell.png"
                    alt="C-Shell"
                    className="h-7 w-7 object-contain invert opacity-85"
                  />
                </div>
              </div>

              <div className="py-7">
                <div className="flex items-end gap-4">
                  <p
                    className={
                      oceanMode
                        ? "text-[clamp(3.2rem,6vw,5rem)] font-semibold leading-[0.8] tracking-[-0.08em] text-[#effcff]"
                        : "text-[clamp(3.2rem,6vw,5rem)] font-semibold leading-[0.8] tracking-[-0.08em] text-white"
                    }
                  >
                    {referral.balanceShells}
                  </p>

                  <p
                    className={
                      oceanMode
                        ? "pb-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#72c9d2]/45"
                        : "pb-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/35"
                    }
                  >
                    C-Shells
                  </p>
                </div>
              </div>

              <div
                className={
                  oceanMode
                    ? "flex flex-col gap-2 border-t border-[#67d5df]/[0.09] pt-4 sm:flex-row sm:items-center sm:justify-between"
                    : "flex flex-col gap-2 border-t border-white/[0.09] pt-4 sm:flex-row sm:items-center sm:justify-between"
                }
              >
                <p
                  className={
                    oceanMode
                      ? "text-xs text-[#9acbd2]/50"
                      : "text-xs text-white/45"
                  }
                >
                  Ready to use on your next order.
                </p>

                <p
                  className={
                    oceanMode
                      ? "text-[11px] text-[#69aab3]/35"
                      : "text-[11px] text-white/25"
                  }
                >
                  Coastal Kits rewards
                </p>
              </div>
            </div>
          </div>

          {/* REWARD */}

          <div
            className={
              oceanMode
                ? "relative min-h-[250px] overflow-hidden rounded-[28px] border border-[#67d5df]/[0.10] bg-[#062832] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.15)] sm:p-7"
                : "relative min-h-[250px] overflow-hidden rounded-[28px] border border-black/[0.08] bg-white p-6 shadow-[0_8px_35px_rgba(0,0,0,0.035)] sm:p-7"
            }
          >
            {oceanMode && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -bottom-20 h-48 w-48 rounded-full border border-[#67dce7]/[0.035]"
              />
            )}

            <div className="relative">
              <p
                className={
                  oceanMode
                    ? "text-[10px] font-bold uppercase tracking-[0.25em] text-[#67c9d4]/45"
                    : "text-[10px] font-bold uppercase tracking-[0.25em] text-black/35"
                }
              >
                Referral reward
              </p>

              <div className="mt-7">
                <p
                  className={
                    oceanMode
                      ? "text-[clamp(2.6rem,5vw,4rem)] font-semibold leading-[0.82] tracking-[-0.065em] text-[#edfafd]"
                      : "text-[clamp(2.6rem,5vw,4rem)] font-semibold leading-[0.82] tracking-[-0.065em] text-[#111111]"
                  }
                >
                  Up to 200
                </p>

                <p
                  className={
                    oceanMode
                      ? "mt-3 text-sm font-medium text-[#8fcbd3]/55"
                      : "mt-3 text-sm font-medium text-black/45"
                  }
                >
                  C-Shells per referral
                </p>
              </div>

              <div
                className={
                  oceanMode
                    ? "mt-6 border-t border-[#67d5df]/[0.08] pt-4"
                    : "mt-6 border-t border-black/[0.08] pt-4"
                }
              >
                <p
                  className={
                    oceanMode
                      ? "text-xs leading-5 text-[#8fcbd3]/50"
                      : "text-xs leading-5 text-black/45"
                  }
                >
                  When someone you refer completes
                  their first successful purchase,
                  you receive a random C-Shell reward
                  based on the reward probabilities.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =================================================
            SHARE
        ================================================= */}

        <section
          className={
            oceanMode
              ? "relative mt-8 overflow-hidden rounded-[28px] border border-[#67d5df]/[0.10] bg-[#062832] p-7 shadow-[0_20px_60px_rgba(0,0,0,0.14)] sm:p-9 lg:p-10"
              : "relative mt-8 overflow-hidden rounded-[28px] bg-white p-7 shadow-[0_8px_35px_rgba(0,0,0,0.035)] sm:p-9 lg:p-10"
          }
        >
          {oceanMode && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full border border-[#67dce7]/[0.035]"
            />
          )}

          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-xl">
              <p
                className={
                  oceanMode
                    ? "text-[10px] font-bold uppercase tracking-[0.25em] text-[#67c9d4]/45"
                    : "text-[10px] font-bold uppercase tracking-[0.25em] text-black/35"
                }
              >
                Share & earn
              </p>

              <h2
                className={
                  oceanMode
                    ? "mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#edfafd] sm:text-3xl"
                    : "mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#111111] sm:text-3xl"
                }
              >
                Your referral ID
              </h2>

              <p
                className={
                  oceanMode
                    ? "mt-3 text-sm leading-6 text-[#91c5cc]/55"
                    : "mt-3 text-sm leading-6 text-black/45"
                }
              >
                Share your ID with friends when they
                create their Coastal Kits account.
              </p>
            </div>

            <div className="w-full lg:max-w-[470px]">
              <div
                className={
                  oceanMode
                    ? "flex min-h-14 items-center gap-3 rounded-xl border border-[#67d5df]/[0.12] bg-[#041f28] p-1.5"
                    : "flex min-h-14 items-center gap-3 rounded-xl border border-black/[0.1] bg-[#f5f5f2] p-1.5"
                }
              >
                <div className="min-w-0 flex-1 px-3">
                  <span
                    className={
                      oceanMode
                        ? "block truncate font-mono text-sm font-semibold tracking-[0.14em] text-[#dff9fc] sm:text-base"
                        : "block truncate font-mono text-sm font-semibold tracking-[0.14em] text-black sm:text-base"
                    }
                  >
                    {referral.code}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={copyReferralCode}
                  className={
                    oceanMode
                      ? "shrink-0 rounded-lg bg-[#62dce7] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#03252d] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#79e5ed] focus:outline-none focus:ring-2 focus:ring-[#62dce7]/60 focus:ring-offset-2 focus:ring-offset-[#062832]"
                      : "shrink-0 rounded-lg bg-black px-5 py-3 text-[10px] font-bold uppercase tracking-[0.13em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  }
                >
                  {copied ? "Copied" : "Copy ID"}
                </button>
              </div>

              <button
                type="button"
                onClick={copyReferralLink}
                className={
                  oceanMode
                    ? "mt-3 flex h-12 w-full items-center justify-center rounded-xl border border-[#67d5df]/[0.12] bg-[#041f28]/50 text-xs font-bold uppercase tracking-[0.13em] text-[#a8dbe1] transition-all duration-200 hover:border-[#67d5df]/[0.25] hover:bg-[#073640] hover:text-[#e8fcff] focus:outline-none focus:ring-2 focus:ring-[#62dce7]/50 focus:ring-offset-2 focus:ring-offset-[#062832]"
                    : "mt-3 flex h-12 w-full items-center justify-center rounded-xl border border-black/[0.1] text-xs font-bold uppercase tracking-[0.13em] text-black transition-all duration-200 hover:border-black hover:bg-black hover:text-white focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                }
              >
                Copy referral link
              </button>
            </div>
          </div>
        </section>

        {/* =================================================
            HOW IT WORKS
        ================================================= */}

        <section className="mt-16">
          <div className="max-w-xl">
            <p
              className={
                oceanMode
                  ? "text-[10px] font-bold uppercase tracking-[0.25em] text-[#67c9d4]/45"
                  : "text-[10px] font-bold uppercase tracking-[0.25em] text-black/35"
              }
            >
              How it works
            </p>

            <h2
              className={
                oceanMode
                  ? "mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#edfafd] sm:text-3xl"
                  : "mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#111111] sm:text-3xl"
              }
            >
              Invite. Earn. Repeat.
            </h2>
          </div>

          <div
            className={
              oceanMode
                ? "mt-8 overflow-hidden rounded-[28px] border border-[#67d5df]/[0.10] bg-[#062832]"
                : "mt-8 overflow-hidden rounded-[28px] border border-black/[0.08] bg-white"
            }
          >
            <div className="grid md:grid-cols-3">
              <div className="p-7 sm:p-9">
                <span
                  className={
                    oceanMode
                      ? "text-xs font-semibold text-[#68c4ce]/35"
                      : "text-xs font-semibold text-black/25"
                  }
                >
                  01
                </span>

                <h3
                  className={
                    oceanMode
                      ? "mt-10 text-base font-semibold text-[#edfafd]"
                      : "mt-10 text-base font-semibold text-[#111111]"
                  }
                >
                  Invite a friend
                </h3>

                <p
                  className={
                    oceanMode
                      ? "mt-2 text-sm leading-6 text-[#8ebfc7]/50"
                      : "mt-2 text-sm leading-6 text-black/45"
                  }
                >
                  Share your Referral ID or
                  referral link with someone.
                </p>
              </div>

              <div
                className={
                  oceanMode
                    ? "border-t border-[#67d5df]/[0.08] p-7 md:border-l md:border-t-0 sm:p-9"
                    : "border-t border-black/[0.08] p-7 md:border-l md:border-t-0 sm:p-9"
                }
              >
                <span
                  className={
                    oceanMode
                      ? "text-xs font-semibold text-[#68c4ce]/35"
                      : "text-xs font-semibold text-black/25"
                  }
                >
                  02
                </span>

                <h3
                  className={
                    oceanMode
                      ? "mt-10 text-base font-semibold text-[#edfafd]"
                      : "mt-10 text-base font-semibold text-[#111111]"
                  }
                >
                  They create an account
                </h3>

                <p
                  className={
                    oceanMode
                      ? "mt-2 text-sm leading-6 text-[#8ebfc7]/50"
                      : "mt-2 text-sm leading-6 text-black/45"
                  }
                >
                  When they sign up using your
                  referral, their signup appears
                  in your activity.
                </p>
              </div>

              <div
                className={
                  oceanMode
                    ? "border-t border-[#67d5df]/[0.08] p-7 md:border-l md:border-t-0 sm:p-9"
                    : "border-t border-black/[0.08] p-7 md:border-l md:border-t-0 sm:p-9"
                }
              >
                <span
                  className={
                    oceanMode
                      ? "text-xs font-semibold text-[#68c4ce]/35"
                      : "text-xs font-semibold text-black/25"
                  }
                >
                  03
                </span>

                <h3
                  className={
                    oceanMode
                      ? "mt-10 text-base font-semibold text-[#edfafd]"
                      : "mt-10 text-base font-semibold text-[#111111]"
                  }
                >
                  They make their first purchase
                </h3>

                <p
                  className={
                    oceanMode
                      ? "mt-2 text-sm leading-6 text-[#8ebfc7]/50"
                      : "mt-2 text-sm leading-6 text-black/45"
                  }
                >
                  Their first successful purchase
                  triggers your random C-Shell reward.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              "Signup alone does not give you C-Shells.",
              "Rewards are issued after the referred customer's first successful purchase.",
              "Referral rewards can be between 0 and 100 C-Shells.",
              "A referred customer can generate only one referral reward.",
              "1 C-Shell is worth ₹1.",
              "Every eligible jersey purchase earns 10 C-Shells for the buyer.",
            ].map((text) => (
              <p
                key={text}
                className={
                  oceanMode
                    ? "text-xs leading-5 text-[#82b5bd]/45"
                    : "text-xs leading-5 text-black/40"
                }
              >
                <span
                  className={
                    oceanMode
                      ? "mr-2 text-[#62dce7]/60"
                      : "mr-2 text-black/60"
                  }
                >
                  •
                </span>

                {text}
              </p>
            ))}
          </div>
        </section>

        {/* =================================================
            ACTIVITY
        ================================================= */}

        <section className="mt-16">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p
                className={
                  oceanMode
                    ? "text-[10px] font-bold uppercase tracking-[0.25em] text-[#67c9d4]/45"
                    : "text-[10px] font-bold uppercase tracking-[0.25em] text-black/35"
                }
              >
                Activity
              </p>

              <h2
                className={
                  oceanMode
                    ? "mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#edfafd] sm:text-3xl"
                    : "mt-3 text-2xl font-semibold tracking-[-0.04em] text-[#111111] sm:text-3xl"
                }
              >
                Your referrals
              </h2>
            </div>

            <span
              className={
                oceanMode
                  ? "text-xs text-[#82b5bd]/40"
                  : "text-xs text-black/35"
              }
            >
              {completedReferralRewards.length}{" "}
              reward
              {completedReferralRewards.length === 1 ? "" : "s"}
            </span>
          </div>

          <div
            className={
              oceanMode
                ? "mt-7 overflow-hidden rounded-[24px] border border-[#67d5df]/[0.10] bg-[#062832]"
                : "mt-7 overflow-hidden rounded-[24px] border border-black/[0.08] bg-white"
            }
          >
            {visibleActivity.length === 0 ? (
              <div className="px-6 py-16 text-center sm:px-8">
                <div
                  className={
                    oceanMode
                      ? "mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#67d5df]/[0.10] bg-[#041f28]"
                      : "mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f5f5f2]"
                  }
                >
                  <span
                    className={
                      oceanMode
                        ? "text-lg font-light text-[#74cbd4]/55"
                        : "text-lg font-light text-black/40"
                    }
                  >
                    +
                  </span>
                </div>

                <p
                  className={
                    oceanMode
                      ? "mt-5 text-sm font-semibold text-[#e8fbfd]"
                      : "mt-5 text-sm font-semibold text-[#111111]"
                  }
                >
                  No referral activity yet.
                </p>

                <p
                  className={
                    oceanMode
                      ? "mx-auto mt-2 max-w-sm text-sm leading-6 text-[#82b5bd]/45"
                      : "mx-auto mt-2 max-w-sm text-sm leading-6 text-black/40"
                  }
                >
                  Share your Referral ID to get
                  started. Your referrals will
                  appear here as they join and purchase.
                </p>
              </div>
            ) : (
              <div
                className={
                  oceanMode
                    ? "divide-y divide-[#67d5df]/[0.07]"
                    : "divide-y divide-black/[0.07]"
                }
              >
                {visibleActivity.map((item) => (
                  <div
                    key={item.id}
                    className={
                      oceanMode
                        ? "group flex gap-4 px-5 py-5 transition-colors duration-200 hover:bg-[#74dce6]/[0.018] sm:px-7 sm:py-6"
                        : "group flex gap-4 px-5 py-5 transition-colors duration-200 hover:bg-[#fafaf8] sm:px-7 sm:py-6"
                    }
                  >
                    <div
                      className={
                        oceanMode
                          ? "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#67d5df]/[0.08] bg-[#041f28] text-[#75cbd4]/55"
                          : "flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f5f5f2] text-black/45"
                      }
                    >
                      {item.type === "purchase" ? (
                        <span
                          className={
                            oceanMode
                              ? "text-sm font-semibold text-[#67dce7]"
                              : "text-sm font-semibold"
                          }
                        >
                          +
                        </span>
                      ) : (
                        <span className="text-[9px] font-bold tracking-[-0.04em]">
                          CK
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      {item.type === "signup" ? (
                        <>
                          <p
                            className={
                              oceanMode
                                ? "text-sm font-medium leading-5 text-[#e4f8fa]"
                                : "text-sm font-medium leading-5 text-[#111111]"
                            }
                          >
                            {item.referredUserName} signed up using
                            your referral.
                          </p>

                          <p
                            className={
                              oceanMode
                                ? "mt-1.5 text-xs text-[#75aab2]/40"
                                : "mt-1.5 text-xs text-black/35"
                            }
                          >
                            {formatActivityDate(item.createdAt)}
                          </p>
                        </>
                      ) : (
                        <>
                          <p
                            className={
                              oceanMode
                                ? "text-sm font-medium leading-5 text-[#e4f8fa]"
                                : "text-sm font-medium leading-5 text-[#111111]"
                            }
                          >
                            You received{" "}
                            <span
                              className={
                                oceanMode
                                  ? "font-semibold text-[#67dce7]"
                                  : "font-semibold"
                              }
                            >
                              {item.amountShells} C-Shells
                            </span>{" "}
                            from {item.referredUserName}
                          </p>

                          <p
                            className={
                              oceanMode
                                ? "mt-1.5 text-xs text-[#75aab2]/40"
                                : "mt-1.5 text-xs text-black/35"
                            }
                          >
                            First purchase
                            {" • "}
                            {formatActivityDate(item.createdAt)}
                          </p>
                        </>
                      )}
                    </div>

                    {item.type === "purchase" && (
                      <div className="shrink-0 text-right">
                        <p
                          className={
                            oceanMode
                              ? "text-sm font-semibold text-[#67dce7]"
                              : "text-sm font-semibold"
                          }
                        >
                          {item.amountShells}
                        </p>

                        <p
                          className={
                            oceanMode
                              ? "mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#70aeb7]/35"
                              : "mt-1 text-[9px] font-bold uppercase tracking-[0.16em] text-black/30"
                          }
                        >
                          C-Shells
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* =================================================
            FOOTER
        ================================================= */}

        <footer
          className={
            oceanMode
              ? "mt-20 border-t border-[#67d5df]/[0.08] py-12 text-center sm:mt-24"
              : "mt-20 border-t border-black/[0.07] py-12 text-center sm:mt-24"
          }
        >
          <p
            className={
              oceanMode
                ? "text-[10px] font-bold uppercase tracking-[0.32em] text-[#6caab2]/30"
                : "text-[10px] font-bold uppercase tracking-[0.32em] text-black/20"
            }
          >
            Where every thread has a story.
          </p>
        </footer>
      </div>
    </main>
  );
}