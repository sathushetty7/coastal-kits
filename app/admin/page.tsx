import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AdminPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/account/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  const dashboardItems = [
    {
      eyebrow: "Catalog",
      title: "Products",
      description:
        "Add products, manage prices, variants and stock.",
      href: "/admin/products",
    },
    {
      eyebrow: "Commerce",
      title: "Orders",
      description:
        "View and manage customer orders.",
      href: "/admin/orders",
    },
    {
      eyebrow: "People",
      title: "Customers",
      description:
        "View customers and manage admin access.",
      href: "/admin/customers",
    },
    {
      eyebrow: "Configuration",
      title: "Store Settings",
      description:
        "Control delivery, GST and store-wide settings.",
      href: "/admin/settings",
    },
    {
      eyebrow: "Marketing",
      title: "Coupons",
      description:
        "Create and manage discount codes, limits and expiry dates.",
      href: "/admin/coupons",
    },
    {
      eyebrow: "About",
      title: "Founders",
      description:
        "Manage founder profiles, photos and information displayed on the Coastal Kits website.",
      href: "/admin/founders",
    },
    {
      eyebrow: "C-Shells",
      title: "Referral Rewards",
      description:
        "Configure the probability of C-Shell rewards given when a referred customer places their first successful order.",
      href: "/admin/referrals",
    },
  ];

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14 xl:px-16">
        {/* HEADER */}
        <header className="border-b border-black/[0.08] pb-8 sm:pb-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/45">
                  Coastal Kits / Administration
                </p>
              </div>

              <h1 className="mt-5 text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.045em]">
                Admin Dashboard
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-6 text-black/50 sm:text-[15px]">
                Welcome back,{" "}
                <span className="font-medium text-black/75">
                  {profile.full_name || "Admin"}
                </span>
                . Manage your store, customers and commerce operations
                from one place.
              </p>
            </div>

            <a
              href="/"
              className="group inline-flex w-fit items-center gap-3 border-b border-black/20 pb-1.5 text-sm font-medium text-black transition-colors duration-200 hover:border-black"
            >
              <span>View Store</span>

              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-1"
              >
                →
              </span>
            </a>
          </div>
        </header>

        {/* MANAGEMENT */}
        <section className="pt-9 sm:pt-11">
          <div className="flex items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/35">
                Management
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-[-0.02em] sm:text-2xl">
                Store operations
              </h2>
            </div>

            <p className="hidden text-right text-xs leading-5 text-black/35 sm:block">
              Everything you need to
              <br />
              run Coastal Kits.
            </p>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {dashboardItems.map((item, index) => (
              <a
                key={item.href}
                href={item.href}
                className="group relative flex min-h-[225px] flex-col overflow-hidden rounded-[18px] border border-black/[0.07] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.02)] transition-[transform,box-shadow,border-color] duration-300 ease-out hover:-translate-y-1 hover:border-black/[0.12] hover:shadow-[0_16px_40px_rgba(0,0,0,0.07)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 sm:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                    {item.eyebrow}
                  </span>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-black/[0.08] text-sm text-black/45 transition-all duration-300 group-hover:border-black group-hover:bg-black group-hover:text-white">
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-0.5"
                    >
                      ↗
                    </span>
                  </span>
                </div>

                <div className="mt-auto pt-10">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h3 className="text-xl font-semibold tracking-[-0.025em]">
                        {item.title}
                      </h3>

                      <p className="mt-2 max-w-[290px] text-sm leading-6 text-black/45">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-black/55 transition-colors duration-200 group-hover:text-black">
                    <span>Manage</span>
                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>
                  </div>
                </div>

                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-12 -right-12 h-28 w-28 rounded-full border border-black/[0.035] transition-transform duration-500 group-hover:scale-125"
                />
              </a>
            ))}
          </div>
        </section>

        {/* BRAND PANEL */}
        <section className="mt-10 overflow-hidden rounded-[22px] bg-[#111111] text-white sm:mt-12">
          <div className="relative px-6 py-8 sm:px-9 sm:py-10 lg:px-12 lg:py-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/[0.06]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-32 right-16 h-64 w-64 rounded-full border border-white/[0.04]"
            />

            <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
              <div className="max-w-2xl">
                <div className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-white" />

                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40">
                    Coastal Kits
                  </p>
                </div>

                <h2 className="mt-5 max-w-2xl text-3xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-4xl">
                  Where every thread
                  <br className="hidden sm:block" /> has a story.
                </h2>

                <p className="mt-5 max-w-xl text-sm leading-6 text-white/45">
                  Your store administration starts here. Products, orders,
                  customers, referral rewards and financial settings are
                  managed from this dashboard.
                </p>
              </div>

              <div className="hidden border-l border-white/10 pl-8 lg:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/30">
                  Workspace
                </p>

                <p className="mt-2 text-sm text-white/60">
                  Coastal Kits Admin
                </p>
              </div>
            </div>
          </div>
        </section>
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