import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";

export default async function AccountPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  /*
   * =========================================================
   * LOGGED OUT
   * =========================================================
   */

  if (!user) {
    return (
      <>
        <main
          data-ocean-account-page
          className="min-h-screen bg-[#f7f7f4] text-[#111111]"
        >
          <div className="mx-auto flex min-h-screen w-full max-w-[1440px] items-center justify-center px-5 py-12 sm:px-8">
            <div className="w-full max-w-[500px]">
              <div className="mb-12 text-center">
                <p
                  data-ocean-account-muted
                  className="text-[11px] font-semibold uppercase tracking-[0.34em] text-black/40"
                >
                  Coastal Kits
                </p>
              </div>

              <div
                data-ocean-account-border
                className="border-t border-black/10 pt-9"
              >
                <p
                  data-ocean-account-muted
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-black/35"
                >
                  Your account
                </p>

                <h1
                  data-ocean-account-heading
                  className="mt-4 text-[2.7rem] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-5xl"
                >
                  Welcome back.
                </h1>

                <p
                  data-ocean-account-copy
                  className="mt-5 max-w-md text-sm leading-6 text-black/50 sm:text-[15px]"
                >
                  Sign in to manage your account, orders and saved addresses.
                </p>
              </div>

              <div
                data-ocean-account-login-card
                className="mt-10 rounded-[1.5rem] bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] sm:p-8"
              >
                <Link
                  href="/account/login"
                  className="group flex h-14 w-full items-center justify-center rounded-full bg-black text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1d1d1d] hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                >
                  <span className="transition-transform duration-200 group-hover:-translate-x-1">
                    Sign In
                  </span>

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="ml-2 h-4 w-4 -translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 12h13M13 6l6 6-6 6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>

                <p
                  data-ocean-account-copy
                  className="mt-6 text-center text-[13px] text-black/45"
                >
                  Don't have an account?{" "}
                  <Link
                    href="/account/signup"
                    data-ocean-account-link
                    className="font-semibold text-black underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-black"
                  >
                    Create one
                  </Link>
                </p>
              </div>

              <div
                data-ocean-account-muted
                className="mt-8 flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.18em] text-black/25"
              >
                <span
                  data-ocean-account-line
                  className="h-px w-8 bg-black/10"
                />
                Where every thread has a story.
                <span
                  data-ocean-account-line
                  className="h-px w-8 bg-black/10"
                />
              </div>
            </div>
          </div>
        </main>

        <style>{`
          html.ocean-mode [data-ocean-account-page] {
            background:
              radial-gradient(
                circle at 82% 18%,
                rgba(42, 181, 203, 0.08),
                transparent 32%
              ),
              #041d25 !important;
            color: #edfafd !important;
          }

          html.ocean-mode [data-ocean-account-border] {
            border-color: rgba(104, 208, 222, 0.14) !important;
          }

          html.ocean-mode [data-ocean-account-heading] {
            color: #effcff !important;
          }

          html.ocean-mode [data-ocean-account-muted] {
            color: rgba(126, 205, 218, 0.56) !important;
          }

          html.ocean-mode [data-ocean-account-copy] {
            color: rgba(194, 227, 233, 0.60) !important;
          }

          html.ocean-mode [data-ocean-account-line] {
            background: rgba(104, 208, 222, 0.15) !important;
          }

          html.ocean-mode [data-ocean-account-login-card] {
            background: #062832 !important;
            box-shadow:
              0 20px 60px rgba(0, 0, 0, 0.24) !important;
            border: 1px solid rgba(104, 208, 222, 0.10) !important;
          }

          html.ocean-mode [data-ocean-account-link] {
            color: #dff9fd !important;
            text-decoration-color: rgba(104, 208, 222, 0.35) !important;
          }
        `}</style>
      </>
    );
  }

  /*
   * =========================================================
   * LOGGED IN
   * =========================================================
   */

  const fullName =
    user.user_metadata?.full_name ||
    "Coastal Kits member";

  return (
    <>
      <main
        data-ocean-account-page
        className="min-h-screen bg-[#f7f7f4] text-[#111111]"
      >
        <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-20 xl:px-16">

          {/* =================================================
              ACCOUNT HEADER
          ================================================== */}

          <header
            data-ocean-account-header
            className="relative overflow-hidden rounded-[2rem] bg-[#111111] px-6 py-8 text-white sm:px-8 sm:py-10 lg:px-10 lg:py-12"
          >
            <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <span
                    data-ocean-account-dot
                    className="h-1.5 w-1.5 rounded-full bg-white/70"
                  />

                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/45">
                    My Account
                  </p>
                </div>

                <h1 className="mt-5 max-w-3xl text-[2.65rem] font-semibold leading-[1.02] tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                  Hello, {fullName}.
                </h1>

                <p className="mt-4 text-sm text-white/45">
                  {user.email}
                </p>
              </div>

              <form action={signOut}>
                <button
                  type="submit"
                  className="group inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-5 text-xs font-semibold text-white transition-all duration-200 hover:border-white/30 hover:bg-white hover:text-black focus:outline-none focus:ring-2 focus:ring-white/60 focus:ring-offset-2 focus:ring-offset-[#111111]"
                >
                  Sign Out

                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    className="ml-2 h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  >
                    <path
                      d="M9 5H5.5A1.5 1.5 0 0 0 4 6.5v11A1.5 1.5 0 0 0 5.5 19H9M15 16l4-4-4-4M19 12H9"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </form>
            </div>

            {/* Decorative rings */}

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/[0.05]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 right-20 h-64 w-64 rounded-full border border-white/[0.04]"
            />

            <div className="relative z-10 mt-10 flex items-center justify-between border-t border-white/10 pt-5">
              <p className="text-[10px] uppercase tracking-[0.22em] text-white/25">
                Coastal Kits / Account
              </p>

              <p className="hidden text-[10px] uppercase tracking-[0.22em] text-white/25 sm:block">
                Where every thread has a story.
              </p>
            </div>
          </header>

          {/* =================================================
              ACCOUNT NAVIGATION
          ================================================== */}

          <section className="mt-10 lg:mt-12">
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p
                  data-ocean-account-muted
                  className="text-[10px] font-semibold uppercase tracking-[0.26em] text-black/30"
                >
                  Account centre
                </p>

                <h2
                  data-ocean-account-heading-dark
                  className="mt-2 text-xl font-semibold tracking-[-0.025em]"
                >
                  Manage your Coastal Kits experience
                </h2>
              </div>

              <span
                data-ocean-account-muted
                className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-black/25 sm:block"
              >
                05 Sections
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">

              {/* =================================================
                  ORDERS
              ================================================== */}

              <Link
                href="/account/orders"
                data-ocean-account-card
                className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-white p-6 ring-1 ring-black/[0.07] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                <div className="flex items-start justify-between">
                  <span
                    data-ocean-account-card-number
                    className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/25"
                  >
                    01
                  </span>

                  <span
                    data-ocean-account-card-icon
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all duration-300 group-hover:bg-black group-hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12h13M13 6l6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                  <h3
                    data-ocean-account-card-heading
                    className="text-base font-semibold tracking-[-0.02em]"
                  >
                    Orders
                  </h3>

                  <p
                    data-ocean-account-card-copy
                    className="mt-2 max-w-[220px] text-[13px] leading-5 text-black/45"
                  >
                    View your orders and track their status.
                  </p>
                </div>
              </Link>

              {/* =================================================
                  ADDRESSES
              ================================================== */}

              <Link
                href="/account/addresses"
                data-ocean-account-card
                className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-white p-6 ring-1 ring-black/[0.07] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                <div className="flex items-start justify-between">
                  <span
                    data-ocean-account-card-number
                    className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/25"
                  >
                    02
                  </span>

                  <span
                    data-ocean-account-card-icon
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all duration-300 group-hover:bg-black group-hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12h13M13 6l6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                  <h3
                    data-ocean-account-card-heading
                    className="text-base font-semibold tracking-[-0.02em]"
                  >
                    Addresses
                  </h3>

                  <p
                    data-ocean-account-card-copy
                    className="mt-2 max-w-[220px] text-[13px] leading-5 text-black/45"
                  >
                    Manage your saved delivery addresses.
                  </p>
                </div>
              </Link>

              {/* =================================================
                  REFERRALS
              ================================================== */}

              <Link
                href="/account/referrals"
                data-ocean-account-referral
                className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-[#111111] p-6 text-white shadow-[0_12px_30px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(0,0,0,0.16)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                <div className="relative z-10 flex items-start justify-between">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/35">
                    03
                  </span>

                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition-all duration-300 group-hover:bg-white group-hover:text-black">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12h13M13 6l6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                  <h3 className="text-base font-semibold tracking-[-0.02em]">
                    Referrals & C-Shells
                  </h3>

                  <p className="mt-2 max-w-[220px] text-[13px] leading-5 text-white/45">
                    Refer friends, earn C-Shells and use them on your next
                    order.
                  </p>
                </div>

                <div className="pointer-events-none absolute -bottom-14 -right-14 h-36 w-36 rounded-full border border-white/[0.07]" />
                <div className="pointer-events-none absolute -bottom-8 -right-8 h-20 w-20 rounded-full border border-white/[0.06]" />
              </Link>

              {/* =================================================
                  BAG
              ================================================== */}

              <Link
                href="/cart"
                data-ocean-account-card
                className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-white p-6 ring-1 ring-black/[0.07] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                <div className="flex items-start justify-between">
                  <span
                    data-ocean-account-card-number
                    className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/25"
                  >
                    04
                  </span>

                  <span
                    data-ocean-account-card-icon
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all duration-300 group-hover:bg-black group-hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12h13M13 6l6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                  <h3
                    data-ocean-account-card-heading
                    className="text-base font-semibold tracking-[-0.02em]"
                  >
                    Your Bag
                  </h3>

                  <p
                    data-ocean-account-card-copy
                    className="mt-2 max-w-[220px] text-[13px] leading-5 text-black/45"
                  >
                    Review the items you're planning to buy.
                  </p>
                </div>
              </Link>

              {/* =================================================
                  WISHLIST
              ================================================== */}

              <Link
                href="/account/wishlist"
                data-ocean-account-card
                className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-white p-6 ring-1 ring-black/[0.07] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                <div className="flex items-start justify-between">
                  <span
                    data-ocean-account-card-number
                    className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/25"
                  >
                    05
                  </span>

                  <span
                    data-ocean-account-card-icon
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all duration-300 group-hover:bg-black group-hover:text-white"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path
                        d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </div>

                <div className="absolute bottom-6 left-6 right-6">
                  <h3
                    data-ocean-account-card-heading
                    className="text-base font-semibold tracking-[-0.02em]"
                  >
                    Wishlist
                  </h3>

                  <p
                    data-ocean-account-card-copy
                    className="mt-2 max-w-[220px] text-[13px] leading-5 text-black/45"
                  >
                    View the jerseys you've saved for later.
                  </p>
                </div>
              </Link>
            </div>
          </section>

          {/* =================================================
              SUPPORTING FOOTER
          ================================================== */}

          <div
            data-ocean-account-footer
            className="mt-10 flex flex-col gap-3 border-t border-black/10 pt-6 text-[10px] uppercase tracking-[0.2em] text-black/25 sm:flex-row sm:items-center sm:justify-between"
          >
            <span>Coastal Kits</span>
            <span>Where every thread has a story.</span>
          </div>
        </div>
      </main>

      {/* =========================================================
          OCEAN MODE
      ========================================================= */}

      <style>{`
        /* =====================================================
           ACCOUNT PAGE
        ===================================================== */

        html.ocean-mode [data-ocean-account-page] {
          background:
            radial-gradient(
              circle at 82% 8%,
              rgba(38, 180, 202, 0.08),
              transparent 32%
            ),
            #041d25 !important;

          color: #edfafd !important;
        }


        /* =====================================================
           ACCOUNT HEADER
        ===================================================== */

        html.ocean-mode [data-ocean-account-header] {
          background:
            radial-gradient(
              circle at 86% 18%,
              rgba(53, 191, 211, 0.12),
              transparent 30%
            ),
            #062832 !important;

          border: 1px solid rgba(104, 208, 222, 0.10) !important;

          box-shadow:
            0 24px 70px rgba(0, 0, 0, 0.22) !important;
        }


        html.ocean-mode [data-ocean-account-header] h1 {
          color: #effcff !important;
        }


        html.ocean-mode [data-ocean-account-header] p {
          color: rgba(192, 227, 234, 0.56) !important;
        }


        html.ocean-mode [data-ocean-account-header] button {
          border-color: rgba(106, 210, 225, 0.18) !important;
          color: #e8fbff !important;
          background: rgba(255, 255, 255, 0.015) !important;
        }


        html.ocean-mode [data-ocean-account-header] button:hover {
          background: #5bd8e8 !important;
          color: #032029 !important;
          border-color: #5bd8e8 !important;
        }


        /* =====================================================
           ACCOUNT CENTRE
        ===================================================== */

        html.ocean-mode [data-ocean-account-heading-dark] {
          color: #eaf9fc !important;
        }


        html.ocean-mode [data-ocean-account-muted] {
          color: rgba(124, 204, 217, 0.52) !important;
        }


        /* =====================================================
           ACCOUNT CARDS
        ===================================================== */

        html.ocean-mode [data-ocean-account-card] {
          background:
            linear-gradient(
              145deg,
              rgba(9, 51, 61, 0.98),
              rgba(5, 37, 45, 0.98)
            ) !important;

          border: 1px solid rgba(104, 209, 224, 0.10) !important;

          box-shadow:
            0 12px 35px rgba(0, 0, 0, 0.14) !important;

          color: #eaf9fc !important;
        }


        html.ocean-mode [data-ocean-account-card]:hover {
          border-color: rgba(91, 216, 232, 0.26) !important;

          box-shadow:
            0 20px 50px rgba(0, 0, 0, 0.26),
            0 0 30px rgba(50, 190, 210, 0.05) !important;
        }


        /* Card numbers */

        html.ocean-mode [data-ocean-account-card-number] {
          color: rgba(111, 202, 216, 0.40) !important;
        }


        /* Card headings */

        html.ocean-mode [data-ocean-account-card-heading] {
          color: #eaf9fc !important;
        }


        /* Card descriptions */

        html.ocean-mode [data-ocean-account-card-copy] {
          color: rgba(181, 220, 226, 0.52) !important;
        }


        /* Card icon circles */

        html.ocean-mode [data-ocean-account-card-icon] {
          border-color: rgba(104, 210, 224, 0.15) !important;
          color: rgba(180, 225, 232, 0.68) !important;
          background: rgba(255, 255, 255, 0.01) !important;
        }


        html.ocean-mode [data-ocean-account-card]:hover
          [data-ocean-account-card-icon] {
          background: #55d8e7 !important;
          border-color: #55d8e7 !important;
          color: #032029 !important;
        }


        /* =====================================================
           REFERRAL CARD
        ===================================================== */

        html.ocean-mode [data-ocean-account-referral] {
          background:
            radial-gradient(
              circle at 80% 20%,
              rgba(62, 207, 224, 0.20),
              transparent 34%
            ),
            linear-gradient(
              145deg,
              #087687 0%,
              #075867 55%,
              #064452 100%
            ) !important;

          border: 1px solid rgba(113, 224, 235, 0.18) !important;

          box-shadow:
            0 16px 40px rgba(0, 0, 0, 0.20),
            0 0 40px rgba(37, 193, 214, 0.08) !important;
        }


        html.ocean-mode [data-ocean-account-referral] h3 {
          color: #f0fdff !important;
        }


        html.ocean-mode [data-ocean-account-referral] p {
          color: rgba(225, 249, 252, 0.66) !important;
        }


        html.ocean-mode [data-ocean-account-referral]
          .group-hover\\:bg-white {
          background: #effcff !important;
          color: #04303a !important;
        }


        /* =====================================================
           FOOTER
        ===================================================== */

        html.ocean-mode [data-ocean-account-footer] {
          border-color: rgba(104, 208, 222, 0.12) !important;
          color: rgba(121, 202, 215, 0.38) !important;
        }


        /* =====================================================
           SMOOTH TRANSITIONS
        ===================================================== */

        html.ocean-mode [data-ocean-account-page],
        html.ocean-mode [data-ocean-account-card],
        html.ocean-mode [data-ocean-account-referral],
        html.ocean-mode [data-ocean-account-header] {
          transition:
            background-color 450ms ease,
            border-color 450ms ease,
            color 450ms ease,
            box-shadow 450ms ease;
        }
      `}</style>
    </>
  );
}