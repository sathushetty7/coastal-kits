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
   *
   * The user_id condition is critical.
   *
   * Even if somebody knows another order UUID, they cannot
   * load that order through this page.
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

      default:
        return (
          status || "Pending"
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
          status || "Not shipped"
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

    const cityStateParts =
      [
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
    safeOrder.payment_status ===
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
    ].includes(fulfillmentStatus);

  const isReceived =
    fulfillmentStatus === "received";

  const isDelivered =
    fulfillmentStatus === "delivered";

  const isCancelled =
    safeOrder.status?.toLowerCase() ===
    "cancelled";

  return (
    <main className="min-h-screen bg-[#f6f6f3] text-[#111]">
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16">
        {/* =================================================
         * HEADER
         * ================================================= */}

        <header className="border-b border-black/[0.08] pb-8 sm:pb-10">
          <Link
            href="/account/orders"
            className="group inline-flex items-center gap-2 text-xs font-medium text-black/40 transition-colors duration-200 hover:text-black"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>
            My Orders
          </Link>

          <div className="mt-8 flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/35">
                Coastal Kits / Order
              </p>

              <h1 className="mt-4 text-[clamp(2.4rem,5vw,4rem)] font-semibold leading-[0.95] tracking-[-0.055em]">
                {safeOrder.order_number}
              </h1>

              <p className="mt-5 text-sm text-black/45">
                Placed on{" "}
                {formatDate(
                  safeOrder.created_at,
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-black px-4 py-2 text-[11px] font-semibold text-white">
                {getStatusLabel(
                  safeOrder.status,
                )}
              </span>

              <span className="inline-flex items-center rounded-full border border-black/[0.08] bg-white px-4 py-2 text-[11px] font-medium text-black/55 shadow-[0_4px_16px_rgba(0,0,0,0.03)]">
                {getFulfillmentLabel(
                  safeOrder.fulfillment_status,
                )}
              </span>
            </div>
          </div>
        </header>

        {/* =================================================
         * ORDER TIMELINE
         * ================================================= */}

        <section className="mt-8 overflow-hidden rounded-[24px] border border-black/[0.08] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.04)]">
          <div className="border-b border-black/[0.07] px-6 py-7 sm:px-9 sm:py-8">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
              Order status
            </p>

            <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 className="text-2xl font-semibold tracking-[-0.035em]">
                Your order journey
              </h2>

              <p className="text-xs text-black/35">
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
                completed={
                  isConfirmed
                }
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
              <div className="mt-2 rounded-[14px] border border-red-200/70 bg-red-50 p-4">
                <p className="text-sm font-semibold text-red-800">
                  Order cancelled
                </p>

                <p className="mt-1 text-xs leading-5 text-red-700/70">
                  This order has been
                  cancelled.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* =================================================
         * ITEMS
         * ================================================= */}

        <section className="mt-8 overflow-hidden rounded-[24px] border border-black/[0.08] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.035)]">
          <div className="flex flex-col gap-3 border-b border-black/[0.07] px-6 py-7 sm:flex-row sm:items-end sm:justify-between sm:px-9 sm:py-8">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                Order items
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.035em]">
                What you ordered
              </h2>
            </div>

            <span className="text-xs text-black/40">
              {itemCount}{" "}
              {itemCount === 1
                ? "item"
                : "items"}
            </span>
          </div>

          <div className="divide-y divide-black/[0.07]">
            {safeOrder.order_items.map(
              (item) => {
                const imageUrl =
                  getImageUrl(
                    item,
                  );

                return (
                  <div
                    key={
                      item.id
                    }
                    className="group flex gap-4 p-5 transition-colors duration-200 hover:bg-black/[0.012] sm:gap-6 sm:p-7"
                  >
                    <div className="h-28 w-[92px] shrink-0 overflow-hidden rounded-[14px] bg-[#f0f0ed] sm:h-32 sm:w-[108px]">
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
                          <span className="px-2 text-center text-[8px] font-semibold uppercase tracking-[0.15em] text-black/20">
                            Coastal
                            Kits
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                        <div className="min-w-0">
                          <h3 className="truncate text-sm font-semibold sm:text-base">
                            {item.product_name}
                          </h3>

                          {item.variant_name && (
                            <p className="mt-1.5 text-sm text-black/45">
                              {item.variant_name}
                            </p>
                          )}

                          {item.sku && (
                            <p className="mt-1 text-[11px] text-black/30">
                              SKU:{" "}
                              {item.sku}
                            </p>
                          )}
                        </div>

                        <p className="shrink-0 text-sm font-semibold sm:text-base">
                          {formatPrice(
                            Number(
                              item.total_price_paise ??
                                0,
                            ),
                          )}
                        </p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[11px] text-black/40">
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
         * PAYMENT SUMMARY
         * ================================================= */}

        <section className="relative mt-8 overflow-hidden rounded-[24px] bg-black text-white shadow-[0_20px_60px_rgba(0,0,0,0.12)]">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-white/[0.06]" />
          <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/[0.05]" />

          <div className="relative px-6 py-8 sm:px-9 sm:py-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">
                  Payment summary
                </p>

                <h2 className="mt-3 text-2xl font-semibold tracking-[-0.035em]">
                  Order total
                </h2>
              </div>

              <p className="text-[11px] uppercase tracking-[0.12em] text-white/30">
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

            <div className="relative mt-7 max-w-2xl border-t border-white/[0.14] pt-7">
              <div className="flex items-end justify-between gap-6">
                <span className="text-sm font-semibold">
                  Total
                </span>

                <span className="text-2xl font-semibold tracking-[-0.025em] sm:text-3xl">
                  {formatPrice(
                    Number(
                      safeOrder.total_paise ??
                        0,
                    ),
                  )}
                </span>
              </div>

              <p className="mt-3 text-[11px] text-white/35">
                Payment status:{" "}
                {getStatusLabel(
                  safeOrder.payment_status,
                )}
              </p>
            </div>
          </div>
        </section>

        {/* =================================================
         * ADDRESSES
         * ================================================= */}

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
         * CUSTOMER NOTE
         * ================================================= */}

        {safeOrder.customer_note && (
          <section className="mt-8 rounded-[24px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_60px_rgba(0,0,0,0.025)] sm:p-9">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
              Your note
            </p>

            <p className="mt-5 max-w-3xl text-sm leading-7 text-black/55">
              {safeOrder.customer_note}
            </p>
          </section>
        )}

        {/* =================================================
         * FOOTER
         * ================================================= */}

        <div className="mt-10 flex flex-col gap-3 border-t border-black/[0.08] pt-7 sm:flex-row">
          <Link
            href="/account/orders"
            className="group flex h-12 items-center justify-center gap-2 rounded-full border border-black/[0.13] px-6 text-sm font-semibold transition-[border-color,background-color,transform] duration-200 hover:border-black/25 hover:bg-black/[0.02] active:scale-[0.985]"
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
            className="group flex h-12 items-center justify-center gap-3 rounded-full bg-black px-6 text-sm font-semibold text-white transition-[background-color,box-shadow,transform] duration-200 hover:bg-[#171717] hover:shadow-[0_10px_25px_rgba(0,0,0,0.15)] active:scale-[0.985]"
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

        <p className="mt-8 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-black/20">
          Where every thread has a story.
        </p>
      </div>
    </main>
  );
}

/*
 * =========================================================
 * SUMMARY ROW
 * =========================================================
 */

function SummaryRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between gap-6">
      <span className="text-white/45">
        {label}
      </span>

      <span className="font-medium text-white/85">
        {value}
      </span>
    </div>
  );
}

/*
 * =========================================================
 * ADDRESS CARD
 * =========================================================
 */

function AddressCard({
  title,
  lines,
}: {
  title: string;
  lines: string[];
}) {
  return (
    <section className="rounded-[24px] border border-black/[0.08] bg-white p-6 shadow-[0_18px_60px_rgba(0,0,0,0.025)] sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
          {title}
        </p>

        <span className="h-1.5 w-1.5 rounded-full bg-black/20" />
      </div>

      {lines.length > 0 ? (
        <div className="mt-6 space-y-1 text-sm leading-6 text-black/55">
          {lines.map(
            (
              line,
              index,
            ) => (
              <p
                key={`${line}-${index}`}
                className={
                  index === 0
                    ? "font-semibold text-black"
                    : undefined
                }
              >
                {line}
              </p>
            ),
          )}
        </div>
      ) : (
        <p className="mt-6 text-sm text-black/40">
          Address information is
          unavailable.
        </p>
      )}
    </section>
  );
}

/*
 * =========================================================
 * TIMELINE STEP
 * =========================================================
 */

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
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold transition-colors duration-300 ${
            completed
              ? "bg-black text-white"
              : "border border-black/[0.08] bg-black/[0.035] text-black/30"
          }`}
        >
          {completed
            ? "✓"
            : number}
        </div>

        {!last && (
          <div
            className={`mt-2 h-12 w-px transition-colors duration-300 ${
              completed
                ? "bg-black/25"
                : "bg-black/[0.08]"
            }`}
          />
        )}
      </div>

      <div className="pb-8">
        <p
          className={`text-sm font-semibold ${
            active
              ? "text-black"
              : "text-black/35"
          }`}
        >
          {title}
        </p>

        <p className="mt-1 text-xs leading-5 text-black/40">
          {description}
        </p>
      </div>
    </div>
  );
}