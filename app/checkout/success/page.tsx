"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { clearCart } from "@/lib/cart/cart-store";
import confetti from "canvas-confetti";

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
  shipping_address: {
    full_name?: string;
    phone?: string;
    email?: string;
    address_line_1?: string;
    address_line_2?: string | null;
    city?: string;
    state?: string;
    postal_code?: string;
    country?: string;
  } | null;
  created_at: string;
};

type OrderItem = {
  id: string;
  product_name: string;
  variant_name: string | null;
  sku: string | null;
  quantity: number;
  unit_price_paise: number;
  total_price_paise: number;
  product_snapshot:
    | Record<string, unknown>
    | null;
};

type OrderApiResponse = {
  success?: boolean;
  order?: Order;
  items?: OrderItem[];

  /*
   * Optional because the current /api/orders/[orderId]
   * route may not return this yet.
   */
  shellsEarned?: number;
};

function responseMessage(
  data: unknown,
  fallback: string,
) {
  if (
    data &&
    typeof data === "object" &&
    "error" in data &&
    typeof data.error === "string"
  ) {
    return data.error;
  }

  return fallback;
}

function SuccessPageContent() {
  const searchParams = useSearchParams();

  const orderId = searchParams.get("orderId");

  const [order, setOrder] =
    useState<Order | null>(null);

  const [items, setItems] =
    useState<OrderItem[]>([]);

  const [shellsEarned, setShellsEarned] =
    useState(0);

  const [
    showShellCelebration,
    setShowShellCelebration,
  ] = useState(false);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  /*
   * ---------------------------------------------------------
   * FORMAT PRICE
   * ---------------------------------------------------------
   */

  const formatPrice = (
    paise: number,
  ) =>
    new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      },
    ).format(paise / 100);

  /*
   * ---------------------------------------------------------
   * C-SHELL CELEBRATION
   * ---------------------------------------------------------
   */

  useEffect(() => {
    if (
      !showShellCelebration ||
      shellsEarned <= 0
    ) {
      return;
    }

    let stopped = false;

    const fireFromBothSides =
      () => {
        if (stopped) {
          return;
        }

        /*
         * LEFT
         */
        confetti({
          particleCount: 14,
          angle: 60,
          spread: 55,
          startVelocity: 45,
          gravity: 0.9,
          ticks: 180,
          origin: {
            x: 0,
            y: 0.65,
          },
        });

        /*
         * RIGHT
         */
        confetti({
          particleCount: 14,
          angle: 120,
          spread: 55,
          startVelocity: 45,
          gravity: 0.9,
          ticks: 180,
          origin: {
            x: 1,
            y: 0.65,
          },
        });
      };

    /*
     * First burst.
     */
    fireFromBothSides();

    /*
     * Continue bursts.
     */
    const interval =
      window.setInterval(() => {
        fireFromBothSides();
      }, 180);

    /*
     * Stop after 2 seconds.
     */
    const timeout =
      window.setTimeout(() => {
        stopped = true;

        window.clearInterval(
          interval,
        );
      }, 2000);

    return () => {
      stopped = true;

      window.clearInterval(
        interval,
      );

      window.clearTimeout(
        timeout,
      );
    };
  }, [
    showShellCelebration,
    shellsEarned,
  ]);

  /*
   * ---------------------------------------------------------
   * LOAD ORDER
   * ---------------------------------------------------------
   *
   * IMPORTANT:
   *
   * We DO NOT use:
   *
   *     createClient()
   *     supabase.auth.getUser()
   *     supabase.from("orders")
   *
   * here.
   *
   * Guest orders have user_id = NULL and may be blocked
   * by Supabase RLS when queried directly from the browser.
   *
   * Instead, the browser calls our server API:
   *
   *     /api/orders/[orderId]
   *
   * The server API safely loads the order using the
   * server-side admin client.
   * ---------------------------------------------------------
   */

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) {
        setError(
          "Order information could not be found.",
        );

        setLoading(false);

        return;
      }

      try {
        const response =
          await fetch(
            `/api/orders/${encodeURIComponent(
              orderId,
            )}`,
            {
              method: "GET",
              cache: "no-store",
            },
          );

        const data =
          (await response
            .json()
            .catch(() => null)) as
            | OrderApiResponse
            | {
                error?: string;
              }
            | null;

        /*
         * API error.
         */
        if (!response.ok) {
          throw new Error(
            responseMessage(
              data,
              "Unable to load your order.",
            ),
          );
        }

        /*
         * Make sure the server returned an order.
         */
        if (
          !data ||
          !("order" in data) ||
          !data.order
        ) {
          throw new Error(
            "Order not found.",
          );
        }

        const orderData =
          data.order;

        /*
         * Only show success page for a paid order.
         */
        if (
          orderData.payment_status !==
          "paid"
        ) {
          throw new Error(
            "This order has not been confirmed as paid yet.",
          );
        }

        /*
         * Set order.
         */
        setOrder(
          orderData,
        );

        /*
         * Set items.
         */
        setItems(
          Array.isArray(
            data.items,
          )
            ? data.items
            : [],
        );

        /*
         * -----------------------------------------------------
         * C-SHELL REWARD
         * -----------------------------------------------------
         *
         * The API can optionally return:
         *
         *     shellsEarned
         *
         * If it does, show the celebration.
         *
         * If it doesn't, we simply don't show the celebration.
         * This avoids making a false reward claim.
         */

        const earned =
          Number(
            "shellsEarned" in data
              ? data.shellsEarned
              : 0,
          );

        if (
          Number.isFinite(earned) &&
          earned > 0
        ) {
          setShellsEarned(
            earned,
          );

          setShowShellCelebration(
            true,
          );
        }

        /*
         * -----------------------------------------------------
         * CLEAR CART
         * -----------------------------------------------------
         *
         * Payment has already been verified by the server.
         */
        clearCart();

        /*
         * -----------------------------------------------------
         * CLEAR CHECKOUT SESSION
         * -----------------------------------------------------
         */

        try {
          sessionStorage.removeItem(
            "coastal-kits-order",
          );

          sessionStorage.removeItem(
            "coastal-kits-coupon",
          );
        } catch (storageError) {
          console.warn(
            "Unable to clear checkout session data:",
            storageError,
          );
        }
      } catch (loadError) {
        console.error(
          "SUCCESS PAGE ERROR:",
          loadError,
        );

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load your order.",
        );
      } finally {
        setLoading(false);
      }
    }

    void loadOrder();
  }, [orderId]);

  /*
   * ---------------------------------------------------------
   * LOADING
   * ---------------------------------------------------------
   */

  if (loading) {
    return (
      <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
        <div className="mx-auto flex min-h-screen max-w-[760px] items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.07)]">
              <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-black" />
            </div>

            <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.28em] text-black/40">
              Coastal Kits
            </p>

            <p className="mt-3 text-sm text-black/50">
              Preparing your order details...
            </p>
          </div>
        </div>

        <style jsx>{`
          @media (prefers-reduced-motion: reduce) {
            .animate-pulse {
              animation: none !important;
            }
          }
        `}</style>
      </main>
    );
  }

  /*
   * ---------------------------------------------------------
   * ERROR
   * ---------------------------------------------------------
   */

  if (
    error ||
    !order
  ) {
    return (
      <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
        <div className="mx-auto flex min-h-screen max-w-[760px] items-center justify-center px-5 py-12 sm:px-8">
          <div className="w-full border border-black/[0.08] bg-white px-6 py-12 text-center shadow-[0_20px_70px_rgba(0,0,0,0.06)] sm:px-12 sm:py-16">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-lg font-semibold text-white">
              !
            </div>

            <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.28em] text-black/40">
              Coastal Kits
            </p>

            <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Order information unavailable
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-black/50">
              {error ||
                "We couldn't load your order details."}
            </p>

            <Link
              href="/shop"
              className="mt-9 inline-flex h-12 items-center justify-center rounded-full bg-[#111111] px-7 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const address =
    order.shipping_address;

  return (
    <main className="min-h-screen overflow-hidden bg-[#f5f5f2] text-[#111111]">
      <div className="mx-auto max-w-[1180px] px-5 pb-14 pt-7 sm:px-8 sm:pb-20 sm:pt-10 lg:px-10 lg:pt-14">

        {/* =====================================================
            PAGE INTRO
            ===================================================== */}

        <div className="mb-7 flex items-center justify-between gap-4 sm:mb-10">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-black/45 transition-colors hover:text-black focus:outline-none focus:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-1"
            >
              ←
            </span>
            Coastal Kits
          </Link>

          <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-black/30 sm:block">
            Order confirmation
          </span>
        </div>

        {/* =====================================================
            ORDER CONFIRMED
            ===================================================== */}

        <section className="relative overflow-hidden border border-black/[0.07] bg-white px-6 py-10 shadow-[0_18px_60px_rgba(0,0,0,0.055)] sm:px-10 sm:py-14 lg:px-16 lg:py-16">
          <div className="absolute right-0 top-0 h-44 w-44 translate-x-1/3 -translate-y-1/3 rounded-full bg-[#f0f0eb] blur-2xl" />

          <div className="relative mx-auto max-w-[780px] text-center">
            <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#111111] shadow-[0_14px_35px_rgba(0,0,0,0.16)]">
              <svg
                className="h-8 w-8 text-white"
                viewBox="0 0 52 52"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M14 27L22 35L39 17"
                  stroke="currentColor"
                  strokeWidth="5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="success-check"
                />
              </svg>
            </div>

            <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.3em] text-black/40">
              Payment received
            </p>

            <h1 className="mt-4 text-[clamp(2.35rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.065em]">
              Order confirmed.
            </h1>

            <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-black/50 sm:text-[15px]">
              Thank you for shopping with Coastal
              Kits. Your payment has been
              successfully received and your
              order is now being processed.
            </p>

            <div className="mx-auto mt-9 flex max-w-[430px] flex-col border border-black/[0.07] bg-[#f7f7f4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="text-left">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35">
                  Order number
                </p>

                <p className="mt-1.5 break-all text-base font-semibold tracking-[-0.01em]">
                  {order.order_number}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2 border-t border-black/[0.07] pt-4 text-left sm:mt-0 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/45">
                  Paid
                </span>
              </div>
            </div>

            <p className="mt-5 text-[11px] leading-5 text-black/35">
              A confirmation will be sent using
              the contact details provided during
              checkout.
            </p>
          </div>
        </section>

        {/* =====================================================
            ORDER DETAILS
            ===================================================== */}

        <div className="mt-5 grid gap-5 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start">

          {/* ===================================================
              ITEMS
              =================================================== */}

          <section className="border border-black/[0.07] bg-white px-5 py-6 shadow-[0_12px_45px_rgba(0,0,0,0.035)] sm:px-8 sm:py-8">
            <div className="flex items-end justify-between gap-4 border-b border-black/[0.08] pb-5">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35">
                  Your purchase
                </p>

                <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.035em]">
                  Your items
                </h2>
              </div>

              <span className="text-xs text-black/35">
                {items.length}{" "}
                {items.length === 1
                  ? "item"
                  : "items"}
              </span>
            </div>

            <div className="divide-y divide-black/[0.08]">
              {items.length === 0 ? (
                <p className="py-8 text-sm text-black/45">
                  No order items found.
                </p>
              ) : (
                items.map(
                  (item) => {
                    const snapshot =
                      item.product_snapshot;

                    const imageUrl =
                      snapshot &&
                      typeof snapshot.imageUrl ===
                        "string"
                        ? snapshot.imageUrl
                        : null;

                    return (
                      <div
                        key={item.id}
                        className="group flex gap-4 py-5 first:pt-6 last:pb-2 sm:gap-5"
                      >
                        {/* IMAGE */}

                        <div className="relative flex h-[92px] w-[74px] shrink-0 items-center justify-center overflow-hidden bg-[#f1f1ed] sm:h-[108px] sm:w-[86px]">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={
                                item.product_name
                              }
                              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                            />
                          ) : (
                            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/25">
                              CK
                            </span>
                          )}
                        </div>

                        {/* INFO */}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold tracking-[-0.01em] sm:text-[15px]">
                                {
                                  item.product_name
                                }
                              </p>

                              {item.variant_name && (
                                <p className="mt-1 text-xs text-black/45">
                                  {
                                    item.variant_name
                                  }
                                </p>
                              )}
                            </div>

                            <p className="shrink-0 text-sm font-semibold tracking-[-0.01em]">
                              {formatPrice(
                                item.total_price_paise,
                              )}
                            </p>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-black/40">
                            <span>
                              Qty{" "}
                              {item.quantity}
                            </span>

                            <span className="h-1 w-1 rounded-full bg-black/15" />

                            <span>
                              {formatPrice(
                                item.unit_price_paise,
                              )}{" "}
                              each
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  },
                )
              )}
            </div>
          </section>

          {/* ===================================================
              SUMMARY
              =================================================== */}

          <aside className="h-fit">
            <div className="border border-black/[0.07] bg-white px-5 py-6 shadow-[0_12px_45px_rgba(0,0,0,0.035)] sm:px-7 sm:py-8 lg:sticky lg:top-6">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35">
                Payment breakdown
              </p>

              <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.035em]">
                Order summary
              </h2>

              <div className="mt-7 space-y-4 text-sm">

                {/* SUBTOTAL */}

                <div className="flex justify-between gap-4">
                  <span className="text-black/45">
                    Subtotal
                  </span>

                  <span className="font-medium">
                    {formatPrice(
                      order.subtotal_paise,
                    )}
                  </span>
                </div>

                {/* DISCOUNT */}

                {order.discount_paise >
                  0 && (
                  <div className="flex justify-between gap-4">
                    <span className="text-black/45">
                      Discount
                    </span>

                    <span className="font-medium text-emerald-700">
                      -
                      {formatPrice(
                        order.discount_paise,
                      )}
                    </span>
                  </div>
                )}

                {/* SHIPPING */}

                <div className="flex justify-between gap-4">
                  <span className="text-black/45">
                    Shipping
                  </span>

                  <span className="font-medium">
                    {order.shipping_paise >
                    0
                      ? formatPrice(
                          order.shipping_paise,
                        )
                      : "Free"}
                  </span>
                </div>

                {/* TAX */}

                {order.tax_paise >
                  0 && (
                  <div className="flex justify-between gap-4">
                    <span className="text-black/45">
                      Tax
                    </span>

                    <span className="font-medium">
                      {formatPrice(
                        order.tax_paise,
                      )}
                    </span>
                  </div>
                )}
              </div>

              {/* TOTAL */}

              <div className="mt-7 border-t border-black/[0.09] pt-6">
                <div className="flex items-end justify-between gap-4">
                  <span className="text-sm font-semibold">
                    Total paid
                  </span>

                  <span className="text-2xl font-semibold tracking-[-0.04em]">
                    {formatPrice(
                      order.total_paise,
                    )}
                  </span>
                </div>
              </div>

              {/* PAYMENT STATUS */}

              <div className="mt-6 flex items-center justify-between border border-black/[0.07] bg-[#f7f7f4] px-4 py-3.5">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/35">
                    Payment status
                  </p>

                  <p className="mt-1 text-sm font-semibold">
                    {order.payment_status ===
                    "paid"
                      ? "Paid"
                      : order.payment_status}
                  </p>
                </div>

                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-[11px] text-white">
                  ✓
                </span>
              </div>
            </div>
          </aside>
        </div>

        {/* =====================================================
            DELIVERY ADDRESS
            ===================================================== */}

        {address && (
          <section className="mt-5 border border-black/[0.07] bg-white px-5 py-6 shadow-[0_12px_45px_rgba(0,0,0,0.035)] sm:mt-6 sm:px-8 sm:py-8">
            <div className="border-b border-black/[0.08] pb-5">
              <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35">
                Shipping details
              </p>

              <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.035em]">
                Delivery address
              </h2>
            </div>

            <div className="grid gap-8 pt-6 sm:grid-cols-2 sm:gap-12">

              {/* ADDRESS */}

              <div>
                <p className="text-sm font-semibold">
                  {address.full_name}
                </p>

                <div className="mt-3 text-sm leading-6 text-black/50">
                  {address.address_line_1 && (
                    <p>
                      {
                        address.address_line_1
                      }
                    </p>
                  )}

                  {address.address_line_2 && (
                    <p>
                      {
                        address.address_line_2
                      }
                    </p>
                  )}

                  <p>
                    {[
                      address.city,
                      address.state,
                      address.postal_code,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>

                  {address.country && (
                    <p>
                      {address.country}
                    </p>
                  )}
                </div>
              </div>

              {/* CONTACT */}

              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/35">
                    Contact
                  </p>

                  {address.phone && (
                    <p className="mt-2 text-sm font-medium">
                      {address.phone}
                    </p>
                  )}

                  {address.email && (
                    <p className="mt-1 break-all text-sm leading-5 text-black/50">
                      {address.email}
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/35">
                    Fulfillment
                  </p>

                  <div className="mt-2 flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black" />

                    <p className="text-sm font-medium leading-5">
                      {order.fulfillment_status ===
                      "unfulfilled"
                        ? "Preparing your order"
                        : order.fulfillment_status}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* =====================================================
            BUTTONS
            ===================================================== */}

        <div className="mt-7 flex flex-col-reverse gap-3 sm:mt-8 sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="inline-flex h-12 items-center justify-center rounded-full border border-black/[0.12] bg-white px-8 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:border-black/30 hover:bg-[#fafaf8] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0"
          >
            Back to Home
          </Link>

          <Link
            href="/shop"
            className="inline-flex h-12 items-center justify-center rounded-full bg-[#111111] px-8 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_12px_30px_rgba(0,0,0,0.18)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0"
          >
            Continue Shopping
            <span
              aria-hidden="true"
              className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5"
            >
              →
            </span>
          </Link>
        </div>

        <div className="mt-10 text-center sm:mt-12">
          <div className="mx-auto h-px w-10 bg-black/10" />

          <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.28em] text-black/30">
            Where every thread has a story.
          </p>
        </div>
      </div>

      {/* =======================================================
          C-SHELL CELEBRATION
          ======================================================= */}

      {showShellCelebration &&
        shellsEarned > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 px-5 py-8 backdrop-blur-md sm:px-6">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="shell-reward-title"
              className="shell-modal relative my-auto w-full max-w-[430px] overflow-hidden border border-white/20 bg-white p-7 shadow-[0_30px_100px_rgba(0,0,0,0.28)] sm:p-10"
            >
              {/* BACKGROUND GLOW */}

              <div className="pointer-events-none absolute -left-20 -top-20 h-52 w-52 rounded-full bg-amber-100/70 blur-3xl" />

              <div className="pointer-events-none absolute -bottom-20 -right-20 h-52 w-52 rounded-full bg-slate-100 blur-3xl" />

              <div className="relative">

                {/* TOP LABEL */}

                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-black/35">
                    Coastal Kits Rewards
                  </p>

                  <button
                    type="button"
                    aria-label="Close reward celebration"
                    onClick={() =>
                      setShowShellCelebration(
                        false,
                      )
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-sm text-black/40 transition hover:border-black/20 hover:text-black focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  >
                    ×
                  </button>
                </div>

                {/* LOGO */}

                <div className="mx-auto mt-8 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-[#111111] shadow-[0_16px_35px_rgba(0,0,0,0.18)]">
                  <img
                    src="/logo.png"
                    alt="C-Shell"
                    className="h-11 w-11 object-contain"
                  />
                </div>

                <div className="mt-7 text-center">
                  <h2
                    id="shell-reward-title"
                    className="text-3xl font-semibold tracking-[-0.05em] sm:text-4xl"
                  >
                    A little extra.
                  </h2>

                  <p className="mt-2 text-sm text-black/50">
                    You earned C-Shells with this
                    order.
                  </p>
                </div>

                {/* SHELL COUNT */}

                <div className="mx-auto mt-7 flex w-fit items-center gap-3 border border-black/[0.07] bg-[#f7f7f4] px-6 py-4">
                  <img
                    src="/seashell.jpg"
                    alt=""
                    className="h-10 w-10 object-contain"
                  />

                  <div className="text-left">
                    <p className="text-3xl font-bold tracking-[-0.04em]">
                      +{shellsEarned}
                    </p>

                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/40">
                      C-Shells
                    </p>
                  </div>
                </div>

                <p className="mx-auto mt-5 max-w-sm text-center text-sm leading-6 text-black/45">
                  Your C-Shells have been added
                  to your Coastal Kits rewards
                  balance.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowShellCelebration(
                      false,
                    )
                  }
                  className="mt-7 h-12 w-full rounded-full bg-[#111111] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-black focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0"
                >
                  Awesome
                </button>

                <p className="mt-4 text-center text-[10px] text-black/30">
                  1 C-Shell = ₹1
                </p>
              </div>
            </div>
          </div>
        )}

      <style jsx>{`
        .success-check {
          stroke-dasharray: 60;
          stroke-dashoffset: 60;
          animation: success-check 650ms
            cubic-bezier(0.65, 0, 0.35, 1)
            180ms forwards;
        }

        .shell-modal {
          animation: modal-enter 300ms
            cubic-bezier(0.22, 1, 0.36, 1)
            forwards;
        }

        @keyframes success-check {
          to {
            stroke-dashoffset: 0;
          }
        }

        @keyframes modal-enter {
          from {
            opacity: 0;
            transform: translateY(14px)
              scale(0.97);
          }

          to {
            opacity: 1;
            transform: translateY(0)
              scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .success-check,
          .shell-modal {
            animation: none;
          }

          .success-check {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </main>
  );
}
export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#f5f5f2] text-[#111111]">
          <div className="flex min-h-screen items-center justify-center">
            <p className="text-sm text-black/40">
              Loading order details...
            </p>
          </div>
        </main>
      }
    >
      <SuccessPageContent />
    </Suspense>
  );
}