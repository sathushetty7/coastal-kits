"use client";

import {
  Suspense,
  useState,
} from "react";
import { signUp } from "@/lib/auth/actions";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SignupPageContent() {
  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const searchParams =
    useSearchParams();

  const redirectTo =
    searchParams.get("redirect") ||
    "/";

  async function handleSubmit(
    formData: FormData,
  ) {
    setError("");
    setSuccess(false);

    const password = String(
      formData.get("password") ?? "",
    );

    const confirmPassword = String(
      formData.get("confirmPassword") ??
        "",
    );

    if (password.length < 8) {
      setError(
        "Password must be at least 8 characters.",
      );
      return;
    }

    if (
      password !==
      confirmPassword
    ) {
      setError(
        "Passwords do not match.",
      );
      return;
    }

    formData.set(
      "redirectTo",
      redirectTo,
    );

    const result =
      await signUp(formData);

    if (result?.error) {
      setError(result.error);
      return;
    }

    setSuccess(true);
  }

  const redirect =
    searchParams.get("redirect");

  const loginHref =
    `/account/login${
      redirect
        ? `?redirect=${encodeURIComponent(
            redirect,
          )}`
        : ""
    }`;

  return (
    <>
      <main className="signup-page min-h-screen">

        {/* =====================================================
            OCEAN ATMOSPHERE
            Hidden by default.
            Appears only when Ocean Mode is active.
            ===================================================== */}

        <div
          aria-hidden="true"
          className="signup-ocean-atmosphere pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -left-56 top-[18%] h-[600px] w-[600px] rounded-full border border-[#65d7e2]/[0.035]" />

          <div className="absolute -right-64 bottom-[5%] h-[720px] w-[720px] rounded-full border border-[#65d7e2]/[0.035]" />

          <div className="absolute right-[12%] top-[45%] h-[300px] w-[300px] rounded-full border border-[#65d7e2]/[0.025]" />
        </div>

        <div className="mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[0.85fr_1.15fr]">

          {/* =================================================
              BRAND PANEL
              ================================================= */}

          <section className="signup-brand-panel relative hidden overflow-hidden bg-[#111111] px-12 py-14 text-white lg:flex lg:min-h-screen lg:flex-col lg:justify-between xl:px-16">

            <div className="relative z-10">

              <p className="signup-brand-label bg-transparent text-[11px] font-semibold uppercase tracking-[0.34em] text-white/45">
                Coastal Kits
              </p>

              <div className="mt-28 max-w-sm bg-transparent">

                <p className="signup-brand-muted bg-transparent text-xs font-medium uppercase tracking-[0.22em] text-white/40">
                  Your collection starts here
                </p>

                <h2 className="signup-brand-heading mt-5 bg-transparent !bg-transparent text-5xl font-semibold leading-[1.02] tracking-[-0.045em] xl:text-6xl">
                  Every thread
                  <br />
                  has a story.
                </h2>

                <p className="signup-brand-muted mt-7 max-w-xs bg-transparent text-sm leading-7 text-white/55">
                  Create your Coastal Kits account and keep your orders,
                  addresses and future purchases together in one place.
                </p>

              </div>
            </div>

            <div className="relative z-10 flex items-end justify-between border-t border-white/10 bg-transparent pt-6">

              <p className="signup-brand-muted bg-transparent text-xs text-white/35">
                Premium jerseys. Personal stories.
              </p>

              <span className="signup-brand-muted bg-transparent text-[10px] uppercase tracking-[0.24em] text-white/25">
                CK / 01
              </span>

            </div>

            {/* Ocean circles */}

            <div
              aria-hidden="true"
              className="signup-ocean-decoration pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full border border-[#67dce7]/[0.10]"
            />

            <div
              aria-hidden="true"
              className="signup-ocean-decoration pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full border border-[#67dce7]/[0.07]"
            />

            <div
              aria-hidden="true"
              className="signup-ocean-decoration pointer-events-none absolute -left-40 top-1/2 h-72 w-72 rounded-full border border-[#67dce7]/[0.045]"
            />

          </section>

          {/* =================================================
              SIGNUP AREA
              ================================================= */}

          <section className="signup-form-area flex min-h-screen items-center justify-center px-5 py-10 sm:px-8 sm:py-14 lg:px-12 xl:px-20">

            <div className="w-full max-w-[500px]">

              {/* =============================================
                  MOBILE BRAND
                  ============================================= */}

              <div className="signup-mobile-brand mb-12 lg:hidden">

                <p className="signup-mobile-brand-text bg-transparent text-center text-[11px] font-semibold uppercase tracking-[0.34em] text-black/40">
                  Coastal Kits
                </p>

              </div>

              <div className="animate-[fadeUp_0.5s_ease-out]">

                {/* ===========================================
                    INTRO

                    IMPORTANT:
                    Completely transparent.
                    =========================================== */}

                <div className="max-w-[430px] bg-transparent">

                  <p className="signup-accent bg-transparent text-[11px] font-semibold uppercase tracking-[0.28em] text-black/35">
                    Create account
                  </p>

                  <h1 className="signup-heading mt-4 bg-transparent !bg-transparent text-[2.65rem] font-semibold leading-[1.05] tracking-[-0.045em] sm:text-5xl">
                    Start your journey.
                  </h1>

                  <p className="signup-muted mt-5 max-w-md bg-transparent text-sm leading-6 text-black/50 sm:text-[15px]">
                    Join Coastal Kits and keep your orders, addresses and
                    future purchases in one place.
                  </p>

                </div>

                {/* =========================================
                    SUCCESS
                    ========================================= */}

                {success ? (

                  <div className="mt-10 border-t border-black/10 pt-8">

                    <div className="signup-success-card rounded-[1.5rem] bg-white p-7 shadow-[0_12px_40px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] sm:p-8">

                      <div className="signup-success-icon flex h-11 w-11 items-center justify-center rounded-full bg-black text-white">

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

                      <h2 className="signup-heading mt-6 bg-transparent !bg-transparent text-xl font-semibold tracking-tight">
                        Check your email.
                      </h2>

                      <p className="signup-muted mt-3 max-w-sm bg-transparent text-sm leading-6 text-black/50">
                        We've sent you a confirmation link. Confirm your email
                        address before signing in.
                      </p>

                      <Link
                        href={loginHref}
                        className="signup-primary-button mt-7 inline-flex h-12 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                      >
                        Go to Sign In
                      </Link>

                    </div>
                  </div>

                ) : (

                  /* =========================================
                     SIGNUP FORM
                     ========================================= */

                  <form
                    action={handleSubmit}
                    className="signup-form mt-10 space-y-6 border-t border-black/10 pt-8"
                  >

                    {/* =====================================
                        FULL NAME
                        ===================================== */}

                    <div>

                      <label
                        htmlFor="fullName"
                        className="signup-label mb-2.5 block bg-transparent text-[13px] font-semibold tracking-[-0.01em]"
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
                        className="signup-input h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                      />

                    </div>

                    {/* =====================================
                        EMAIL
                        ===================================== */}

                    <div>

                      <label
                        htmlFor="email"
                        className="signup-label mb-2.5 block bg-transparent text-[13px] font-semibold tracking-[-0.01em]"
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
                        className="signup-input h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                      />

                    </div>

                    {/* =====================================
                        REFERRAL ID
                        ===================================== */}

                    <div>

                      <div className="mb-2.5 flex items-baseline justify-between gap-3 bg-transparent">

                        <label
                          htmlFor="referralCode"
                          className="signup-label bg-transparent text-[13px] font-semibold tracking-[-0.01em]"
                        >
                          Referral ID
                        </label>

                        <span className="signup-faint bg-transparent text-[11px] font-medium uppercase tracking-[0.12em] text-black/30">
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
                        className="signup-input h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 text-[14px] uppercase text-black outline-none transition-all duration-200 placeholder:normal-case placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                      />

                      <p className="signup-muted mt-2.5 bg-transparent text-[12px] leading-5 text-black/40">
                        Have a referral ID? Enter it here to support the person
                        who referred you.
                      </p>

                    </div>

                    {/* =====================================
                        PASSWORD
                        ===================================== */}

                    <div>

                      <label
                        htmlFor="password"
                        className="signup-label mb-2.5 block bg-transparent text-[13px] font-semibold tracking-[-0.01em]"
                      >
                        Password
                      </label>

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
                          autoComplete="new-password"
                          placeholder="At least 8 characters"
                          className="signup-input h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 pr-20 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowPassword(
                              (value) =>
                                !value,
                            )
                          }
                          className="signup-toggle absolute right-4 top-1/2 -translate-y-1/2 bg-transparent text-xs font-semibold text-black/40 transition-colors duration-200 hover:text-black"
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

                    {/* =====================================
                        CONFIRM PASSWORD
                        ===================================== */}

                    <div>

                      <label
                        htmlFor="confirmPassword"
                        className="signup-label mb-2.5 block bg-transparent text-[13px] font-semibold tracking-[-0.01em]"
                      >
                        Confirm password
                      </label>

                      <div className="relative">

                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={
                            showConfirmPassword
                              ? "text"
                              : "password"
                          }
                          required
                          autoComplete="new-password"
                          placeholder="Enter your password again"
                          className="signup-input h-[54px] w-full rounded-[14px] border border-black/[0.13] bg-white px-4 pr-20 text-[14px] text-black outline-none transition-all duration-200 placeholder:text-black/30 hover:border-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(
                              (value) =>
                                !value,
                            )
                          }
                          className="signup-toggle absolute right-4 top-1/2 -translate-y-1/2 bg-transparent text-xs font-semibold text-black/40 transition-colors duration-200 hover:text-black"
                          aria-label={
                            showConfirmPassword
                              ? "Hide password"
                              : "Show password"
                          }
                        >
                          {showConfirmPassword
                            ? "Hide"
                            : "Show"}
                        </button>

                      </div>
                    </div>

                    {/* =====================================
                        ERROR
                        ===================================== */}

                    {error && (
                      <div
                        role="alert"
                        className="signup-error flex gap-3 rounded-[14px] border border-red-200/70 bg-red-50 px-4 py-3.5 text-[13px] leading-5 text-red-700"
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

                        <span>
                          {error}
                        </span>

                      </div>
                    )}

                    {/* =====================================
                        SUBMIT
                        ===================================== */}

                    <button
                      type="submit"
                      className="signup-primary-button group relative mt-1 flex h-[56px] w-full items-center justify-center overflow-hidden rounded-full bg-black text-[14px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1d1d1d] hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0"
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

                {/* =========================================
                    LOGIN LINK
                    ========================================= */}

                {!success && (
                  <p className="signup-login-text mt-8 bg-transparent text-center text-[13px] text-black/45">

                    Already have an account?{" "}

                    <Link
                      href={loginHref}
                      className="signup-login-link font-semibold text-black underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-black"
                    >
                      Sign In
                    </Link>

                  </p>
                )}

              </div>
            </div>
          </section>
        </div>
      </main>

      <style jsx global>{`

        /*
         * =========================================================
         * DEFAULT / REGULAR MODE
         * =========================================================
         */

        .signup-page {
          background: #f7f7f4;
          color: #111111;
        }

        .signup-ocean-atmosphere,
        .signup-ocean-decoration {
          display: none;
        }

        /*
         * =========================================================
         * CRITICAL DARK BOX FIX
         *
         * The page heading and all of its parent wrappers are
         * explicitly transparent.
         *
         * This prevents a global dark-theme rule from creating
         * a detached rectangle behind "Start your journey."
         * =========================================================
         */

        .signup-page .signup-form-area,
        .signup-page .signup-form-area > div,
        .signup-page .signup-form-area > div > div,
        .signup-page .signup-form-area h1,
        .signup-page .signup-form-area h2,
        .signup-page .signup-form-area h3,
        .signup-page .signup-form-area p,
        .signup-page .signup-form-area form,
        .signup-page .signup-form-area label {
          background-color: transparent !important;
          background-image: none !important;
        }

        .signup-page h1,
        .signup-page h2,
        .signup-page h3 {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
        }

        /*
         * =========================================================
         * REGULAR MODE — BRAND PANEL
         * =========================================================
         */

        .signup-page .signup-brand-panel {
          background: #111111;
        }

        /*
         * =========================================================
         * REGULAR MODE — FORM
         * =========================================================
         */

        .signup-page .signup-input {
          background: #ffffff;
          border-color: rgba(0,0,0,0.13);
          color: #111111;
        }

        .signup-page .signup-input::placeholder {
          color: rgba(0,0,0,0.30);
        }

        .signup-page .signup-input:hover {
          border-color: rgba(0,0,0,0.25);
        }

        .signup-page .signup-input:focus {
          border-color: #111111;
          box-shadow:
            0 0 0 4px
            rgba(0,0,0,0.045);
        }

        .signup-page .signup-heading {
          color: #111111;
        }

        .signup-page .signup-accent {
          color: rgba(17,17,17,0.35);
        }

        .signup-page .signup-muted {
          color: rgba(17,17,17,0.45);
        }

        .signup-page .signup-faint {
          color: rgba(17,17,17,0.30);
        }

        .signup-page .signup-label {
          color: #111111;
        }

        .signup-page .signup-toggle {
          color: rgba(0,0,0,0.40);
        }

        .signup-page .signup-toggle:hover {
          color: #111111;
        }

        /*
         * =========================================================
         * REGULAR MODE — SUCCESS
         * =========================================================
         */

        .signup-page .signup-success-card {
          background: #ffffff;
          box-shadow:
            0 12px 40px
            rgba(0,0,0,0.06);
        }

        .signup-page .signup-success-icon {
          background: #000000;
          color: #ffffff;
        }

        /*
         * =========================================================
         * REGULAR MODE — PRIMARY BUTTON
         * =========================================================
         */

        .signup-page .signup-primary-button {
          background: #000000;
          color: #ffffff;
        }

        .signup-page .signup-primary-button:hover {
          background: #1d1d1d;
        }

        /*
         * =========================================================
         * REGULAR MODE — LOGIN
         * =========================================================
         */

        .signup-page .signup-login-text {
          color: rgba(17,17,17,0.45);
        }

        .signup-page .signup-login-link {
          color: #111111;
          text-decoration-color: rgba(0,0,0,0.25);
        }

        /*
         * =========================================================
         * OCEAN MODE
         *
         * Activates ONLY when an ancestor has .ocean-mode.
         * =========================================================
         */

        .ocean-mode .signup-page,
        .signup-page.ocean-mode {
          background:
            radial-gradient(
              circle at 15% 20%,
              rgba(39,148,160,0.035),
              transparent 28%
            ),
            #041d25;
          color: #edfafd;
        }

        .ocean-mode .signup-ocean-atmosphere,
        .signup-page.ocean-mode .signup-ocean-atmosphere {
          display: block;
        }

        .ocean-mode .signup-ocean-decoration,
        .signup-page.ocean-mode .signup-ocean-decoration {
          display: block;
        }

        /*
         * =========================================================
         * OCEAN MODE — BRAND PANEL
         * =========================================================
         */

        .ocean-mode .signup-page .signup-brand-panel,
        .signup-page.ocean-mode .signup-brand-panel {
          background:
            radial-gradient(
              circle at 85% 75%,
              rgba(98,220,231,0.08),
              transparent 30%
            ),
            linear-gradient(
              145deg,
              #062832 0%,
              #041d25 100%
            );
        }

        .ocean-mode .signup-page .signup-brand-label,
        .signup-page.ocean-mode .signup-brand-label {
          color: rgba(157,220,227,0.70);
        }

        .ocean-mode .signup-page .signup-brand-heading,
        .signup-page.ocean-mode .signup-brand-heading {
          color: #edfafd;
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
        }

        .ocean-mode .signup-page .signup-brand-muted,
        .signup-page.ocean-mode .signup-brand-muted {
          color: rgba(145,201,209,0.55);
        }

        .ocean-mode .signup-page .signup-brand-panel
          > div:nth-child(2),
        .signup-page.ocean-mode .signup-brand-panel
          > div:nth-child(2) {
          border-color: rgba(103,213,223,0.10);
        }

        /*
         * =========================================================
         * OCEAN MODE — MOBILE BRAND
         * =========================================================
         */

        .ocean-mode .signup-page .signup-mobile-brand-text,
        .signup-page.ocean-mode .signup-mobile-brand-text {
          color: rgba(103,201,212,0.65);
        }

        /*
         * =========================================================
         * OCEAN MODE — HEADER / HEADINGS
         *
         * Still transparent.
         * =========================================================
         */

        .ocean-mode .signup-page .signup-form-area,
        .signup-page.ocean-mode .signup-form-area {
          background: transparent !important;
        }

        .ocean-mode .signup-page .signup-heading,
        .signup-page.ocean-mode .signup-heading {
          color: #edfafd;
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
        }

        .ocean-mode .signup-page .signup-accent,
        .signup-page.ocean-mode .signup-accent {
          color: rgba(103,201,212,0.50);
        }

        .ocean-mode .signup-page .signup-muted,
        .signup-page.ocean-mode .signup-muted {
          color: rgba(146,197,205,0.55);
        }

        .ocean-mode .signup-page .signup-faint,
        .signup-page.ocean-mode .signup-faint {
          color: rgba(121,183,192,0.35);
        }

        .ocean-mode .signup-page .signup-label,
        .signup-page.ocean-mode .signup-label {
          color: #d9f0f3;
        }

        /*
         * =========================================================
         * OCEAN MODE — FORM DIVIDER
         * =========================================================
         */

        .ocean-mode .signup-page .signup-form,
        .signup-page.ocean-mode .signup-form {
          border-color: rgba(103,213,223,0.10);
        }

        /*
         * =========================================================
         * OCEAN MODE — INPUTS
         * =========================================================
         */

        .ocean-mode .signup-page .signup-input,
        .signup-page.ocean-mode .signup-input {
          background: #062832;
          border-color: rgba(103,213,223,0.12);
          color: #edfafd;
          box-shadow:
            inset 0 1px 0
            rgba(255,255,255,0.015);
        }

        .ocean-mode .signup-page .signup-input::placeholder,
        .signup-page.ocean-mode .signup-input::placeholder {
          color: rgba(143,203,211,0.35);
        }

        .ocean-mode .signup-page .signup-input:hover,
        .signup-page.ocean-mode .signup-input:hover {
          border-color: rgba(103,213,223,0.25);
          background: #07333d;
        }

        .ocean-mode .signup-page .signup-input:focus,
        .signup-page.ocean-mode .signup-input:focus {
          border-color: rgba(98,220,231,0.65);
          background: #07333d;
          box-shadow:
            0 0 0 4px
            rgba(98,220,231,0.08);
        }

        /*
         * =========================================================
         * OCEAN MODE — PASSWORD TOGGLE
         * =========================================================
         */

        .ocean-mode .signup-page .signup-toggle,
        .signup-page.ocean-mode .signup-toggle {
          color: rgba(143,203,211,0.50);
        }

        .ocean-mode .signup-page .signup-toggle:hover,
        .signup-page.ocean-mode .signup-toggle:hover {
          color: #72dce6;
        }

        /*
         * =========================================================
         * OCEAN MODE — SUCCESS CARD
         * =========================================================
         */

        .ocean-mode .signup-page .signup-success-card,
        .signup-page.ocean-mode .signup-success-card {
          background:
            linear-gradient(
              145deg,
              #07333d 0%,
              #062832 100%
            );
          box-shadow:
            0 20px 60px
            rgba(0,0,0,0.20);

          box-shadow:
            0 20px 60px
            rgba(0,0,0,0.20),
            inset 0 0 0 1px
            rgba(103,213,223,0.08);
        }

        .ocean-mode .signup-page .signup-success-icon,
        .signup-page.ocean-mode .signup-success-icon {
          background: #62dce7;
          color: #03252d;
          box-shadow:
            0 8px 25px
            rgba(57,204,219,0.12);
        }

        /*
         * =========================================================
         * OCEAN MODE — SUCCESS BUTTON
         * =========================================================
         */

        .ocean-mode .signup-page .signup-primary-button,
        .signup-page.ocean-mode .signup-primary-button {
          background: #62dce7;
          color: #03252d;
          box-shadow:
            0 10px 30px
            rgba(55,205,222,0.10);
        }

        .ocean-mode .signup-page .signup-primary-button:hover,
        .signup-page.ocean-mode .signup-primary-button:hover {
          background: #76e5ee;
          box-shadow:
            0 14px 35px
            rgba(55,205,222,0.18);
        }

        /*
         * =========================================================
         * OCEAN MODE — LOGIN
         * =========================================================
         */

        .ocean-mode .signup-page .signup-login-text,
        .signup-page.ocean-mode .signup-login-text {
          color: rgba(146,197,205,0.50);
        }

        .ocean-mode .signup-page .signup-login-link,
        .signup-page.ocean-mode .signup-login-link {
          color: #b9e2e7;
          text-decoration-color: rgba(98,220,231,0.30);
        }

        .ocean-mode .signup-page .signup-login-link:hover,
        .signup-page.ocean-mode .signup-login-link:hover {
          text-decoration-color: #72dce6;
        }

        /*
         * =========================================================
         * OCEAN MODE — ERROR
         * =========================================================
         */

        .ocean-mode .signup-page .signup-error,
        .signup-page.ocean-mode .signup-error {
          border-color: rgba(248,113,113,0.20);
          background: rgba(127,29,29,0.25);
          color: #fca5a5;
        }

        /*
         * =========================================================
         * OCEAN MODE — FOCUS RINGS
         * =========================================================
         */

        .ocean-mode .signup-page .signup-primary-button:focus,
        .signup-page.ocean-mode .signup-primary-button:focus {
          --tw-ring-color: rgba(98,220,231,0.65);
        }

        /*
         * =========================================================
         * REDUCED MOTION
         * =========================================================
         */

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
    </>
  );
}

/*
 * =========================================================
 * PAGE WRAPPER
 * =========================================================
 *
 * useSearchParams() must remain inside Suspense.
 * =========================================================
 */

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="signup-page min-h-screen">
          <div className="flex min-h-screen items-center justify-center">
            <p className="text-sm text-black/40 [.ocean-mode_&]:text-[#8ebfc7]/40">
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