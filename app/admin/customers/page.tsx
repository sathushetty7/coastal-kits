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
      <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
        <div className="mx-auto flex min-h-screen max-w-[600px] items-center justify-center px-5 py-10">
          <div className="w-full rounded-[28px] border border-black/[0.07] bg-white p-8 text-center shadow-[0_18px_60px_rgba(0,0,0,0.06)] sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
              CK
            </div>

            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.24em] text-black/40">
              Coastal Kits Admin
            </p>

            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Login required
            </h1>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-black/50">
              Please log in to access the customers dashboard.
            </p>

            <Link
              href="/login"
              className="mt-8 inline-flex h-12 items-center justify-center rounded-full bg-black px-8 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black/90 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              Login
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /*
   * Load customer profiles.
   */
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
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto max-w-[1200px] px-5 py-10 sm:px-6 lg:px-10 lg:py-16">
          <div className="rounded-[24px] border border-red-200 bg-red-50 p-6 sm:p-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-red-600/70">
              Customers
            </p>

            <h1 className="mt-3 text-xl font-semibold text-red-900">
              Unable to load customers
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-red-700/80">
              Something went wrong while loading the customers
              dashboard.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const customerProfiles = (profiles ?? []) as Profile[];

  const customerIds = customerProfiles.map(
    (profile) => profile.id,
  );

  /*
   * Registered / non-registered / total users.
   *
   * Registered users come from profiles.
   * Non-registered users come from anonymous_visitors.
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
   * Dashboard statistics.
   *
   * Customers with orders remains completely
   * independent from anonymous visitors.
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
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-6 sm:py-10 lg:px-10 lg:py-14 xl:px-12">
        {/* Header */}
        <header className="border-b border-black/[0.09] pb-8 sm:pb-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-[9px] font-bold tracking-tight text-white">
                  CK
                </span>

                <span className="h-px w-8 bg-black/15" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/40">
                  Coastal Kits Admin
                </p>
              </div>

              <h1 className="mt-6 text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                Customers
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-6 text-black/50 sm:text-[15px]">
                A clear view of customer accounts, purchasing
                activity, C-Shell usage and account information.
              </p>
            </div>

            <Link
              href="/admin/orders"
              className="group inline-flex h-11 w-fit items-center justify-center gap-3 rounded-full border border-black/15 bg-white px-5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:border-black hover:shadow-[0_8px_24px_rgba(0,0,0,0.06)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              View Orders

              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              >
                →
              </span>
            </Link>
          </div>
        </header>

        {/* Stats */}
        <section
          aria-label="Customer statistics"
          className="mt-6 grid gap-px overflow-hidden rounded-[22px] border border-black/[0.07] bg-black/[0.07] sm:grid-cols-2 lg:grid-cols-3"
        >
          {/* Registered Users */}
          <div className="bg-white px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                Registered users
              </p>

              <span className="text-[10px] font-medium text-black/25">
                01
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {registeredUsers}
            </p>

            <p className="mt-2 text-xs text-black/35">
              Users with a registered account
            </p>
          </div>

          {/* Non-Registered Users */}
          <div className="bg-white px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                Non-registered users
              </p>

              <span className="text-[10px] font-medium text-black/25">
                02
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {nonRegisteredUsers}
            </p>

            <p className="mt-2 text-xs text-black/35">
              Anonymous visitors
            </p>
          </div>

          {/* Total Users */}
          <div className="bg-black px-5 py-5 text-white sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                Total users
              </p>

              <span className="text-[10px] font-medium text-white/30">
                03
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {totalUsers}
            </p>

            <p className="mt-2 text-xs text-white/40">
              Registered + non-registered
            </p>
          </div>

          {/* Customers With Orders */}
          <div className="bg-white px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                Customers with orders
              </p>

              <span className="text-[10px] font-medium text-black/25">
                04
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {customersWithOrders}
            </p>

            <p className="mt-2 text-xs text-black/35">
              Customers who have purchased
            </p>
          </div>

          {/* Customer Revenue */}
          <div className="bg-white px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/40">
                Customer revenue
              </p>

              <span className="text-[10px] font-medium text-black/25">
                05
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {formatPrice(totalRevenuePaise)}
            </p>

            <p className="mt-2 text-xs text-black/35">
              Revenue from paid orders
            </p>
          </div>

          {/* C-Shell Discounts */}
          <div className="bg-black px-5 py-5 text-white sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/50">
                C-Shell discounts
              </p>

              <span className="text-[10px] font-medium text-white/30">
                06
              </span>
            </div>

            <p className="mt-5 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              {formatPrice(
                totalSeashellDiscountPaise,
              )}
            </p>

            <p className="mt-2 text-xs text-white/40">
              Total C-Shell value redeemed
            </p>
          </div>
        </section>

        {/* Customers */}
        <section className="mt-8 overflow-hidden rounded-[24px] border border-black/[0.07] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.035)]">
          <div className="flex flex-col gap-4 border-b border-black/[0.07] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7 sm:py-6">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />

                <h2 className="text-base font-semibold tracking-[-0.01em]">
                  All customers
                </h2>
              </div>

              <p className="mt-1.5 text-xs leading-5 text-black/40 sm:text-sm">
                Customer accounts and their latest account
                information.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/30">
                Accounts
              </span>

              <span className="flex h-8 min-w-8 items-center justify-center rounded-full bg-black px-2.5 text-xs font-semibold text-white">
                {totalCustomers}
              </span>
            </div>
          </div>

          {customers.length === 0 ? (
            <div className="flex min-h-[320px] items-center justify-center px-6 text-center">
              <div className="max-w-sm">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-black/10 bg-[#f7f7f5]">
                  <span className="text-sm font-semibold text-black/40">
                    —
                  </span>
                </div>

                <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                  No customers
                </p>

                <h3 className="mt-3 text-xl font-semibold tracking-[-0.02em]">
                  Nothing here yet.
                </h3>

                <p className="mt-2 text-sm leading-6 text-black/45">
                  Registered customer accounts will appear
                  here.
                </p>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[1080px]">
                  <thead>
                    <tr className="border-b border-black/[0.07] bg-[#fafaf8] text-left text-[10px] font-semibold uppercase tracking-[0.14em] text-black/35">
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
                              order.total_paise ||
                                0,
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
                          className="group border-b border-black/[0.055] transition-colors duration-200 last:border-0 hover:bg-[#fafaf8]"
                        >
                          <td className="px-7 py-5">
                            <div className="flex items-center gap-3.5">
                              {profile.avatar_url ? (
                                <img
                                  src={
                                    profile.avatar_url
                                  }
                                  alt=""
                                  className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-black/10"
                                />
                              ) : (
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black text-xs font-semibold text-white">
                                  {(
                                    profile.full_name ||
                                    "C"
                                  )
                                    .charAt(0)
                                    .toUpperCase()}
                                </div>
                              )}

                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold tracking-[-0.01em]">
                                  {profile.full_name ||
                                    "Customer"}
                                </p>

                                <p className="mt-1 max-w-[180px] truncate font-mono text-[10px] text-black/30">
                                  {profile.id}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-medium">
                              {profile.phone ||
                                "No phone"}
                            </p>

                            {defaultAddress && (
                              <p className="mt-1 text-xs text-black/35">
                                {
                                  defaultAddress.city
                                }
                                {defaultAddress.state
                                  ? `, ${defaultAddress.state}`
                                  : ""}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-semibold">
                              {orders.length}
                            </p>

                            <div className="mt-1 flex items-center gap-1.5">
                              <span className="h-1.5 w-1.5 rounded-full bg-green-500" />

                              <p className="text-[11px] text-black/40">
                                {paidOrders.length} paid
                              </p>
                            </div>
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-semibold tracking-[-0.01em]">
                              {formatPrice(
                                totalSpentPaise,
                              )}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-semibold tracking-[-0.01em]">
                              {formatPrice(
                                seashellUsedPaise,
                              )}
                            </p>
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm font-semibold">
                              {coupons.length}
                            </p>

                            {coupons.length > 0 && (
                              <p className="mt-1 text-[11px] text-black/40">
                                -
                                {formatPrice(
                                  couponDiscountPaise,
                                )}
                              </p>
                            )}
                          </td>

                          <td className="px-5 py-5">
                            <p className="text-sm text-black/70">
                              {formatDate(
                                profile.created_at,
                              )}
                            </p>

                            {referral && (
                              <p className="mt-1 max-w-[140px] truncate text-[10px] font-medium uppercase tracking-[0.08em] text-black/30">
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

              {/* Mobile / Tablet */}
              <div className="divide-y divide-black/[0.07] lg:hidden">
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
                      className="p-5 transition-colors duration-200 hover:bg-[#fafaf8] sm:p-7"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-start gap-3.5">
                          {profile.avatar_url ? (
                            <img
                              src={
                                profile.avatar_url
                              }
                              alt=""
                              className="h-12 w-12 shrink-0 rounded-full object-cover ring-1 ring-black/10"
                            />
                          ) : (
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
                              {(
                                profile.full_name ||
                                "C"
                              )
                                .charAt(0)
                                .toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold tracking-[-0.01em]">
                              {profile.full_name ||
                                "Customer"}
                            </p>

                            <p className="mt-1 text-xs text-black/40">
                              {profile.phone ||
                                "No phone"}
                            </p>

                            <p className="mt-1 text-[11px] text-black/30">
                              Joined{" "}
                              {formatDate(
                                profile.created_at,
                              )}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 rounded-full bg-black/[0.05] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-black/40">
                          Customer
                        </span>
                      </div>

                      <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[18px] border border-black/[0.07] bg-black/[0.07]">
                        <div className="bg-[#fafaf8] p-4">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/35">
                            Orders
                          </p>

                          <p className="mt-2 text-lg font-semibold tracking-[-0.02em]">
                            {orders.length}
                          </p>

                          <p className="mt-1 text-[10px] text-black/35">
                            {paidOrders.length} paid
                          </p>
                        </div>

                        <div className="bg-[#fafaf8] p-4">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/35">
                            Spent
                          </p>

                          <p className="mt-2 text-lg font-semibold tracking-[-0.02em]">
                            {formatPrice(
                              totalSpentPaise,
                            )}
                          </p>
                        </div>

                        <div className="bg-[#fafaf8] p-4">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/35">
                            C-Shells used
                          </p>

                          <p className="mt-2 text-lg font-semibold tracking-[-0.02em]">
                            {formatPrice(
                              seashellUsedPaise,
                            )}
                          </p>
                        </div>

                        <div className="bg-[#fafaf8] p-4">
                          <p className="text-[9px] font-semibold uppercase tracking-[0.15em] text-black/35">
                            Coupons
                          </p>

                          <p className="mt-2 text-lg font-semibold tracking-[-0.02em]">
                            {coupons.length}
                          </p>

                          {coupons.length > 0 && (
                            <p className="mt-1 text-[10px] text-black/35">
                              Discount{" "}
                              {formatPrice(
                                couponDiscountPaise,
                              )}
                            </p>
                          )}
                        </div>
                      </div>

                      {defaultAddress && (
                        <div className="mt-4 rounded-[18px] border border-black/[0.08] p-4 sm:p-5">
                          <div className="flex items-center justify-between gap-4">
                            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-black/35">
                              Default address
                            </p>

                            <span className="text-[10px] text-black/25">
                              Delivery
                            </span>
                          </div>

                          <p className="mt-3 text-sm font-semibold">
                            {
                              defaultAddress.full_name
                            }
                          </p>

                          <p className="mt-1 text-sm leading-6 text-black/55">
                            {
                              defaultAddress.address_line_1
                            }
                            {defaultAddress.address_line_2
                              ? `, ${defaultAddress.address_line_2}`
                              : ""}
                          </p>

                          <p className="mt-1 text-sm leading-6 text-black/55">
                            {
                              defaultAddress.city
                            }
                            ,{" "}
                            {
                              defaultAddress.state
                            }{" "}
                            {
                              defaultAddress.postal_code
                            }
                          </p>

                          <p className="mt-1 text-xs text-black/40">
                            {
                              defaultAddress.country
                            }
                          </p>
                        </div>
                      )}

                      {referral && (
                        <div className="mt-4 flex flex-col gap-3 rounded-[18px] bg-black p-4 text-white sm:flex-row sm:items-center sm:justify-between sm:p-5">
                          <div>
                            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">
                              Referral
                            </p>

                            <p className="mt-2 text-sm font-semibold tracking-wide">
                              {
                                referral.referral_code
                              }
                            </p>
                          </div>

                          <div className="sm:text-right">
                            <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-white/45">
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
            </>
          )}
        </section>
      </div>
    </main>
  );
}