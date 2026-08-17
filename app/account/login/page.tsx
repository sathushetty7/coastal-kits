"use client";

import { Suspense, useState } from "react";
import { signIn } from "@/lib/auth/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function LoginPageContent() {
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const searchParams = useSearchParams();

  async function handleSubmit(formData: FormData) {
    setError("");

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
    <>
      <main
        data-ocean-login-page
        className="min-h-screen bg-[#f7f7f5] text-[#111]"
      >
        <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">

          {/* =====================================================
              BRAND PANEL
          ====================================================== */}

          <section
            data-ocean-brand-panel
            className="relative hidden overflow-hidden bg-black text-white lg:flex lg:min-h-screen lg:flex-col lg:justify-between"
          >
            {/* Background rings */}

            <div
              aria-hidden="true"
              data-ocean-brand-atmosphere
              className="absolute inset-0 opacity-[0.08]"
            >
              <div className="absolute -left-32 top-20 h-96 w-96 rounded-full border border-white" />

              <div className="absolute -left-20 top-32 h-72 w-72 rounded-full border border-white" />

              <div className="absolute -right-48 bottom-[-160px] h-[520px] w-[520px] rounded-full border border-white" />
            </div>

            {/* Brand */}

            <div className="relative z-10 p-10 xl:p-14">
              <p
                data-ocean-brand-text
                className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/50"
              >
                Coastal Kits
              </p>
            </div>

            {/* Statement */}

            <div className="relative z-10 max-w-xl px-10 pb-14 xl:px-14 xl:pb-16">

              <p
                data-ocean-brand-muted
                className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/35"
              >
                The collection
              </p>

              <h2
                data-ocean-brand-heading
                className="mt-5 text-[clamp(3.5rem,6vw,6.5rem)] font-semibold leading-[0.88] tracking-[-0.065em]"
              >
                Wear the
                <br />
                story.
              </h2>

              <div
                data-ocean-brand-line
                className="mt-8 h-px w-14 bg-white/30"
              />

              <p
                data-ocean-brand-copy
                className="mt-6 max-w-sm text-sm leading-6 text-white/50"
              >
                Premium football jerseys and apparel made for people who carry
                the game with them.
              </p>

              <p
                data-ocean-brand-muted
                className="mt-10 text-[10px] font-medium uppercase tracking-[0.2em] text-white/25"
              >
                Where every thread has a story.
              </p>
            </div>
          </section>


          {/* =====================================================
              LOGIN PANEL
          ====================================================== */}

          <section
            data-ocean-login-panel
            className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 lg:px-12 xl:px-20"
          >
            <div className="w-full max-w-[470px]">

              {/* =================================================
                  MOBILE BRAND
              ================================================== */}

              <div className="mb-12 lg:hidden">

                <p
                  data-ocean-muted
                  className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/40"
                >
                  Coastal Kits
                </p>

                <div
                  data-ocean-divider
                  className="mt-4 h-px w-10 bg-black/20"
                />
              </div>


              {/* =================================================
                  HEADER
              ================================================== */}

              <div>

                <p
                  data-ocean-muted
                  className="text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35"
                >
                  My Account
                </p>

                <h1
                  data-ocean-heading
                  className="mt-4 text-[clamp(2.5rem,6vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]"
                >
                  Welcome
                  <br className="sm:hidden" /> back.
                </h1>

                <p
                  data-ocean-copy
                  className="mt-5 max-w-md text-sm leading-6 text-black/50"
                >
                  Sign in to access your account, orders, saved addresses, and
                  more.
                </p>

              </div>


              {/* =================================================
                  FORM
              ================================================== */}

              <form
                action={handleSubmit}
                className="mt-10 space-y-6"
              >

                {/* Email */}

                <div>

                  <label
                    htmlFor="email"
                    data-ocean-label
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
                    data-ocean-input
                    className="h-[56px] w-full rounded-[12px] border border-black/[0.13] bg-white px-4 text-sm text-black outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04]"
                  />

                </div>


                {/* Password */}

                <div>

                  <div className="mb-2.5 flex items-center justify-between gap-4">

                    <label
                      htmlFor="password"
                      data-ocean-label
                      className="text-xs font-semibold uppercase tracking-[0.08em] text-black/60"
                    >
                      Password
                    </label>

                    <Link
                      href="/account/forgot-password"
                      data-ocean-link
                      className="text-xs font-medium text-black/40 transition-colors duration-200 hover:text-black"
                    >
                      Forgot password?
                    </Link>

                  </div>


                  <div className="relative">

                    <input
                      id="password"
                      name="password"
                      type={
                        showPassword
                          ? "text"
                          : "password"
                      }
                      required
                      autoComplete="current-password"
                      placeholder="••••••••"
                      data-ocean-input
                      className="h-[56px] w-full rounded-[12px] border border-black/[0.13] bg-white px-4 pr-20 text-sm text-black outline-none transition-[border-color,box-shadow,background-color] duration-200 placeholder:text-black/25 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.04]"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowPassword(
                          (value) => !value,
                        )
                      }
                      data-ocean-show-password
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-black/40 transition-colors duration-200 hover:text-black"
                      aria-label={
                        showPassword
                          ? "Hide password"
                          : "Show password"
                      }
                    >
                      {showPassword
                        ? "Hide"
                        : "Show"}
                    </button>

                  </div>

                </div>


                {/* =================================================
                    ERROR
                ================================================== */}

                {error && (
                  <div
                    role="alert"
                    data-ocean-error
                    className="rounded-[12px] border border-red-200/70 bg-red-50 px-4 py-3.5 text-sm leading-5 text-red-700"
                  >

                    <div className="flex items-start gap-3">

                      <span
                        aria-hidden="true"
                        data-ocean-error-icon
                        className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-[11px] font-bold"
                      >
                        !
                      </span>

                      <p>
                        {error}
                      </p>

                    </div>

                  </div>
                )}


                {/* =================================================
                    SUBMIT
                ================================================== */}

                <button
                  type="submit"
                  data-ocean-primary-button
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


              {/* =================================================
                  SIGNUP
              ================================================== */}

              <div
                data-ocean-signup
                className="mt-9 border-t border-black/[0.08] pt-7"
              >

                <p
                  data-ocean-copy
                  className="text-center text-sm text-black/40"
                >
                  Don't have an account?{" "}

                  <Link
                    href={`/account/signup${
                      redirect
                        ? `?redirect=${encodeURIComponent(
                            redirect,
                          )}`
                        : ""
                    }`}
                    data-ocean-link-strong
                    className="font-semibold text-black underline decoration-black/20 underline-offset-4 transition-colors duration-200 hover:decoration-black"
                  >
                    Create one
                  </Link>
                </p>

              </div>


              {/* =================================================
                  MOBILE STATEMENT
              ================================================== */}

              <p
                data-ocean-muted
                className="mt-12 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-black/25 lg:hidden"
              >
                Where every thread has a story.
              </p>

            </div>
          </section>

        </div>
      </main>

      <style>{oceanStyles}</style>
    </>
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
        <main
          data-ocean-login-fallback
          className="min-h-screen bg-[#f7f7f5] text-[#111]"
        >
          <div className="flex min-h-screen items-center justify-center">
            <p
              data-ocean-muted
              className="text-sm text-black/40"
            >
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


/* ===============================================================
   OCEAN MODE
   =============================================================== */

const oceanStyles = `
  /* ============================================================
     PAGE
  ============================================================ */

  html.ocean-mode [data-ocean-login-page] {
    background:
      radial-gradient(
        circle at 85% 10%,
        rgba(46, 195, 211, 0.08),
        transparent 32%
      ),
      #041d25 !important;

    color: #edfafd !important;
  }


  /* ============================================================
     BRAND PANEL
  ============================================================ */

  html.ocean-mode [data-ocean-brand-panel] {
    background:
      radial-gradient(
        circle at 20% 30%,
        rgba(41, 192, 210, 0.10),
        transparent 30%
      ),
      linear-gradient(
        145deg,
        #062832 0%,
        #031920 100%
      ) !important;

    color: #edfafd !important;
  }


  html.ocean-mode [data-ocean-brand-atmosphere] {
    opacity: 1 !important;
  }


  html.ocean-mode [data-ocean-brand-atmosphere] div {
    border-color: rgba(101, 215, 226, 0.09) !important;
  }


  html.ocean-mode [data-ocean-brand-text] {
    color: #dff8fb !important;
  }


  html.ocean-mode [data-ocean-brand-heading] {
    color: #effcff !important;
  }


  html.ocean-mode [data-ocean-brand-muted] {
    color: rgba(125, 204, 216, 0.48) !important;
  }


  html.ocean-mode [data-ocean-brand-copy] {
    color: rgba(190, 224, 230, 0.56) !important;
  }


  html.ocean-mode [data-ocean-brand-line] {
    background: rgba(93, 215, 226, 0.45) !important;
  }


  /* ============================================================
     LOGIN PANEL
  ============================================================ */

  html.ocean-mode [data-ocean-login-panel] {
    background:
      radial-gradient(
        circle at 80% 20%,
        rgba(40, 191, 209, 0.055),
        transparent 34%
      ),
      transparent !important;
  }


  /* ============================================================
     TEXT
  ============================================================ */

  html.ocean-mode [data-ocean-heading] {
    color: #edfafd !important;
  }


  html.ocean-mode [data-ocean-muted] {
    color: rgba(122, 203, 216, 0.50) !important;
  }


  html.ocean-mode [data-ocean-copy] {
    color: rgba(181, 220, 228, 0.56) !important;
  }


  html.ocean-mode [data-ocean-label] {
    color: rgba(169, 214, 222, 0.62) !important;
  }


  /* ============================================================
     INPUTS
  ============================================================ */

  html.ocean-mode [data-ocean-input] {
    background:
      rgba(5, 39, 48, 0.92) !important;

    border-color:
      rgba(105, 208, 220, 0.14) !important;

    color:
      #e9fafd !important;

    box-shadow:
      inset 0 0 0 1px rgba(255,255,255,0.01) !important;
  }


  html.ocean-mode [data-ocean-input]::placeholder {
    color:
      rgba(157, 207, 216, 0.30) !important;
  }


  html.ocean-mode [data-ocean-input]:hover {
    border-color:
      rgba(105, 208, 220, 0.25) !important;
  }


  html.ocean-mode [data-ocean-input]:focus {
    border-color:
      rgba(92, 216, 228, 0.65) !important;

    background:
      rgba(6, 44, 54, 0.98) !important;

    box-shadow:
      0 0 0 4px rgba(71, 205, 220, 0.08) !important;
  }


  /* ============================================================
     LINKS
  ============================================================ */

  html.ocean-mode [data-ocean-link] {
    color: rgba(156, 211, 220, 0.55) !important;
  }


  html.ocean-mode [data-ocean-link]:hover {
    color: #70dce7 !important;
  }


  html.ocean-mode [data-ocean-link-strong] {
    color: #cceef2 !important;

    text-decoration-color:
      rgba(92, 211, 223, 0.30) !important;
  }


  html.ocean-mode [data-ocean-link-strong]:hover {
    color: #69dce7 !important;

    text-decoration-color:
      rgba(105, 220, 231, 0.70) !important;
  }


  /* ============================================================
     SHOW / HIDE PASSWORD
  ============================================================ */

  html.ocean-mode [data-ocean-show-password] {
    color:
      rgba(157, 210, 219, 0.50) !important;
  }


  html.ocean-mode [data-ocean-show-password]:hover {
    color:
      #69dce7 !important;
  }


  /* ============================================================
     PRIMARY BUTTON
  ============================================================ */

  html.ocean-mode [data-ocean-primary-button] {
    background:
      linear-gradient(
        135deg,
        #62dce7,
        #3bc4d4
      ) !important;

    color:
      #03252d !important;

    box-shadow:
      0 12px 30px rgba(38, 190, 208, 0.10) !important;
  }


  html.ocean-mode [data-ocean-primary-button]:hover {
    background:
      linear-gradient(
        135deg,
        #76e5ee,
        #4bd1df
      ) !important;

    color:
      #03252d !important;

    box-shadow:
      0 16px 38px rgba(38, 190, 208, 0.20) !important;
  }


  /* ============================================================
     SIGNUP DIVIDER
  ============================================================ */

  html.ocean-mode [data-ocean-signup] {
    border-color:
      rgba(105, 209, 222, 0.11) !important;
  }


  /* ============================================================
     ERROR
  ============================================================ */

  html.ocean-mode [data-ocean-error] {
    background:
      rgba(92, 30, 35, 0.24) !important;

    border-color:
      rgba(248, 113, 113, 0.22) !important;

    color:
      #ffb8b8 !important;
  }


  html.ocean-mode [data-ocean-error-icon] {
    background:
      rgba(248, 113, 113, 0.12) !important;

    color:
      #ffaaaa !important;
  }


  /* ============================================================
     DIVIDER
  ============================================================ */

  html.ocean-mode [data-ocean-divider] {
    background:
      rgba(105, 209, 222, 0.18) !important;
  }


  /* ============================================================
     FALLBACK
  ============================================================ */

  html.ocean-mode [data-ocean-login-fallback] {
    background:
      #041d25 !important;

    color:
      #edfafd !important;
  }


  /* ============================================================
     TRANSITIONS
  ============================================================ */

  html.ocean-mode [data-ocean-login-page],
  html.ocean-mode [data-ocean-brand-panel],
  html.ocean-mode [data-ocean-login-panel],
  html.ocean-mode [data-ocean-input],
  html.ocean-mode [data-ocean-primary-button] {
    transition:
      background-color 450ms ease,
      background 450ms ease,
      border-color 450ms ease,
      color 450ms ease,
      box-shadow 450ms ease;
  }


  /* ============================================================
     MOBILE
  ============================================================ */

  @media (max-width: 1023px) {
    html.ocean-mode [data-ocean-login-panel] {
      background:
        radial-gradient(
          circle at 85% 5%,
          rgba(45, 196, 211, 0.08),
          transparent 35%
        ),
        #041d25 !important;
    }
  }
`;