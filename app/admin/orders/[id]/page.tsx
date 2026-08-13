import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FulfillmentControls from "./FulfillmentControls";

type OrderPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type ShippingAddress = {
  full_name?: string;
  phone?: string;
  email?: string;
  address_line_1?: string;
  address_line_2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
};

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
  user_id: string | null;

  status: string;
  payment_status: string;
  fulfillment_status: string;

  subtotal_paise: number;
  discount_paise: number;
  shipping_paise: number;
  tax_paise: number;
  total_paise: number;

  seashell_discount_paise: number;

  coupon_id: string | null;

  currency: string;

  shipping_address: ShippingAddress | null;
  billing_address: ShippingAddress | null;

  customer_note: string | null;

  created_at: string;
  updated_at: string;
};

type Coupon = {
  id: string;
  code: string;
};

type ShellReward = {
  amount_paise: number;
  reason: string;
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
    case "received":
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

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="border-b border-black/[0.07] px-5 py-5 sm:px-7">
      {eyebrow && (
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
          {eyebrow}
        </p>
      )}

      <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-black sm:text-lg">
        {title}
      </h2>

      {description && (
        <p className="mt-1.5 max-w-xl text-[13px] leading-5 text-black/45">
          {description}
        </p>
      )}
    </div>
  );
}

export default async function AdminOrderPage({
  params,
}: OrderPageProps) {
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
    redirect("/login");
  }

  /*
   * =========================================================
   * ADMIN CHECK
   * =========================================================
   */

  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (
    profileError ||
    !profile ||
    profile.role !== "admin"
  ) {
    return (
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto flex min-h-screen max-w-[600px] items-center justify-center px-5 py-10 sm:px-6">
          <div className="w-full rounded-[28px] border border-black/[0.06] bg-white p-8 text-center shadow-[0_20px_60px_rgba(0,0,0,0.06)] sm:p-12">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-black/[0.04]">
              <span className="text-sm font-semibold">CK</span>
            </div>

            <p className="mt-6 text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
              Coastal Kits Admin
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">
              Access denied
            </h1>

            <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-black/45">
              You do not have permission to view this order.
            </p>

            <Link
              href="/admin/orders"
              className="mt-8 inline-flex h-11 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
            >
              Back to Orders
            </Link>
          </div>
        </div>
      </main>
    );
  }

  /*
   * =========================================================
   * LOAD ORDER
   * =========================================================
   */

  const {
    data: orderData,
    error: orderError,
  } = await supabase
    .from("orders")
    .select(
      `
        id,
        order_number,
        user_id,

        status,
        payment_status,
        fulfillment_status,

        subtotal_paise,
        discount_paise,
        shipping_paise,
        tax_paise,
        total_paise,

        seashell_discount_paise,

        coupon_id,

        currency,

        shipping_address,
        billing_address,

        customer_note,

        created_at,
        updated_at
      `,
    )
    .eq("id", id)
    .single();

  if (orderError || !orderData) {
    notFound();
  }

  /*
   * =========================================================
   * LOAD ORDER ITEMS
   * =========================================================
   */

  const {
    data: orderItemsData,
    error: itemsError,
  } = await supabase
    .from("order_items")
    .select(
      `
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
      `,
    )
    .eq("order_id", id)
    .order("created_at", {
      ascending: true,
    });

  if (itemsError) {
    console.error(
      "ADMIN ORDER ITEMS ERROR:",
      itemsError,
    );
  }

  const order =
    orderData as Order;

  const orderItems =
    (orderItemsData ?? []) as OrderItem[];

  /*
   * =========================================================
   * LOAD COUPON
   * =========================================================
   */

  let coupon: Coupon | null = null;

  if (order.coupon_id) {
    const {
      data: couponData,
      error: couponError,
    } = await supabase
      .from("coupons")
      .select(
        `
          id,
          code
        `,
      )
      .eq(
        "id",
        order.coupon_id,
      )
      .maybeSingle();

    if (couponError) {
      console.error(
        "ADMIN ORDER COUPON ERROR:",
        couponError,
      );
    }

    coupon =
      (couponData as Coupon | null) ??
      null;
  }

  /*
   * =========================================================
   * LOAD C-SHELL REDEMPTION
   * =========================================================
   *
   * The redemption record contains a negative amount.
   *
   * Example:
   *
   * -₹50
   *
   * means:
   *
   * 50 C-Shells were used.
   * =========================================================
   */

  let shellsUsedPaise = 0;

  if (order.user_id) {
    const {
      data: shellRedemption,
      error: shellError,
    } = await supabase
      .from("seashell_rewards")
      .select(
        `
          amount_paise,
          reason
        `,
      )
      .eq(
        "user_id",
        order.user_id,
      )
      .eq(
        "order_id",
        order.id,
      )
      .eq(
        "reason",
        "shell_redemption",
      )
      .maybeSingle();

    if (shellError) {
      console.error(
        "ADMIN ORDER C-SHELL REDEMPTION ERROR:",
        shellError,
      );
    }

    if (shellRedemption) {
      shellsUsedPaise =
        Math.abs(
          Number(
            shellRedemption.amount_paise ??
              0,
          ),
        );
    }
  }

  /*
   * =========================================================
   * C-SHELL FALLBACK
   * =========================================================
   *
   * If the redemption record is unavailable for some reason,
   * use the value stored directly on the order.
   *
   * This also makes old orders display correctly.
   * =========================================================
   */

  if (
    shellsUsedPaise <= 0 &&
    Number(
      order.seashell_discount_paise ?? 0,
    ) > 0
  ) {
    shellsUsedPaise =
      Number(
        order.seashell_discount_paise,
      );
  }

  /*
   * C-Shells have a 1:1 value:
   *
   * ₹1 = 1 C-Shell
   *
   * because balance_paise stores the C-Shell value in paise.
   */

  const shellsUsed =
    Math.round(
      shellsUsedPaise / 100,
    );

  const shippingAddress =
    order.shipping_address;

  /*
   * =========================================================
   * PRICE VALUES
   * =========================================================
   */

  const subtotalPaise =
    Number(
      order.subtotal_paise ?? 0,
    );

  const couponDiscountPaise =
    Number(
      order.discount_paise ?? 0,
    );

  const shippingPaise =
    Number(
      order.shipping_paise ?? 0,
    );

  const taxPaise =
    Number(
      order.tax_paise ?? 0,
    );

  const shellDiscountPaise =
    Number(
      order.seashell_discount_paise ??
        shellsUsedPaise ??
        0,
    );

  const totalPaise =
    Number(
      order.total_paise ?? 0,
    );

  /*
   * Amount actually paid through Razorpay.
   *
   * Order total is before C-Shell redemption.
   */

  const paidAmountPaise =
    Math.max(
      0,
      totalPaise -
        shellDiscountPaise,
    );

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-black">
      <div className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

        {/* =================================================
            HEADER
        ================================================= */}

        <header className="border-b border-black/[0.08] pb-7 sm:pb-8">

          <Link
            href="/admin/orders"
            className="group inline-flex items-center gap-2 rounded-full text-[13px] font-medium text-black/45 transition-colors duration-200 hover:text-black focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>

            Back to Orders
          </Link>

          <div className="mt-7 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/40">
                  Order details
                </p>
              </div>

              <h1 className="mt-3 break-all text-[34px] font-semibold tracking-[-0.045em] sm:text-[44px] lg:text-[50px]">
                {order.order_number}
              </h1>

              <p className="mt-2 text-[13px] text-black/45 sm:text-sm">
                Placed {formatDate(order.created_at)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-semibold capitalize ${getPaymentBadge(
                  order.payment_status,
                )}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                Payment: {formatStatus(order.payment_status)}
              </span>

              <span
                className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-[11px] font-semibold capitalize ${getFulfillmentBadge(
                  order.fulfillment_status,
                )}`}
              >
                <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />
                {formatStatus(order.fulfillment_status)}
              </span>
            </div>

          </div>
        </header>

        {/* =================================================
            MAIN CONTENT
        ================================================= */}

        <div className="mt-7 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-7 xl:grid-cols-[minmax(0,1fr)_390px]">

          {/* =================================================
              LEFT
          ================================================= */}

          <div className="min-w-0 space-y-6">

            {/* =================================================
                ORDER ITEMS
            ================================================= */}

            <section className="overflow-hidden rounded-[22px] border border-black/[0.06] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.025)] transition-shadow duration-300 hover:shadow-[0_12px_38px_rgba(0,0,0,0.04)]">

              <SectionHeader
                eyebrow="Contents"
                title="Order items"
                description={`${orderItems.length} ${
                  orderItems.length === 1
                    ? "item"
                    : "items"
                } in this order.`}
              />

              {orderItems.length === 0 ? (
                <div className="px-5 py-12 text-center sm:px-7">
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-black/[0.035]">
                    <span className="text-xs font-semibold text-black/35">
                      —
                    </span>
                  </div>

                  <p className="mt-4 text-sm text-black/45">
                    No order items found.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-black/[0.07]">

                  {orderItems.map(
                    (item) => (
                      <div
                        key={item.id}
                        className="group flex gap-4 px-5 py-5 transition-colors duration-200 hover:bg-black/[0.012] sm:gap-5 sm:px-7 sm:py-6"
                      >

                        {/* Product image */}

                        <div className="h-[92px] w-[74px] shrink-0 overflow-hidden rounded-[14px] bg-[#efefeb] sm:h-[108px] sm:w-[88px]">
                          {typeof item
                            .product_snapshot
                            ?.image_url ===
                          "string" ? (
                            <img
                              src={
                                item
                                  .product_snapshot
                                  .image_url
                              }
                              alt={
                                item.product_name
                              }
                              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center px-2">
                              <span className="text-center text-[8px] font-semibold uppercase tracking-[0.12em] text-black/25">
                                Coastal Kits
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Details */}

                        <div className="min-w-0 flex-1">

                          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-5">

                            <div className="min-w-0">

                              <h3 className="truncate text-[14px] font-semibold tracking-[-0.01em] sm:text-[15px]">
                                {item.product_name}
                              </h3>

                              {item.variant_name && (
                                <p className="mt-1 text-[13px] text-black/45">
                                  {item.variant_name}
                                </p>
                              )}

                              {item.sku && (
                                <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.08em] text-black/30">
                                  SKU {item.sku}
                                </p>
                              )}

                            </div>

                            <p className="shrink-0 text-[15px] font-semibold tracking-[-0.015em]">
                              {formatPrice(
                                item.total_price_paise,
                              )}
                            </p>

                          </div>

                          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[12px] text-black/45">

                            <span>
                              Quantity{" "}
                              <span className="font-semibold text-black">
                                {item.quantity}
                              </span>
                            </span>

                            <span className="h-1 w-1 rounded-full bg-black/15" />

                            <span>
                              Unit price{" "}
                              <span className="font-semibold text-black">
                                {formatPrice(
                                  item.unit_price_paise,
                                )}
                              </span>
                            </span>

                          </div>

                        </div>

                      </div>
                    ),
                  )}

                </div>
              )}

            </section>

            {/* =================================================
                CUSTOMER & SHIPPING
            ================================================= */}

            <section className="overflow-hidden rounded-[22px] border border-black/[0.06] bg-white shadow-[0_8px_30px_rgba(0,0,0,0.025)]">

              <SectionHeader
                eyebrow="Recipient"
                title="Customer & shipping"
              />

              <div className="grid gap-7 px-5 py-6 sm:px-7 md:grid-cols-2 md:gap-10">

                {/* Customer */}

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                    Customer
                  </p>

                  <div className="mt-3.5 space-y-1.5 text-[13px] leading-5">
                    <p className="font-semibold text-black">
                      {shippingAddress?.full_name ||
                        "Customer"}
                    </p>

                    {shippingAddress?.phone && (
                      <p className="text-black/50">
                        {shippingAddress.phone}
                      </p>
                    )}

                    {shippingAddress?.email && (
                      <p className="break-all text-black/50">
                        {shippingAddress.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Shipping address */}

                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                    Shipping address
                  </p>

                  <div className="mt-3.5 space-y-1 text-[13px] leading-5 text-black/60">

                    {shippingAddress?.address_line_1 && (
                      <p>
                        {
                          shippingAddress.address_line_1
                        }
                      </p>
                    )}

                    {shippingAddress?.address_line_2 && (
                      <p>
                        {
                          shippingAddress.address_line_2
                        }
                      </p>
                    )}

                    {(shippingAddress?.city ||
                      shippingAddress?.state ||
                      shippingAddress?.postal_code) && (
                      <p>
                        {shippingAddress.city}

                        {shippingAddress.state
                          ? `, ${shippingAddress.state}`
                          : ""}

                        {shippingAddress.postal_code
                          ? ` - ${shippingAddress.postal_code}`
                          : ""}
                      </p>
                    )}

                    {shippingAddress?.country && (
                      <p>
                        {shippingAddress.country}
                      </p>
                    )}

                  </div>
                </div>

              </div>

            </section>

            {/* =================================================
                CUSTOMER NOTE
            ================================================= */}

            {order.customer_note && (
              <section className="rounded-[22px] border border-black/[0.06] bg-[#ebeae5] p-5 sm:p-7">

                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-white">
                    <span className="text-[11px] font-semibold">
                      !
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/40">
                      Customer note
                    </p>

                    <p className="mt-3 whitespace-pre-line text-[13px] leading-6 text-black/65">
                      {order.customer_note}
                    </p>
                  </div>
                </div>

              </section>
            )}

          </div>

          {/* =================================================
              RIGHT
          ================================================= */}

          <aside className="min-w-0 space-y-5">

            {/* =================================================
                FULFILLMENT
            ================================================= */}

            <div className="rounded-[22px] border border-black/[0.06] bg-white p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.025)]">
              <FulfillmentControls
                orderId={order.id}
                currentStatus={
                  order.fulfillment_status as
                    | "unfulfilled"
                    | "processing"
                    | "shipped"
                    | "received"
                    | "cancelled"
                }
              />
            </div>

            {/* =================================================
                ORDER SUMMARY
            ================================================= */}

            <section className="h-fit rounded-[22px] border border-black/[0.06] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.025)] sm:p-6">

              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                    Financials
                  </p>

                  <h2 className="mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">
                    Order summary
                  </h2>
                </div>

                <span className="rounded-full bg-black/[0.035] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-black/35">
                  INR
                </span>
              </div>

              <div className="mt-6 space-y-3.5 text-[13px]">

                {/* Subtotal */}

                <div className="flex items-center justify-between gap-4">
                  <span className="text-black/50">
                    Subtotal
                  </span>

                  <span className="font-medium">
                    {formatPrice(
                      subtotalPaise,
                    )}
                  </span>
                </div>

                {/* Coupon */}

                {couponDiscountPaise > 0 ? (
                  <div className="flex items-start justify-between gap-4">

                    <div>
                      <span className="text-black/50">
                        Coupon discount
                      </span>

                      {coupon?.code && (
                        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-black/30">
                          {coupon.code}
                        </p>
                      )}
                    </div>

                    <span className="font-semibold text-emerald-700">
                      −
                      {formatPrice(
                        couponDiscountPaise,
                      )}
                    </span>

                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-black/50">
                      Coupon
                    </span>

                    <span className="text-black/30">
                      None
                    </span>
                  </div>
                )}

                {/* Delivery */}

                <div className="flex items-center justify-between gap-4">
                  <span className="text-black/50">
                    Standard delivery
                  </span>

                  <span className="font-medium">
                    {shippingPaise === 0
                      ? "Free"
                      : formatPrice(
                          shippingPaise,
                        )}
                  </span>
                </div>

                {/* GST */}

                <div className="flex items-center justify-between gap-4">
                  <span className="text-black/50">
                    GST
                  </span>

                  <span className="font-medium">
                    {formatPrice(
                      taxPaise,
                    )}
                  </span>
                </div>

              </div>

              {/* C-Shell section */}

              <div className="mt-5 border-t border-black/[0.07] pt-5">

                <div className="rounded-[16px] border border-black/[0.05] bg-[#f5f5f2] p-4">

                  <div className="flex items-center justify-between gap-4">

                    <div className="min-w-0">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-black/35">
                        C-Shells
                      </p>

                      <p className="mt-1.5 text-[13px] font-semibold">
                        {shellsUsed > 0
                          ? `${shellsUsed} C-Shells used`
                          : "No C-Shells used"}
                      </p>
                    </div>

                    {shellDiscountPaise >
                      0 && (
                      <span className="shrink-0 text-[13px] font-semibold text-emerald-700">
                        −
                        {formatPrice(
                          shellDiscountPaise,
                        )}
                      </span>
                    )}

                  </div>

                  {shellsUsed > 0 && (
                    <p className="mt-2 text-[11px] leading-5 text-black/40">
                      C-Shell redemption applied to this order.
                    </p>
                  )}

                </div>

              </div>

              {/* Order total */}

              <div className="mt-5 border-t border-black/[0.07] pt-5">

                <div className="flex items-end justify-between gap-4">

                  <span className="text-[13px] font-semibold">
                    Order total
                  </span>

                  <span className="text-[22px] font-semibold tracking-[-0.035em]">
                    {formatPrice(
                      totalPaise,
                    )}
                  </span>

                </div>

                {shellDiscountPaise >
                  0 && (
                  <div className="mt-3 flex justify-between gap-4 text-[12px]">

                    <span className="text-black/40">
                      C-Shell discount
                    </span>

                    <span className="font-medium">
                      −
                      {formatPrice(
                        shellDiscountPaise,
                      )}
                    </span>

                  </div>
                )}

                <div className="mt-3 flex items-center justify-between gap-4 border-t border-black/[0.07] pt-3">

                  <span className="text-[12px] font-semibold">
                    Paid / payable
                  </span>

                  <span className="text-[17px] font-semibold">
                    {formatPrice(
                      paidAmountPaise,
                    )}
                  </span>

                </div>

              </div>

            </section>

            {/* =================================================
                PAYMENT BREAKDOWN
            ================================================= */}

            <section className="rounded-[22px] border border-black/[0.06] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.025)] sm:p-6">

              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                Calculation
              </p>

              <h2 className="mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">
                Payment breakdown
              </h2>

              <p className="mt-2 text-[11px] leading-5 text-black/40">
                This shows exactly how the final order amount was calculated.
              </p>

              <div className="mt-5 space-y-3.5 text-[12px]">

                <div className="flex justify-between gap-4">
                  <span className="text-black/45">
                    Product subtotal
                  </span>

                  <span className="font-medium">
                    {formatPrice(
                      subtotalPaise,
                    )}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-black/45">
                    Coupon discount
                  </span>

                  <span className="font-medium">
                    {couponDiscountPaise >
                    0
                      ? `−${formatPrice(
                          couponDiscountPaise,
                        )}`
                      : "₹0"}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-black/45">
                    Delivery
                  </span>

                  <span className="font-medium">
                    {formatPrice(
                      shippingPaise,
                    )}
                  </span>
                </div>

                <div className="flex justify-between gap-4">
                  <span className="text-black/45">
                    GST
                  </span>

                  <span className="font-medium">
                    {formatPrice(
                      taxPaise,
                    )}
                  </span>
                </div>

                <div className="border-t border-black/[0.07] pt-4">
                  <div className="flex justify-between gap-4">
                    <span className="font-semibold">
                      Order total
                    </span>

                    <span className="font-semibold">
                      {formatPrice(
                        totalPaise,
                      )}
                    </span>
                  </div>
                </div>

                {shellDiscountPaise >
                  0 && (
                  <div className="flex justify-between gap-4">
                    <span className="text-black/45">
                      C-Shells used
                    </span>

                    <span className="font-medium text-emerald-700">
                      −
                      {formatPrice(
                        shellDiscountPaise,
                      )}
                    </span>
                  </div>
                )}

                <div className="border-t border-black/[0.07] pt-4">
                  <div className="flex items-center justify-between gap-4">
                    <span className="font-semibold">
                      Final paid amount
                    </span>

                    <span className="text-[17px] font-semibold tracking-[-0.02em]">
                      {formatPrice(
                        paidAmountPaise,
                      )}
                    </span>
                  </div>
                </div>

              </div>

            </section>

            {/* =================================================
                ORDER INFORMATION
            ================================================= */}

            <section className="rounded-[22px] border border-black/[0.06] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.025)] sm:p-6">

              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                Metadata
              </p>

              <h2 className="mt-1.5 text-[17px] font-semibold tracking-[-0.02em]">
                Order information
              </h2>

              <dl className="mt-5 divide-y divide-black/[0.06] text-[12px]">

                <div className="flex items-start justify-between gap-6 py-3 first:pt-0">
                  <dt className="text-black/40">
                    Order number
                  </dt>

                  <dd className="max-w-[58%] break-all text-right font-medium">
                    {order.order_number}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-6 py-3">
                  <dt className="text-black/40">
                    Order status
                  </dt>

                  <dd className="text-right font-medium capitalize">
                    {formatStatus(order.status)}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-6 py-3">
                  <dt className="text-black/40">
                    Payment
                  </dt>

                  <dd className="text-right font-medium capitalize">
                    {formatStatus(
                      order.payment_status,
                    )}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-6 py-3">
                  <dt className="text-black/40">
                    Fulfillment
                  </dt>

                  <dd className="text-right font-medium capitalize">
                    {formatStatus(
                      order.fulfillment_status,
                    )}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-6 py-3">
                  <dt className="text-black/40">
                    Coupon
                  </dt>

                  <dd className="max-w-[58%] break-all text-right font-medium">
                    {coupon?.code ??
                      "None"}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-6 py-3">
                  <dt className="text-black/40">
                    C-Shells used
                  </dt>

                  <dd className="text-right font-medium">
                    {shellsUsed}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-6 py-3">
                  <dt className="text-black/40">
                    Created
                  </dt>

                  <dd className="max-w-[58%] text-right">
                    {formatDate(
                      order.created_at,
                    )}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-6 py-3 last:pb-0">
                  <dt className="text-black/40">
                    Last updated
                  </dt>

                  <dd className="max-w-[58%] text-right">
                    {formatDate(
                      order.updated_at,
                    )}
                  </dd>
                </div>

              </dl>

            </section>

          </aside>

        </div>

      </div>
    </main>
  );
}