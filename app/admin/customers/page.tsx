export const dynamic = "force-dynamic";
export const revalidate = 0;

import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type Profile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
  referral_code: string | null;
  created_at: string;
  role: string;
};

type Order = {
  id: string;
  user_id: string | null;
  payment_status: string;
  total_paise: number;
  discount_paise: number;
  seashell_discount_paise: number;
  created_at: string;
};

type Address = {
  user_id: string;
  address_name: string | null;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
};

type CouponRedemption = {
  user_id: string | null;
  discount_paise: number;
};

type ReferralAccount = {
  user_id: string;
  referral_code: string;
  balance_paise: number;
};

type Customer = {
  profile: Profile;
  orders: Order[];
  addresses: Address[];
  coupons: CouponRedemption[];
  referral: ReferralAccount | null;
};

function formatPrice(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(paise || 0) / 100);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
  }).format(new Date(date));
}

export default async function AdminCustomersPage() {
  const supabase = await createClient();
  const adminSupabase = createAdminClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <>
        <style>{`
          /*
           * Ocean Mode is intentionally scoped to the page.
           * The heading itself NEVER receives a background.
           */

          .ck-customers-page {
            --ck-bg: #f5f5f2;
            --ck-text: #111111;
            --ck-card: #ffffff;
            --ck-soft: #fafaf8;
            --ck-border: rgba(0,0,0,.07);
            --ck-muted: rgba(0,0,0,.45);
            --ck-accent: #111111;
          }

          html.ocean-mode .ck-customers-page,
          body.ocean-mode .ck-customers-page,
          html[data-ocean-mode="true"] .ck-customers-page,
          body[data-ocean-mode="true"] .ck-customers-page {
            --ck-bg: #06151c;
            --ck-text: #e7fbff;
            --ck-card: #0a2029;
            --ck-soft: #0d2731;
            --ck-border: rgba(84,220,241,.16);
            --ck-muted: rgba(203,244,250,.58);
            --ck-accent: #42d7ee;
          }

          .ck-customers-page .ck-heading {
            background: transparent !important;
            background-color: transparent !important;
            box-shadow: none !important;
          }

          .ck-customers-page .ck-heading-wrap {
            background: transparent !important;
            background-color: transparent !important;
            box-shadow: none !important;
          }
        `}</style>

        <main
          className="ck-customers-page min-h-screen"
          style={{
            background: "var(--ck-bg)",
            color: "var(--ck-text)",
          }}
        >
          <div className="mx-auto flex min-h-screen max-w-[600px] items-center justify-center px-5 py-10">
            <div
              className="w-full rounded-[28px] p-8 text-center sm:p-12"
              style={{
                background: "var(--ck-card)",
                border: "1px solid var(--ck-border)",
              }}
            >
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-sm font-semibold"
                style={{
                  background: "var(--ck-accent)",
                  color: "#06151c",
                }}
              >
                CK
              </div>

              <p
                className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em]"
                style={{ color: "var(--ck-muted)" }}
              >
                Coastal Kits Admin
              </p>

              <h1
                className="ck-heading mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl"
                style={{
                  color: "var(--ck-text)",
                  background: "transparent",
                }}
              >
                Login required
              </h1>

              <p
                className="mx-auto mt-4 max-w-sm text-sm leading-6"
                style={{ color: "var(--ck-muted)" }}
              >
                Please log in to access the customers dashboard.
              </p>

              <Link
                href="/login"
                className="mt-8 inline-flex h-12 items-center justify-center rounded-full px-8 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 focus:outline-none"
                style={{
                  background: "var(--ck-accent)",
                  color: "#06151c",
                }}
              >
                Login
              </Link>
            </div>
          </div>
        </main>
      </>
    );
  }

  const { data: profiles, error: profilesError } =
    await supabase
      .from("profiles")
      .select(
        `
          id,
          full_name,
          phone,
          avatar_url,
          referral_code,
          created_at,
          role
        `,
      )
      .eq("role", "customer")
      .order("created_at", {
        ascending: false,
      });

  if (profilesError) {
    console.error(
      "ADMIN CUSTOMERS PROFILES ERROR:",
      profilesError,
    );

    return (
      <>
        <style>{`
          .ck-customers-page {
            --ck-bg: #f5f5f2;
            --ck-text: #111111;
          }

          html.ocean-mode .ck-customers-page,
          body.ocean-mode .ck-customers-page,
          html[data-ocean-mode="true"] .ck-customers-page,
          body[data-ocean-mode="true"] .ck-customers-page {
            --ck-bg: #06151c;
            --ck-text: #e7fbff;
          }
        `}</style>

        <main
          className="ck-customers-page min-h-screen"
          style={{
            background: "var(--ck-bg)",
            color: "var(--ck-text)",
          }}
        >
          <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-6 lg:px-10 lg:py-16">
            <div className="rounded-[24px] border border-red-300/20 bg-red-500/10 p-6 sm:p-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-red-500">
                Customers
              </p>

              <h1 className="mt-3 text-xl font-semibold">
                Unable to load customers
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 opacity-70">
                Something went wrong while loading the customers
                dashboard.
              </p>
            </div>
          </div>
        </main>
      </>
    );
  }

  const customerProfiles = (profiles ?? []) as Profile[];

  const customerIds = customerProfiles.map(
    (profile) => profile.id,
  );

  /*
   * Registered / non-registered / total users.
   */
  const registeredUsers = customerProfiles.length;

  const {
    count: anonymousVisitorCount,
    error: anonymousVisitorsError,
  } = await adminSupabase
    .from("anonymous_visitors")
    .select("*", {
      count: "exact",
      head: true,
    });

  if (anonymousVisitorsError) {
    console.error(
      "ADMIN CUSTOMERS ANONYMOUS VISITORS ERROR:",
      anonymousVisitorsError,
    );
  }

  const nonRegisteredUsers =
    anonymousVisitorCount ?? 0;

  const totalUsers =
    registeredUsers + nonRegisteredUsers;

  /*
   * Load related customer data.
   */
  let orders: Order[] = [];
  let addresses: Address[] = [];
  let coupons: CouponRedemption[] = [];
  let referrals: ReferralAccount[] = [];

  if (customerIds.length > 0) {
    const [
      ordersResult,
      addressesResult,
      couponsResult,
      referralsResult,
    ] = await Promise.all([
      supabase
        .from("orders")
        .select(
          `
            id,
            user_id,
            payment_status,
            total_paise,
            discount_paise,
            seashell_discount_paise,
            created_at
          `,
        )
        .in("user_id", customerIds)
        .order("created_at", {
          ascending: false,
        }),

      supabase
        .from("addresses")
        .select(
          `
            user_id,
            address_name,
            full_name,
            phone,
            address_line_1,
            address_line_2,
            city,
            state,
            postal_code,
            country,
            is_default
          `,
        )
        .in("user_id", customerIds),

      supabase
        .from("coupon_redemptions")
        .select(
          `
            user_id,
            discount_paise
          `,
        )
        .in("user_id", customerIds),

      supabase
        .from("referral_accounts")
        .select(
          `
            user_id,
            referral_code,
            balance_paise
          `,
        )
        .in("user_id", customerIds),
    ]);

    if (ordersResult.error) {
      console.error(
        "ADMIN CUSTOMERS ORDERS ERROR:",
        ordersResult.error,
      );
    } else {
      orders = (ordersResult.data ?? []) as Order[];
    }

    if (addressesResult.error) {
      console.error(
        "ADMIN CUSTOMERS ADDRESSES ERROR:",
        addressesResult.error,
      );
    } else {
      addresses = (addressesResult.data ?? []) as Address[];
    }

    if (couponsResult.error) {
      console.error(
        "ADMIN CUSTOMERS COUPONS ERROR:",
        couponsResult.error,
      );
    } else {
      coupons = (couponsResult.data ?? []) as CouponRedemption[];
    }

    if (referralsResult.error) {
      console.error(
        "ADMIN CUSTOMERS REFERRALS ERROR:",
        referralsResult.error,
      );
    } else {
      referrals = (referralsResult.data ?? []) as ReferralAccount[];
    }
  }

  /*
   * Combine everything into customers.
   */
  const customers: Customer[] =
    customerProfiles.map((profile) => {
      const profileOrders = orders.filter(
        (order) => order.user_id === profile.id,
      );

      const profileAddresses = addresses.filter(
        (address) => address.user_id === profile.id,
      );

      const profileCoupons = coupons.filter(
        (coupon) => coupon.user_id === profile.id,
      );

      const profileReferral =
        referrals.find(
          (referral) =>
            referral.user_id === profile.id,
        ) ?? null;

      return {
        profile,
        orders: profileOrders,
        addresses: profileAddresses,
        coupons: profileCoupons,
        referral: profileReferral,
      };
    });

  /*
   * Statistics.
   */
  const totalCustomers = customers.length;

  const customersWithOrders = customers.filter(
    (customer) => customer.orders.length > 0,
  ).length;

  const totalRevenuePaise = customers.reduce(
    (total, customer) =>
      total +
      customer.orders
        .filter(
          (order) =>
            order.payment_status === "paid",
        )
        .reduce(
          (sum, order) =>
            sum + Number(order.total_paise || 0),
          0,
        ),
    0,
  );

  const totalSeashellDiscountPaise =
    customers.reduce(
      (total, customer) =>
        total +
        customer.orders.reduce(
          (sum, order) =>
            sum +
            Number(
              order.seashell_discount_paise || 0,
            ),
          0,
        ),
      0,
    );

  return (
    <>
      <style>{`
        /*
         * ============================================================
         * COASTAL KITS — CUSTOMERS PAGE THEME
         * ============================================================
         *
         * DEFAULT:
         * Existing light theme.
         *
         * OCEAN MODE:
         * Activated only when the site's existing Ocean Mode adds
         * one of these states:
         *
         *   html.ocean-mode
         *   body.ocean-mode
         *   html[data-ocean-mode="true"]
         *   body[data-ocean-mode="true"]
         *
         * Nothing on this page activates Ocean Mode by itself.
         */

        .ck-customers-page {
          --ck-bg: #f5f5f2;
          --ck-text: #111111;
          --ck-card: #ffffff;
          --ck-soft: #fafaf8;
          --ck-soft-2: #f7f7f5;
          --ck-border: rgba(0,0,0,.075);
          --ck-border-strong: rgba(0,0,0,.12);
          --ck-muted: rgba(0,0,0,.45);
          --ck-muted-light: rgba(0,0,0,.30);
          --ck-accent: #111111;
          --ck-accent-text: #ffffff;
          --ck-success: #22c55e;
        }

        /*
         * ============================================================
         * OCEAN MODE
         * ============================================================
         */

        html.ocean-mode .ck-customers-page,
        body.ocean-mode .ck-customers-page,
        html[data-ocean-mode="true"] .ck-customers-page,
        body[data-ocean-mode="true"] .ck-customers-page {
          --ck-bg: #06151c;
          --ck-text: #e9fbff;
          --ck-card: #0a2029;
          --ck-soft: #0d2731;
          --ck-soft-2: #0b232d;
          --ck-border: rgba(81,215,238,.14);
          --ck-border-strong: rgba(81,215,238,.24);
          --ck-muted: rgba(210,245,250,.58);
          --ck-muted-light: rgba(210,245,250,.38);
          --ck-accent: #43d8ef;
          --ck-accent-text: #04151b;
          --ck-success: #39e6a5;
        }

        /*
         * IMPORTANT:
         * The heading is ALWAYS transparent.
         *
         * This prevents the dark-blue rectangular box that was
         * appearing behind "Customers".
         */

        .ck-customers-page .ck-heading,
        .ck-customers-page .ck-heading-wrap,
        .ck-customers-page h1,
        .ck-customers-page h2,
        .ck-customers-page h3 {
          background: transparent !important;
          background-color: transparent !important;
          box-shadow: none;
        }

        /*
         * Smooth theme transition.
         */
        .ck-customers-page,
        .ck-customers-page > div,
        .ck-customers-page section,
        .ck-customers-page article,
        .ck-customers-page table,
        .ck-customers-page tr,
        .ck-customers-page td,
        .ck-customers-page th,
        .ck-customers-page a {
          transition:
            background-color .25s ease,
            border-color .25s ease,
            color .25s ease,
            box-shadow .25s ease;
        }

        /*
         * Ocean Mode decorative glow.
         *
         * This is on the PAGE background, not behind the heading.
         */
        html.ocean-mode .ck-customers-page::before,
        body.ocean-mode .ck-customers-page::before,
        html[data-ocean-mode="true"] .ck-customers-page::before,
        body[data-ocean-mode="true"] .ck-customers-page::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background:
            radial-gradient(
              circle at 10% 0%,
              rgba(37,211,238,.08),
              transparent 28%
            ),
            radial-gradient(
              circle at 90% 15%,
              rgba(0,119,255,.06),
              transparent 30%
            );
        }

        html.ocean-mode .ck-customers-page > div,
        body.ocean-mode .ck-customers-page > div,
        html[data-ocean-mode="true"] .ck-customers-page > div,
        body[data-ocean-mode="true"] .ck-customers-page > div {
          position: relative;
          z-index: 1;
        }

        /*
         * Ocean Mode cards.
         */
        html.ocean-mode .ck-customers-page .ck-card,
        body.ocean-mode .ck-customers-page .ck-card,
        html[data-ocean-mode="true"] .ck-customers-page .ck-card,
        body[data-ocean-mode="true"] .ck-customers-page .ck-card {
          background: var(--ck-card);
          border-color: var(--ck-border);
        }

        /*
         * Ocean Mode stats.
         */
        html.ocean-mode .ck-customers-page .ck-stat,
        body.ocean-mode .ck-customers-page .ck-stat,
        html[data-ocean-mode="true"] .ck-customers-page .ck-stat,
        body[data-ocean-mode="true"] .ck-customers-page .ck-stat {
          background: var(--ck-card);
          border-color: var(--ck-border);
        }

        /*
         * Ocean Mode highlighted stat.
         */
        html.ocean-mode .ck-customers-page .ck-highlight,
        body.ocean-mode .ck-customers-page .ck-highlight,
        html[data-ocean-mode="true"] .ck-customers-page .ck-highlight,
        body[data-ocean-mode="true"] .ck-customers-page .ck-highlight {
          background:
            linear-gradient(
              135deg,
              #0e3440,
              #08242e
            );
          color: #e9fbff;
          border-color: rgba(67,216,239,.25);
        }

        /*
         * Ocean Mode table header.
         */
        html.ocean-mode .ck-customers-page .ck-table-head,
        body.ocean-mode .ck-customers-page .ck-table-head,
        html[data-ocean-mode="true"] .ck-customers-page .ck-table-head,
        body[data-ocean-mode="true"] .ck-customers-page .ck-table-head {
          background: #0c252e;
          color: rgba(210,245,250,.55);
        }

        /*
         * Ocean Mode hover.
         */
        html.ocean-mode .ck-customers-page .ck-hover:hover,
        body.ocean-mode .ck-customers-page .ck-hover:hover,
        html[data-ocean-mode="true"] .ck-customers-page .ck-hover:hover,
        body[data-ocean-mode="true"] .ck-customers-page .ck-hover:hover {
          background: #0d2b35;
        }

        /*
         * Ocean Mode accent badge.
         */
        html.ocean-mode .ck-customers-page .ck-accent-badge,
        body.ocean-mode .ck-customers-page .ck-accent-badge,
        html[data-ocean-mode="true"] .ck-customers-page .ck-accent-badge,
        body[data-ocean-mode="true"] .ck-customers-page .ck-accent-badge {
          background: rgba(67,216,239,.12);
          color: #63e5f7;
          border-color: rgba(67,216,239,.18);
        }

        /*
         * Ocean Mode referral panel.
         */
        html.ocean-mode .ck-customers-page .ck-referral,
        body.ocean-mode .ck-customers-page .ck-referral,
        html[data-ocean-mode="true"] .ck-customers-page .ck-referral,
        body[data-ocean-mode="true"] .ck-customers-page .ck-referral {
          background:
            linear-gradient(
              135deg,
              #0b3440,
              #08252e
            );
          color: #e9fbff;
          border: 1px solid rgba(67,216,239,.18);
        }

        /*
         * Ocean Mode avatar fallback.
         */
        html.ocean-mode .ck-customers-page .ck-avatar,
        body.ocean-mode .ck-customers-page .ck-avatar,
        html[data-ocean-mode="true"] .ck-customers-page .ck-avatar,
        body[data-ocean-mode="true"] .ck-customers-page .ck-avatar {
          background: #123743;
          color: #67e6f7;
          border: 1px solid rgba(67,216,239,.18);
        }
      `}</style>

      <main
        className="ck-customers-page min-h-screen"
        style={{
          background: "var(--ck-bg)",
          color: "var(--ck-text)",
        }}
      >
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14 xl:px-12">

          {/* ====================================================== */}
          {/* HEADER                                                  */}
          {/* ====================================================== */}

          <header
            className="ck-heading-wrap border-b pb-8 sm:pb-10"
            style={{
              borderColor: "var(--ck-border-strong)",
              background: "transparent",
            }}
          >
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">

              <div className="max-w-3xl">

                <div className="flex items-center gap-3">

                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[9px] font-bold tracking-tight"
                    style={{
                      background: "var(--ck-accent)",
                      color: "var(--ck-accent-text)",
                    }}
                  >
                    CK
                  </span>

                  <span
                    className="h-px w-8"
                    style={{
                      background: "var(--ck-border-strong)",
                    }}
                  />

                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.24em]"
                    style={{
                      color: "var(--ck-muted-light)",
                    }}
                  >
                    Coastal Kits Admin
                  </p>

                </div>

                {/* IMPORTANT: completely transparent heading */}
                <h1
                  className="ck-heading mt-6 text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.055em]"
                  style={{
                    color: "var(--ck-text)",
                    background: "transparent",
                    backgroundColor: "transparent",
                  }}
                >
                  Customers
                </h1>

                <p
                  className="mt-5 max-w-2xl text-sm leading-6 sm:text-[15px]"
                  style={{
                    color: "var(--ck-muted)",
                  }}
                >
                  A clear view of customer accounts, purchasing
                  activity, C-Shell usage and account information.
                </p>

              </div>

              <Link
                href="/admin/orders"
                className="group inline-flex h-11 w-fit items-center justify-center gap-3 rounded-full border px-5 text-sm font-semibold"
                style={{
                  background: "var(--ck-card)",
                  color: "var(--ck-text)",
                  borderColor: "var(--ck-border-strong)",
                }}
              >
                View Orders

                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                  style={{
                    color: "var(--ck-accent)",
                  }}
                >
                  →
                </span>
              </Link>

            </div>
          </header>

          {/* ====================================================== */}
          {/* STATS                                                   */}
          {/* ====================================================== */}

          <section
            aria-label="Customer statistics"
            className="mt-6 grid gap-px overflow-hidden rounded-[22px] border sm:grid-cols-2 lg:grid-cols-3"
            style={{
              background: "var(--ck-border)",
              borderColor: "var(--ck-border)",
            }}
          >

            {/* Registered */}
            <div
              className="ck-stat px-5 py-5 sm:px-6 sm:py-6"
              style={{
                background: "var(--ck-card)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  Registered users
                </p>

                <span
                  className="text-[10px] font-medium"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  01
                </span>
              </div>

              <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                {registeredUsers}
              </p>

              <p
                className="mt-2 text-xs"
                style={{ color: "var(--ck-muted-light)" }}
              >
                Users with a registered account
              </p>
            </div>

            {/* Non registered */}
            <div
              className="ck-stat px-5 py-5 sm:px-6 sm:py-6"
              style={{
                background: "var(--ck-card)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  Non-registered users
                </p>

                <span
                  className="text-[10px] font-medium"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  02
                </span>
              </div>

              <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                {nonRegisteredUsers}
              </p>

              <p
                className="mt-2 text-xs"
                style={{ color: "var(--ck-muted-light)" }}
              >
                Anonymous visitors
              </p>
            </div>

            {/* Total */}
            <div
              className="ck-stat ck-highlight px-5 py-5 sm:px-6 sm:py-6"
              style={{
                background: "var(--ck-accent)",
                color: "var(--ck-accent-text)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-60">
                  Total users
                </p>

                <span className="text-[10px] font-medium opacity-50">
                  03
                </span>
              </div>

              <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                {totalUsers}
              </p>

              <p className="mt-2 text-xs opacity-50">
                Registered + non-registered
              </p>
            </div>

            {/* Orders */}
            <div
              className="ck-stat px-5 py-5 sm:px-6 sm:py-6"
              style={{
                background: "var(--ck-card)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  Customers with orders
                </p>

                <span
                  className="text-[10px] font-medium"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  04
                </span>
              </div>

              <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                {customersWithOrders}
              </p>

              <p
                className="mt-2 text-xs"
                style={{ color: "var(--ck-muted-light)" }}
              >
                Customers who have purchased
              </p>
            </div>

            {/* Revenue */}
            <div
              className="ck-stat px-5 py-5 sm:px-6 sm:py-6"
              style={{
                background: "var(--ck-card)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <p
                  className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  Customer revenue
                </p>

                <span
                  className="text-[10px] font-medium"
                  style={{ color: "var(--ck-muted-light)" }}
                >
                  05
                </span>
              </div>

              <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                {formatPrice(totalRevenuePaise)}
              </p>

              <p
                className="mt-2 text-xs"
                style={{ color: "var(--ck-muted-light)" }}
              >
                Revenue from paid orders
              </p>
            </div>

            {/* C Shell */}
            <div
              className="ck-stat ck-highlight px-5 py-5 sm:px-6 sm:py-6"
              style={{
                background: "var(--ck-accent)",
                color: "var(--ck-accent-text)",
              }}
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-60">
                  C-Shell discounts
                </p>

                <span className="text-[10px] font-medium opacity-50">
                  06
                </span>
              </div>

              <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                {formatPrice(totalSeashellDiscountPaise)}
              </p>

              <p className="mt-2 text-xs opacity-50">
                Total C-Shell value redeemed
              </p>
            </div>

          </section>

          {/* ====================================================== */}
          {/* CUSTOMERS                                               */}
          {/* ====================================================== */}

          <section
            className="ck-card mt-8 overflow-hidden rounded-[24px] border"
            style={{
              background: "var(--ck-card)",
              borderColor: "var(--ck-border)",
              boxShadow:
                "0 12px 40px rgba(0,0,0,.035)",
            }}
          >

            <div
              className="flex flex-col gap-4 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6"
              style={{
                borderColor: "var(--ck-border)",
              }}
            >

              <div>

                <div className="flex items-center gap-3">

                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      background: "var(--ck-accent)",
                    }}
                  />

                  <h2
                    className="ck-heading text-base font-semibold tracking-[-0.01em]"
                    style={{
                      color: "var(--ck-text)",
                      background: "transparent",
                    }}
                  >
                    All customers
                  </h2>

                </div>

                <p
                  className="mt-1.5 text-xs leading-5 sm:text-sm"
                  style={{
                    color: "var(--ck-muted-light)",
                  }}
                >
                  Customer accounts and their latest account
                  information.
                </p>

              </div>

              <div className="flex items-center gap-3">

                <span
                  className="text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{
                    color: "var(--ck-muted-light)",
                  }}
                >
                  Accounts
                </span>

                <span
                  className="flex h-8 min-w-8 items-center justify-center rounded-full px-2.5 text-xs font-semibold"
                  style={{
                    background: "var(--ck-accent)",
                    color: "var(--ck-accent-text)",
                  }}
                >
                  {totalCustomers}
                </span>

              </div>

            </div>

            {customers.length === 0 ? (

              <div className="flex min-h-[320px] items-center justify-center px-6 text-center">

                <div className="max-w-sm">

                  <div
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border"
                    style={{
                      borderColor: "var(--ck-border)",
                      background: "var(--ck-soft-2)",
                    }}
                  >
                    <span
                      className="text-sm font-semibold"
                      style={{
                        color: "var(--ck-muted-light)",
                      }}
                    >
                      —
                    </span>
                  </div>

                  <p
                    className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em]"
                    style={{
                      color: "var(--ck-muted-light)",
                    }}
                  >
                    No customers
                  </p>

                  <h3
                    className="ck-heading mt-3 text-xl font-semibold tracking-[-0.02em]"
                    style={{
                      color: "var(--ck-text)",
                      background: "transparent",
                    }}
                  >
                    Nothing here yet.
                  </h3>

                  <p
                    className="mt-2 text-sm leading-6"
                    style={{
                      color: "var(--ck-muted)",
                    }}
                  >
                    Registered customer accounts will appear
                    here.
                  </p>

                </div>

              </div>

            ) : (

              <>

                {/* ================================================= */}
                {/* DESKTOP TABLE                                      */}
                {/* ================================================= */}

                <div className="hidden overflow-x-auto lg:block">

                  <table className="w-full min-w-[1080px]">

                    <thead>

                      <tr
                        className="ck-table-head border-b text-left text-[10px] font-semibold uppercase tracking-[0.14em]"
                        style={{
                          background: "var(--ck-soft)",
                          color: "var(--ck-muted-light)",
                          borderColor: "var(--ck-border)",
                        }}
                      >

                        <th className="px-7 py-4 font-semibold">
                          Customer
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Contact
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Orders
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Spent
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          C-Shells used
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Coupons
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Joined
                        </th>

                      </tr>

                    </thead>

                    <tbody>

                      {customers.map((customer) => {

                        const {
                          profile,
                          orders,
                          coupons,
                          addresses,
                          referral,
                        } = customer;

                        const paidOrders =
                          orders.filter(
                            (order) =>
                              order.payment_status ===
                              "paid",
                          );

                        const totalSpentPaise =
                          paidOrders.reduce(
                            (sum, order) =>
                              sum +
                              Number(
                                order.total_paise || 0,
                              ),
                            0,
                          );

                        const seashellUsedPaise =
                          orders.reduce(
                            (sum, order) =>
                              sum +
                              Number(
                                order.seashell_discount_paise ||
                                  0,
                              ),
                            0,
                          );

                        const couponDiscountPaise =
                          coupons.reduce(
                            (sum, coupon) =>
                              sum +
                              Number(
                                coupon.discount_paise ||
                                  0,
                              ),
                            0,
                          );

                        const defaultAddress =
                          addresses.find(
                            (address) =>
                              address.is_default,
                          ) ??
                          addresses[0] ??
                          null;

                        return (

                          <tr
                            key={profile.id}
                            className="ck-hover group border-b transition-colors duration-200 last:border-0"
                            style={{
                              borderColor:
                                "var(--ck-border)",
                            }}
                          >

                            <td className="px-7 py-5">

                              <div className="flex items-center gap-3.5">

                                {profile.avatar_url ? (

                                  <img
                                    src={profile.avatar_url}
                                    alt=""
                                    className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-black/10"
                                  />

                                ) : (

                                  <div
                                    className="ck-avatar flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold"
                                    style={{
                                      background:
                                        "var(--ck-accent)",
                                      color:
                                        "var(--ck-accent-text)",
                                    }}
                                  >
                                    {(profile.full_name ||
                                      "C")
                                      .charAt(0)
                                      .toUpperCase()}
                                  </div>

                                )}

                                <div className="min-w-0">

                                  <p
                                    className="truncate text-sm font-semibold tracking-[-0.01em]"
                                    style={{
                                      color:
                                        "var(--ck-text)",
                                    }}
                                  >
                                    {profile.full_name ||
                                      "Customer"}
                                  </p>

                                  <p
                                    className="mt-1 max-w-[180px] truncate font-mono text-[10px]"
                                    style={{
                                      color:
                                        "var(--ck-muted-light)",
                                    }}
                                  >
                                    {profile.id}
                                  </p>

                                </div>

                              </div>

                            </td>

                            <td className="px-5 py-5">

                              <p
                                className="text-sm font-medium"
                                style={{
                                  color: "var(--ck-text)",
                                }}
                              >
                                {profile.phone ||
                                  "No phone"}
                              </p>

                              {defaultAddress && (
                                <p
                                  className="mt-1 text-xs"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  {defaultAddress.city}
                                  {defaultAddress.state
                                    ? `, ${defaultAddress.state}`
                                    : ""}
                                </p>
                              )}

                            </td>

                            <td className="px-5 py-5">

                              <p
                                className="text-sm font-semibold"
                                style={{
                                  color: "var(--ck-text)",
                                }}
                              >
                                {orders.length}
                              </p>

                              <div className="mt-1 flex items-center gap-1.5">

                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{
                                    background:
                                      "var(--ck-success)",
                                  }}
                                />

                                <p
                                  className="text-[11px]"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  {paidOrders.length} paid
                                </p>

                              </div>

                            </td>

                            <td className="px-5 py-5">

                              <p
                                className="text-sm font-semibold tracking-[-0.01em]"
                                style={{
                                  color: "var(--ck-text)",
                                }}
                              >
                                {formatPrice(
                                  totalSpentPaise,
                                )}
                              </p>

                            </td>

                            <td className="px-5 py-5">

                              <p
                                className="text-sm font-semibold tracking-[-0.01em]"
                                style={{
                                  color: "var(--ck-text)",
                                }}
                              >
                                {formatPrice(
                                  seashellUsedPaise,
                                )}
                              </p>

                            </td>

                            <td className="px-5 py-5">

                              <p
                                className="text-sm font-semibold"
                                style={{
                                  color: "var(--ck-text)",
                                }}
                              >
                                {coupons.length}
                              </p>

                              {coupons.length > 0 && (
                                <p
                                  className="mt-1 text-[11px]"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  -
                                  {formatPrice(
                                    couponDiscountPaise,
                                  )}
                                </p>
                              )}

                            </td>

                            <td className="px-5 py-5">

                              <p
                                className="text-sm"
                                style={{
                                  color:
                                    "var(--ck-muted)",
                                }}
                              >
                                {formatDate(
                                  profile.created_at,
                                )}
                              </p>

                              {referral && (
                                <p
                                  className="mt-1 max-w-[140px] truncate text-[10px] font-medium uppercase tracking-[0.08em]"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  Referral:{" "}
                                  {
                                    referral.referral_code
                                  }
                                </p>
                              )}

                            </td>

                          </tr>

                        );
                      })}

                    </tbody>

                  </table>

                </div>

                {/* ================================================= */}
                {/* MOBILE / TABLET                                   */}
                {/* ================================================= */}

                <div
                  className="divide-y"
                  style={{
                    borderColor: "var(--ck-border)",
                  }}
                >

                  <div className="lg:hidden">

                    {customers.map((customer) => {

                      const {
                        profile,
                        orders,
                        coupons,
                        addresses,
                        referral,
                      } = customer;

                      const paidOrders =
                        orders.filter(
                          (order) =>
                            order.payment_status ===
                            "paid",
                        );

                      const totalSpentPaise =
                        paidOrders.reduce(
                          (sum, order) =>
                            sum +
                            Number(
                              order.total_paise || 0,
                            ),
                          0,
                        );

                      const seashellUsedPaise =
                        orders.reduce(
                          (sum, order) =>
                            sum +
                            Number(
                              order.seashell_discount_paise ||
                                0,
                            ),
                          0,
                        );

                      const couponDiscountPaise =
                        coupons.reduce(
                          (sum, coupon) =>
                            sum +
                            Number(
                              coupon.discount_paise ||
                                0,
                            ),
                          0,
                        );

                      const defaultAddress =
                        addresses.find(
                          (address) =>
                            address.is_default,
                        ) ??
                        addresses[0] ??
                        null;

                      return (

                        <article
                          key={profile.id}
                          className="ck-hover p-5 transition-colors duration-200 sm:p-7"
                        >

                          <div className="flex items-start justify-between gap-4">

                            <div className="flex min-w-0 items-start gap-3.5">

                              {profile.avatar_url ? (

                                <img
                                  src={profile.avatar_url}
                                  alt=""
                                  className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-black/10"
                                />

                              ) : (

                                <div
                                  className="ck-avatar flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold"
                                  style={{
                                    background:
                                      "var(--ck-accent)",
                                    color:
                                      "var(--ck-accent-text)",
                                  }}
                                >
                                  {(profile.full_name ||
                                    "C")
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>

                              )}

                              <div className="min-w-0">

                                <p
                                  className="truncate text-sm font-semibold tracking-[-0.01em]"
                                  style={{
                                    color:
                                      "var(--ck-text)",
                                  }}
                                >
                                  {profile.full_name ||
                                    "Customer"}
                                </p>

                                <p
                                  className="mt-1 text-xs"
                                  style={{
                                    color:
                                      "var(--ck-muted)",
                                  }}
                                >
                                  {profile.phone ||
                                    "No phone"}
                                </p>

                                <p
                                  className="mt-1 text-[11px]"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  Joined{" "}
                                  {formatDate(
                                    profile.created_at,
                                  )}
                                </p>

                              </div>

                            </div>

                            <span
                              className="ck-accent-badge shrink-0 rounded-full border px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em]"
                              style={{
                                background:
                                  "rgba(0,0,0,.05)",
                                color:
                                  "var(--ck-muted)",
                                borderColor:
                                  "transparent",
                              }}
                            >
                              Customer
                            </span>

                          </div>

                          <div
                            className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border"
                            style={{
                              background:
                                "var(--ck-border)",
                              borderColor:
                                "var(--ck-border)",
                            }}
                          >

                            <div
                              className="p-4"
                              style={{
                                background:
                                  "var(--ck-soft)",
                              }}
                            >
                              <p
                                className="text-[9px] font-semibold uppercase tracking-[0.15em]"
                                style={{
                                  color:
                                    "var(--ck-muted-light)",
                                }}
                              >
                                Orders
                              </p>

                              <p className="mt-2 text-lg font-semibold">
                                {orders.length}
                              </p>

                              <p
                                className="mt-1 text-[10px]"
                                style={{
                                  color:
                                    "var(--ck-muted-light)",
                                }}
                              >
                                {paidOrders.length} paid
                              </p>
                            </div>

                            <div
                              className="p-4"
                              style={{
                                background:
                                  "var(--ck-soft)",
                              }}
                            >
                              <p
                                className="text-[9px] font-semibold uppercase tracking-[0.15em]"
                                style={{
                                  color:
                                    "var(--ck-muted-light)",
                                }}
                              >
                                Spent
                              </p>

                              <p className="mt-2 text-lg font-semibold">
                                {formatPrice(
                                  totalSpentPaise,
                                )}
                              </p>
                            </div>

                            <div
                              className="p-4"
                              style={{
                                background:
                                  "var(--ck-soft)",
                              }}
                            >
                              <p
                                className="text-[9px] font-semibold uppercase tracking-[0.15em]"
                                style={{
                                  color:
                                    "var(--ck-muted-light)",
                                }}
                              >
                                C-Shells used
                              </p>

                              <p className="mt-2 text-lg font-semibold">
                                {formatPrice(
                                  seashellUsedPaise,
                                )}
                              </p>
                            </div>

                            <div
                              className="p-4"
                              style={{
                                background:
                                  "var(--ck-soft)",
                              }}
                            >
                              <p
                                className="text-[9px] font-semibold uppercase tracking-[0.15em]"
                                style={{
                                  color:
                                    "var(--ck-muted-light)",
                                }}
                              >
                                Coupons
                              </p>

                              <p className="mt-2 text-lg font-semibold">
                                {coupons.length}
                              </p>

                              {coupons.length > 0 && (
                                <p
                                  className="mt-1 text-[10px]"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  Discount{" "}
                                  {formatPrice(
                                    couponDiscountPaise,
                                  )}
                                </p>
                              )}
                            </div>

                          </div>

                          {defaultAddress && (

                            <div
                              className="mt-4 rounded-[18px] border p-4 sm:p-5"
                              style={{
                                borderColor:
                                  "var(--ck-border)",
                                background:
                                  "var(--ck-card)",
                              }}
                            >

                              <div className="flex items-center justify-between gap-4">

                                <p
                                  className="text-[9px] font-semibold uppercase tracking-[0.16em]"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  Default address
                                </p>

                                <span
                                  className="text-[10px]"
                                  style={{
                                    color:
                                      "var(--ck-muted-light)",
                                  }}
                                >
                                  Delivery
                                </span>

                              </div>

                              <p className="mt-3 text-sm font-semibold">
                                {defaultAddress.full_name}
                              </p>

                              <p
                                className="mt-1 text-sm leading-6"
                                style={{
                                  color:
                                    "var(--ck-muted)",
                                }}
                              >
                                {
                                  defaultAddress.address_line_1
                                }

                                {defaultAddress.address_line_2
                                  ? `, ${defaultAddress.address_line_2}`
                                  : ""}
                              </p>

                              <p
                                className="mt-1 text-sm leading-6"
                                style={{
                                  color:
                                    "var(--ck-muted)",
                                }}
                              >
                                {defaultAddress.city},{" "}
                                {defaultAddress.state}{" "}
                                {defaultAddress.postal_code}
                              </p>

                              <p
                                className="mt-1 text-xs"
                                style={{
                                  color:
                                    "var(--ck-muted-light)",
                                }}
                              >
                                {defaultAddress.country}
                              </p>

                            </div>

                          )}

                          {referral && (

                            <div
                              className="ck-referral mt-4 flex flex-col gap-3 rounded-[18px] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
                              style={{
                                background:
                                  "var(--ck-accent)",
                                color:
                                  "var(--ck-accent-text)",
                              }}
                            >

                              <div>

                                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] opacity-55">
                                  Referral
                                </p>

                                <p className="mt-2 text-sm font-semibold tracking-wide">
                                  {
                                    referral.referral_code
                                  }
                                </p>

                              </div>

                              <div className="sm:text-right">

                                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] opacity-55">
                                  C-Shell balance
                                </p>

                                <p className="mt-2 text-sm font-semibold">
                                  {formatPrice(
                                    referral.balance_paise,
                                  )}
                                </p>

                              </div>

                            </div>

                          )}

                        </article>

                      );
                    })}

                  </div>

                </div>

              </>

            )}

          </section>

        </div>
      </main>
    </>
  );
}