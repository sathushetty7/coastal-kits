"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type Coupon = {
  id: string;
  code: string;
  discount_type: string;
  discount_value: number;
  max_discount_paise: number | null;
  minimum_order_paise: number;
  minimum_order_quantity: number;
  starts_at: string | null;
  expires_at: string | null;
  usage_limit: number | null;
  usage_count: number;
  per_user_limit: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type DiscountType = "percentage" | "fixed";

export default function AdminCouponsPage() {
  const supabase = createClient();

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [togglingCouponId, setTogglingCouponId] =
    useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] =
    useState<DiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [minimumOrder, setMinimumOrder] = useState("");
  const [minimumOrderQuantity, setMinimumOrderQuantity] =
    useState("");
  const [startsAt, setStartsAt] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [usageLimit, setUsageLimit] = useState("");
  const [perUserLimit, setPerUserLimit] = useState("");
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    loadCoupons();
  }, []);

  async function loadCoupons() {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/account/login";
        return;
      }

      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

      if (profileError || profile?.role !== "admin") {
        window.location.href = "/";
        return;
      }

      const { data, error: couponsError } =
        await supabase
          .from("coupons")
          .select("*")
          .order("created_at", {
            ascending: false,
          });

      if (couponsError) {
        throw couponsError;
      }

      setCoupons(data ?? []);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load coupons.",
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setCode("");
    setDiscountType("percentage");
    setDiscountValue("");
    setMaxDiscount("");
    setMinimumOrder("");
    setMinimumOrderQuantity("");
    setStartsAt("");
    setExpiresAt("");
    setUsageLimit("");
    setPerUserLimit("");
    setIsActive(true);
    setError("");
  }

  async function createCoupon() {
    setError("");
    setSuccess("");

    const cleanCode = code
      .trim()
      .toUpperCase();

    if (!cleanCode) {
      setError("Please enter a coupon code.");
      return;
    }

    if (
      !discountValue ||
      Number(discountValue) <= 0
    ) {
      setError(
        "Please enter a valid discount value.",
      );
      return;
    }

    if (
      discountType === "percentage" &&
      Number(discountValue) > 100
    ) {
      setError(
        "Percentage discount cannot exceed 100%.",
      );
      return;
    }

    if (
      discountType === "percentage" &&
      maxDiscount &&
      Number(maxDiscount) < 0
    ) {
      setError(
        "Maximum discount cannot be negative.",
      );
      return;
    }

    if (
      minimumOrder &&
      Number(minimumOrder) < 0
    ) {
      setError(
        "Minimum order value cannot be negative.",
      );
      return;
    }

    if (
      minimumOrderQuantity &&
      (
        !Number.isInteger(
          Number(minimumOrderQuantity),
        ) ||
        Number(minimumOrderQuantity) < 0
      )
    ) {
      setError(
        "Minimum order quantity must be 0 or greater.",
      );
      return;
    }

    if (
      usageLimit &&
      Number(usageLimit) < 1
    ) {
      setError(
        "Usage limit must be at least 1.",
      );
      return;
    }

    if (
      perUserLimit &&
      Number(perUserLimit) < 1
    ) {
      setError(
        "Per-user limit must be at least 1.",
      );
      return;
    }

    if (
      startsAt &&
      expiresAt &&
      new Date(expiresAt) <=
        new Date(startsAt)
    ) {
      setError(
        "Expiry date must be after the start date.",
      );
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href =
          "/account/login";
        return;
      }

      const { data: profile } =
        await supabase
          .from("profiles")
          .select("role")
          .eq("id", user.id)
          .single();

      if (profile?.role !== "admin") {
        window.location.href = "/";
        return;
      }

      const discountValueToStore =
        discountType === "fixed"
          ? Math.round(
              Number(discountValue) * 100,
            )
          : Number(discountValue);

      const maxDiscountPaise =
        discountType === "percentage" &&
        maxDiscount
          ? Math.round(
              Number(maxDiscount) * 100,
            )
          : null;

      const minimumOrderPaise =
        minimumOrder
          ? Math.round(
              Number(minimumOrder) * 100,
            )
          : 0;

      const minimumOrderQuantityValue =
        minimumOrderQuantity
          ? Number(minimumOrderQuantity)
          : 0;

      const { error: insertError } =
        await supabase
          .from("coupons")
          .insert({
            code: cleanCode,
            discount_type: discountType,
            discount_value:
              discountValueToStore,
            max_discount_paise:
              maxDiscountPaise,
            minimum_order_paise:
              minimumOrderPaise,
            minimum_order_quantity:
              minimumOrderQuantityValue,
            starts_at: startsAt
              ? new Date(
                  startsAt,
                ).toISOString()
              : null,
            expires_at: expiresAt
              ? new Date(
                  expiresAt,
                ).toISOString()
              : null,
            usage_limit: usageLimit
              ? Number(usageLimit)
              : null,
            usage_count: 0,
            per_user_limit: perUserLimit
              ? Number(perUserLimit)
              : null,
            is_active: isActive,
          });

      if (insertError) {
        if (
          insertError.code ===
          "23505"
        ) {
          throw new Error(
            "A coupon with this code already exists.",
          );
        }

        throw insertError;
      }

      setSuccess(
        `Coupon ${cleanCode} created successfully.`,
      );

      resetForm();
      await loadCoupons();
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to create coupon.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleCoupon(
    coupon: Coupon,
  ) {
    if (togglingCouponId) {
      return;
    }

    setError("");
    setSuccess("");
    setTogglingCouponId(coupon.id);

    const nextActiveState =
      !coupon.is_active;

    try {
      const {
        data: updatedCoupon,
        error: updateError,
      } = await supabase
        .from("coupons")
        .update({
          is_active: nextActiveState,
          updated_at:
            new Date().toISOString(),
        })
        .eq("id", coupon.id)
        .select("*")
        .single();

      if (updateError) {
        console.error(updateError);
        throw new Error(
          "Unable to update coupon.",
        );
      }

      if (!updatedCoupon) {
        throw new Error(
          "Unable to update coupon.",
        );
      }

      setCoupons(
        (currentCoupons) =>
          currentCoupons.map(
            (currentCoupon) =>
              currentCoupon.id ===
              coupon.id
                ? {
                    ...currentCoupon,
                    ...updatedCoupon,
                  }
                : currentCoupon,
          ),
      );

      setSuccess(
        `${coupon.code} is now ${
          nextActiveState
            ? "active"
            : "inactive"
        }.`,
      );
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update coupon.",
      );
    } finally {
      setTogglingCouponId(null);
    }
  }

  async function deleteCoupon(
    coupon: Coupon,
  ) {
    const confirmed =
      window.confirm(
        `Delete coupon "${coupon.code}"? This cannot be undone.`,
      );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    const {
      error: deleteError,
    } = await supabase
      .from("coupons")
      .delete()
      .eq("id", coupon.id);

    if (deleteError) {
      console.error(deleteError);

      setError(
        "Unable to delete coupon.",
      );
      return;
    }

    setSuccess(
      `Coupon ${coupon.code} deleted.`,
    );

    await loadCoupons();
  }

  function formatRupees(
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
      paise / 100,
    );
  }

  function formatDiscount(
    coupon: Coupon,
  ) {
    if (
      coupon.discount_type ===
      "percentage"
    ) {
      return `${coupon.discount_value}%`;
    }

    return formatRupees(
      coupon.discount_value,
    );
  }

  function formatDate(
    date: string | null,
  ) {
    if (!date) {
      return "No limit";
    }

    return new Intl.DateTimeFormat(
      "en-IN",
      {
        dateStyle: "medium",
      },
    ).format(new Date(date));
  }

  function getCouponStatus(
    coupon: Coupon,
  ) {
    const now = new Date();

    if (!coupon.is_active) {
      return "Inactive";
    }

    if (
      coupon.starts_at &&
      new Date(coupon.starts_at) >
        now
    ) {
      return "Scheduled";
    }

    if (
      coupon.expires_at &&
      new Date(coupon.expires_at) <
        now
    ) {
      return "Expired";
    }

    if (
      coupon.usage_limit !== null &&
      coupon.usage_count >=
        coupon.usage_limit
    ) {
      return "Used up";
    }

    return "Active";
  }

  return (
    <main className="coupons-page min-h-screen bg-[#f7f7f5] text-[#111111] transition-colors duration-300">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-12 lg:px-12 lg:py-16 xl:px-16">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <header className="border-b border-black/[0.08] pb-8 sm:pb-10">
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-black/40 transition-colors hover:text-black"
          >
            <span>←</span>
            Admin Dashboard
          </Link>

          <div className="mt-9 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/35">
                Coastal Kits / Marketing
              </p>

              <h1 className="mt-4 text-[clamp(2.6rem,5vw,4.7rem)] font-semibold leading-[0.94] tracking-[-0.055em]">
                Coupons
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-6 text-black/45 sm:text-[15px]">
                Create and manage discount codes
                for your Coastal Kits store.
              </p>
            </div>

            <Link
              href="/admin"
              className="hidden text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35 transition-colors hover:text-black lg:block"
            >
              ← Dashboard
            </Link>
          </div>
        </header>

        {/* =====================================================
            MESSAGES
        ====================================================== */}

        {error && (
          <div
            role="alert"
            className="mt-8 rounded-[16px] border border-red-200/70 bg-red-50 px-5 py-4 text-red-700"
          >
            <p className="text-sm leading-6">
              {error}
            </p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-8 rounded-[16px] border border-cyan-200/60 bg-cyan-50 px-5 py-4 text-cyan-800"
          >
            <p className="text-sm leading-6">
              {success}
            </p>
          </div>
        )}

        {/* =====================================================
            MAIN GRID
        ====================================================== */}

        <div className="mt-10 grid gap-10 xl:grid-cols-[430px_1fr]">

          {/* ===================================================
              CREATE COUPON
          ==================================================== */}

          <section className="coupon-card h-fit overflow-hidden rounded-[24px] border border-black/[0.08] bg-white shadow-[0_18px_60px_rgba(0,0,0,0.045)]">

            <div className="border-b border-black/[0.07] px-6 py-7 sm:px-8 sm:py-8">
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/35">
                New coupon
              </p>

              <h2 className="mt-3 text-2xl font-semibold tracking-[-0.035em]">
                Create coupon
              </h2>

              <p className="mt-3 text-sm leading-6 text-black/45">
                Set the discount and usage
                rules for this coupon.
              </p>
            </div>

            <div className="space-y-5 px-6 py-7 sm:px-8 sm:py-8">

              {/* CODE */}

              <div>
                <label
                  htmlFor="couponCode"
                  className="text-sm font-semibold"
                >
                  Coupon code
                </label>

                <input
                  id="couponCode"
                  type="text"
                  value={code}
                  onChange={(event) =>
                    setCode(
                      event.target.value
                        .toUpperCase()
                        .replace(
                          /\s/g,
                          "",
                        ),
                    )
                  }
                  placeholder="WELCOME10"
                  className="ocean-input mt-2 h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-4 text-sm font-medium uppercase outline-none transition-all placeholder:text-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                />

                <p className="mt-2 text-xs leading-5 text-black/40">
                  Customers will enter
                  this code at checkout.
                </p>
              </div>

              {/* DISCOUNT TYPE */}

              <div>
                <label className="text-sm font-semibold">
                  Discount type
                </label>

                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setDiscountType(
                        "percentage",
                      )
                    }
                    className={`h-12 rounded-[13px] border text-sm font-semibold transition-all ${
                      discountType ===
                      "percentage"
                        ? "border-black bg-black text-white"
                        : "border-black/[0.13] bg-white hover:border-black/30 hover:bg-black/[0.02]"
                    }`}
                  >
                    Percentage
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setDiscountType(
                        "fixed",
                      )
                    }
                    className={`h-12 rounded-[13px] border text-sm font-semibold transition-all ${
                      discountType ===
                      "fixed"
                        ? "border-black bg-black text-white"
                        : "border-black/[0.13] bg-white hover:border-black/30 hover:bg-black/[0.02]"
                    }`}
                  >
                    Fixed amount
                  </button>
                </div>
              </div>

              {/* DISCOUNT */}

              <div>
                <label
                  htmlFor="discountValue"
                  className="text-sm font-semibold"
                >
                  {discountType ===
                  "percentage"
                    ? "Discount percentage"
                    : "Discount amount"}
                </label>

                <div className="relative mt-2">
                  <input
                    id="discountValue"
                    type="number"
                    min="0"
                    step={
                      discountType ===
                      "percentage"
                        ? "1"
                        : "0.01"
                    }
                    value={discountValue}
                    onChange={(event) =>
                      setDiscountValue(
                        event.target
                          .value,
                      )
                    }
                    placeholder={
                      discountType ===
                      "percentage"
                        ? "10"
                        : "100"
                    }
                    className="ocean-input h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-4 pr-12 text-sm outline-none transition-all placeholder:text-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-black/40">
                    {discountType ===
                    "percentage"
                      ? "%"
                      : "₹"}
                  </span>
                </div>
              </div>

              {/* MAX DISCOUNT */}

              {discountType ===
                "percentage" && (
                <div>
                  <label
                    htmlFor="maxDiscount"
                    className="text-sm font-semibold"
                  >
                    Maximum discount
                    <span className="ml-1 font-normal text-black/40">
                      (optional)
                    </span>
                  </label>

                  <div className="relative mt-2">
                    <input
                      id="maxDiscount"
                      type="number"
                      min="0"
                      step="0.01"
                      value={maxDiscount}
                      onChange={(event) =>
                        setMaxDiscount(
                          event.target
                            .value,
                        )
                      }
                      placeholder="500"
                      className="ocean-input h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-4 pr-12 text-sm outline-none transition-all placeholder:text-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-black/40">
                      ₹
                    </span>
                  </div>
                </div>
              )}

              {/* MINIMUM ORDER */}

              <div>
                <label
                  htmlFor="minimumOrder"
                  className="text-sm font-semibold"
                >
                  Minimum order value
                  <span className="ml-1 font-normal text-black/40">
                    (optional)
                  </span>
                </label>

                <div className="relative mt-2">
                  <input
                    id="minimumOrder"
                    type="number"
                    min="0"
                    step="0.01"
                    value={minimumOrder}
                    onChange={(event) =>
                      setMinimumOrder(
                        event.target
                          .value,
                      )
                    }
                    placeholder="1000"
                    className="ocean-input h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-4 pr-12 text-sm outline-none transition-all placeholder:text-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-black/40">
                    ₹
                  </span>
                </div>
              </div>

              {/* MINIMUM QUANTITY */}

              <div>
                <label
                  htmlFor="minimumOrderQuantity"
                  className="text-sm font-semibold"
                >
                  Minimum order quantity
                  <span className="ml-1 font-normal text-black/40">
                    (optional)
                  </span>
                </label>

                <div className="relative mt-2">
                  <input
                    id="minimumOrderQuantity"
                    type="number"
                    min="0"
                    step="1"
                    value={
                      minimumOrderQuantity
                    }
                    onChange={(event) =>
                      setMinimumOrderQuantity(
                        event.target
                          .value,
                      )
                    }
                    placeholder="2"
                    className="ocean-input h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-4 pr-16 text-sm outline-none transition-all placeholder:text-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-black/40">
                    items
                  </span>
                </div>

                <p className="mt-2 text-xs leading-5 text-black/40">
                  Minimum number of items
                  required to use this
                  coupon.
                </p>
              </div>

              {/* DATES */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="startsAt"
                    className="text-sm font-semibold"
                  >
                    Starts
                  </label>

                  <input
                    id="startsAt"
                    type="datetime-local"
                    value={startsAt}
                    onChange={(event) =>
                      setStartsAt(
                        event.target
                          .value,
                      )
                    }
                    className="ocean-input mt-2 h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-3 text-sm outline-none transition-all focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="expiresAt"
                    className="text-sm font-semibold"
                  >
                    Expires
                  </label>

                  <input
                    id="expiresAt"
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(event) =>
                      setExpiresAt(
                        event.target
                          .value,
                      )
                    }
                    className="ocean-input mt-2 h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-3 text-sm outline-none transition-all focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />
                </div>
              </div>

              {/* USAGE */}

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="usageLimit"
                    className="text-sm font-semibold"
                  >
                    Total usage limit
                  </label>

                  <input
                    id="usageLimit"
                    type="number"
                    min="1"
                    value={usageLimit}
                    onChange={(event) =>
                      setUsageLimit(
                        event.target
                          .value,
                      )
                    }
                    placeholder="Unlimited"
                    className="ocean-input mt-2 h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-4 text-sm outline-none transition-all placeholder:text-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="perUserLimit"
                    className="text-sm font-semibold"
                  >
                    Per-user limit
                  </label>

                  <input
                    id="perUserLimit"
                    type="number"
                    min="1"
                    value={perUserLimit}
                    onChange={(event) =>
                      setPerUserLimit(
                        event.target
                          .value,
                      )
                    }
                    placeholder="Unlimited"
                    className="ocean-input mt-2 h-12 w-full rounded-[13px] border border-black/[0.13] bg-white px-4 text-sm outline-none transition-all placeholder:text-black/25 focus:border-black focus:ring-4 focus:ring-black/[0.045]"
                  />
                </div>
              </div>

              {/* ACTIVE */}

              <div className="ocean-setting flex items-center justify-between gap-4 rounded-[15px] border border-black/[0.09] bg-black/[0.015] p-4">
                <div>
                  <p className="text-sm font-semibold">
                    Active coupon
                  </p>

                  <p className="mt-1 text-xs leading-5 text-black/40">
                    Customers can use the
                    coupon immediately if
                    active.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setIsActive(
                      !isActive,
                    )
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-200 ${
                    isActive
                      ? "bg-[#04c9d7]"
                      : "bg-black/15"
                  }`}
                  aria-label="Toggle coupon active status"
                  aria-pressed={isActive}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition-all duration-200 ${
                      isActive
                        ? "left-6"
                        : "left-1"
                    }`}
                  />
                </button>
              </div>

              {/* CREATE */}

              <button
                type="button"
                onClick={
                  createCoupon
                }
                disabled={saving}
                className="ocean-primary-button h-[54px] w-full rounded-full bg-black px-6 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-[#171717] hover:shadow-[0_12px_30px_rgba(0,0,0,0.16)] disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
              >
                {saving
                  ? "Creating coupon..."
                  : "Create Coupon"}
              </button>
            </div>
          </section>

          {/* ===================================================
              EXISTING COUPONS
          ==================================================== */}

          <section className="min-w-0">

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/35">
                  Your coupons
                </p>

                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                  Existing coupons
                </h2>
              </div>

              <span className="text-xs text-black/35">
                {coupons.length}{" "}
                {coupons.length === 1
                  ? "coupon"
                  : "coupons"}
              </span>
            </div>

            {loading ? (
              <div className="coupon-card mt-6 rounded-[22px] border border-black/[0.08] bg-white p-10 text-center shadow-[0_12px_40px_rgba(0,0,0,0.035)]">
                <p className="text-sm text-black/45">
                  Loading coupons...
                </p>
              </div>
            ) : coupons.length ===
              0 ? (
              <div className="coupon-card mt-6 rounded-[22px] border border-black/[0.08] bg-white p-12 text-center shadow-[0_12px_40px_rgba(0,0,0,0.035)]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/30">
                  No coupons
                </p>

                <h3 className="mt-3 text-xl font-semibold">
                  Create your first
                  coupon
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-black/45">
                  Your created coupons
                  will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-5">
                {coupons.map(
                  (coupon) => {
                    const status =
                      getCouponStatus(
                        coupon,
                      );

                    const isToggling =
                      togglingCouponId ===
                      coupon.id;

                    return (
                      <article
                        key={
                          coupon.id
                        }
                        className="coupon-card overflow-hidden rounded-[22px] border border-black/[0.08] bg-white shadow-[0_12px_40px_rgba(0,0,0,0.035)] transition-all duration-300 hover:shadow-[0_20px_55px_rgba(0,0,0,0.07)]"
                      >
                        {/* TOP */}

                        <div className="px-6 py-6 sm:px-7 sm:py-7">
                          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-3">
                                <h3 className="text-xl font-bold tracking-[0.04em]">
                                  {
                                    coupon.code
                                  }
                                </h3>

                                <span
                                  className={`rounded-full px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.14em] ${
                                    status ===
                                    "Active"
                                      ? "bg-[#04c9d7] text-[#002d34]"
                                      : status ===
                                          "Scheduled"
                                        ? "bg-amber-100 text-amber-800"
                                        : "bg-black/[0.06] text-black/45"
                                  }`}
                                >
                                  {
                                    status
                                  }
                                </span>
                              </div>

                              <p className="mt-2 text-sm text-black/45">
                                {formatDiscount(
                                  coupon,
                                )}{" "}
                                discount
                                {coupon.discount_type ===
                                  "percentage" &&
                                  coupon.max_discount_paise !==
                                    null && (
                                    <>
                                      {" "}
                                      · Max{" "}
                                      {formatRupees(
                                        coupon.max_discount_paise,
                                      )}
                                    </>
                                  )}
                              </p>
                            </div>

                            <div className="flex shrink-0 gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  toggleCoupon(
                                    coupon,
                                  )
                                }
                                disabled={
                                  togglingCouponId !==
                                    null &&
                                  togglingCouponId !==
                                    coupon.id
                                }
                                className={`rounded-full border px-4 py-2.5 text-xs font-semibold transition-all ${
                                  isToggling
                                    ? "cursor-wait border-black/10 bg-black/[0.03] text-black/40"
                                    : "border-black/[0.14] hover:border-black hover:bg-black hover:text-white"
                                } disabled:cursor-not-allowed disabled:opacity-50`}
                              >
                                {isToggling
                                  ? "Updating..."
                                  : coupon.is_active
                                    ? "Deactivate"
                                    : "Activate"}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  deleteCoupon(
                                    coupon,
                                  )
                                }
                                disabled={
                                  togglingCouponId !==
                                  null
                                }
                                className="rounded-full border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-600 transition-all hover:border-red-400 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                Delete
                              </button>
                            </div>
                          </div>

                          {/* DETAILS */}

                          <div className="mt-6 grid gap-5 border-t border-black/[0.08] pt-5 sm:grid-cols-2 lg:grid-cols-5">

                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/30">
                                Minimum order
                              </p>

                              <p className="mt-1.5 text-sm font-semibold">
                                {coupon.minimum_order_paise >
                                0
                                  ? formatRupees(
                                      coupon.minimum_order_paise,
                                    )
                                  : "No minimum"}
                              </p>
                            </div>

                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/30">
                                Minimum quantity
                              </p>

                              <p className="mt-1.5 text-sm font-semibold">
                                {coupon.minimum_order_quantity >
                                0
                                  ? `${coupon.minimum_order_quantity} ${
                                      coupon.minimum_order_quantity ===
                                      1
                                        ? "item"
                                        : "items"
                                    }`
                                  : "No minimum"}
                              </p>
                            </div>

                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/30">
                                Usage
                              </p>

                              <p className="mt-1.5 text-sm font-semibold">
                                {
                                  coupon.usage_count
                                }
                                {" / "}
                                {coupon.usage_limit ??
                                  "∞"}
                              </p>
                            </div>

                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/30">
                                Per user
                              </p>

                              <p className="mt-1.5 text-sm font-semibold">
                                {coupon.per_user_limit ??
                                  "Unlimited"}
                              </p>
                            </div>

                            <div>
                              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-black/30">
                                Expires
                              </p>

                              <p className="mt-1.5 text-sm font-semibold">
                                {formatDate(
                                  coupon.expires_at,
                                )}
                              </p>
                            </div>

                          </div>
                        </div>
                      </article>
                    );
                  },
                )}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* =====================================================
          OCEAN MODE OVERRIDES

          Supports the existing Ocean Mode whether its theme
          state is applied as a class or data attribute on
          html/body.
      ====================================================== */}

      <style jsx global>{`
        html.ocean-mode .coupons-page,
        body.ocean-mode .coupons-page,
        html.ocean .coupons-page,
        body.ocean .coupons-page,
        html[data-theme="ocean"] .coupons-page,
        body[data-theme="ocean"] .coupons-page,
        html[data-color-mode="ocean"] .coupons-page,
        body[data-color-mode="ocean"] .coupons-page {
          background:
            radial-gradient(
              circle at 8% 20%,
              rgba(0, 220, 230, 0.055),
              transparent 28%
            ),
            radial-gradient(
              circle at 90% 70%,
              rgba(0, 170, 190, 0.045),
              transparent 30%
            ),
            #031f27 !important;

          color: #edfaff !important;
        }

        html.ocean-mode .coupons-page::before,
        body.ocean-mode .coupons-page::before,
        html.ocean .coupons-page::before,
        body.ocean .coupons-page::before,
        html[data-theme="ocean"] .coupons-page::before,
        body[data-theme="ocean"] .coupons-page::before,
        html[data-color-mode="ocean"] .coupons-page::before,
        body[data-color-mode="ocean"] .coupons-page::before {
          content: "";
          position: fixed;
          inset: 0;
          pointer-events: none;
          z-index: 0;
          background:
            linear-gradient(
              115deg,
              transparent 0%,
              rgba(0, 213, 225, 0.025) 45%,
              transparent 70%
            );
        }

        html.ocean-mode .coupons-page > div,
        body.ocean-mode .coupons-page > div,
        html.ocean .coupons-page > div,
        body.ocean .coupons-page > div,
        html[data-theme="ocean"] .coupons-page > div,
        body[data-theme="ocean"] .coupons-page > div,
        html[data-color-mode="ocean"] .coupons-page > div,
        body[data-color-mode="ocean"] .coupons-page > div {
          position: relative;
          z-index: 1;
        }

        /* Text */

        html.ocean-mode .coupons-page .text-black,
        body.ocean-mode .coupons-page .text-black,
        html.ocean .coupons-page .text-black,
        body.ocean .coupons-page .text-black,
        html[data-theme="ocean"] .coupons-page .text-black,
        body[data-theme="ocean"] .coupons-page .text-black,
        html[data-color-mode="ocean"] .coupons-page .text-black,
        body[data-color-mode="ocean"] .coupons-page .text-black {
          color: #effcff !important;
        }

        html.ocean-mode .coupons-page .text-black\\/35,
        body.ocean-mode .coupons-page .text-black\\/35,
        html.ocean .coupons-page .text-black\\/35,
        body.ocean .coupons-page .text-black\\/35,
        html[data-theme="ocean"] .coupons-page .text-black\\/35,
        body[data-theme="ocean"] .coupons-page .text-black\\/35,
        html[data-color-mode="ocean"] .coupons-page .text-black\\/35,
        body[data-color-mode="ocean"] .coupons-page .text-black\\/35 {
          color: rgba(
            158,
            216,
            225,
            0.55
          ) !important;
        }

        html.ocean-mode .coupons-page .text-black\\/40,
        body.ocean-mode .coupons-page .text-black\\/40,
        html.ocean .coupons-page .text-black\\/40,
        body.ocean .coupons-page .text-black\\/40,
        html[data-theme="ocean"] .coupons-page .text-black\\/40,
        body[data-theme="ocean"] .coupons-page .text-black\\/40,
        html[data-color-mode="ocean"] .coupons-page .text-black\\/40,
        body[data-color-mode="ocean"] .coupons-page .text-black\\/40 {
          color: rgba(
            157,
            213,
            222,
            0.55
          ) !important;
        }

        html.ocean-mode .coupons-page .text-black\\/45,
        body.ocean-mode .coupons-page .text-black\\/45,
        html.ocean .coupons-page .text-black\\/45,
        body.ocean .coupons-page .text-black\\/45,
        html[data-theme="ocean"] .coupons-page .text-black\\/45,
        body[data-theme="ocean"] .coupons-page .text-black\\/45,
        html[data-color-mode="ocean"] .coupons-page .text-black\\/45,
        body[data-color-mode="ocean"] .coupons-page .text-black\\/45 {
          color: rgba(
            164,
            219,
            227,
            0.62
          ) !important;
        }

        /* Borders */

        html.ocean-mode .coupons-page .border-black\\/10,
        body.ocean-mode .coupons-page .border-black\\/10,
        html.ocean .coupons-page .border-black\\/10,
        body.ocean .coupons-page .border-black\\/10,
        html[data-theme="ocean"] .coupons-page .border-black\\/10,
        body[data-theme="ocean"] .coupons-page .border-black\\/10,
        html[data-color-mode="ocean"] .coupons-page .border-black\\/10,
        body[data-color-mode="ocean"] .coupons-page .border-black\\/10 {
          border-color: rgba(
            87,
            194,
            205,
            0.16
          ) !important;
        }

        html.ocean-mode .coupons-page .border-black\\/\\[0\\.08\\],
        body.ocean-mode .coupons-page .border-black\\/\\[0\\.08\\],
        html.ocean .coupons-page .border-black\\/\\[0\\.08\\],
        body.ocean .coupons-page .border-black\\/\\[0\\.08\\],
        html[data-theme="ocean"] .coupons-page .border-black\\/\\[0\\.08\\],
        body[data-theme="ocean"] .coupons-page .border-black\\/\\[0\\.08\\],
        html[data-color-mode="ocean"] .coupons-page .border-black\\/\\[0\\.08\\],
        body[data-color-mode="ocean"] .coupons-page .border-black\\/\\[0\\.08\\] {
          border-color: rgba(
            87,
            194,
            205,
            0.14
          ) !important;
        }

        /* Cards */

        html.ocean-mode .coupons-page .coupon-card,
        body.ocean-mode .coupons-page .coupon-card,
        html.ocean .coupons-page .coupon-card,
        body.ocean .coupons-page .coupon-card,
        html[data-theme="ocean"] .coupons-page .coupon-card,
        body[data-theme="ocean"] .coupons-page .coupon-card,
        html[data-color-mode="ocean"] .coupons-page .coupon-card,
        body[data-color-mode="ocean"] .coupons-page .coupon-card {
          background:
            linear-gradient(
              145deg,
              rgba(8, 52, 62, 0.97),
              rgba(4, 37, 45, 0.97)
            ) !important;

          border-color: rgba(
            67,
            189,
            202,
            0.18
          ) !important;

          box-shadow:
            0 18px 60px
              rgba(0, 0, 0, 0.2),
            inset 0 1px 0
              rgba(255, 255, 255, 0.025) !important;
        }

        /* Inputs */

        html.ocean-mode .coupons-page .ocean-input,
        body.ocean-mode .coupons-page .ocean-input,
        html.ocean .coupons-page .ocean-input,
        body.ocean .coupons-page .ocean-input,
        html[data-theme="ocean"] .coupons-page .ocean-input,
        body[data-theme="ocean"] .coupons-page .ocean-input,
        html[data-color-mode="ocean"] .coupons-page .ocean-input,
        body[data-color-mode="ocean"] .coupons-page .ocean-input {
          background: rgba(
            1,
            28,
            36,
            0.82
          ) !important;

          border-color: rgba(
            78,
            192,
            204,
            0.2
          ) !important;

          color: #effcff !important;
        }

        html.ocean-mode .coupons-page .ocean-input::placeholder,
        body.ocean-mode .coupons-page .ocean-input::placeholder,
        html.ocean .coupons-page .ocean-input::placeholder,
        body.ocean .coupons-page .ocean-input::placeholder,
        html[data-theme="ocean"] .coupons-page .ocean-input::placeholder,
        body[data-theme="ocean"] .coupons-page .ocean-input::placeholder,
        html[data-color-mode="ocean"] .coupons-page .ocean-input::placeholder,
        body[data-color-mode="ocean"] .coupons-page .ocean-input::placeholder {
          color: rgba(
            155,
            213,
            222,
            0.32
          ) !important;
        }

        /* Setting panel */

        html.ocean-mode .coupons-page .ocean-setting,
        body.ocean-mode .coupons-page .ocean-setting,
        html.ocean .coupons-page .ocean-setting,
        body.ocean .coupons-page .ocean-setting,
        html[data-theme="ocean"] .coupons-page .ocean-setting,
        body[data-theme="ocean"] .coupons-page .ocean-setting,
        html[data-color-mode="ocean"] .coupons-page .ocean-setting,
        body[data-color-mode="ocean"] .coupons-page .ocean-setting {
          background: rgba(
            0,
            20,
            27,
            0.42
          ) !important;

          border-color: rgba(
            74,
            187,
            199,
            0.16
          ) !important;
        }

        /* Primary button */

        html.ocean-mode .coupons-page .ocean-primary-button,
        body.ocean-mode .coupons-page .ocean-primary-button,
        html.ocean .coupons-page .ocean-primary-button,
        body.ocean .coupons-page .ocean-primary-button,
        html[data-theme="ocean"] .coupons-page .ocean-primary-button,
        body[data-theme="ocean"] .coupons-page .ocean-primary-button,
        html[data-color-mode="ocean"] .coupons-page .ocean-primary-button,
        body[data-color-mode="ocean"] .coupons-page .ocean-primary-button {
          background: #08c9d5 !important;
          color: #002b32 !important;
        }

        html.ocean-mode .coupons-page .ocean-primary-button:hover,
        body.ocean-mode .coupons-page .ocean-primary-button:hover,
        html.ocean .coupons-page .ocean-primary-button:hover,
        body.ocean .coupons-page .ocean-primary-button:hover,
        html[data-theme="ocean"] .coupons-page .ocean-primary-button:hover,
        body[data-theme="ocean"] .coupons-page .ocean-primary-button:hover,
        html[data-color-mode="ocean"] .coupons-page .ocean-primary-button:hover,
        body[data-color-mode="ocean"] .coupons-page .ocean-primary-button:hover {
          background: #19dbe5 !important;
        }

        /* Active status */

        html.ocean-mode .coupons-page .bg-\\[\\#04c9d7\\],
        body.ocean-mode .coupons-page .bg-\\[\\#04c9d7\\],
        html.ocean .coupons-page .bg-\\[\\#04c9d7\\],
        body.ocean .coupons-page .bg-\\[\\#04c9d7\\],
        html[data-theme="ocean"] .coupons-page .bg-\\[\\#04c9d7\\],
        body[data-theme="ocean"] .coupons-page .bg-\\[\\#04c9d7\\],
        html[data-color-mode="ocean"] .coupons-page .bg-\\[\\#04c9d7\\],
        body[data-color-mode="ocean"] .coupons-page .bg-\\[\\#04c9d7\\] {
          box-shadow:
            0 0 20px
              rgba(0, 220, 230, 0.14);
        }

        /* Reduced motion */

        @media (prefers-reduced-motion: reduce) {
          .coupons-page *,
          .coupons-page *::before,
          .coupons-page *::after {
            scroll-behavior: auto !important;
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>
    </main>
  );
}