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
      eyebrow: "Marketing",
      title: "Banners",
      description:
        "Upload and manage premium floating banners shown on the homepage.",
      href: "/admin/banners",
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
    <main className="admin-page min-h-screen w-full bg-[#f5f5f2] text-[#111111] transition-colors duration-300">
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-14 xl:px-16">

        {/* =====================================================
            HEADER
        ===================================================== */}

        <header className="admin-header border-b border-black/[0.08] bg-transparent pb-8 sm:pb-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

            <div className="max-w-3xl">

              <div className="flex items-center gap-3">
                <span className="admin-accent-dot h-1.5 w-1.5 rounded-full bg-black" />

                <p className="admin-eyebrow text-[10px] font-semibold uppercase tracking-[0.28em] text-black/45">
                  Coastal Kits / Administration
                </p>
              </div>

              <h1 className="admin-title mt-5 bg-transparent text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.045em] text-black">
                Admin Dashboard
              </h1>

              <p className="admin-description mt-5 max-w-xl text-sm leading-6 text-black/50 sm:text-[15px]">
                Welcome back,{" "}
                <span className="admin-name font-medium text-black/75">
                  {profile.full_name || "Admin"}
                </span>
                . Manage your store, customers and commerce operations
                from one place.
              </p>
            </div>

            <a
              href="/"
              className="admin-store-link group inline-flex w-fit items-center gap-3 border-b border-black/20 pb-1.5 text-sm font-medium text-black transition-all duration-200 hover:border-black"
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


        {/* =====================================================
            MANAGEMENT
        ===================================================== */}

        <section className="admin-management pt-9 sm:pt-11">

          <div className="flex items-end justify-between gap-6">

            <div>
              <p className="admin-section-eyebrow text-[10px] font-semibold uppercase tracking-[0.24em] text-black/35">
                Management
              </p>

              <h2 className="admin-section-title mt-2 text-xl font-semibold tracking-[-0.02em] text-black sm:text-2xl">
                Store operations
              </h2>
            </div>

            <p className="admin-section-note hidden text-right text-xs leading-5 text-black/35 sm:block">
              Everything you need to
              <br />
              run Coastal Kits.
            </p>
          </div>


          {/* ===================================================
              DASHBOARD CARDS
          =================================================== */}

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">

            {dashboardItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="
                  admin-card
                  group
                  relative
                  flex
                  min-h-[225px]
                  flex-col
                  overflow-hidden
                  rounded-[18px]
                  border
                  border-black/[0.07]
                  bg-white
                  p-6
                  shadow-[0_1px_2px_rgba(0,0,0,0.02)]
                  transition-[transform,box-shadow,border-color,background-color]
                  duration-300
                  ease-out
                  hover:-translate-y-1
                  hover:border-black/[0.12]
                  hover:shadow-[0_16px_40px_rgba(0,0,0,0.07)]
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-black
                  focus-visible:ring-offset-2
                  sm:p-7
                "
              >

                <div className="flex items-start justify-between gap-4">

                  <span className="admin-card-eyebrow text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                    {item.eyebrow}
                  </span>

                  <span
                    className="
                      admin-card-arrow
                      flex
                      h-8
                      w-8
                      shrink-0
                      items-center
                      justify-center
                      rounded-full
                      border
                      border-black/[0.08]
                      text-sm
                      text-black/45
                      transition-all
                      duration-300
                      group-hover:border-black
                      group-hover:bg-black
                      group-hover:text-white
                    "
                  >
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

                      <h3 className="admin-card-title text-xl font-semibold tracking-[-0.025em] text-black">
                        {item.title}
                      </h3>

                      <p className="admin-card-description mt-2 max-w-[290px] text-sm leading-6 text-black/45">
                        {item.description}
                      </p>

                    </div>

                  </div>


                  <div className="admin-manage-link mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-black/55 transition-colors duration-200 group-hover:text-black">

                    <span>
                      Manage
                    </span>

                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-1"
                    >
                      →
                    </span>

                  </div>

                </div>


                {/* Decorative circle */}

                <span
                  aria-hidden="true"
                  className="
                    admin-card-decoration
                    pointer-events-none
                    absolute
                    -bottom-12
                    -right-12
                    h-28
                    w-28
                    rounded-full
                    border
                    border-black/[0.035]
                    transition-transform
                    duration-500
                    group-hover:scale-125
                  "
                />

              </a>
            ))}

          </div>
        </section>


        {/* =====================================================
            BRAND PANEL
        ===================================================== */}

        <section
          className="
            admin-brand-panel
            mt-10
            overflow-hidden
            rounded-[22px]
            bg-[#111111]
            text-white
            transition-colors
            duration-300
            sm:mt-12
          "
        >

          <div className="relative px-6 py-8 sm:px-9 sm:py-10 lg:px-12 lg:py-12">

            <div
              aria-hidden="true"
              className="admin-brand-circle-one pointer-events-none absolute -right-20 -top-28 h-72 w-72 rounded-full border border-white/[0.06]"
            />

            <div
              aria-hidden="true"
              className="admin-brand-circle-two pointer-events-none absolute -bottom-32 right-16 h-64 w-64 rounded-full border border-white/[0.04]"
            />


            <div className="relative grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">

              <div className="max-w-2xl">

                <div className="flex items-center gap-3">

                  <span className="admin-brand-dot h-1.5 w-1.5 rounded-full bg-white" />

                  <p className="admin-brand-eyebrow text-[10px] font-semibold uppercase tracking-[0.28em] text-white/40">
                    Coastal Kits
                  </p>

                </div>


                <h2 className="admin-brand-title mt-5 max-w-2xl text-3xl font-semibold leading-[1.05] tracking-[-0.035em] sm:text-4xl">
                  Where every thread
                  <br className="hidden sm:block" />
                  {" "}has a story.
                </h2>


                <p className="admin-brand-description mt-5 max-w-xl text-sm leading-6 text-white/45">
                  Your store administration starts here. Products, orders,
                  customers, referral rewards and financial settings are
                  managed from this dashboard.
                </p>

              </div>


              <div className="admin-workspace hidden border-l border-white/10 pl-8 lg:block">

                <p className="admin-workspace-eyebrow text-[10px] font-semibold uppercase tracking-[0.22em] text-white/30">
                  Workspace
                </p>

                <p className="admin-workspace-title mt-2 text-sm text-white/60">
                  Coastal Kits Admin
                </p>

              </div>

            </div>
          </div>
        </section>

      </div>


      {/* =====================================================
          OCEAN MODE
          
          IMPORTANT:
          The page header is explicitly transparent.
          No rectangular background is allowed behind
          "Admin Dashboard".
      ===================================================== */}

      <style
        dangerouslySetInnerHTML={{
          __html: `
            /*
             * =================================================
             * OCEAN MODE
             * =================================================
             */

            .ocean-mode .admin-page {
              background:
                linear-gradient(
                  180deg,
                  #031a21 0%,
                  #06252d 48%,
                  #031a21 100%
                ) !important;

              color: #f2fbfd !important;
            }


            /*
             * =================================================
             * HEADER
             *
             * KEEP THIS TRANSPARENT.
             * This prevents the dark rectangular box
             * appearing behind the heading.
             * =================================================
             */

            .ocean-mode .admin-header {
              background: transparent !important;
              border-color: rgba(103, 232, 249, 0.10) !important;
              box-shadow: none !important;
            }

            .ocean-mode .admin-title {
              background: transparent !important;
              color: #f2fbfd !important;
            }

            .ocean-mode .admin-description {
              background: transparent !important;
              color: rgba(225, 247, 250, 0.48) !important;
            }

            .ocean-mode .admin-name {
              color: rgba(236, 254, 255, 0.86) !important;
            }

            .ocean-mode .admin-eyebrow {
              color: rgba(103, 232, 249, 0.58) !important;
            }

            .ocean-mode .admin-accent-dot {
              background: #67e8f9 !important;
              box-shadow:
                0 0 12px rgba(103, 232, 249, 0.65);
            }

            .ocean-mode .admin-store-link {
              color: rgba(207, 250, 254, 0.72) !important;
              border-color: rgba(103, 232, 249, 0.20) !important;
            }

            .ocean-mode .admin-store-link:hover {
              color: #a5f3fc !important;
              border-color: rgba(103, 232, 249, 0.65) !important;
            }


            /*
             * =================================================
             * MANAGEMENT HEADING
             * =================================================
             */

            .ocean-mode .admin-section-eyebrow {
              color: rgba(103, 232, 249, 0.55) !important;
            }

            .ocean-mode .admin-section-title {
              color: #f2fbfd !important;
            }

            .ocean-mode .admin-section-note {
              color: rgba(207, 250, 254, 0.30) !important;
            }


            /*
             * =================================================
             * MANAGEMENT CARDS
             * =================================================
             */

            .ocean-mode .admin-card {
              background:
                linear-gradient(
                  145deg,
                  rgba(7, 43, 52, 0.98),
                  rgba(4, 32, 40, 0.98)
                ) !important;

              border-color:
                rgba(103, 232, 249, 0.10) !important;

              box-shadow:
                0 1px 2px rgba(0, 0, 0, 0.20),
                0 16px 40px rgba(0, 0, 0, 0.12) !important;
            }

            .ocean-mode .admin-card:hover {
              background:
                linear-gradient(
                  145deg,
                  rgba(8, 51, 61, 0.99),
                  rgba(5, 38, 47, 0.99)
                ) !important;

              border-color:
                rgba(103, 232, 249, 0.22) !important;

              box-shadow:
                0 20px 45px rgba(0, 0, 0, 0.24),
                0 0 30px rgba(34, 211, 238, 0.035) !important;
            }

            .ocean-mode .admin-card-eyebrow {
              color: rgba(103, 232, 249, 0.52) !important;
            }

            .ocean-mode .admin-card-title {
              color: #f0fbfd !important;
            }

            .ocean-mode .admin-card-description {
              color: rgba(225, 247, 250, 0.43) !important;
            }

            .ocean-mode .admin-manage-link {
              color: rgba(207, 250, 254, 0.52) !important;
            }

            .ocean-mode .admin-card:hover .admin-manage-link {
              color: #a5f3fc !important;
            }

            .ocean-mode .admin-card-arrow {
              border-color:
                rgba(103, 232, 249, 0.12) !important;

              color:
                rgba(207, 250, 254, 0.45) !important;
            }

            .ocean-mode .admin-card:hover .admin-card-arrow {
              background: #087083 !important;
              border-color: #22d3ee !important;
              color: white !important;
              box-shadow:
                0 0 18px rgba(34, 211, 238, 0.22);
            }

            .ocean-mode .admin-card-decoration {
              border-color:
                rgba(103, 232, 249, 0.055) !important;
            }


            /*
             * =================================================
             * BRAND PANEL
             * =================================================
             */

            .ocean-mode .admin-brand-panel {
              background:
                linear-gradient(
                  135deg,
                  #073541 0%,
                  #062a34 48%,
                  #041f27 100%
                ) !important;

              border:
                1px solid rgba(103, 232, 249, 0.10);

              box-shadow:
                0 24px 60px rgba(0, 0, 0, 0.20);
            }

            .ocean-mode .admin-brand-circle-one {
              border-color:
                rgba(103, 232, 249, 0.07) !important;
            }

            .ocean-mode .admin-brand-circle-two {
              border-color:
                rgba(103, 232, 249, 0.045) !important;
            }

            .ocean-mode .admin-brand-dot {
              background: #67e8f9 !important;
              box-shadow:
                0 0 14px rgba(103, 232, 249, 0.55);
            }

            .ocean-mode .admin-brand-eyebrow {
              color: rgba(103, 232, 249, 0.58) !important;
            }

            .ocean-mode .admin-brand-title {
              color: #f0fbfd !important;
            }

            .ocean-mode .admin-brand-description {
              color: rgba(225, 247, 250, 0.45) !important;
            }

            .ocean-mode .admin-workspace {
              border-color:
                rgba(103, 232, 249, 0.10) !important;
            }

            .ocean-mode .admin-workspace-eyebrow {
              color: rgba(103, 232, 249, 0.42) !important;
            }

            .ocean-mode .admin-workspace-title {
              color: rgba(207, 250, 254, 0.65) !important;
            }


            /*
             * =================================================
             * REDUCED MOTION
             * =================================================
             */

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