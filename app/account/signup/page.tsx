"use client";

import { Suspense, useState } from "react";
import { signUp } from "@/lib/auth/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SignupPageContent() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const searchParams = useSearchParams();

  const redirectTo =
    searchParams.get("redirect") || "/";

  async function handleSubmit(formData: FormData) {
    setError("");
    setSuccess(false);

    const password = String(
      formData.get("password") ?? "",
    );

    const confirmPassword = String(
      formData.get("confirmPassword") ?? "",
    );

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters.",
      );
      return;
    }

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match.",
      );
      return;
    }

    /*
     * Preserve the page the customer originally
     * wanted to visit.
     *
     * Example:
     * /account/signup?redirect=/checkout
     *
     * becomes:
     * redirectTo = /checkout
     */
    formData.set(
      "redirectTo",
      redirectTo,
    );

    const result = await signUp(formData);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setSuccess(true);
  }

  const redirect = searchParams.get("redirect");

  const loginHref = `/account/login${
    redirect
      ? `?redirect=${encodeURIComponent(redirect)}`
      : ""
  }`;

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-[#111111]">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[0.85fr_1.15fr]">

        {/* Brand panel */}
        <section className="relative hidden overflow-hidden bg-[#111111] px-12 py-14 text-white lg:flex lg:min-h-screen lg:flex-col lg:justify-between xl:px-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-white/45">
              Coastal Kits
            </p>

            <div className="mt-28 max-w-sm">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-white/40">
                Your collection starts here
              </p>

              <h2 className="mt-5 text-5xl font-semibold leading-[1.02] tracking-[-0.045em] xl:text-6xl">
                Every thread
                <br />
                has a story.
              </h2>

              <p className="mt-7 max-w-xs text-sm leading-7 text-white/55">
                Create your Coastal Kits account and keep your orders,
                addresses and future purchases together in one place.
              </p>
            </div>
          </div>

          <div className="flex items-end justify-between border-t border-white/10 pt-6">
            <p className="text-xs text-white/35">
              Premium jerseys. Personal stories.
            </p>

            <span className="text-[10px] uppercase tracking-[0.24em] text-white/25">
              CK / 01
            </span>
          </div>

          <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full border border-white/[0.06]" />

          <div className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full border border-white/[0.05]" />
        </section>

        {/* Signup area */}
        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 sm:py-14 lg:px-12 xl:px-20">
          <div className="w-full max-w-[500px]">

            {/* Mobile brand mark */}
            <div className="mb-12 lg:hidden">
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.34em] text-black/40">
                Coastal Kits
              </p>
            </div>

            <div className="animate-[fadeUp_0.5s_ease-out]">

              <div className="max-w-[430px]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-black/35">
                  Create account
                </p>

                <h1 className="mt-4 text-[2.65rem] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl">
                  Start your journey.
                </h1>

                <p className="mt-5 max-w-md text-sm leading-6 text-black/50 sm:text-[15px]">
                  Join Coastal Kits and keep your orders, addresses and
                  future purchases in one place.
                </p>
              </div>

              {/* Success */}
              {success ? (
                <div className="mt-10 border-t border-black/10 pt-8">
                  <div className="rounded-[1.5rem] bg-white p-7 shadow-[0_12px_40px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] sm:p-8">

                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-black text-white">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="h-5 w-5"
                        aria-hidden="true"
                      >
                        <path
                          d="M5 12.5 9.2 17 19 7"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>

                    <h2 className="mt-6 text-xl font-semibold tracking-tight">
                      Check your email.
                    </h2>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-black/50">
                      We've sent you a confirmation link. Confirm your email
                      address before signing in.
                    </p>

                    <Link
                      href={loginHref}
                      className="mt-7 inline-flex h-12 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                    >
                      Go to Sign In
                    </Link>
                  </div>
                </div>
              ) : (

                /* Signup form */
                <form
                  action={handleSubmit}
                  className="mt-10 space-y-6 border-t border-black/10 pt-8"
                >

                  {/* Full name */}
                  <div>
                    <label
                      htmlFor="fullName"
                      className="mb-2.5 block text-[13px] font-semibold tracking-[-0.01em]"
                    >
                      Full name
                    </label>

                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      required
                      autoComplete="name"
                      placeholder="Your name"
                      className="h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                    />
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2.5 block text-[13px] font-semibold tracking-[-0.01em]"
                    >
                      Email
                    </label>

                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                    />
                  </div>

                  {/* Referral ID */}
                  <div>
                    <div className="mb-2.5 flex items-baseline justify-between gap-3">
                      <label
                        htmlFor="referralCode"
                        className="text-[13px] font-semibold tracking-[-0.01em]"
                      >
                        Referral ID
                      </label>

                      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-black/30">
                        Optional
                      </span>
                    </div>

                    <input
                      id="referralCode"
                      name="referralCode"
                      type="text"
                      autoCapitalize="characters"
                      autoComplete="off"
                      placeholder="Enter referral ID"
                      className="h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] uppercase text-black outline-none transition-all duration-200 placeholder:normal-case placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                    />

                    <p className="mt-2.5 text-[12px] leading-5 text-black/40">
                      Have a referral ID? Enter it here to support the person
                      who referred you.
                    </p>
                  </div>

                  {/* Password */}
                  <div>
                    <label
                      htmlFor="password"
                      className="mb-2.5 block text-[13px] font-semibold tracking-[-0.01em]"
                    >
                      Password
                    </label>

                    <input
                      id="password"
                      name="password"
                      type="password"
                      required
                      autoComplete="new-password"
                      placeholder="At least 8 characters"
                      className="h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                    />
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-2.5 block text-[13px] font-semibold tracking-[-0.01em]"
                    >
                      Confirm password
                    </label>

                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      required
                      autoComplete="new-password"
                      placeholder="Enter your password again"
                      className="h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                    />
                  </div>

                  {/* Error */}
                  {error && (
                    <div
                      role="alert"
                      className="flex gap-3 rounded-[14px] border border-red-200/70 bg-red-50 px-4 py-3.5 text-[13px] leading-5 text-red-700"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="mt-0.5 h-4 w-4 shrink-0"
                        aria-hidden="true"
                      >
                        <circle
                          cx="12"
                          cy="12"
                          r="9"
                          stroke="currentColor"
                          strokeWidth="1.7"
                        />

                        <path
                          d="M12 8v5"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                        />

                        <circle
                          cx="12"
                          cy="16.2"
                          r=".8"
                          fill="currentColor"
                        />
                      </svg>

                      <span>{error}</span>
                    </div>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    className="group relative mt-1 flex h-[56px] w-full items-center justify-center overflow-hidden rounded-full bg-black text-[14px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1d1d1d] hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0"
                  >
                    <span className="transition-transform duration-200 group-hover:-translate-x-1">
                      Create Account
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
                  </button>
                </form>
              )}

              {/* Login link */}
              {!success && (
                <p className="mt-8 text-center text-[13px] text-black/45">
                  Already have an account?{" "}

                  <Link
                    href={loginHref}
                    className="font-semibold text-black underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-black"
                  >
                    Sign In
                  </Link>
                </p>
              )}
            </div>
          </div>
        </section>
      </div>

      <style jsx global>{`
        @keyframes fadeUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          *,
          *::before,
          *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}

/*
 * Next.js 16 requires useSearchParams() to be inside
 * a Suspense boundary during production builds.
 */
export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f7f4] text-[#111111]">
          <div className="flex min-h-screen items-center justify-center">
            <p className="text-sm text-black/40">
              Loading...
            </p>
          </div>
        </main>
      }
    >
      <SignupPageContent />
    </Suspense>
  );
}