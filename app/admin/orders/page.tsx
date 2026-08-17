import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

type Order = {
  id: string;
  order_number: string;
  user_id: string | null;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  total_paise: number;
  currency: string;
  shipping_address: {
    full_name?: string;
    phone?: string;
    city?: string;
    state?: string;
    country?: string;
  } | null;
  created_at: string;
};

function formatPrice(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
}

function getPaymentBadge(status: string) {
  switch (status) {
    case "paid":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "failed":
      return "border-red-200 bg-red-50 text-red-700";

    case "refunded":
      return "border-amber-200 bg-amber-50 text-amber-700";

    default:
      return "border-black/10 bg-black/[0.03] text-black/55";
  }
}

function getFulfillmentBadge(status: string) {
  switch (status) {
    case "fulfilled":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";

    case "shipped":
      return "border-blue-200 bg-blue-50 text-blue-700";

    case "processing":
      return "border-amber-200 bg-amber-50 text-amber-700";

    case "cancelled":
      return "border-red-200 bg-red-50 text-red-700";

    default:
      return "border-black/10 bg-black/[0.03] text-black/55";
  }
}

function formatStatus(status: string) {
  return status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default async function AdminOrdersPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  /*
   * For now, this page requires a logged-in user.
   *
   * We'll add proper admin-role protection next.
   */
  if (!user) {
    return (
      <>
        <main className="orders-page min-h-screen bg-[#f5f5f2] text-black">
          <div className="mx-auto flex min-h-screen max-w-[600px] items-center justify-center px-5 py-10 sm:px-6">
            <div className="orders-card w-full rounded-[28px] border border-black/[0.06] bg-white p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:p-12">
              <div className="orders-icon mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.04]">
                <span className="text-sm font-semibold">
                  CK
                </span>
              </div>

              <p className="orders-eyebrow mt-6 text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
                Coastal Kits
              </p>

              <h1 className="orders-heading mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                Login required
              </h1>

              <p className="orders-description mx-auto mt-4 max-w-sm text-sm leading-6 text-black/45">
                Please log in to access the orders dashboard.
              </p>

              <Link
                href="/login"
                className="orders-primary-button mt-8 inline-flex h-11 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                Login
              </Link>
            </div>
          </div>
        </main>

        <OceanOrdersStyles />
      </>
    );
  }

  /*
   * Load orders.
   */
  const { data: orders, error } = await supabase
    .from("orders")
    .select(
      `
        id,
        order_number,
        user_id,
        status,
        payment_status,
        fulfillment_status,
        total_paise,
        currency,
        shipping_address,
        created_at
      `,
    )
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error("ADMIN ORDERS ERROR:", error);

    return (
      <>
        <main className="orders-page min-h-screen bg-[#f5f5f2] text-black">
          <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
            <div className="orders-error rounded-[22px] border border-red-200 bg-red-50 p-6 sm:p-7">
              <div className="flex items-start gap-3">
                <div className="orders-error-icon flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-700">
                  !
                </div>

                <div>
                  <h1 className="orders-error-title text-[15px] font-semibold text-red-800">
                    Unable to load orders
                  </h1>

                  <p className="orders-error-text mt-1.5 text-[13px] leading-5 text-red-700/80">
                    Something went wrong while loading the orders dashboard.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </main>

        <OceanOrdersStyles />
      </>
    );
  }

  const orderList = (orders ?? []) as Order[];

  const totalOrders = orderList.length;

  const paidOrders = orderList.filter(
    (order) => order.payment_status === "paid",
  ).length;

  const pendingOrders = orderList.filter(
    (order) => order.payment_status === "pending",
  ).length;

  const revenuePaise = orderList
    .filter(
      (order) => order.payment_status === "paid",
    )
    .reduce(
      (total, order) =>
        total + Number(order.total_paise || 0),
      0,
    );

  return (
    <>
      <main className="orders-page min-h-screen bg-[#f5f5f2] text-black">
        <div className="orders-page-container mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

          {/* =================================================
              HEADER
          ================================================= */}

          <header className="orders-main-header border-b border-black/[0.08] bg-transparent pb-7 sm:pb-8">

            <div className="orders-header-content flex flex-col gap-7 bg-transparent lg:flex-row lg:items-end lg:justify-between">

              <div className="orders-heading-content bg-transparent">
                <div className="flex items-center gap-2.5 bg-transparent">
                  <span className="orders-heading-dot h-1.5 w-1.5 rounded-full bg-black" />

                  <p className="orders-eyebrow text-[10px] font-semibold uppercase tracking-[0.24em] text-black/40">
                    Coastal Kits Admin
                  </p>
                </div>

                <h1
                  className="orders-main-heading mt-3 bg-transparent text-[38px] font-semibold tracking-[-0.045em] sm:text-[48px] lg:text-[54px]"
                  style={{
                    backgroundColor: "transparent",
                    backgroundImage: "none",
                    boxShadow: "none",
                  }}
                >
                  Orders
                </h1>

                <p className="orders-description mt-2 max-w-xl text-[13px] leading-5 text-black/45 sm:text-sm">
                  Manage customer orders, payments and fulfillment from one place.
                </p>
              </div>

              <Link
                href="/"
                className="orders-store-link group inline-flex h-11 w-fit items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-5 text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-black/30 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
              >
                Back to Store

                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </Link>

            </div>
          </header>

          {/* =================================================
              STATS
          ================================================= */}

          <section
            aria-label="Order statistics"
            className="mt-6 grid gap-3 bg-transparent sm:grid-cols-2 lg:grid-cols-4"
          >

            {/* Total orders */}

            <div className="orders-stat-card group rounded-[20px] border border-black/[0.06] bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="orders-stat-label text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35">
                  Total orders
                </p>

                <span className="orders-stat-number flex h-7 w-7 items-center justify-center rounded-full bg-black/[0.035] text-[10px] font-semibold text-black/40">
                  01
                </span>
              </div>

              <p className="orders-stat-value mt-5 text-[30px] font-semibold tracking-[-0.04em]">
                {totalOrders}
              </p>

              <p className="orders-stat-description mt-1 text-[11px] text-black/35">
                All orders received
              </p>
            </div>

            {/* Paid orders */}

            <div className="orders-stat-card group rounded-[20px] border border-black/[0.06] bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="orders-stat-label text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35">
                  Paid orders
                </p>

                <span className="orders-paid-icon flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                </span>
              </div>

              <p className="orders-stat-value mt-5 text-[30px] font-semibold tracking-[-0.04em]">
                {paidOrders}
              </p>

              <p className="orders-stat-description mt-1 text-[11px] text-black/35">
                Successfully paid
              </p>
            </div>

            {/* Pending payment */}

            <div className="orders-stat-card group rounded-[20px] border border-black/[0.06] bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="orders-stat-label text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35">
                  Pending payment
                </p>

                <span className="orders-pending-icon flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-current" />
                </span>
              </div>

              <p className="orders-stat-value mt-5 text-[30px] font-semibold tracking-[-0.04em]">
                {pendingOrders}
              </p>

              <p className="orders-stat-description mt-1 text-[11px] text-black/35">
                Awaiting payment
              </p>
            </div>

            {/* Revenue */}

            <div className="orders-revenue-card group rounded-[20px] border border-black/[0.08] bg-black p-5 text-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(0,0,0,0.12)] sm:p-6">
              <div className="flex items-start justify-between gap-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                  Revenue
                </p>

                <span className="orders-revenue-icon flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[10px] text-white/60">
                  ₹
                </span>
              </div>

              <p className="orders-revenue-value mt-5 text-[27px] font-semibold tracking-[-0.04em] sm:text-[30px]">
                {formatPrice(revenuePaise)}
              </p>

              <p className="orders-revenue-description mt-1 text-[11px] text-white/40">
                From paid orders
              </p>
            </div>

          </section>

          {/* =================================================
              ORDERS
          ================================================= */}

          <section className="orders-table-card mt-6 overflow-hidden rounded-[22px] border border-black/[0.06] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.025)]">

            {/* Section header */}

            <div className="orders-section-header flex flex-col gap-4 border-b border-black/[0.07] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">

              <div className="bg-transparent">
                <div className="flex items-center gap-2.5 bg-transparent">
                  <p className="orders-eyebrow text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                    Commerce
                  </p>

                  <span className="orders-section-dot h-1 w-1 rounded-full bg-black/20" />

                  <p className="orders-muted text-[10px] font-medium uppercase tracking-[0.12em] text-black/25">
                    Latest first
                  </p>
                </div>

                <h2 className="orders-section-heading mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">
                  All orders
                </h2>

                <p className="orders-muted mt-1 text-[12px] text-black/40">
                  Your most recent customer activity.
                </p>
              </div>

              <span className="orders-count-badge inline-flex w-fit items-center gap-2 rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
                {totalOrders}{" "}
                {totalOrders === 1
                  ? "Order"
                  : "Orders"}
              </span>

            </div>

            {orderList.length === 0 ? (
              /* =================================================
                 EMPTY STATE
              ================================================= */

              <div className="flex min-h-[340px] items-center justify-center px-6 py-12 text-center">
                <div className="max-w-sm">

                  <div className="orders-icon mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.035]">
                    <span className="text-sm font-semibold text-black/35">
                      —
                    </span>
                  </div>

                  <p className="orders-eyebrow mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                    No orders
                  </p>

                  <h3 className="orders-section-heading mt-2 text-xl font-semibold tracking-[-0.025em]">
                    Nothing here yet.
                  </h3>

                  <p className="orders-description mt-2 text-[13px] leading-5 text-black/40">
                    Customer orders will appear here after checkout.
                  </p>

                </div>
              </div>
            ) : (
              <>
                {/* =================================================
                    DESKTOP TABLE
                ================================================= */}

                <div className="hidden overflow-x-auto lg:block">
                  <table className="orders-table w-full border-collapse">
                    <thead>
                      <tr className="orders-table-head border-b border-black/[0.07] bg-[#fafaf8] text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-black/35">
                        <th className="px-7 py-4 font-semibold">
                          Order
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Customer
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Date
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Payment
                        </th>

                        <th className="px-5 py-4 font-semibold">
                          Fulfillment
                        </th>

                        <th className="px-5 py-4 text-right font-semibold">
                          Total
                        </th>

                        <th className="w-[90px] px-7 py-4" />
                      </tr>
                    </thead>

                    <tbody>
                      {orderList.map((order) => {
                        const address =
                          order.shipping_address;

                        return (
                          <tr
                            key={order.id}
                            className="orders-table-row group border-b border-black/[0.055] transition-colors duration-200 last:border-0 hover:bg-black/[0.012]"
                          >
                            {/* Order */}

                            <td className="px-7 py-5">
                              <Link
                                href={`/admin/orders/${order.id}`}
                                className="block rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                              >
                                <p className="orders-order-number text-[13px] font-semibold tracking-[-0.01em]">
                                  {order.order_number}
                                </p>

                                <p className="orders-id mt-1 max-w-[170px] truncate text-[10px] font-medium text-black/30">
                                  {order.id}
                                </p>
                              </Link>
                            </td>

                            {/* Customer */}

                            <td className="px-5 py-5">
                              <p className="orders-customer-name max-w-[180px] truncate text-[13px] font-medium">
                                {address?.full_name ||
                                  "Customer"}
                              </p>

                              <p className="orders-muted mt-1 text-[11px] text-black/40">
                                {address?.phone ||
                                  "—"}
                              </p>

                              {address?.city && (
                                <p className="orders-muted mt-1 text-[11px] text-black/35">
                                  {address.city}
                                  {address.state
                                    ? `, ${address.state}`
                                    : ""}
                                </p>
                              )}
                            </td>

                            {/* Date */}

                            <td className="px-5 py-5">
                              <p className="orders-muted whitespace-nowrap text-[12px] text-black/60">
                                {formatDate(
                                  order.created_at,
                                )}
                              </p>
                            </td>

                            {/* Payment */}

                            <td className="px-5 py-5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold capitalize ${getPaymentBadge(
                                  order.payment_status,
                                )}`}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />

                                {formatStatus(
                                  order.payment_status,
                                )}
                              </span>
                            </td>

                            {/* Fulfillment */}

                            <td className="px-5 py-5">
                              <span
                                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold capitalize ${getFulfillmentBadge(
                                  order.fulfillment_status,
                                )}`}
                              >
                                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />

                                {formatStatus(
                                  order.fulfillment_status,
                                )}
                              </span>
                            </td>

                            {/* Total */}

                            <td className="px-5 py-5 text-right">
                              <p className="orders-total whitespace-nowrap text-[13px] font-semibold tracking-[-0.01em]">
                                {formatPrice(
                                  order.total_paise,
                                )}
                              </p>
                            </td>

                            {/* Action */}

                            <td className="px-7 py-5 text-right">
                              <Link
                                href={`/admin/orders/${order.id}`}
                                className="orders-view-button inline-flex h-8 items-center justify-center rounded-full border border-black/10 px-3.5 text-[10px] font-semibold transition-all duration-200 hover:border-black hover:bg-black hover:text-white focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                              >
                                View
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* =================================================
                    MOBILE / TABLET CARDS
                ================================================= */}

                <div className="orders-mobile-list divide-y divide-black/[0.07] lg:hidden">
                  {orderList.map((order) => {
                    const address =
                      order.shipping_address;

                    return (
                      <article
                        key={order.id}
                        className="orders-mobile-card group p-5 transition-colors duration-200 hover:bg-black/[0.012] sm:p-7"
                      >

                        {/* Top row */}

                        <div className="flex items-start justify-between gap-5">

                          <div className="min-w-0">
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="rounded-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                            >
                              <p className="orders-order-number truncate text-[14px] font-semibold tracking-[-0.01em]">
                                {order.order_number}
                              </p>
                            </Link>

                            <p className="orders-muted mt-1.5 text-[11px] text-black/35">
                              {formatDate(
                                order.created_at,
                              )}
                            </p>
                          </div>

                          <p className="orders-total shrink-0 text-[15px] font-semibold tracking-[-0.02em]">
                            {formatPrice(
                              order.total_paise,
                            )}
                          </p>

                        </div>

                        {/* Customer */}

                        <div className="orders-mobile-customer mt-5 rounded-[14px] bg-[#f7f7f4] p-4">

                          <p className="orders-eyebrow text-[10px] font-semibold uppercase tracking-[0.15em] text-black/30">
                            Customer
                          </p>

                          <p className="orders-customer-name mt-2 text-[13px] font-semibold">
                            {address?.full_name ||
                              "Customer"}
                          </p>

                          <div className="orders-muted mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-black/40">
                            <span>
                              {address?.phone ||
                                "—"}
                            </span>

                            {address?.city && (
                              <span>
                                {address.city}
                                {address.state
                                  ? `, ${address.state}`
                                  : ""}
                              </span>
                            )}
                          </div>

                        </div>

                        {/* Status */}

                        <div className="mt-4 flex flex-wrap gap-2">

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold capitalize ${getPaymentBadge(
                              order.payment_status,
                            )}`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />

                            Payment:{" "}
                            {formatStatus(
                              order.payment_status,
                            )}
                          </span>

                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-[10px] font-semibold capitalize ${getFulfillmentBadge(
                              order.fulfillment_status,
                            )}`}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />

                            {formatStatus(
                              order.fulfillment_status,
                            )}
                          </span>

                        </div>

                        {/* Action */}

                        <Link
                          href={`/admin/orders/${order.id}`}
                          className="orders-mobile-view-button mt-5 flex h-11 items-center justify-center rounded-full bg-black text-[12px] font-semibold text-white transition-all duration-200 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                        >
                          View Order

                          <span
                            aria-hidden="true"
                            className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5"
                          >
                            →
                          </span>
                        </Link>

                      </article>
                    );
                  })}
                </div>
              </>
            )}

          </section>

        </div>
      </main>

      <OceanOrdersStyles />
    </>
  );
}

function OceanOrdersStyles() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          /*
           * ============================================================
           * COASTAL KITS — OCEAN MODE
           * ============================================================
           *
           * Normal mode remains unchanged.
           * Everything below activates only under .ocean-mode.
           */

          .ocean-mode .orders-page {
            background:
              radial-gradient(
                circle at 50% -15%,
                rgba(35, 211, 232, 0.075),
                transparent 42%
              ),
              linear-gradient(
                180deg,
                #061c25 0%,
                #062630 48%,
                #061a22 100%
              ) !important;

            color: #ecfeff !important;
          }

          .ocean-mode .orders-page-container {
            background: transparent !important;
          }

          /*
           * ============================================================
           * CRITICAL HEADING FIX
           * ============================================================
           *
           * The Orders heading must NOT have a dark rectangular box.
           * Header + heading containers are completely transparent.
           */

          .ocean-mode .orders-main-header,
          .ocean-mode .orders-header-content,
          .ocean-mode .orders-heading-content,
          .ocean-mode .orders-main-heading,
          .ocean-mode .orders-main-heading::before,
          .ocean-mode .orders-main-heading::after {
            background: transparent !important;
            background-color: transparent !important;
            background-image: none !important;
            box-shadow: none !important;
          }

          .ocean-mode .orders-main-header {
            border-color: rgba(83, 218, 235, 0.14) !important;
          }

          .ocean-mode .orders-main-heading {
            color: #ecfeff !important;
          }

          .ocean-mode .orders-heading-dot {
            background: #53dbea !important;
            box-shadow: 0 0 10px rgba(83, 218, 235, 0.35);
          }

          /*
           * Protect all direct header descendants against any
           * global Ocean Mode header/heading background rule.
           */

          .ocean-mode .orders-main-header > *,
          .ocean-mode .orders-main-header > * > *,
          .ocean-mode .orders-main-header h1,
          .ocean-mode .orders-main-header p {
            background-color: transparent !important;
            background-image: none !important;
          }

          /*
           * ============================================================
           * GENERAL TEXT
           * ============================================================
           */

          .ocean-mode .orders-eyebrow {
            color: rgba(103, 232, 249, 0.56) !important;
          }

          .ocean-mode .orders-description {
            color: rgba(202, 239, 244, 0.58) !important;
          }

          .ocean-mode .orders-muted {
            color: rgba(190, 230, 236, 0.50) !important;
          }

          /*
           * ============================================================
           * STORE BUTTON
           * ============================================================
           */

          .ocean-mode .orders-store-link {
            background:
              rgba(83, 218, 235, 0.055) !important;

            border-color:
              rgba(83, 218, 235, 0.14) !important;

            color:
              rgba(205, 243, 247, 0.82) !important;
          }

          .ocean-mode .orders-store-link:hover {
            background:
              rgba(83, 218, 235, 0.10) !important;

            border-color:
              rgba(103, 232, 249, 0.28) !important;

            color:
              #67e8f9 !important;
          }

          /*
           * ============================================================
           * STAT CARDS
           * ============================================================
           */

          .ocean-mode .orders-stat-card {
            background:
              linear-gradient(
                180deg,
                rgba(9, 47, 58, 0.97) 0%,
                rgba(6, 34, 44, 0.99) 100%
              ) !important;

            border-color:
              rgba(83, 218, 235, 0.13) !important;

            box-shadow:
              0 16px 45px rgba(0, 0, 0, 0.25),
              inset 0 1px 0 rgba(110, 236, 249, 0.035) !important;
          }

          .ocean-mode .orders-stat-card:hover {
            box-shadow:
              0 20px 55px rgba(0, 0, 0, 0.31),
              inset 0 1px 0 rgba(110, 236, 249, 0.045) !important;
          }

          .ocean-mode .orders-stat-label {
            color: rgba(103, 232, 249, 0.48) !important;
          }

          .ocean-mode .orders-stat-number {
            background: rgba(83, 218, 235, 0.07) !important;
            color: rgba(190, 240, 246, 0.52) !important;
          }

          .ocean-mode .orders-stat-value {
            color: #e9fcff !important;
          }

          .ocean-mode .orders-stat-description {
            color: rgba(190, 230, 236, 0.42) !important;
          }

          .ocean-mode .orders-paid-icon {
            background: rgba(45, 212, 191, 0.10) !important;
            color: #5eead4 !important;
          }

          .ocean-mode .orders-pending-icon {
            background: rgba(251, 191, 36, 0.10) !important;
            color: #fbbf24 !important;
          }

          /*
           * Revenue card
           */

          .ocean-mode .orders-revenue-card {
            background:
              linear-gradient(
                135deg,
                #0c5665 0%,
                #073d4c 52%,
                #062e3a 100%
              ) !important;

            border-color:
              rgba(103, 232, 249, 0.18) !important;

            box-shadow:
              0 18px 50px rgba(0, 0, 0, 0.30),
              inset 0 1px 0 rgba(150, 245, 255, 0.08) !important;
          }

          .ocean-mode .orders-revenue-card:hover {
            box-shadow:
              0 23px 60px rgba(0, 0, 0, 0.36),
              inset 0 1px 0 rgba(150, 245, 255, 0.10) !important;
          }

          .ocean-mode .orders-revenue-icon {
            background: rgba(255, 255, 255, 0.09) !important;
            color: rgba(221, 250, 253, 0.72) !important;
          }

          /*
           * ============================================================
           * ORDERS MAIN CARD
           * ============================================================
           */

          .ocean-mode .orders-table-card {
            background:
              linear-gradient(
                180deg,
                rgba(9, 47, 58, 0.97) 0%,
                rgba(6, 34, 44, 0.99) 100%
              ) !important;

            border-color:
              rgba(83, 218, 235, 0.13) !important;

            box-shadow:
              0 18px 55px rgba(0, 0, 0, 0.27),
              inset 0 1px 0 rgba(110, 236, 249, 0.035) !important;
          }

          .ocean-mode .orders-section-header {
            background: transparent !important;
            border-color: rgba(103, 232, 249, 0.10) !important;
          }

          .ocean-mode .orders-section-heading {
            background: transparent !important;
            background-color: transparent !important;
            background-image: none !important;
            color: #e9fcff !important;
            box-shadow: none !important;
          }

          .ocean-mode .orders-section-dot {
            background: rgba(103, 232, 249, 0.30) !important;
          }

          .ocean-mode .orders-count-badge {
            background:
              linear-gradient(
                135deg,
                #69e2ed 0%,
                #36c5d8 48%,
                #1ba8c2 100%
              ) !important;

            color: #04212a !important;

            box-shadow:
              0 8px 22px rgba(0, 202, 225, 0.12),
              inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
          }

          /*
           * ============================================================
           * DESKTOP TABLE
           * ============================================================
           */

          .ocean-mode .orders-table-head {
            background:
              rgba(83, 218, 235, 0.035) !important;

            color:
              rgba(103, 232, 249, 0.44) !important;

            border-color:
              rgba(103, 232, 249, 0.09) !important;
          }

          .ocean-mode .orders-table-row {
            border-color:
              rgba(103, 232, 249, 0.08) !important;
          }

          .ocean-mode .orders-table-row:hover {
            background:
              rgba(83, 218, 235, 0.025) !important;
          }

          .ocean-mode .orders-order-number,
          .ocean-mode .orders-customer-name,
          .ocean-mode .orders-total {
            color: #e9fcff !important;
          }

          .ocean-mode .orders-id {
            color:
              rgba(103, 232, 249, 0.30) !important;
          }

          /*
           * ============================================================
           * VIEW BUTTON
           * ============================================================
           */

          .ocean-mode .orders-view-button {
            border-color:
              rgba(103, 232, 249, 0.16) !important;

            color:
              rgba(205, 243, 247, 0.72) !important;
          }

          .ocean-mode .orders-view-button:hover {
            background:
              linear-gradient(
                135deg,
                #69e2ed 0%,
                #36c5d8 48%,
                #1ba8c2 100%
              ) !important;

            border-color:
              transparent !important;

            color:
              #04212a !important;
          }

          /*
           * ============================================================
           * MOBILE
           * ============================================================
           */

          .ocean-mode .orders-mobile-list {
            border-color:
              rgba(103, 232, 249, 0.09) !important;
          }

          .ocean-mode .orders-mobile-card {
            border-color:
              rgba(103, 232, 249, 0.09) !important;
          }

          .ocean-mode .orders-mobile-card:hover {
            background:
              rgba(83, 218, 235, 0.025) !important;
          }

          .ocean-mode .orders-mobile-customer {
            background:
              rgba(83, 218, 235, 0.055) !important;

            border:
              1px solid rgba(83, 218, 235, 0.08) !important;
          }

          .ocean-mode .orders-mobile-view-button {
            background:
              linear-gradient(
                135deg,
                #69e2ed 0%,
                #36c5d8 48%,
                #1ba8c2 100%
              ) !important;

            color:
              #04212a !important;

            box-shadow:
              0 10px 28px rgba(0, 202, 225, 0.14),
              inset 0 1px 0 rgba(255, 255, 255, 0.25) !important;
          }

          .ocean-mode .orders-mobile-view-button:hover {
            background:
              linear-gradient(
                135deg,
                #78e8f0 0%,
                #42cddd 48%,
                #20aec7 100%
              ) !important;
          }

          /*
           * ============================================================
           * EMPTY STATE
           * ============================================================
           */

          .ocean-mode .orders-icon {
            background:
              rgba(83, 218, 235, 0.07) !important;
          }

          .ocean-mode .orders-icon span {
            color:
              rgba(126, 231, 244, 0.50) !important;
          }

          /*
           * ============================================================
           * ERROR STATE
           * ============================================================
           */

          .ocean-mode .orders-error {
            background:
              rgba(127, 29, 29, 0.15) !important;

            border-color:
              rgba(248, 113, 113, 0.16) !important;
          }

          .ocean-mode .orders-error-icon {
            background:
              rgba(248, 113, 113, 0.12) !important;

            color:
              #fca5a5 !important;
          }

          .ocean-mode .orders-error-title {
            color:
              #fecaca !important;
          }

          .ocean-mode .orders-error-text {
            color:
              rgba(252, 165, 165, 0.65) !important;
          }

          /*
           * ============================================================
           * LOGIN STATE
           * ============================================================
           */

          .ocean-mode .orders-card {
            background:
              linear-gradient(
                180deg,
                rgba(9, 47, 58, 0.97),
                rgba(6, 34, 44, 0.99)
              ) !important;

            border-color:
              rgba(83, 218, 235, 0.13) !important;
          }

          .ocean-mode .orders-primary-button {
            background:
              linear-gradient(
                135deg,
                #69e2ed 0%,
                #36c5d8 48%,
                #1ba8c2 100%
              ) !important;

            color:
              #04212a !important;
          }

          /*
           * ============================================================
           * STATUS BADGES
           * ============================================================
           *
           * Preserve their semantic colors while making their
           * backgrounds slightly translucent for Ocean Mode.
           */

          .ocean-mode .orders-page .border-emerald-200 {
            border-color:
              rgba(45, 212, 191, 0.22) !important;

            background:
              rgba(45, 212, 191, 0.08) !important;

            color:
              #5eead4 !important;
          }

          .ocean-mode .orders-page .border-red-200 {
            border-color:
              rgba(248, 113, 113, 0.20) !important;

            background:
              rgba(248, 113, 113, 0.08) !important;

            color:
              #fca5a5 !important;
          }

          .ocean-mode .orders-page .border-amber-200 {
            border-color:
              rgba(251, 191, 36, 0.20) !important;

            background:
              rgba(251, 191, 36, 0.08) !important;

            color:
              #fbbf24 !important;
          }

          .ocean-mode .orders-page .border-blue-200 {
            border-color:
              rgba(96, 165, 250, 0.20) !important;

            background:
              rgba(96, 165, 250, 0.08) !important;

            color:
              #93c5fd !important;
          }

          /*
           * ============================================================
           * FINAL HEADING PROTECTION
           * ============================================================
           *
           * This is intentionally broad enough to prevent any generic
           * Ocean Mode heading rule from creating the dark box seen
           * previously.
           */

          .ocean-mode .orders-page h1,
          .ocean-mode .orders-page h2,
          .ocean-mode .orders-page h3 {
            background-color: transparent;
            background-image: none;
          }

          .ocean-mode .orders-main-heading,
          .ocean-mode .orders-main-heading::before,
          .ocean-mode .orders-main-heading::after {
            background:
              transparent !important;

            background-color:
              transparent !important;

            background-image:
              none !important;

            box-shadow:
              none !important;
          }

          /*
           * Do not allow the page header itself to become a card.
           */

          .ocean-mode .orders-main-header {
            background:
              transparent !important;

            background-color:
              transparent !important;

            background-image:
              none !important;

            box-shadow:
              none !important;
          }

          /*
           * ============================================================
           * REDUCED MOTION
           * ============================================================
           */

          @media (prefers-reduced-motion: reduce) {
            .ocean-mode .orders-stat-card,
            .ocean-mode .orders-revenue-card,
            .ocean-mode .orders-table-row,
            .ocean-mode .orders-mobile-card,
            .ocean-mode .orders-store-link,
            .ocean-mode .orders-view-button,
            .ocean-mode .orders-mobile-view-button {
              transition-duration: 0.01ms !important;
            }
          }
        `,
      }}
    />
  );
}