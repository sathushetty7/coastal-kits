import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type OrderItem = {
  id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  variant_name: string | null;
  sku: string | null;
  quantity: number;
  unit_price_paise: number;
  total_price_paise: number;
  product_snapshot: Record<string, unknown> | null;
};

type Order = {
  id: string;
  order_number: string;
  status: string;
  payment_status: string;
  fulfillment_status: string;
  subtotal_paise: number;
  discount_paise: number;
  shipping_paise: number;
  tax_paise: number;
  total_paise: number;
  currency: string;
  seashell_discount_paise: number;
  created_at: string;
  order_items: OrderItem[];
};

export default async function OrdersPage() {
  const supabase = await createClient();

  /*
   * =========================================================
   * AUTHENTICATION
   * =========================================================
   */

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/account/login");
  }

  /*
   * =========================================================
   * LOAD ORDERS
   * =========================================================
   *
   * IMPORTANT:
   *
   * The user_id filter ensures customers only see their
   * own orders.
   */

  const {
    data: orders,
    error,
  } = await supabase
    .from("orders")
    .select(`
      id,
      order_number,
      status,
      payment_status,
      fulfillment_status,
      subtotal_paise,
      discount_paise,
      shipping_paise,
      tax_paise,
      total_paise,
      currency,
      seashell_discount_paise,
      created_at,
      order_items (
        id,
        product_id,
        variant_id,
        product_name,
        variant_name,
        sku,
        quantity,
        unit_price_paise,
        total_price_paise,
        product_snapshot
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error("ACCOUNT ORDERS ERROR:", error);

    throw new Error("Unable to load your orders.");
  }

  const safeOrders = (orders ?? []) as Order[];

  /*
   * =========================================================
   * HELPERS
   * =========================================================
   */

  function formatPrice(paise: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(paise ?? 0) / 100);
  }

  function formatDate(date: string) {
    return new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(date));
  }

  function getStatusLabel(status: string) {
    switch (status?.toLowerCase()) {
      case "confirmed":
        return "Confirmed";

      case "pending":
        return "Pending";

      case "cancelled":
        return "Cancelled";

      case "completed":
        return "Completed";

      case "failed":
        return "Failed";

      case "processing":
        return "Processing";

      default:
        return status || "Pending";
    }
  }

  function getFulfillmentLabel(status: string) {
    switch (status?.toLowerCase()) {
      case "unfulfilled":
        return "Not shipped";

      case "processing":
        return "Processing";

      case "packed":
        return "Packed";

      case "shipped":
        return "Shipped";

      case "received":
        return "Received";

      case "delivered":
        return "Delivered";

      case "returned":
        return "Returned";

      case "cancelled":
        return "Cancelled";

      default:
        return status || "Not shipped";
    }
  }

  function getStatusClass(status: string) {
    switch (status?.toLowerCase()) {
      case "confirmed":
      case "completed":
      case "delivered":
        return "bg-black text-white";

      case "cancelled":
      case "failed":
        return "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200/70";

      default:
        return "bg-black/[0.045] text-black/60 ring-1 ring-inset ring-black/[0.08]";
    }
  }

  function getFulfillmentClass(status: string) {
    switch (status?.toLowerCase()) {
      case "received":
      case "delivered":
        return "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200/70";

      case "shipped":
        return "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200/70";

      case "cancelled":
      case "returned":
        return "bg-red-50 text-red-700 ring-1 ring-inset ring-red-200/70";

      case "packed":
      case "processing":
        return "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200/70";

      default:
        return "bg-black/[0.045] text-black/55 ring-1 ring-inset ring-black/[0.08]";
    }
  }

  function getItemImage(item: OrderItem) {
    const snapshot = item.product_snapshot;

    if (!snapshot) {
      return null;
    }

    const possibleKeys = [
      "image_url",
      "imageUrl",
      "image",
      "thumbnail",
      "thumbnail_url",
    ];

    for (const key of possibleKeys) {
      const value = snapshot[key];

      if (
        typeof value === "string" &&
        value.length > 0
      ) {
        return value;
      }
    }

    return null;
  }

  /*
   * =========================================================
   * PAGE
   * =========================================================
   */

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1240px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
        {/* PAGE HEADER */}

        <header className="border-b border-black/[0.09] pb-8 sm:pb-10">
          <Link
            href="/account"
            className="group inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.16em] text-black/45 transition-colors duration-200 hover:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-1"
            >
              ←
            </span>
            My Account
          </Link>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/35">
                Coastal Kits
              </p>

              <h1 className="mt-3 text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                My Orders
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-6 text-black/50 sm:text-[15px]">
                A complete record of your Coastal Kits
                purchases, deliveries and order history.
              </p>
            </div>

            {safeOrders.length > 0 && (
              <div className="hidden border-l border-black/[0.09] pl-8 lg:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/35">
                  Total orders
                </p>

                <p className="mt-2 text-4xl font-semibold tracking-[-0.04em]">
                  {safeOrders.length}
                </p>
              </div>
            )}
          </div>
        </header>

        {safeOrders.length === 0 ? (
          /*
           * =================================================
           * EMPTY ORDERS
           * =================================================
           */

          <section className="relative flex min-h-[55vh] items-center justify-center overflow-hidden py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.035]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.04]"
            />

            <div className="relative z-10 max-w-md text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/[0.09] bg-white shadow-[0_12px_35px_rgba(0,0,0,0.04)]">
                <span className="text-lg font-semibold tracking-[-0.04em]">
                  CK
                </span>
              </div>

              <p className="mt-8 text-[10px] font-bold uppercase tracking-[0.3em] text-black/35">
                No orders yet
              </p>

              <h2 className="mt-4 text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                Your next story starts here.
              </h2>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-black/45">
                Once you place your first Coastal Kits
                order, your complete purchase history will
                appear here.
              </p>

              <Link
                href="/shop"
                className="group mt-8 inline-flex items-center gap-3 rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_12px_28px_rgba(0,0,0,0.14)]"
              >
                Start Shopping
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </section>
        ) : (
          /*
           * =================================================
           * ORDERS
           * =================================================
           */

          <section className="pt-10 sm:pt-12">
            <div className="mb-7 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-black/35">
                  Order History
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                  {safeOrders.length}{" "}
                  {safeOrders.length === 1
                    ? "order"
                    : "orders"}
                </h2>
              </div>

              <p className="text-xs text-black/35">
                Most recent purchases shown first
              </p>
            </div>

            <div className="space-y-6">
              {safeOrders.map((order) => {
                const itemCount =
                  order.order_items.reduce(
                    (total, item) =>
                      total +
                      Number(item.quantity ?? 0),
                    0,
                  );

                return (
                  <article
                    key={order.id}
                    className="group overflow-hidden border border-black/[0.09] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.025)] transition-shadow duration-300 hover:shadow-[0_16px_45px_rgba(0,0,0,0.07)]"
                  >
                    {/* ORDER HEADER */}

                    <div className="border-b border-black/[0.08] px-5 py-6 sm:px-7 sm:py-7 lg:px-8">
                      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-black/35">
                              Order
                            </p>

                            <span
                              aria-hidden="true"
                              className="hidden h-1 w-1 rounded-full bg-black/20 sm:block"
                            />

                            <p className="text-xs text-black/40">
                              {formatDate(
                                order.created_at,
                              )}
                            </p>
                          </div>

                          <h3 className="mt-2 break-all text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
                            {order.order_number}
                          </h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] ${getStatusClass(
                              order.status,
                            )}`}
                          >
                            {getStatusLabel(
                              order.status,
                            )}
                          </span>

                          <span
                            className={`rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em] ${getFulfillmentClass(
                              order.fulfillment_status,
                            )}`}
                          >
                            {getFulfillmentLabel(
                              order.fulfillment_status,
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* ITEMS */}

                    <div className="divide-y divide-black/[0.08]">
                      {order.order_items.map(
                        (item) => {
                          const imageUrl =
                            getItemImage(item);

                          return (
                            <div
                              key={item.id}
                              className="flex gap-4 px-5 py-5 sm:gap-6 sm:px-7 sm:py-6 lg:px-8"
                            >
                              {/* IMAGE */}

                              <div className="h-28 w-[88px] shrink-0 overflow-hidden bg-[#f0f0ed] sm:h-32 sm:w-[104px]">
                                {imageUrl ? (
                                  <img
                                    src={imageUrl}
                                    alt={
                                      item.product_name
                                    }
                                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                                  />
                                ) : (
                                  <div className="flex h-full items-center justify-center">
                                    <span className="px-2 text-center text-[8px] font-bold uppercase tracking-[0.18em] text-black/20">
                                      Coastal
                                      <br />
                                      Kits
                                    </span>
                                  </div>
                                )}
                              </div>

                              {/* DETAILS */}

                              <div className="min-w-0 flex-1">
                                <div className="flex h-full flex-col justify-between gap-5">
                                  <div className="flex items-start justify-between gap-4">
                                    <div className="min-w-0">
                                      <p className="truncate text-sm font-semibold tracking-[-0.01em] sm:text-base">
                                        {
                                          item.product_name
                                        }
                                      </p>

                                      {item.variant_name && (
                                        <p className="mt-1.5 text-xs text-black/45 sm:text-sm">
                                          {
                                            item.variant_name
                                          }
                                        </p>
                                      )}

                                      {item.sku && (
                                        <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.12em] text-black/30">
                                          SKU{" "}
                                          {item.sku}
                                        </p>
                                      )}
                                    </div>

                                    <p className="shrink-0 text-sm font-semibold tracking-[-0.01em] sm:text-base">
                                      {formatPrice(
                                        Number(
                                          item.total_price_paise ??
                                            0,
                                        ),
                                      )}
                                    </p>
                                  </div>

                                  <div className="flex items-center justify-between gap-4">
                                    <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-black/35">
                                      Qty{" "}
                                      {item.quantity}
                                    </p>

                                    <p className="text-[11px] text-black/30">
                                      {formatPrice(
                                        Number(
                                          item.unit_price_paise ??
                                            0,
                                        ),
                                      )}{" "}
                                      each
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          );
                        },
                      )}
                    </div>

                    {/* ORDER FOOTER */}

                    <div className="border-t border-black/[0.08] bg-[#fafaf8] px-5 py-6 sm:px-7 sm:py-7 lg:px-8">
                      <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">
                        {/* SUMMARY */}

                        <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                              Items
                            </p>

                            <p className="mt-1.5 text-sm font-semibold">
                              {itemCount}
                            </p>
                          </div>

                          {Number(
                            order.discount_paise ?? 0,
                          ) > 0 && (
                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                                Discount
                              </p>

                              <p className="mt-1.5 text-sm font-semibold">
                                −
                                {formatPrice(
                                  Number(
                                    order.discount_paise,
                                  ),
                                )}
                              </p>
                            </div>
                          )}

                          {Number(
                            order.seashell_discount_paise ??
                              0,
                          ) > 0 && (
                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                                C-Shells
                              </p>

                              <p className="mt-1.5 text-sm font-semibold">
                                −
                                {formatPrice(
                                  Number(
                                    order.seashell_discount_paise,
                                  ),
                                )}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* TOTAL + CTA */}

                        <div className="flex flex-col gap-5 border-t border-black/[0.08] pt-5 sm:flex-row sm:items-center sm:justify-between lg:min-w-[360px] lg:border-0 lg:pt-0">
                          <div>
                            <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                              Order Total
                            </p>

                            <p className="mt-1 text-2xl font-semibold tracking-[-0.035em]">
                              {formatPrice(
                                Number(
                                  order.total_paise ??
                                    0,
                                ),
                              )}
                            </p>
                          </div>

                          <Link
                            href={`/account/orders/${order.id}`}
                            className="group inline-flex items-center justify-center gap-3 rounded-full bg-black px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)]"
                          >
                            View Order
                            <span
                              aria-hidden="true"
                              className="transition-transform duration-200 group-hover:translate-x-1"
                            >
                              →
                            </span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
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