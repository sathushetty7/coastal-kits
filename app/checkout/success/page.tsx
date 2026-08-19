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
  product_snapshot: Record<string, unknown> | null;
};

type OrderApiResponse = {
  success?: boolean;
  order?: Order;
  items?: OrderItem[];
  shellsEarned?: number;
};

function responseMessage(data: unknown, fallback: string) {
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

/*
 * =========================================================
 * C-SHELL ICON
 *
 * Uses inline SVG instead of /seashell.png so there can
 * never be a broken image if the asset is missing.
 * =========================================================
 */

function ShellIcon({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M32 7C18.745 7 8 18.193 8 32.012C8 45.232 18.746 55 32 55C45.254 55 56 45.232 56 32.012C56 18.193 45.255 7 32 7Z"
        fill="currentColor"
        fillOpacity="0.14"
      />

      <path
        d="M32 8C19.297 8 9 18.755 9 32C9 44.703 19.297 54 32 54C44.703 54 55 44.703 55 32C55 18.755 44.703 8 32 8Z"
        stroke="currentColor"
        strokeWidth="2.5"
      />

      <path
        d="M32 9V53"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />

      <path
        d="M22 11.5C25 18 26.5 24.5 27 32C27.5 40 26 47 23 51.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />

      <path
        d="M42 11.5C39 18 37.5 24.5 37 32C36.5 40 38 47 41 51.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.72"
      />

      <path
        d="M14.5 18C20 23 22.5 28 22.5 34"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />

      <path
        d="M49.5 18C44 23 41.5 28 41.5 34"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />

      <path
        d="M13 37C18 39.5 21.5 43 23.5 48"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />

      <path
        d="M51 37C46 39.5 42.5 43 40.5 48"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.55"
      />

      <path
        d="M25 51.5C27.5 48.5 29.5 46.5 32 46.5C34.5 46.5 36.5 48.5 39 51.5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.75"
      />
    </svg>
  );
}

function SuccessPageContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [shellsEarned, setShellsEarned] = useState(0);
  const [showShellCelebration, setShowShellCelebration] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const formatPrice = (paise: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);

  /*
   * =========================================================
   * C-SHELL CELEBRATION
   * =========================================================
   */

  useEffect(() => {
    if (!showShellCelebration || shellsEarned <= 0) {
      return;
    }

    let stopped = false;

    const fireFromBothSides = () => {
      if (stopped) return;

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

    fireFromBothSides();

    const interval = window.setInterval(() => {
      fireFromBothSides();
    }, 180);

    const timeout = window.setTimeout(() => {
      stopped = true;
      window.clearInterval(interval);
    }, 2000);

    return () => {
      stopped = true;
      window.clearInterval(interval);
      window.clearTimeout(timeout);
    };
  }, [showShellCelebration, shellsEarned]);

  /*
   * =========================================================
   * LOAD ORDER
   * =========================================================
   */

  useEffect(() => {
    async function loadOrder() {
      if (!orderId) {
        setError("Order information could not be found.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `/api/orders/${encodeURIComponent(orderId)}`,
          {
            method: "GET",
            cache: "no-store",
          },
        );

        const data = (await response.json().catch(() => null)) as
          | OrderApiResponse
          | { error?: string }
          | null;

        if (!response.ok) {
          throw new Error(
            responseMessage(data, "Unable to load your order."),
          );
        }

        if (!data || !("order" in data) || !data.order) {
          throw new Error("Order not found.");
        }

        const orderData = data.order;

        if (orderData.payment_status !== "paid") {
          throw new Error(
            "This order has not been confirmed as paid yet.",
          );
        }

        setOrder(orderData);

        setItems(
          Array.isArray(data.items) ? data.items : [],
        );

        const earned = Number(
          "shellsEarned" in data ? data.shellsEarned : 0,
        );

        if (Number.isFinite(earned) && earned > 0) {
          setShellsEarned(earned);
          setShowShellCelebration(true);
        }

        clearCart();

        try {
          sessionStorage.removeItem("coastal-kits-order");
          sessionStorage.removeItem("coastal-kits-coupon");
        } catch (storageError) {
          console.warn(
            "Unable to clear checkout session data:",
            storageError,
          );
        }
      } catch (loadError) {
        console.error("SUCCESS PAGE ERROR:", loadError);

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
   * =========================================================
   * LOADING
   * =========================================================
   */

  if (loading) {
    return (
      <>
        <main className="min-h-screen bg-[#f5f5f2] text-[#111111] ocean-page">
          <div className="mx-auto flex min-h-screen max-w-[760px] items-center justify-center px-5 py-12 sm:px-8">
            <div className="w-full text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.07)] ocean-card">
                <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-black ocean-accent-dot" />
              </div>

              <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.28em] text-black/40 ocean-muted">
                Coastal Kits
              </p>

              <p className="mt-3 text-sm text-black/50 ocean-subtle">
                Preparing your order details...
              </p>
            </div>
          </div>
        </main>

        <OceanModeStyles />
      </>
    );
  }

  /*
   * =========================================================
   * ERROR
   * =========================================================
   */

  if (error || !order) {
    return (
      <>
        <main className="min-h-screen bg-[#f5f5f2] text-[#111111] ocean-page">
          <div className="mx-auto flex min-h-screen max-w-[760px] items-center justify-center px-5 py-12 sm:px-8">
            <div className="w-full border border-black/[0.08] bg-white px-6 py-12 text-center shadow-[0_20px_70px_rgba(0,0,0,0.06)] ocean-card">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#111111] text-lg font-semibold text-white ocean-dark-button">
                !
              </div>

              <p className="mt-7 text-[11px] font-semibold uppercase tracking-[0.28em] text-black/40 ocean-muted">
                Coastal Kits
              </p>

              <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
                Order information unavailable
              </h1>

              <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-black/50 ocean-subtle">
                {error || "We couldn't load your order details."}
              </p>

              <Link
                href="/shop"
                className="mt-9 inline-flex h-12 items-center justify-center rounded-full bg-[#111111] px-7 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0 ocean-primary-button"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </main>

        <OceanModeStyles />
      </>
    );
  }

  const address = order.shipping_address;

  return (
    <>
      <main className="min-h-screen overflow-hidden bg-[#f5f5f2] text-[#111111] ocean-page">
        <div className="mx-auto max-w-[1180px] px-5 pb-14 pt-7 sm:px-8 sm:pb-20 sm:pt-10 lg:px-10 lg:pt-14">

          {/* =====================================================
              PAGE INTRO
              ===================================================== */}

          <div className="mb-7 flex items-center justify-between gap-4 sm:mb-10">
            <Link
              href="/"
              className="group inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-black/45 transition-colors hover:text-black focus:outline-none focus:text-black ocean-muted"
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-1"
              >
                ←
              </span>

              Coastal Kits
            </Link>

            <span className="hidden text-[10px] font-medium uppercase tracking-[0.22em] text-black/30 sm:block ocean-faint">
              Order confirmation
            </span>
          </div>

          {/* =====================================================
              ORDER CONFIRMED
              ===================================================== */}

          <section className="relative overflow-hidden border border-black/[0.07] bg-white px-6 py-10 shadow-[0_18px_60px_rgba(0,0,0,0.055)] sm:px-10 sm:py-14 lg:px-16 lg:py-16 ocean-hero">
            <div className="ocean-hero-glow pointer-events-none absolute right-0 top-0 h-64 w-64 translate-x-1/3 -translate-y-1/3 rounded-full blur-3xl" />

            <div className="relative mx-auto max-w-[780px] text-center">
              <div className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full bg-[#111111] shadow-[0_14px_35px_rgba(0,0,0,0.16)] ocean-success-circle">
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

              <p className="mt-7 text-[10px] font-bold uppercase tracking-[0.3em] text-black/40 ocean-muted">
                Payment received
              </p>

              <h1 className="mt-4 text-[clamp(2.35rem,6vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.065em] ocean-heading">
                Order confirmed.
              </h1>

              <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-black/50 sm:text-[15px] ocean-subtle">
                Thank you for shopping with Coastal Kits. Your payment has
                been successfully received and your order is now being
                processed.
              </p>

              <div className="mx-auto mt-9 flex max-w-[430px] flex-col border border-black/[0.07] bg-[#f7f7f4] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6 ocean-soft-card">
                <div className="text-left">
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35 ocean-faint">
                    Order number
                  </p>

                  <p className="mt-1.5 break-all text-base font-semibold tracking-[-0.01em]">
                    {order.order_number}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-black/[0.07] pt-4 text-left sm:mt-0 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0 ocean-divider">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 ocean-success-dot" />

                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/45 ocean-muted">
                    Paid
                  </span>
                </div>
              </div>

              <p className="mt-5 text-[11px] leading-5 text-black/35 ocean-faint">
                A confirmation will be sent using the contact details
                provided during checkout.
              </p>
            </div>
          </section>

          {/* =====================================================
              ORDER DETAILS
              ===================================================== */}

          <div className="mt-5 grid gap-5 lg:mt-6 lg:grid-cols-[minmax(0,1fr)_350px] lg:items-start">

            {/* ITEMS */}

            <section className="border border-black/[0.07] bg-white px-5 py-6 shadow-[0_12px_45px_rgba(0,0,0,0.035)] sm:px-8 sm:py-8 ocean-card">
              <div className="flex items-end justify-between gap-4 border-b border-black/[0.08] pb-5 ocean-border">
                <div>
                  <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35 ocean-faint">
                    Your purchase
                  </p>

                  <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.035em]">
                    Your items
                  </h2>
                </div>

                <span className="text-xs text-black/35 ocean-faint">
                  {items.length} {items.length === 1 ? "item" : "items"}
                </span>
              </div>

              <div className="divide-y divide-black/[0.08] ocean-divide">
                {items.length === 0 ? (
                  <p className="py-8 text-sm text-black/45 ocean-subtle">
                    No order items found.
                  </p>
                ) : (
                  items.map((item) => {
                    const snapshot = item.product_snapshot;

                    const imageUrl =
                      snapshot &&
                      typeof snapshot.imageUrl === "string"
                        ? snapshot.imageUrl
                        : null;

                    return (
                      <div
                        key={item.id}
                        className="group flex gap-4 py-5 first:pt-6 last:pb-2 sm:gap-5"
                      >
                        <div className="relative flex h-[92px] w-[74px] shrink-0 items-center justify-center overflow-hidden bg-[#f1f1ed] ocean-image-box sm:h-[108px] sm:w-[86px]">
                          {imageUrl ? (
                            <img
                              src={imageUrl}
                              alt={item.product_name}
                              className="h-full w-full object-cover transition duration-500 ease-out group-hover:scale-[1.04]"
                            />
                          ) : (
                            <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-black/25 ocean-faint">
                              CK
                            </span>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-4">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold tracking-[-0.01em] sm:text-[15px]">
                                {item.product_name}
                              </p>

                              {item.variant_name && (
                                <p className="mt-1 text-xs text-black/45 ocean-subtle">
                                  {item.variant_name}
                                </p>
                              )}
                            </div>

                            <p className="shrink-0 text-sm font-semibold tracking-[-0.01em]">
                              {formatPrice(item.total_price_paise)}
                            </p>
                          </div>

                          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-black/40 ocean-subtle">
                            <span>Qty {item.quantity}</span>

                            <span className="h-1 w-1 rounded-full bg-black/15 ocean-dot" />

                            <span>
                              {formatPrice(item.unit_price_paise)} each
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* ===================================================
                SUMMARY
                =================================================== */}

            <aside className="h-fit">
              <div className="border border-black/[0.07] bg-white px-5 py-6 shadow-[0_12px_45px_rgba(0,0,0,0.035)] sm:px-7 sm:py-8 lg:sticky lg:top-6 ocean-card">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35 ocean-faint">
                  Payment breakdown
                </p>

                <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.035em]">
                  Order summary
                </h2>

                <div className="mt-7 space-y-4 text-sm">
                  <div className="flex min-w-0 items-center justify-between gap-4">
                    <span className="min-w-0 text-black/45 ocean-subtle">
                      Subtotal
                    </span>

                    <span className="shrink-0 text-right font-medium">
                      {formatPrice(order.subtotal_paise)}
                    </span>
                  </div>

                  {order.discount_paise > 0 && (
                    <div className="flex min-w-0 items-center justify-between gap-4">
                      <span className="min-w-0 text-black/45 ocean-subtle">
                        Discount
                      </span>

                      <span className="shrink-0 text-right font-medium text-emerald-700 ocean-green">
                        -{formatPrice(order.discount_paise)}
                      </span>
                    </div>
                  )}

                  <div className="flex min-w-0 items-center justify-between gap-4">
                    <span className="min-w-0 text-black/45 ocean-subtle">
                      Shipping
                    </span>

                    <span className="shrink-0 text-right font-medium">
                      {order.shipping_paise > 0
                        ? formatPrice(order.shipping_paise)
                        : "Free"}
                    </span>
                  </div>

                  {order.tax_paise > 0 && (
                    <div className="flex min-w-0 items-center justify-between gap-4">
                      <span className="min-w-0 text-black/45 ocean-subtle">
                        Tax
                      </span>

                      <span className="shrink-0 text-right font-medium">
                        {formatPrice(order.tax_paise)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="mt-7 border-t border-black/[0.09] pt-6 ocean-border">
                  <div className="flex min-w-0 items-center justify-between gap-4">
                    <span className="shrink-0 text-sm font-semibold">
                      Total paid
                    </span>

                    <span className="min-w-0 shrink text-right text-[1.65rem] font-semibold leading-none tracking-[-0.045em] sm:text-2xl">
                      {formatPrice(order.total_paise)}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex min-w-0 items-center justify-between gap-4 border border-black/[0.07] bg-[#f7f7f4] px-4 py-3.5 ocean-soft-card">
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/35 ocean-faint">
                      Payment status
                    </p>

                    <p className="mt-1 text-sm font-semibold">
                      {order.payment_status === "paid"
                        ? "Paid"
                        : order.payment_status}
                    </p>
                  </div>

                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[11px] text-white ocean-success-circle">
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
            <section className="mt-5 border border-black/[0.07] bg-white px-5 py-6 shadow-[0_12px_45px_rgba(0,0,0,0.035)] sm:mt-6 sm:px-8 sm:py-8 ocean-card">
              <div className="border-b border-black/[0.08] pb-5 ocean-border">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-black/35 ocean-faint">
                  Shipping details
                </p>

                <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.035em]">
                  Delivery address
                </h2>
              </div>

              <div className="grid gap-8 pt-6 sm:grid-cols-2 sm:gap-12">
                <div>
                  <p className="text-sm font-semibold">
                    {address.full_name}
                  </p>

                  <div className="mt-3 text-sm leading-6 text-black/50 ocean-subtle">
                    {address.address_line_1 && (
                      <p>{address.address_line_1}</p>
                    )}

                    {address.address_line_2 && (
                      <p>{address.address_line_2}</p>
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

                    {address.country && <p>{address.country}</p>}
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/35 ocean-faint">
                      Contact
                    </p>

                    {address.phone && (
                      <p className="mt-2 text-sm font-medium">
                        {address.phone}
                      </p>
                    )}

                    {address.email && (
                      <p className="mt-1 break-all text-sm leading-5 text-black/50 ocean-subtle">
                        {address.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/35 ocean-faint">
                      Fulfillment
                    </p>

                    <div className="mt-2 flex items-start gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-black ocean-accent-dot" />

                      <p className="text-sm font-medium leading-5">
                        {order.fulfillment_status === "unfulfilled"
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
              className="inline-flex h-12 items-center justify-center rounded-full border border-black/[0.12] bg-white px-8 text-sm font-semibold transition duration-200 hover:-translate-y-0.5 hover:border-black/30 hover:bg-[#fafaf8] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0 ocean-outline-button"
            >
              Back to Home
            </Link>

            <Link
              href="/shop"
              className="group inline-flex h-12 items-center justify-center rounded-full bg-[#111111] px-8 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-black hover:shadow-[0_12px_30px_rgba(0,0,0,0.18)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0 ocean-primary-button"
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
            <div className="mx-auto h-px w-10 bg-black/10 ocean-border" />

            <p className="mt-5 text-[10px] font-medium uppercase tracking-[0.28em] text-black/30 ocean-faint">
              Where every thread has a story.
            </p>
          </div>
        </div>

        {/* =======================================================
            C-SHELL CELEBRATION
            ======================================================= */}

        {showShellCelebration && shellsEarned > 0 && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/55 px-5 py-8 backdrop-blur-md sm:px-6 ocean-modal-backdrop">
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="shell-reward-title"
              className="shell-modal relative my-auto w-full max-w-[430px] overflow-hidden border border-white/20 bg-white p-7 shadow-[0_30px_100px_rgba(0,0,0,0.28)] sm:p-10 ocean-modal"
            >
              <div className="pointer-events-none absolute -left-20 -top-20 h-52 w-52 rounded-full bg-amber-100/70 blur-3xl ocean-modal-glow-one" />

              <div className="pointer-events-none absolute -bottom-20 -right-20 h-52 w-52 rounded-full bg-slate-100 blur-3xl ocean-modal-glow-two" />

              <div className="relative">
                <div className="flex items-center justify-between">
                  <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-black/35 ocean-faint">
                    Coastal Kits Rewards
                  </p>

                  <button
                    type="button"
                    aria-label="Close reward celebration"
                    onClick={() =>
                      setShowShellCelebration(false)
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-black/[0.08] text-sm text-black/40 transition hover:border-black/20 hover:text-black focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ocean-close-button"
                  >
                    ×
                  </button>
                </div>

                <div className="mx-auto mt-8 flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-[#111111] shadow-[0_16px_35px_rgba(0,0,0,0.18)] ocean-success-circle">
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

                  <p className="mt-2 text-sm text-black/50 ocean-subtle">
                    You earned C-Shells with this order.
                  </p>
                </div>

                {/* =================================================
                    FIXED SHELL IMAGE
                    No /seashell.png dependency.
                    ================================================= */}

                <div className="mx-auto mt-7 flex w-fit items-center gap-3 border border-black/[0.07] bg-[#f7f7f4] px-6 py-4 ocean-soft-card">
                  <div className="flex h-10 w-10 items-center justify-center text-[#b9823c] ocean-shell-icon">
                    <ShellIcon className="h-10 w-10" />
                  </div>

                  <div className="text-left">
                    <p className="text-3xl font-bold tracking-[-0.04em]">
                      +{shellsEarned}
                    </p>

                    <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/40 ocean-faint">
                      C-Shells
                    </p>
                  </div>
                </div>

                <p className="mx-auto mt-5 max-w-sm text-center text-sm leading-6 text-black/45 ocean-subtle">
                  Your C-Shells have been added to your Coastal Kits rewards
                  balance.
                </p>

                <button
                  type="button"
                  onClick={() =>
                    setShowShellCelebration(false)
                  }
                  className="mt-7 h-12 w-full rounded-full bg-[#111111] px-6 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(0,0,0,0.14)] transition duration-200 hover:-translate-y-0.5 hover:bg-black focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 active:translate-y-0 ocean-primary-button"
                >
                  Awesome
                </button>

                <p className="mt-4 text-center text-[10px] text-black/30 ocean-faint">
                  1 C-Shell = ₹1
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <OceanModeStyles />
    </>
  );
}

/*
 * =========================================================
 * OCEAN MODE
 * =========================================================
 */

function OceanModeStyles() {
  return (
    <style jsx global>{`
      /*
       * =====================================================
       * PAGE
       * =====================================================
       */

      :global(.ocean-mode) .ocean-page {
        background:
          radial-gradient(
            circle at 12% 5%,
            rgba(39, 193, 214, 0.11),
            transparent 28%
          ),
          radial-gradient(
            circle at 88% 12%,
            rgba(0, 119, 139, 0.12),
            transparent 30%
          ),
          linear-gradient(
            180deg,
            #06151a 0%,
            #071c22 45%,
            #06151a 100%
          ) !important;

        color: #e8fbff !important;
      }

      :global(.ocean-mode) .ocean-page::before {
        content: "";
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 0;
        opacity: 0.32;
        background-image:
          radial-gradient(
            circle at 20% 20%,
            rgba(76, 219, 235, 0.08) 0 1px,
            transparent 1.5px
          ),
          radial-gradient(
            circle at 80% 70%,
            rgba(76, 219, 235, 0.055) 0 1px,
            transparent 1.5px
          );
        background-size: 46px 46px, 64px 64px;
      }

      :global(.ocean-mode) .ocean-page > div {
        position: relative;
        z-index: 1;
      }

      /*
       * =====================================================
       * TEXT
       * =====================================================
       */

      :global(.ocean-mode) .ocean-page .text-black,
      :global(.ocean-mode) .ocean-page .text-\\[\\#111111\\] {
        color: #e8fbff !important;
      }

      :global(.ocean-mode) .ocean-page .text-black\\/45 {
        color: rgba(205, 239, 245, 0.58) !important;
      }

      :global(.ocean-mode) .ocean-page .text-black\\/50 {
        color: rgba(205, 239, 245, 0.62) !important;
      }

      :global(.ocean-mode) .ocean-page .text-black\\/40 {
        color: rgba(187, 232, 241, 0.52) !important;
      }

      :global(.ocean-mode) .ocean-page .text-black\\/35 {
        color: rgba(177, 226, 235, 0.44) !important;
      }

      :global(.ocean-mode) .ocean-page .text-black\\/30 {
        color: rgba(168, 221, 231, 0.36) !important;
      }

      :global(.ocean-mode) .ocean-page .text-black\\/25 {
        color: rgba(162, 216, 227, 0.30) !important;
      }

      :global(.ocean-mode) .ocean-heading {
        color: #ecfcff !important;
        text-shadow: 0 0 36px rgba(41, 207, 230, 0.08);
      }

      /*
       * =====================================================
       * CARDS
       * =====================================================
       */

      :global(.ocean-mode) .ocean-card,
      :global(.ocean-mode) .ocean-hero {
        background:
          linear-gradient(
            145deg,
            rgba(10, 40, 48, 0.97),
            rgba(6, 27, 34, 0.97)
          ) !important;

        border-color: rgba(103, 210, 226, 0.13) !important;

        box-shadow:
          0 24px 70px rgba(0, 0, 0, 0.24),
          inset 0 1px 0 rgba(151, 231, 242, 0.025) !important;
      }

      :global(.ocean-mode) .ocean-hero {
        min-height: 0;
      }

      :global(.ocean-mode) .ocean-soft-card {
        background:
          linear-gradient(
            145deg,
            rgba(13, 49, 58, 0.92),
            rgba(8, 34, 42, 0.92)
          ) !important;

        border-color: rgba(93, 205, 222, 0.13) !important;
      }

      :global(.ocean-mode) .ocean-image-box {
        background:
          linear-gradient(
            145deg,
            #0d3039,
            #09252d
          ) !important;
      }

      /*
       * =====================================================
       * SHELL ICON
       * =====================================================
       */

      :global(.ocean-mode) .ocean-shell-icon {
        color: #f1c27d !important;
        filter: drop-shadow(
          0 4px 10px rgba(241, 194, 125, 0.14)
        );
      }

      /*
       * =====================================================
       * HERO GLOW
       * =====================================================
       */

      :global(.ocean-mode) .ocean-hero-glow {
        background: rgba(30, 193, 217, 0.16) !important;
      }

      /*
       * =====================================================
       * SUCCESS ICON
       * =====================================================
       */

      :global(.ocean-mode) .ocean-success-circle {
        background:
          linear-gradient(
            145deg,
            #0e8297,
            #075467
          ) !important;

        box-shadow:
          0 14px 35px rgba(0, 185, 211, 0.18),
          0 0 35px rgba(20, 194, 220, 0.10) !important;
      }

      :global(.ocean-mode) .ocean-success-dot,
      :global(.ocean-mode) .ocean-accent-dot {
        background: #43d9e8 !important;
      }

      /*
       * =====================================================
       * BORDERS / DIVIDERS
       * =====================================================
       */

      :global(.ocean-mode) .ocean-border {
        border-color: rgba(112, 214, 228, 0.13) !important;
        background: rgba(112, 214, 228, 0.13) !important;
      }

      :global(.ocean-mode) .ocean-divider {
        border-color: rgba(112, 214, 228, 0.13) !important;
      }

      :global(.ocean-mode) .ocean-divide > :not([hidden]) ~ :not([hidden]) {
        border-color: rgba(112, 214, 228, 0.11) !important;
      }

      /*
       * =====================================================
       * GREEN REWARD TEXT
       * =====================================================
       */

      :global(.ocean-mode) .ocean-green {
        color: #52e1b0 !important;
      }

      /*
       * =====================================================
       * PRIMARY BUTTONS
       * =====================================================
       */

      :global(.ocean-mode) .ocean-primary-button,
      :global(.ocean-mode) .ocean-dark-button {
        background:
          linear-gradient(
            135deg,
            #0b8296,
            #07586b
          ) !important;

        color: #effeff !important;

        box-shadow:
          0 14px 35px rgba(0, 184, 211, 0.15) !important;
      }

      :global(.ocean-mode) .ocean-primary-button:hover,
      :global(.ocean-mode) .ocean-dark-button:hover {
        background:
          linear-gradient(
            135deg,
            #0e9aaf,
            #086a7f
          ) !important;
      }

      /*
       * =====================================================
       * OUTLINE BUTTON
       * =====================================================
       */

      :global(.ocean-mode) .ocean-outline-button {
        background: rgba(8, 34, 42, 0.65) !important;
        border-color: rgba(112, 214, 228, 0.18) !important;
        color: #dffaff !important;
      }

      :global(.ocean-mode) .ocean-outline-button:hover {
        background: rgba(12, 49, 59, 0.9) !important;
        border-color: rgba(75, 207, 225, 0.36) !important;
      }

      /*
       * =====================================================
       * MODAL
       * =====================================================
       */

      :global(.ocean-mode) .ocean-modal-backdrop {
        background: rgba(1, 13, 17, 0.78) !important;
      }

      :global(.ocean-mode) .ocean-modal {
        background:
          linear-gradient(
            145deg,
            #0b3039,
            #071f27
          ) !important;

        border-color: rgba(104, 220, 234, 0.18) !important;
        color: #e9fcff !important;

        box-shadow:
          0 35px 110px rgba(0, 0, 0, 0.48),
          0 0 55px rgba(16, 187, 211, 0.08) !important;
      }

      :global(.ocean-mode) .ocean-modal-glow-one {
        background: rgba(24, 194, 216, 0.12) !important;
      }

      :global(.ocean-mode) .ocean-modal-glow-two {
        background: rgba(34, 115, 132, 0.12) !important;
      }

      :global(.ocean-mode) .ocean-close-button {
        border-color: rgba(113, 214, 228, 0.15) !important;
        color: rgba(201, 240, 246, 0.58) !important;
      }

      :global(.ocean-mode) .ocean-close-button:hover {
        border-color: rgba(91, 215, 232, 0.35) !important;
        color: #eaffff !important;
      }

      /*
       * =====================================================
       * REDUCED MOTION
       * =====================================================
       */

      @media (prefers-reduced-motion: reduce) {
        :global(.ocean-mode) .ocean-page *,
        :global(.ocean-mode) .ocean-page *::before,
        :global(.ocean-mode) .ocean-page *::after {
          scroll-behavior: auto !important;
        }
      }
    `}</style>
  );
}

export default function SuccessPage() {
  return (
    <Suspense
      fallback={
        <>
          <main className="min-h-screen bg-[#f5f5f2] text-[#111111] ocean-page">
            <div className="flex min-h-screen items-center justify-center">
              <p className="text-sm text-black/40 ocean-subtle">
                Loading order details...
              </p>
            </div>
          </main>

          <OceanModeStyles />
        </>
      }
    >
      <SuccessPageContent />
    </Suspense>
  );
}