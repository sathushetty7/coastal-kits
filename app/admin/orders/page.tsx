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
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto flex min-h-screen max-w-[600px] items-center justify-center px-5 py-10 sm:px-6">
          <div className="w-full rounded-[28px] border border-black/[0.06] bg-white p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.04]">
              <span className="text-sm font-semibold">
                CK
              </span>
            </div>

            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
              Coastal Kits
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Login required
            </h1>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-black/45">
              Please log in to access the orders dashboard.
            </p>

            <Link
              href="/login"
              className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              Login
            </Link>
          </div>
        </div>
      </main>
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
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto max-w-[1320px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          <div className="rounded-[22px] border border-red-200 bg-red-50 p-6 sm:p-7">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-bold text-red-700">
                !
              </div>

              <div>
                <h1 className="text-[15px] font-semibold text-red-800">
                  Unable to load orders
                </h1>

                <p className="mt-1.5 text-[13px] leading-5 text-red-700/80">
                  Something went wrong while loading the orders dashboard.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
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
    <main className="min-h-screen bg-[#f5f5f2] text-black">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="border-b border-black/[0.08] pb-7 sm:pb-8">

          <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">

            <div>
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/40">
                  Coastal Kits Admin
                </p>
              </div>

              <h1 className="mt-3 text-[38px] font-semibold tracking-[-0.045em] sm:text-[48px] lg:text-[54px]">
                Orders
              </h1>

              <p className="mt-2 max-w-xl text-[13px] leading-5 text-black/45 sm:text-sm">
                Manage customer orders, payments and fulfillment from one place.
              </p>
            </div>

            <Link
              href="/"
              className="group inline-flex h-11 w-fit items-center justify-center gap-2 rounded-full border border-black/10 bg-white px-5 text-[13px] font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-black/30 hover:shadow-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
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
          className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >

          {/* Total orders */}

          <div className="group rounded-[20px] border border-black/[0.06] bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35">
                Total orders
              </p>

              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black/[0.035] text-[10px] font-semibold text-black/40">
                01
              </span>
            </div>

            <p className="mt-5 text-[30px] font-semibold tracking-[-0.04em]">
              {totalOrders}
            </p>

            <p className="mt-1 text-[11px] text-black/35">
              All orders received
            </p>
          </div>

          {/* Paid orders */}

          <div className="group rounded-[20px] border border-black/[0.06] bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35">
                Paid orders
              </p>

              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              </span>
            </div>

            <p className="mt-5 text-[30px] font-semibold tracking-[-0.04em]">
              {paidOrders}
            </p>

            <p className="mt-1 text-[11px] text-black/35">
              Successfully paid
            </p>
          </div>

          {/* Pending payment */}

          <div className="group rounded-[20px] border border-black/[0.06] bg-white p-5 shadow-[0_6px_24px_rgba(0,0,0,0.025)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.05)] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35">
                Pending payment
              </p>

              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-amber-50 text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
              </span>
            </div>

            <p className="mt-5 text-[30px] font-semibold tracking-[-0.04em]">
              {pendingOrders}
            </p>

            <p className="mt-1 text-[11px] text-black/35">
              Awaiting payment
            </p>
          </div>

          {/* Revenue */}

          <div className="group rounded-[20px] border border-black/[0.08] bg-black p-5 text-white shadow-[0_10px_30px_rgba(0,0,0,0.08)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_14px_36px_rgba(0,0,0,0.12)] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                Revenue
              </p>

              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-[10px] text-white/60">
                ₹
              </span>
            </div>

            <p className="mt-5 text-[27px] font-semibold tracking-[-0.04em] sm:text-[30px]">
              {formatPrice(revenuePaise)}
            </p>

            <p className="mt-1 text-[11px] text-white/40">
              From paid orders
            </p>
          </div>

        </section>

        {/* =================================================
            ORDERS
        ================================================= */}

        <section className="mt-6 overflow-hidden rounded-[22px] border border-black/[0.06] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.025)]">

          {/* Section header */}

          <div className="flex flex-col gap-4 border-b border-black/[0.07] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">

            <div>
              <div className="flex items-center gap-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                  Commerce
                </p>

                <span className="h-1 w-1 rounded-full bg-black/20" />

                <p className="text-[10px] font-medium uppercase tracking-[0.12em] text-black/25">
                  Latest first
                </p>
              </div>

              <h2 className="mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">
                All orders
              </h2>

              <p className="mt-1 text-[12px] text-black/40">
                Your most recent customer activity.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-white">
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

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.035]">
                  <span className="text-sm font-semibold text-black/35">
                    —
                  </span>
                </div>

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                  No orders
                </p>

                <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
                  Nothing here yet.
                </h3>

                <p className="mt-2 text-[13px] leading-5 text-black/40">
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
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b border-black/[0.07] bg-[#fafaf8] text-left text-[9px] font-semibold uppercase tracking-[0.16em] text-black/35">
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
                          className="group border-b border-black/[0.055] transition-colors duration-200 last:border-0 hover:bg-black/[0.012]"
                        >
                          {/* Order */}

                          <td className="px-7 py-5">
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="block rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                            >
                              <p className="text-[13px] font-semibold tracking-[-0.01em]">
                                {order.order_number}
                              </p>

                              <p className="mt-1 max-w-[170px] truncate text-[10px] font-medium text-black/30">
                                {order.id}
                              </p>
                            </Link>
                          </td>

                          {/* Customer */}

                          <td className="px-5 py-5">
                            <p className="max-w-[180px] truncate text-[13px] font-medium">
                              {address?.full_name ||
                                "Customer"}
                            </p>

                            <p className="mt-1 text-[11px] text-black/40">
                              {address?.phone ||
                                "—"}
                            </p>

                            {address?.city && (
                              <p className="mt-1 text-[11px] text-black/35">
                                {address.city}
                                {address.state
                                  ? `, ${address.state}`
                                  : ""}
                              </p>
                            )}
                          </td>

                          {/* Date */}

                          <td className="px-5 py-5">
                            <p className="whitespace-nowrap text-[12px] text-black/60">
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
                            <p className="whitespace-nowrap text-[13px] font-semibold tracking-[-0.01em]">
                              {formatPrice(
                                order.total_paise,
                              )}
                            </p>
                          </td>

                          {/* Action */}

                          <td className="px-7 py-5 text-right">
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="inline-flex h-8 items-center justify-center rounded-full border border-black/10 px-3.5 text-[10px] font-semibold transition-all duration-200 hover:border-black hover:bg-black hover:text-white focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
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

              <div className="divide-y divide-black/[0.07] lg:hidden">
                {orderList.map((order) => {
                  const address =
                    order.shipping_address;

                  return (
                    <article
                      key={order.id}
                      className="group p-5 transition-colors duration-200 hover:bg-black/[0.012] sm:p-7"
                    >

                      {/* Top row */}

                      <div className="flex items-start justify-between gap-5">

                        <div className="min-w-0">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="rounded-sm focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                          >
                            <p className="truncate text-[14px] font-semibold tracking-[-0.01em]">
                              {order.order_number}
                            </p>
                          </Link>

                          <p className="mt-1.5 text-[11px] text-black/35">
                            {formatDate(
                              order.created_at,
                            )}
                          </p>
                        </div>

                        <p className="shrink-0 text-[15px] font-semibold tracking-[-0.02em]">
                          {formatPrice(
                            order.total_paise,
                          )}
                        </p>

                      </div>

                      {/* Customer */}

                      <div className="mt-5 rounded-[14px] bg-[#f7f7f4] p-4">

                        <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-black/30">
                          Customer
                        </p>

                        <p className="mt-2 text-[13px] font-semibold">
                          {address?.full_name ||
                            "Customer"}
                        </p>

                        <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-black/40">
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
                        className="mt-5 flex h-11 items-center justify-center rounded-full bg-black text-[12px] font-semibold text-white transition-all duration-200 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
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
  );
}