import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/auth/actions";

export default async function AccountPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <main className="min-h-screen bg-[#f7f7f4] text-[#111111]">
        <div className="mx-auto flex min-h-screen w-full max-w-[1440px] items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full max-w-[500px]">
            <div className="mb-12 text-center">
              <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-black/40">
                Coastal Kits
              </p>
            </div>

            <div className="border-t border-black/10 pt-9">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-black/35">
                Your account
              </p>

              <h1 className="mt-4 text-[2.7rem] font-semibold leading-[1.04] tracking-[-0.045em] sm:text-5xl">
                Welcome back.
              </h1>

              <p className="mt-5 max-w-md text-sm leading-6 text-black/50 sm:text-[15px]">
                Sign in to manage your account, orders and saved addresses.
              </p>
            </div>

            <div className="mt-10 rounded-[1.5rem] bg-white p-6 shadow-[0_12px_40px_rgba(0,0,0,0.06)] ring-1 ring-black/[0.04] sm:p-8">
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

              <p className="mt-6 text-center text-[13px] text-black/45">
                Don't have an account?{" "}
                <Link
                  href="/account/signup"
                  className="font-semibold text-black underline decoration-black/25 underline-offset-4 transition-colors hover:decoration-black"
                >
                  Create one
                </Link>
              </p>
            </div>

            <div className="mt-8 flex items-center justify-center gap-3 text-[10px] font-medium uppercase tracking-[0.18em] text-black/25">
              <span className="h-px w-8 bg-black/10" />
              Where every thread has a story.
              <span className="h-px w-8 bg-black/10" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  const fullName =
    user.user_metadata?.full_name || "Coastal Kits member";

  return (
    <main className="min-h-screen bg-[#f7f7f4] text-[#111111]">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-20 xl:px-16">
        {/* Account header */}
        <header className="relative overflow-hidden rounded-[2rem] bg-[#111111] px-6 py-8 text-white sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <div className="relative z-10 flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-white/70" />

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
          <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/[0.05]" />
          <div className="pointer-events-none absolute -bottom-32 right-20 h-64 w-64 rounded-full border border-white/[0.04]" />

          <div className="relative z-10 mt-10 flex items-center justify-between border-t border-white/10 pt-5">
            <p className="text-[10px] uppercase tracking-[0.22em] text-white/25">
              Coastal Kits / Account
            </p>

            <p className="hidden text-[10px] uppercase tracking-[0.22em] text-white/25 sm:block">
              Where every thread has a story.
            </p>
          </div>
        </header>

        {/* Account navigation */}
        <section className="mt-10 lg:mt-12">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-black/30">
                Account centre
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
                Manage your Coastal Kits experience
              </h2>
            </div>

            <span className="hidden text-[10px] font-medium uppercase tracking-[0.2em] text-black/25 sm:block">
              04 Sections
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Orders */}
            <Link
              href="/account/orders"
              className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-white p-6 ring-1 ring-black/[0.07] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/25">
                  01
                </span>

                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all duration-300 group-hover:bg-black group-hover:text-white">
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
                  Orders
                </h3>

                <p className="mt-2 max-w-[220px] text-[13px] leading-5 text-black/45">
                  View your orders and track their status.
                </p>
              </div>
            </Link>

            {/* Addresses */}
            <Link
              href="/account/addresses"
              className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-white p-6 ring-1 ring-black/[0.07] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/25">
                  02
                </span>

                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all duration-300 group-hover:bg-black group-hover:text-white">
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
                  Addresses
                </h3>

                <p className="mt-2 max-w-[220px] text-[13px] leading-5 text-black/45">
                  Manage your saved delivery addresses.
                </p>
              </div>
            </Link>

            {/* Referrals & C-Shells */}
            <Link
              href="/account/referrals"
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

            {/* Your Bag */}
            <Link
              href="/cart"
              className="group relative min-h-[210px] overflow-hidden rounded-[1.5rem] bg-white p-6 ring-1 ring-black/[0.07] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              <div className="flex items-start justify-between">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/25">
                  04
                </span>

                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 transition-all duration-300 group-hover:bg-black group-hover:text-white">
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
                  Your Bag
                </h3>

                <p className="mt-2 max-w-[220px] text-[13px] leading-5 text-black/45">
                  Review the items you're planning to buy.
                </p>
              </div>
            </Link>
          </div>
        </section>

        {/* Supporting footer */}
        <div className="mt-10 flex flex-col gap-3 border-t border-black/10 pt-6 text-[10px] uppercase tracking-[0.2em] text-black/25 sm:flex-row sm:items-center sm:justify-between">
          <span>Coastal Kits</span>
          <span>Where every thread has a story.</span>
        </div>
      </div>
    </main>
  );
}