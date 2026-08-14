"use client";

import { Suspense, useState } from "react";
import { signIn } from "@/lib/auth/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function LoginPageContent() {
  const [error, setError] = useState("");
  const searchParams = useSearchParams();

  async function handleSubmit(formData: FormData) {
    setError("");

    /*
     * Preserve the page the customer came from.
     *
     * Example:
     * /account/login?redirect=/checkout
     *
     * The redirect value is passed to the server action,
     * which will safely send the user back after login.
     */
    const redirectTo =
      searchParams.get("redirect") || "/";

    formData.set("redirectTo", redirectTo);

    const result = await signIn(formData);

    if (result?.error) {
      setError(result.error);
    }
  }

  const redirect = searchParams.get("redirect");

  return (
    <main className="min-h-screen bg-[#f7f7f5] text-[#111]">
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        {/* Brand panel */}
        <section className="relative hidden overflow-hidden bg-black text-white lg:flex lg:min-h-screen lg:flex-col lg:justify-between">
          <div className="absolute inset-0 opacity-[0.08]">
            <div className="absolute -left-32 top-20 h-96 w-96 rounded-full border border-white" />
            <div className="absolute -left-20 top-32 h-72 w-72 rounded-full border border-white" />
            <div className="absolute -right-48 bottom-[-160px] h-[520px] w-[520px] rounded-full border border-white" />
          </div>

          <div className="relative z-10 p-10 xl:p-14">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/50">
              Coastal Kits
            </p>
          </div>

          <div className="relative z-10 max-w-xl px-10 pb-14 xl:px-14 xl:pb-16">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/35">
              The collection
            </p>

            <h2 className="mt-5 text-[clamp(3.5rem,6vw,6.5rem)] font-semibold leading-[0.88] tracking-[-0.065em]">
              Wear the
              <br />
              story.
            </h2>

            <div className="mt-8 h-px w-14 bg-white/30" />

            <p className="mt-6 max-w-sm text-sm leading-6 text-white/50">
              Premium football jerseys and apparel made for people who carry
              the game with them.
            </p>

            <p className="mt-10 text-[10px] font-medium uppercase tracking-[0.2em] text-white/25">
              Where every thread has a story.
            </p>
          </div>
        </section>

        {/* Login panel */}
        <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12 xl:px-20">
          <div className="w-full max-w-[470px]">

            {/* Mobile brand heading */}
            <div className="mb-12 lg:hidden">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/40">
                Coastal Kits
              </p>

              <div className="mt-4 h-px w-10 bg-black/20" />
            </div>

            {/* Header */}
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
                My Account
              </p>

              <h1 className="mt-4 text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                Welcome
                <br className="sm:hidden" /> back.
              </h1>

              <p className="mt-5 max-w-md text-sm leading-6 text-black/50">
                Sign in to access your account, orders, saved addresses, and
                more.
              </p>
            </div>

            {/* Form */}
            <form action={handleSubmit} className="mt-10 space-y-6">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2.5 block text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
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
                  className="h-[56px] w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04]"
                />
              </div>

              {/* Password */}
              <div>
                <div className="mb-2.5 flex items-center justify-between gap-4">
                  <label
                    htmlFor="password"
                    className="text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                  >
                    Password
                  </label>

                  <Link
                    href="/account/forgot-password"
                    className="text-xs font-medium text-black/40 transition-colors duration-200 hover:text-black"
                  >
                    Forgot password?
                  </Link>
                </div>

                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="h-[56px] w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-black/25 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04]"
                />
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="rounded-[12px] border border-red-200/70 bg-red-50 px-4 py-3.5 text-sm leading-5 text-red-700"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-[11px] font-bold"
                    >
                      !
                    </span>

                    <p>{error}</p>
                  </div>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                className="group flex h-[56px] w-full items-center justify-center gap-3 rounded-full bg-black text-sm font-semibold text-white transition-[transform,background-color,box-shadow] duration-200 hover:bg-[#171717] hover:shadow-[0_12px_30px_rgba(0,0,0,0.16)] active:scale-[0.985]"
              >
                Sign In

                <span
                  aria-hidden="true"
                  className="text-base transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </button>
            </form>

            {/* Signup */}
            <div className="mt-9 border-t border-black/[0.08] pt-7">
              <p className="text-center text-sm text-black/40">
                Don't have an account?{" "}

                <Link
                  href={`/account/signup${
                    redirect
                      ? `?redirect=${encodeURIComponent(redirect)}`
                      : ""
                  }`}
                  className="font-semibold text-black underline decoration-black/20 underline-offset-4 transition-colors duration-200 hover:decoration-black"
                >
                  Create one
                </Link>
              </p>
            </div>

            {/* Mobile brand statement */}
            <p className="mt-12 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-black/25 lg:hidden">
              Where every thread has a story.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}

/*
 * Next.js requires useSearchParams() to be inside
 * a Suspense boundary during production builds.
 */
export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f7f7f5] text-[#111]">
          <div className="flex min-h-screen items-center justify-center">
            <p className="text-sm text-black/40">
              Loading...
            </p>
          </div>
        </main>
      }
    >
      <LoginPageContent />
    </Suspense>
  );
}