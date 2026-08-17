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
    console.error(
      "ACCOUNT ORDERS ERROR:",
      error,
    );

    throw new Error(
      "Unable to load your orders.",
    );
  }

  const safeOrders =
    (orders ?? []) as Order[];

  /*
   * =========================================================
   * HELPERS
   * =========================================================
   */

  function formatPrice(
    paise: number,
  ) {
    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      },
    ).format(
      Number(paise ?? 0) / 100,
    );
  }

  function formatDate(
    date: string,
  ) {
    return new Intl.DateTimeFormat(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
      },
    ).format(
      new Date(date),
    );
  }

  function getStatusLabel(
    status: string,
  ) {
    switch (
      status?.toLowerCase()
    ) {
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
        return (
          status ||
          "Pending"
        );
    }
  }

  function getFulfillmentLabel(
    status: string,
  ) {
    switch (
      status?.toLowerCase()
    ) {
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
        return (
          status ||
          "Not shipped"
        );
    }
  }

  function getItemImage(
    item: OrderItem,
  ) {
    const snapshot =
      item.product_snapshot;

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

    for (
      const key of possibleKeys
    ) {
      const value =
        snapshot[key];

      if (
        typeof value ===
          "string" &&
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
    <>
      <main className="orders-page min-h-screen">

        {/* =====================================================
            OCEAN BACKGROUND ATMOSPHERE
            Hidden in regular mode.
            ===================================================== */}

        <div
          aria-hidden="true"
          className="orders-ocean-decoration pointer-events-none fixed inset-0 -z-10 overflow-hidden"
        >
          <div className="absolute -left-52 top-[28%] h-[620px] w-[620px] rounded-full border border-[#65d7e2]/[0.035]" />

          <div className="absolute -right-64 top-[12%] h-[760px] w-[760px] rounded-full border border-[#65d7e2]/[0.035]" />

          <div className="absolute right-[8%] top-[58%] h-[380px] w-[380px] rounded-full border border-[#65d7e2]/[0.025]" />
        </div>

        <div className="mx-auto max-w-[1240px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16">

          {/* =================================================
              PAGE HEADER

              IMPORTANT:
              Completely transparent.
              This prevents the unwanted dark rectangular box
              behind the heading.
              ================================================= */}

          <header className="orders-page-header border-b border-black/[0.09] bg-transparent !bg-transparent pb-8 shadow-none sm:pb-10">

            <Link
              href="/account"
              className="group inline-flex items-center gap-2 bg-transparent text-xs font-medium uppercase tracking-[0.16em] text-black/45 transition-colors duration-200 hover:text-black"
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-1"
              >
                ←
              </span>

              My Account
            </Link>

            <div className="mt-10 grid gap-6 bg-transparent lg:grid-cols-[1fr_auto] lg:items-end">

              <div className="bg-transparent">

                <p className="bg-transparent text-[10px] font-bold uppercase tracking-[0.3em] text-black/35">
                  Coastal Kits
                </p>

                <h1 className="orders-heading mt-3 bg-transparent !bg-transparent text-[clamp(2.5rem,5vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                  My Orders
                </h1>

                <p className="mt-5 max-w-xl bg-transparent text-sm leading-6 text-black/50 sm:text-[15px]">
                  A complete record of your Coastal Kits
                  purchases, deliveries and order history.
                </p>

              </div>

              {safeOrders.length > 0 && (
                <div className="orders-total-stat hidden border-l border-black/[0.09] bg-transparent pl-8 lg:block">

                  <p className="bg-transparent text-[10px] font-bold uppercase tracking-[0.24em] text-black/35">
                    Total orders
                  </p>

                  <p className="mt-2 bg-transparent text-4xl font-semibold tracking-[-0.04em]">
                    {safeOrders.length}
                  </p>

                </div>
              )}

            </div>
          </header>

          {safeOrders.length === 0 ? (

            /* =================================================
               EMPTY ORDERS
               ================================================= */

            <section className="orders-empty relative flex min-h-[55vh] items-center justify-center overflow-hidden py-16">

              <div
                aria-hidden="true"
                className="orders-ocean-decoration pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#65d7e2]/[0.035]"
              />

              <div
                aria-hidden="true"
                className="orders-ocean-decoration pointer-events-none absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#65d7e2]/[0.04]"
              />

              <div className="relative z-10 max-w-md text-center">

                <div className="orders-empty-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/[0.09] bg-white shadow-[0_12px_35px_rgba(0,0,0,0.04)]">

                  <span className="bg-transparent text-lg font-semibold tracking-[-0.04em]">
                    CK
                  </span>

                </div>

                <p className="mt-8 bg-transparent text-[10px] font-bold uppercase tracking-[0.3em] text-black/35">
                  No orders yet
                </p>

                <h2 className="orders-heading mt-4 bg-transparent !bg-transparent text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                  Your next story starts here.
                </h2>

                <p className="mx-auto mt-4 max-w-sm bg-transparent text-sm leading-6 text-black/45">
                  Once you place your first Coastal Kits
                  order, your complete purchase history will
                  appear here.
                </p>

                <Link
                  href="/shop"
                  className="orders-primary-button group mt-8 inline-flex items-center gap-3 rounded-full bg-black px-7 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_12px_28px_rgba(0,0,0,0.14)]"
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

            /* =================================================
               ORDERS
               ================================================= */

            <section className="pt-10 sm:pt-12">

              <div className="mb-7 flex flex-col gap-2 bg-transparent sm:flex-row sm:items-end sm:justify-between">

                <div className="bg-transparent">

                  <p className="orders-accent bg-transparent text-[10px] font-bold uppercase tracking-[0.28em] text-black/35">
                    Order History
                  </p>

                  <h2 className="orders-heading mt-2 bg-transparent !bg-transparent text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                    {safeOrders.length}{" "}
                    {safeOrders.length === 1
                      ? "order"
                      : "orders"}
                  </h2>

                </div>

                <p className="orders-muted bg-transparent text-xs text-black/35">
                  Most recent purchases shown first
                </p>

              </div>

              <div className="space-y-6">

                {safeOrders.map(
                  (order) => {

                    const itemCount =
                      order.order_items.reduce(
                        (
                          total,
                          item,
                        ) =>
                          total +
                          Number(
                            item.quantity ??
                              0,
                          ),
                        0,
                      );

                    return (
                      <article
                        key={order.id}
                        className="order-card group overflow-hidden border border-black/[0.09] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.025)] transition-[box-shadow,border-color] duration-300 hover:shadow-[0_16px_45px_rgba(0,0,0,0.07)]"
                      >

                        {/* =================================
                            ORDER HEADER
                            ================================= */}

                        <div className="order-card-header border-b border-black/[0.08] bg-white px-5 py-6 sm:px-7 sm:py-7 lg:px-8">

                          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">

                            <div className="min-w-0 bg-transparent">

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 bg-transparent">

                                <p className="orders-muted bg-transparent text-[10px] font-bold uppercase tracking-[0.24em] text-black/35">
                                  Order
                                </p>

                                <span
                                  aria-hidden="true"
                                  className="hidden h-1 w-1 rounded-full bg-black/20 sm:block"
                                />

                                <p className="orders-muted bg-transparent text-xs text-black/40">
                                  {formatDate(
                                    order.created_at,
                                  )}
                                </p>

                              </div>

                              <h3 className="orders-heading mt-2 bg-transparent !bg-transparent break-all text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
                                {order.order_number}
                              </h3>

                            </div>

                            <div className="flex flex-wrap items-center gap-2 bg-transparent">

                              <span
                                className={`order-status status-${order.status?.toLowerCase()} rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em]`}
                              >
                                {getStatusLabel(
                                  order.status,
                                )}
                              </span>

                              <span
                                className={`order-fulfillment fulfillment-${order.fulfillment_status?.toLowerCase()} rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.12em]`}
                              >
                                {getFulfillmentLabel(
                                  order.fulfillment_status,
                                )}
                              </span>

                            </div>

                          </div>
                        </div>

                        {/* =================================
                            ITEMS
                            ================================= */}

                        <div className="order-items divide-y divide-black/[0.08]">

                          {order.order_items.map(
                            (item) => {

                              const imageUrl =
                                getItemImage(
                                  item,
                                );

                              return (
                                <div
                                  key={item.id}
                                  className="order-item-row flex gap-4 px-5 py-5 sm:gap-6 sm:px-7 sm:py-6 lg:px-8"
                                >

                                  {/* IMAGE */}

                                  <div className="order-image h-28 w-[88px] shrink-0 overflow-hidden bg-[#f0f0ed] sm:h-32 sm:w-[104px]">

                                    {imageUrl ? (
                                      <img
                                        src={
                                          imageUrl
                                        }
                                        alt={
                                          item.product_name
                                        }
                                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                                      />
                                    ) : (
                                      <div className="flex h-full items-center justify-center">

                                        <span className="order-image-text px-2 text-center text-[8px] font-bold uppercase tracking-[0.18em] text-black/20">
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

                                      <div className="flex items-start justify-between gap-4 bg-transparent">

                                        <div className="min-w-0 bg-transparent">

                                          <p className="orders-heading truncate bg-transparent text-sm font-semibold tracking-[-0.01em] sm:text-base">
                                            {
                                              item.product_name
                                            }
                                          </p>

                                          {item.variant_name && (
                                            <p className="orders-muted mt-1.5 bg-transparent text-xs text-black/45 sm:text-sm">
                                              {
                                                item.variant_name
                                              }
                                            </p>
                                          )}

                                          {item.sku && (
                                            <p className="orders-faint mt-2 bg-transparent text-[10px] font-medium uppercase tracking-[0.12em] text-black/30">
                                              SKU{" "}
                                              {
                                                item.sku
                                              }
                                            </p>
                                          )}

                                        </div>

                                        <p className="orders-heading shrink-0 bg-transparent text-sm font-semibold tracking-[-0.01em] sm:text-base">
                                          {formatPrice(
                                            Number(
                                              item.total_price_paise ??
                                                0,
                                            ),
                                          )}
                                        </p>

                                      </div>

                                      <div className="flex items-center justify-between gap-4 bg-transparent">

                                        <p className="orders-faint bg-transparent text-[11px] font-medium uppercase tracking-[0.12em] text-black/35">
                                          Qty{" "}
                                          {
                                            item.quantity
                                          }
                                        </p>

                                        <p className="orders-faint bg-transparent text-[11px] text-black/30">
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

                        {/* =================================
                            ORDER FOOTER
                            ================================= */}

                        <div className="order-card-footer border-t border-black/[0.08] bg-[#fafaf8] px-5 py-6 sm:px-7 sm:py-7 lg:px-8">

                          <div className="grid gap-7 lg:grid-cols-[1fr_auto] lg:items-end">

                            {/* SUMMARY */}

                            <div className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-3">

                              <div className="bg-transparent">

                                <p className="orders-faint bg-transparent text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                                  Items
                                </p>

                                <p className="orders-heading mt-1.5 bg-transparent text-sm font-semibold">
                                  {itemCount}
                                </p>

                              </div>

                              {Number(
                                order.discount_paise ??
                                  0,
                              ) > 0 && (
                                <div className="bg-transparent">

                                  <p className="orders-faint bg-transparent text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                                    Discount
                                  </p>

                                  <p className="orders-heading mt-1.5 bg-transparent text-sm font-semibold">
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
                                <div className="bg-transparent">

                                  <p className="orders-faint bg-transparent text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                                    C-Shells
                                  </p>

                                  <p className="orders-heading mt-1.5 bg-transparent text-sm font-semibold">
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

                            <div className="flex flex-col gap-5 border-t border-black/[0.08] bg-transparent pt-5 sm:flex-row sm:items-center sm:justify-between lg:min-w-[360px] lg:border-0 lg:pt-0">

                              <div className="bg-transparent">

                                <p className="orders-faint bg-transparent text-[9px] font-bold uppercase tracking-[0.2em] text-black/30">
                                  Order Total
                                </p>

                                <p className="orders-heading mt-1 bg-transparent text-2xl font-semibold tracking-[-0.035em]">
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
                                className="orders-primary-button group inline-flex items-center justify-center gap-3 rounded-full bg-black px-5 py-3 text-xs font-bold uppercase tracking-[0.1em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_10px_24px_rgba(0,0,0,0.14)]"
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
                  },
                )}

              </div>
            </section>
          )}
        </div>
      </main>

      <style
        dangerouslySetInnerHTML={{
          __html: `

            /*
             * =====================================================
             * REGULAR MODE — DEFAULT
             * =====================================================
             */

            .orders-page {
              background: #f5f5f2;
              color: #111111;

              min-height: 100vh;
            }

            .orders-ocean-decoration {
              display: none;
            }

            /*
             * =====================================================
             * CRITICAL HEADER FIX
             *
             * Prevents global dark-theme/header CSS from creating
             * a rectangular dark box behind "My Orders".
             * =====================================================
             */

            .orders-page .orders-page-header,
            .orders-page .orders-page-header > div,
            .orders-page .orders-page-header > div > div,
            .orders-page .orders-page-header h1,
            .orders-page .orders-page-header h2,
            .orders-page .orders-page-header h3,
            .orders-page .orders-page-header p,
            .orders-page .orders-page-header a {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              box-shadow: none !important;
            }

            .orders-page h1,
            .orders-page h2,
            .orders-page h3 {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            /*
             * =====================================================
             * REGULAR MODE COLORS
             * =====================================================
             */

            .orders-page .orders-heading {
              color: #111111;
            }

            .orders-page .orders-muted {
              color: rgba(17,17,17,0.45);
            }

            .orders-page .orders-faint {
              color: rgba(17,17,17,0.30);
            }

            .orders-page .orders-accent {
              color: rgba(17,17,17,0.35);
            }

            /*
             * =====================================================
             * REGULAR MODE CARDS
             * =====================================================
             */

            .orders-page .order-card {
              background: #ffffff;
              border-color: rgba(0,0,0,0.09);
            }

            .orders-page .order-card-header {
              background: #ffffff;
              border-color: rgba(0,0,0,0.08);
            }

            .orders-page .order-card-footer {
              background: #fafaf8;
              border-color: rgba(0,0,0,0.08);
            }

            .orders-page .order-item-row {
              background: transparent;
            }

            .orders-page .order-image {
              background: #f0f0ed;
            }

            /*
             * =====================================================
             * REGULAR MODE STATUS COLORS
             * =====================================================
             */

            .orders-page .status-confirmed,
            .orders-page .status-completed,
            .orders-page .status-delivered {
              background: #000000;
              color: #ffffff;
            }

            .orders-page .status-cancelled,
            .orders-page .status-failed {
              background: #fef2f2;
              color: #b91c1c;
              box-shadow:
                inset 0 0 0 1px
                rgba(254,202,202,0.70);
            }

            .orders-page .status-pending,
            .orders-page .status-processing {
              background: rgba(0,0,0,0.045);
              color: rgba(0,0,0,0.60);
              box-shadow:
                inset 0 0 0 1px
                rgba(0,0,0,0.08);
            }

            .orders-page .fulfillment-received,
            .orders-page .fulfillment-delivered {
              background: #ecfdf5;
              color: #047857;
              box-shadow:
                inset 0 0 0 1px
                rgba(167,243,208,0.70);
            }

            .orders-page .fulfillment-shipped {
              background: #eff6ff;
              color: #1d4ed8;
              box-shadow:
                inset 0 0 0 1px
                rgba(191,219,254,0.70);
            }

            .orders-page .fulfillment-cancelled,
            .orders-page .fulfillment-returned {
              background: #fef2f2;
              color: #b91c1c;
              box-shadow:
                inset 0 0 0 1px
                rgba(254,202,202,0.70);
            }

            .orders-page .fulfillment-packed,
            .orders-page .fulfillment-processing {
              background: #fffbeb;
              color: #b45309;
              box-shadow:
                inset 0 0 0 1px
                rgba(253,230,138,0.70);
            }

            .orders-page .fulfillment-unfulfilled {
              background: rgba(0,0,0,0.045);
              color: rgba(0,0,0,0.55);
              box-shadow:
                inset 0 0 0 1px
                rgba(0,0,0,0.08);
            }

            /*
             * =====================================================
             * OCEAN MODE
             *
             * Activates ONLY when an ancestor has .ocean-mode.
             * =====================================================
             */

            .ocean-mode .orders-page,
            .orders-page.ocean-mode {
              background: #041d25;
              color: #edfafd;
            }

            .ocean-mode .orders-page .orders-ocean-decoration,
            .orders-page.ocean-mode .orders-ocean-decoration {
              display: block;
            }

            /*
             * =====================================================
             * OCEAN HEADER
             * =====================================================
             *
             * Still completely transparent.
             * This is intentional.
             */

            .ocean-mode .orders-page .orders-page-header,
            .orders-page.ocean-mode .orders-page-header {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
              border-color: rgba(103,213,223,0.10);
            }

            .ocean-mode .orders-page .orders-heading,
            .orders-page.ocean-mode .orders-heading {
              color: #edfafd;
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            .ocean-mode .orders-page .orders-muted,
            .orders-page.ocean-mode .orders-muted {
              color: rgba(146,197,205,0.55);
            }

            .ocean-mode .orders-page .orders-faint,
            .orders-page.ocean-mode .orders-faint {
              color: rgba(121,183,192,0.35);
            }

            .ocean-mode .orders-page .orders-accent,
            .orders-page.ocean-mode .orders-accent {
              color: rgba(103,201,212,0.45);
            }

            /*
             * =====================================================
             * OCEAN CARDS
             * =====================================================
             */

            .ocean-mode .orders-page .order-card,
            .orders-page.ocean-mode .order-card {
              background: #062832;
              border-color: rgba(103,213,223,0.10);
              box-shadow:
                0 20px 60px
                rgba(0,0,0,0.16);
            }

            .ocean-mode .orders-page .order-card-header,
            .orders-page.ocean-mode .order-card-header {
              background: #062832;
              border-color: rgba(103,213,223,0.08);
            }

            .ocean-mode .orders-page .order-card-footer,
            .orders-page.ocean-mode .order-card-footer {
              background:
                linear-gradient(
                  135deg,
                  #07333d 0%,
                  #062832 100%
                );
              border-color: rgba(103,213,223,0.08);
            }

            .ocean-mode .orders-page .order-items,
            .orders-page.ocean-mode .order-items {
              --tw-divide-opacity: 1;
            }

            .ocean-mode .orders-page .order-item-row:hover,
            .orders-page.ocean-mode .order-item-row:hover {
              background: rgba(116,220,230,0.018);
            }

            .ocean-mode .orders-page .order-image,
            .orders-page.ocean-mode .order-image {
              background: #0b3039;
            }

            .ocean-mode .orders-page .order-image-text,
            .orders-page.ocean-mode .order-image-text {
              color: rgba(117,205,215,0.25);
            }

            /*
             * =====================================================
             * OCEAN STATUS
             * =====================================================
             */

            .ocean-mode .orders-page .status-confirmed,
            .ocean-mode .orders-page .status-completed,
            .ocean-mode .orders-page .status-delivered,
            .orders-page.ocean-mode .status-confirmed,
            .orders-page.ocean-mode .status-completed,
            .orders-page.ocean-mode .status-delivered {
              background: #62dce7;
              color: #03252d;
              box-shadow:
                0 8px 25px
                rgba(57,204,219,0.12);
            }

            .ocean-mode .orders-page .status-cancelled,
            .ocean-mode .orders-page .status-failed,
            .orders-page.ocean-mode .status-cancelled,
            .orders-page.ocean-mode .status-failed {
              background: rgba(127,29,29,0.30);
              color: #fca5a5;
              box-shadow:
                inset 0 0 0 1px
                rgba(248,113,113,0.20);
            }

            .ocean-mode .orders-page .status-pending,
            .ocean-mode .orders-page .status-processing,
            .orders-page.ocean-mode .status-pending,
            .orders-page.ocean-mode .status-processing {
              background: #07333d;
              color: rgba(158,209,216,0.75);
              box-shadow:
                inset 0 0 0 1px
                rgba(103,213,223,0.12);
            }

            .ocean-mode .orders-page .fulfillment-received,
            .ocean-mode .orders-page .fulfillment-delivered,
            .orders-page.ocean-mode .fulfillment-received,
            .orders-page.ocean-mode .fulfillment-delivered {
              background: rgba(6,95,70,0.30);
              color: #86efac;
              box-shadow:
                inset 0 0 0 1px
                rgba(52,211,153,0.20);
            }

            .ocean-mode .orders-page .fulfillment-shipped,
            .orders-page.ocean-mode .fulfillment-shipped {
              background: rgba(7,58,86,0.45);
              color: #7dd3fc;
              box-shadow:
                inset 0 0 0 1px
                rgba(56,189,248,0.18);
            }

            .ocean-mode .orders-page .fulfillment-cancelled,
            .ocean-mode .orders-page .fulfillment-returned,
            .orders-page.ocean-mode .fulfillment-cancelled,
            .orders-page.ocean-mode .fulfillment-returned {
              background: rgba(127,29,29,0.30);
              color: #fca5a5;
              box-shadow:
                inset 0 0 0 1px
                rgba(248,113,113,0.20);
            }

            .ocean-mode .orders-page .fulfillment-packed,
            .ocean-mode .orders-page .fulfillment-processing,
            .orders-page.ocean-mode .fulfillment-packed,
            .orders-page.ocean-mode .fulfillment-processing {
              background: rgba(120,53,15,0.30);
              color: #fcd34d;
              box-shadow:
                inset 0 0 0 1px
                rgba(251,191,36,0.18);
            }

            .ocean-mode .orders-page .fulfillment-unfulfilled,
            .orders-page.ocean-mode .fulfillment-unfulfilled {
              background: #07333d;
              color: rgba(142,191,199,0.65);
              box-shadow:
                inset 0 0 0 1px
                rgba(103,213,223,0.10);
            }

            /*
             * =====================================================
             * OCEAN BUTTONS
             * =====================================================
             */

            .ocean-mode .orders-page .orders-primary-button,
            .orders-page.ocean-mode .orders-primary-button {
              background: #62dce7;
              color: #03252d;
              box-shadow:
                0 10px 30px
                rgba(55,205,222,0.10);
            }

            .ocean-mode .orders-page .orders-primary-button:hover,
            .orders-page.ocean-mode .orders-primary-button:hover {
              background: #76e5ee;
              box-shadow:
                0 14px 35px
                rgba(55,205,222,0.18);
            }

            /*
             * =====================================================
             * EMPTY STATE
             * =====================================================
             */

            .ocean-mode .orders-page .orders-empty-icon,
            .orders-page.ocean-mode .orders-empty-icon {
              background: #062832;
              border-color: rgba(103,213,223,0.12);
              color: #edfafd;
              box-shadow:
                0 12px 35px
                rgba(0,0,0,0.18);
            }

            .ocean-mode .orders-page .orders-empty,
            .orders-page.ocean-mode .orders-empty {
              color: #edfafd;
            }

            /*
             * =====================================================
             * REDUCED MOTION
             * =====================================================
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
    </>
  );
}