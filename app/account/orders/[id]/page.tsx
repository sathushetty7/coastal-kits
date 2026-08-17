import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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

type Address = {
  full_name?: string | null;
  name?: string | null;
  phone?: string | null;
  address_line_1?: string | null;
  address_line_2?: string | null;
  city?: string | null;
  state?: string | null;
  postal_code?: string | null;
  pincode?: string | null;
  country?: string | null;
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
  shipping_address: Address | null;
  billing_address: Address | null;
  customer_note: string | null;
  seashell_discount_paise: number;
  created_at: string;
  updated_at: string;
  order_items: OrderItem[];
};

type PageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function OrderDetailsPage({
  params,
}: PageProps) {
  const { id } = await params;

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
   * LOAD ORDER
   * =========================================================
   */

  const {
    data: order,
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
      shipping_address,
      billing_address,
      customer_note,
      seashell_discount_paise,
      created_at,
      updated_at,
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
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    console.error(
      "ORDER DETAILS ERROR:",
      error,
    );

    throw new Error(
      "Unable to load this order.",
    );
  }

  if (!order) {
    notFound();
  }

  const safeOrder = order as Order;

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
        currency:
          safeOrder.currency ||
          "INR",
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
        month: "long",
        year: "numeric",
      },
    ).format(
      new Date(date),
    );
  }

  function formatDateTime(
    date: string,
  ) {
    return new Intl.DateTimeFormat(
      "en-IN",
      {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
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

      case "processing":
        return "Processing";

      case "completed":
        return "Completed";

      case "cancelled":
        return "Cancelled";

      case "failed":
        return "Failed";

      case "paid":
        return "Paid";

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

      case "fulfilled":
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

  function getImageUrl(
    item: OrderItem,
  ) {
    const snapshot =
      item.product_snapshot;

    if (!snapshot) {
      return null;
    }

    const keys = [
      "image_url",
      "imageUrl",
      "image",
      "thumbnail",
      "thumbnail_url",
    ];

    for (const key of keys) {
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

  function getAddressLines(
    address: Address | null,
  ) {
    if (!address) {
      return [];
    }

    const lines: string[] = [];

    const name =
      address.full_name ||
      address.name;

    if (name) {
      lines.push(name);
    }

    if (address.phone) {
      lines.push(
        address.phone,
      );
    }

    if (
      address.address_line_1
    ) {
      lines.push(
        address.address_line_1,
      );
    }

    if (
      address.address_line_2
    ) {
      lines.push(
        address.address_line_2,
      );
    }

    const cityStateParts = [
      address.city,
      address.state,
    ].filter(Boolean);

    if (
      cityStateParts.length >
      0
    ) {
      lines.push(
        cityStateParts.join(
          ", ",
        ),
      );
    }

    const postalCode =
      address.postal_code ||
      address.pincode;

    if (postalCode) {
      lines.push(
        postalCode,
      );
    }

    if (address.country) {
      lines.push(
        address.country,
      );
    }

    return lines;
  }

  const itemCount =
    safeOrder.order_items.reduce(
      (
        total,
        item,
      ) =>
        total +
        Number(
          item.quantity ?? 0,
        ),
      0,
    );

  const shippingLines =
    getAddressLines(
      safeOrder.shipping_address,
    );

  /*
   * =========================================================
   * TIMELINE
   * =========================================================
   */

  const isPaid =
    safeOrder.payment_status?.toLowerCase() ===
    "paid";

  const isConfirmed =
    [
      "confirmed",
      "processing",
      "completed",
    ].includes(
      safeOrder.status?.toLowerCase(),
    );

  const fulfillmentStatus =
    safeOrder.fulfillment_status?.toLowerCase();

  const isShipped =
    [
      "fulfilled",
      "shipped",
      "received",
      "delivered",
    ].includes(
      fulfillmentStatus,
    );

  const isReceived =
    fulfillmentStatus ===
    "received";

  const isDelivered =
    fulfillmentStatus ===
    "delivered";

  const isCancelled =
    safeOrder.status?.toLowerCase() ===
    "cancelled";

  return (
    <>
      <style>{`
        /*
         * =========================================================
         * ORDER PAGE THEME
         * =========================================================
         */

        .order-details-page {
          --page-bg: #f6f6f3;

          --surface: #ffffff;
          --surface-soft: #f0f0ed;

          --heading: #111111;
          --body: #111111;
          --muted: rgba(17,17,17,0.45);
          --faint: rgba(17,17,17,0.30);

          --border: rgba(0,0,0,0.08);
          --border-soft: rgba(0,0,0,0.07);

          --accent: #087f8c;

          background-color: var(--page-bg);
          color: var(--body);
        }

        /*
         * =========================================================
         * OCEAN MODE
         * =========================================================
         */

        .ocean-mode .order-details-page,
        .order-details-page.ocean-mode {
          --page-bg: #041d25;

          --surface: #062832;
          --surface-soft: #0b3039;

          --heading: #edfafd;
          --body: #d9f0f3;
          --muted: rgba(146,197,205,0.55);
          --faint: rgba(121,183,192,0.35);

          --border: rgba(103,213,223,0.10);
          --border-soft: rgba(103,213,223,0.07);

          --accent: #62dce7;
        }

        /*
         * =========================================================
         * CRITICAL FIX:
         *
         * The header was receiving a dark background from another
         * global selector.
         *
         * Force the ENTIRE HEADER AREA to remain transparent.
         *
         * Not just h1.
         * Not just h2.
         * The complete header and its direct wrappers.
         * =========================================================
         */

        .order-details-page .order-page-header,
        .order-details-page .order-page-header > div,
        .order-details-page .order-page-header > div > div,
        .order-details-page .order-page-header h1,
        .order-details-page .order-page-header h2,
        .order-details-page .order-page-header h3,
        .order-details-page .order-page-header p,
        .order-details-page .order-page-header a {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
          box-shadow: none !important;
        }

        /*
         * Also protect headings anywhere inside this page.
         */

        .order-details-page h1,
        .order-details-page h2,
        .order-details-page h3 {
          background: transparent !important;
          background-color: transparent !important;
          background-image: none !important;
        }

        /*
         * =========================================================
         * THEME CLASSES
         * =========================================================
         */

        .order-details-page .theme-surface {
          background-color: var(--surface);
          border-color: var(--border);
        }

        .order-details-page .theme-heading {
          color: var(--heading);
        }

        .order-details-page .theme-body {
          color: var(--body);
        }

        .order-details-page .theme-muted {
          color: var(--muted);
        }

        .order-details-page .theme-faint {
          color: var(--faint);
        }

        .order-details-page .theme-border {
          border-color: var(--border);
        }

        .order-details-page .theme-accent {
          color: var(--accent);
        }

        /*
         * =========================================================
         * OCEAN ATMOSPHERE
         * =========================================================
         */

        .order-details-page .ocean-decoration {
          opacity: 0;
          pointer-events: none;
        }

        .ocean-mode .order-details-page .ocean-decoration,
        .order-details-page.ocean-mode .ocean-decoration {
          opacity: 1;
        }

        /*
         * =========================================================
         * PAYMENT PANEL
         * =========================================================
         */

        .order-details-page .payment-panel {
          background:
            linear-gradient(
              135deg,
              #171717 0%,
              #0d0d0d 100%
            );
          color: white;
        }

        .ocean-mode .order-details-page .payment-panel,
        .order-details-page.ocean-mode .payment-panel {
          background:
            radial-gradient(
              circle at 88% 8%,
              rgba(98,220,231,0.08),
              transparent 28%
            ),
            linear-gradient(
              135deg,
              #07333d 0%,
              #041d25 100%
            );
          color: #effcff;
        }

        /*
         * =========================================================
         * ITEM HOVER
         * =========================================================
         */

        .order-details-page .order-item-row:hover {
          background-color: rgba(0,0,0,0.012);
        }

        .ocean-mode .order-details-page .order-item-row:hover,
        .order-details-page.ocean-mode .order-item-row:hover {
          background-color: rgba(116,220,230,0.018);
        }

        /*
         * =========================================================
         * PRODUCT PLACEHOLDER
         * =========================================================
         */

        .order-details-page .product-placeholder {
          background-color: #f0f0ed;
        }

        .ocean-mode .order-details-page .product-placeholder,
        .order-details-page.ocean-mode .product-placeholder {
          background-color: #0b3039;
        }
      `}</style>

      <main className="order-details-page min-h-screen">

        {/* =====================================================
            OCEAN ATMOSPHERE
            ===================================================== */}

        <div className="relative overflow-hidden">

          <div
            aria-hidden="true"
            className="ocean-decoration pointer-events-none absolute -left-40 top-40 h-[500px] w-[500px] rounded-full border border-[#65d7e2]/[0.035]"
          />

          <div
            aria-hidden="true"
            className="ocean-decoration pointer-events-none absolute -right-52 top-20 h-[650px] w-[650px] rounded-full border border-[#65d7e2]/[0.035]"
          />

          <div
            aria-hidden="true"
            className="ocean-decoration pointer-events-none absolute right-20 top-[520px] h-[320px] w-[320px] rounded-full border border-[#65d7e2]/[0.025]"
          />

          <div className="relative mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">

            {/* =================================================
                HEADER

                IMPORTANT:
                There is NO background on this header.
                ================================================= */}

            <header className="order-page-header border-b theme-border bg-transparent !bg-transparent pb-8 shadow-none sm:pb-10">

              <Link
                href="/account/orders"
                className="
                  group
                  inline-flex
                  items-center
                  gap-2
                  bg-transparent
                  text-xs
                  font-medium
                  text-black/40
                  transition-colors
                  duration-200
                  hover:text-black

                  [.ocean-mode_&]:text-[#8fcbd3]/55
                  [.ocean-mode_&]:hover:text-[#72dce6]
                "
              >

                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-x-0.5"
                >
                  ←
                </span>

                My Orders

              </Link>

              <div className="mt-8 flex flex-col gap-7 bg-transparent lg:flex-row lg:items-end lg:justify-between">

                <div className="bg-transparent">

                  <p className="theme-accent bg-transparent text-[10px] font-semibold uppercase tracking-[0.28em]">
                    Coastal Kits / Order
                  </p>

                  <h1 className="theme-heading bg-transparent !bg-transparent mt-4 text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                    {safeOrder.order_number}
                  </h1>

                  <p className="theme-muted bg-transparent mt-5 text-sm">
                    Placed on{" "}
                    {formatDate(
                      safeOrder.created_at,
                    )}
                  </p>

                </div>

                <div className="flex flex-wrap items-center gap-2 bg-transparent">

                  <span
                    className="
                      inline-flex
                      items-center
                      rounded-full
                      bg-black
                      px-4
                      py-2
                      text-[11px]
                      font-semibold
                      text-white

                      [.ocean-mode_&]:bg-[#62dce7]
                      [.ocean-mode_&]:text-[#03252d]
                      [.ocean-mode_&]:shadow-[0_8px_25px_rgba(57,204,219,0.12)]
                    "
                  >
                    {getStatusLabel(
                      safeOrder.status,
                    )}
                  </span>

                  <span
                    className="
                      inline-flex
                      items-center
                      rounded-full
                      border
                      border-black/[0.08]
                      bg-white
                      px-4
                      py-2
                      text-[11px]
                      font-medium
                      text-black/55
                      shadow-[0_4px_16px_rgba(0,0,0,0.03)]

                      [.ocean-mode_&]:border-[#67d5df]/[0.12]
                      [.ocean-mode_&]:bg-[#062832]
                      [.ocean-mode_&]:text-[#9ed1d8]/70
                    "
                  >
                    {getFulfillmentLabel(
                      safeOrder.fulfillment_status,
                    )}
                  </span>

                </div>

              </div>
            </header>

            {/* =================================================
                ORDER TIMELINE
                ================================================= */}

            <section className="theme-surface relative mt-8 overflow-hidden rounded-[24px] border shadow-[0_18px_60px_rgba(0,0,0,0.04)]">

              <div className="ocean-decoration absolute -right-24 -top-24 h-64 w-64 rounded-full border border-[#67d5df]/[0.045]" />

              <div className="relative border-b theme-border px-6 py-7 sm:px-9 sm:py-8">

                <p className="theme-accent text-[10px] font-semibold uppercase tracking-[0.22em]">
                  Order status
                </p>

                <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">

                  <h2 className="theme-heading !bg-transparent text-2xl font-semibold tracking-[-0.035em]">
                    Your order journey
                  </h2>

                  <p className="theme-faint text-xs">
                    Updated{" "}
                    {formatDateTime(
                      safeOrder.updated_at,
                    )}
                  </p>

                </div>

              </div>

              <div className="px-6 py-8 sm:px-9 sm:py-10">

                <div className="max-w-3xl">

                  <TimelineStep
                    number="01"
                    title="Order placed"
                    description={formatDateTime(
                      safeOrder.created_at,
                    )}
                    active={!isCancelled}
                    completed
                  />

                  <TimelineStep
                    number="02"
                    title="Payment confirmed"
                    description={
                      isPaid
                        ? "Payment successfully received."
                        : "Payment is still pending."
                    }
                    active={
                      isPaid &&
                      !isCancelled
                    }
                    completed={isPaid}
                  />

                  <TimelineStep
                    number="03"
                    title="Order confirmed"
                    description={
                      isConfirmed
                        ? "Your order has been confirmed."
                        : "Waiting for order confirmation."
                    }
                    active={
                      isConfirmed &&
                      !isCancelled
                    }
                    completed={isConfirmed}
                  />

                  <TimelineStep
                    number="04"
                    title="Shipped"
                    description={
                      isShipped
                        ? "Your order has been shipped."
                        : "Your order has not been shipped yet."
                    }
                    active={
                      isShipped &&
                      !isCancelled
                    }
                    completed={isShipped}
                  />

                  <TimelineStep
                    number="05"
                    title="Received"
                    description={
                      isReceived
                        ? "Your order has been received."
                        : isDelivered
                        ? "Your order has been delivered."
                        : "Your order is on its way to you."
                    }
                    active={
                      isReceived &&
                      !isCancelled
                    }
                    completed={isReceived}
                    last
                  />

                </div>

                {isCancelled && (
                  <div className="mt-2 rounded-[14px] border border-red-200/70 bg-red-50 p-4 [.ocean-mode_&]:border-red-400/20 [.ocean-mode_&]:bg-red-950/30">

                    <p className="bg-transparent text-sm font-semibold text-red-800 [.ocean-mode_&]:text-red-300">
                      Order cancelled
                    </p>

                    <p className="mt-1 bg-transparent text-xs leading-5 text-red-700/70 [.ocean-mode_&]:text-red-300/60">
                      This order has been cancelled.
                    </p>

                  </div>
                )}

              </div>
            </section>

            {/* =================================================
                ITEMS
                ================================================= */}

            <section className="theme-surface relative mt-8 overflow-hidden rounded-[24px] border shadow-[0_18px_60px_rgba(0,0,0,0.035)]">

              <div className="border-b theme-border px-6 py-7 sm:px-9 sm:py-8">

                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">

                  <div className="bg-transparent">

                    <p className="theme-accent bg-transparent text-[10px] font-semibold uppercase tracking-[0.22em]">
                      Order items
                    </p>

                    <h2 className="theme-heading !bg-transparent mt-3 text-2xl font-semibold tracking-[-0.035em]">
                      What you ordered
                    </h2>

                  </div>

                  <span className="theme-muted text-xs">
                    {itemCount}{" "}
                    {itemCount === 1
                      ? "item"
                      : "items"}
                  </span>

                </div>

              </div>

              <div className="divide-y divide-black/[0.07] [.ocean-mode_&]:divide-[#67d5df]/[0.07]">

                {safeOrder.order_items.map(
                  (item) => {

                    const imageUrl =
                      getImageUrl(
                        item,
                      );

                    return (
                      <div
                        key={item.id}
                        className="order-item-row group flex gap-4 p-5 transition-colors duration-200 sm:gap-6 sm:p-7"
                      >

                        <div className="product-placeholder h-28 w-[92px] shrink-0 overflow-hidden rounded-[14px] sm:h-32 sm:w-[108px]">

                          {imageUrl ? (
                            <img
                              src={
                                imageUrl
                              }
                              alt={
                                item.product_name
                              }
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <span className="px-2 text-center text-[8px] font-semibold uppercase tracking-[0.15em] text-black/20 [.ocean-mode_&]:text-[#75cdd7]/25">
                                Coastal Kits
                              </span>
                            </div>
                          )}

                        </div>

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">

                            <div className="min-w-0">

                              <h3 className="theme-heading !bg-transparent truncate text-sm font-semibold sm:text-base">
                                {item.product_name}
                              </h3>

                              {item.variant_name && (
                                <p className="theme-muted mt-1.5 text-sm">
                                  {item.variant_name}
                                </p>
                              )}

                              {item.sku && (
                                <p className="theme-faint mt-1 text-[11px]">
                                  SKU:{" "}
                                  {item.sku}
                                </p>
                              )}

                            </div>

                            <p className="theme-heading !bg-transparent shrink-0 text-sm font-semibold sm:text-base">
                              {formatPrice(
                                Number(
                                  item.total_price_paise ??
                                    0,
                                ),
                              )}
                            </p>

                          </div>

                          <div className="theme-muted mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[11px]">

                            <span>
                              Quantity:{" "}
                              {item.quantity}
                            </span>

                            <span>
                              Unit price:{" "}
                              {formatPrice(
                                Number(
                                  item.unit_price_paise ??
                                    0,
                                ),
                              )}
                            </span>

                          </div>

                        </div>
                      </div>
                    );
                  },
                )}

              </div>
            </section>

            {/* =================================================
                PAYMENT SUMMARY
                ================================================= */}

            <section className="payment-panel relative mt-8 overflow-hidden rounded-[24px] shadow-[0_20px_60px_rgba(0,0,0,0.12)]">

              <div className="ocean-decoration absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#67dce7]/[0.08]" />

              <div className="ocean-decoration absolute -right-10 -top-10 h-44 w-44 rounded-full border border-[#67dce7]/[0.055]" />

              <div className="relative px-6 py-8 sm:px-9 sm:py-10">

                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">

                  <div className="bg-transparent">

                    <p className="bg-transparent text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35 [.ocean-mode_&]:text-[#67c9d4]/50">
                      Payment summary
                    </p>

                    <h2 className="!bg-transparent mt-3 text-2xl font-semibold tracking-[-0.035em] text-white [.ocean-mode_&]:text-[#effcff]">
                      Order total
                    </h2>

                  </div>

                  <p className="bg-transparent text-[11px] uppercase tracking-[0.12em] text-white/30 [.ocean-mode_&]:text-[#73c5ce]/40">
                    {safeOrder.currency ||
                      "INR"}
                  </p>

                </div>

                <div className="mt-8 max-w-2xl space-y-4 text-sm">

                  <SummaryRow
                    label="Subtotal"
                    value={formatPrice(
                      Number(
                        safeOrder.subtotal_paise ??
                          0,
                      ),
                    )}
                  />

                  {Number(
                    safeOrder.discount_paise ??
                      0,
                  ) > 0 && (
                    <SummaryRow
                      label="Discount"
                      value={`−${formatPrice(
                        Number(
                          safeOrder.discount_paise,
                        ),
                      )}`}
                    />
                  )}

                  {Number(
                    safeOrder.seashell_discount_paise ??
                      0,
                  ) > 0 && (
                    <SummaryRow
                      label="C-Shells used"
                      value={`−${formatPrice(
                        Number(
                          safeOrder.seashell_discount_paise,
                        ),
                      )}`}
                    />
                  )}

                  <SummaryRow
                    label="Shipping"
                    value={
                      Number(
                        safeOrder.shipping_paise ??
                          0,
                      ) === 0
                        ? "Free"
                        : formatPrice(
                            Number(
                              safeOrder.shipping_paise,
                            ),
                          )
                    }
                  />

                  {Number(
                    safeOrder.tax_paise ??
                      0,
                  ) > 0 && (
                    <SummaryRow
                      label="Tax"
                      value={formatPrice(
                        Number(
                          safeOrder.tax_paise,
                        ),
                      )}
                    />
                  )}

                </div>

                <div className="relative mt-7 max-w-2xl border-t border-white/[0.14] pt-7 [.ocean-mode_&]:border-[#74dce6]/[0.12]">

                  <div className="flex items-end justify-between gap-6">

                    <span className="bg-transparent text-sm font-semibold text-white [.ocean-mode_&]:text-[#e9fafd]">
                      Total
                    </span>

                    <span className="bg-transparent text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl [.ocean-mode_&]:text-[#70e0ea]">
                      {formatPrice(
                        Number(
                          safeOrder.total_paise ??
                            0,
                        ),
                      )}
                    </span>

                  </div>

                  <p className="mt-3 bg-transparent text-[11px] text-white/35 [.ocean-mode_&]:text-[#76b8c0]/40">
                    Payment status:{" "}
                    {getStatusLabel(
                      safeOrder.payment_status,
                    )}
                  </p>

                </div>

              </div>
            </section>

            {/* =================================================
                ADDRESSES
                ================================================= */}

            <div className="mt-8 grid gap-5 md:grid-cols-2">

              <AddressCard
                title="Shipping address"
                lines={shippingLines}
              />

              {safeOrder.billing_address && (
                <AddressCard
                  title="Billing address"
                  lines={getAddressLines(
                    safeOrder.billing_address,
                  )}
                />
              )}

            </div>

            {/* =================================================
                CUSTOMER NOTE
                ================================================= */}

            {safeOrder.customer_note && (
              <section className="theme-surface mt-8 rounded-[24px] border p-6 shadow-[0_18px_60px_rgba(0,0,0,0.025)] sm:p-9">

                <p className="theme-accent text-[10px] font-semibold uppercase tracking-[0.22em]">
                  Your note
                </p>

                <p className="theme-muted mt-5 max-w-3xl text-sm leading-7">
                  {safeOrder.customer_note}
                </p>

              </section>
            )}

            {/* =================================================
                FOOTER ACTIONS
                ================================================= */}

            <div className="mt-10 flex flex-col gap-3 border-t theme-border pt-7 sm:flex-row">

              <Link
                href="/account/orders"
                className="
                  group
                  flex
                  h-12
                  items-center
                  justify-center
                  gap-2
                  rounded-full
                  border
                  border-black/[0.13]
                  bg-transparent
                  px-6
                  text-sm
                  font-semibold
                  text-black
                  transition-all
                  duration-200
                  hover:border-black/25
                  hover:bg-black/[0.02]
                  active:scale-[0.985]

                  [.ocean-mode_&]:border-[#67d5df]/[0.14]
                  [.ocean-mode_&]:bg-[#062832]/70
                  [.ocean-mode_&]:text-[#b9e2e7]
                  [.ocean-mode_&]:hover:border-[#67d5df]/[0.28]
                  [.ocean-mode_&]:hover:bg-[#07333d]
                "
              >

                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:-translate-x-0.5"
                >
                  ←
                </span>

                Back to Orders

              </Link>

              <Link
                href="/shop"
                className="
                  group
                  flex
                  h-12
                  items-center
                  justify-center
                  gap-3
                  rounded-full
                  bg-black
                  px-6
                  text-sm
                  font-semibold
                  text-white
                  shadow-[0_10px_30px_rgba(0,0,0,0.10)]
                  transition-all
                  duration-200
                  hover:bg-[#222]
                  hover:shadow-[0_14px_35px_rgba(0,0,0,0.15)]
                  active:scale-[0.985]

                  [.ocean-mode_&]:bg-[#62dce7]
                  [.ocean-mode_&]:text-[#03252d]
                  [.ocean-mode_&]:hover:bg-[#76e5ee]
                  [.ocean-mode_&]:hover:shadow-[0_14px_35px_rgba(55,205,222,0.18)]
                "
              >

                Continue Shopping

                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>

              </Link>

            </div>

            <p className="theme-faint mt-8 text-center text-[10px] font-medium uppercase tracking-[0.2em]">
              Where every thread has a story.
            </p>

          </div>
        </div>
      </main>
    </>
  );
}

/* =========================================================
   SUMMARY ROW
========================================================= */

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-6">

      <span className="text-white/45 [.ocean-mode_&]:text-[#8ebfc7]/55">
        {label}
      </span>

      <span className="font-medium text-white/85 [.ocean-mode_&]:text-[#e1f5f8]/85">
        {value}
      </span>

    </div>
  );
}

/* =========================================================
   ADDRESS CARD
========================================================= */

function AddressCard({
  title,
  lines,
}: {
  title: string;
  lines: string[];
}) {
  return (
    <section className="theme-surface rounded-[24px] border p-6 shadow-[0_18px_60px_rgba(0,0,0,0.025)] sm:p-8">

      <div className="flex items-center justify-between gap-4">

        <p className="theme-accent text-[10px] font-semibold uppercase tracking-[0.22em]">
          {title}
        </p>

        <span className="h-1.5 w-1.5 rounded-full bg-black/20 [.ocean-mode_&]:bg-[#62dce7]/45" />

      </div>

      {lines.length > 0 ? (
        <div className="theme-muted mt-6 space-y-1 text-sm leading-6">

          {lines.map(
            (
              line,
              index,
            ) => (
              <p
                key={`${line}-${index}`}
                className={
                  index === 0
                    ? "theme-heading font-semibold"
                    : undefined
                }
              >
                {line}
              </p>
            ),
          )}

        </div>
      ) : (
        <p className="theme-faint mt-6 text-sm">
          Address information is unavailable.
        </p>
      )}

    </section>
  );
}

/* =========================================================
   TIMELINE STEP
========================================================= */

function TimelineStep({
  number,
  title,
  description,
  active,
  completed,
  last = false,
}: {
  number: string;
  title: string;
  description: string;
  active: boolean;
  completed: boolean;
  last?: boolean;
}) {
  return (
    <div className="flex gap-4 sm:gap-5">

      <div className="flex flex-col items-center">

        <div
          className={`
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-full
            text-[10px]
            font-semibold

            ${
              completed
                ? `
                  bg-black
                  text-white

                  [.ocean-mode_&]:bg-[#62dce7]
                  [.ocean-mode_&]:text-[#03252d]
                `
                : active
                ? `
                  border
                  border-black/20
                  bg-black/[0.035]
                  text-black

                  [.ocean-mode_&]:border-[#62dce7]/50
                  [.ocean-mode_&]:bg-[#62dce7]/10
                  [.ocean-mode_&]:text-[#62dce7]
                `
                : `
                  border
                  border-black/[0.08]
                  bg-black/[0.035]
                  text-black/30

                  [.ocean-mode_&]:border-[#67d5df]/[0.10]
                  [.ocean-mode_&]:bg-[#062832]
                  [.ocean-mode_&]:text-[#659aa3]/35
                `
            }
          `}
        >
          {completed
            ? "✓"
            : number}
        </div>

        {!last && (
          <div
            className={`
              mt-2
              h-12
              w-px

              ${
                completed
                  ? `
                    bg-black/20
                    [.ocean-mode_&]:bg-[#62dce7]/30
                  `
                  : `
                    bg-black/[0.08]
                    [.ocean-mode_&]:bg-[#67d5df]/[0.08]
                  `
              }
            `}
          />
        )}

      </div>

      <div className="pb-8">

        <p
          className={`
            bg-transparent
            text-sm
            font-semibold

            ${
              active
                ? `
                  text-black
                  [.ocean-mode_&]:text-[#edfafd]
                `
                : `
                  text-black/35
                  [.ocean-mode_&]:text-[#719ca4]/40
                `
            }
          `}
        >
          {title}
        </p>

        <p className="mt-1 bg-transparent text-xs leading-5 text-black/40 [.ocean-mode_&]:text-[#7eaeb6]/45">
          {description}
        </p>

      </div>

    </div>
  );
}