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
  const [togglingCouponId, setTogglingCouponId] = useState<string | null>(
    null,
  );
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] =
    useState<DiscountType>("percentage");
  const [discountValue, setDiscountValue] = useState("");
  const [maxDiscount, setMaxDiscount] = useState("");
  const [minimumOrder, setMinimumOrder] = useState("");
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

      const { data, error: couponsError } = await supabase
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

    const cleanCode = code.trim().toUpperCase();

    if (!cleanCode) {
      setError("Please enter a coupon code.");
      return;
    }

    if (!discountValue || Number(discountValue) <= 0) {
      setError("Please enter a valid discount value.");
      return;
    }

    if (
      discountType === "percentage" &&
      Number(discountValue) > 100
    ) {
      setError("Percentage discount cannot exceed 100%.");
      return;
    }

    if (
      discountType === "percentage" &&
      maxDiscount &&
      Number(maxDiscount) < 0
    ) {
      setError("Maximum discount cannot be negative.");
      return;
    }

    if (
      minimumOrder &&
      Number(minimumOrder) < 0
    ) {
      setError("Minimum order value cannot be negative.");
      return;
    }

    if (
      usageLimit &&
      Number(usageLimit) < 1
    ) {
      setError("Usage limit must be at least 1.");
      return;
    }

    if (
      perUserLimit &&
      Number(perUserLimit) < 1
    ) {
      setError("Per-user limit must be at least 1.");
      return;
    }

    if (
      startsAt &&
      expiresAt &&
      new Date(expiresAt) <= new Date(startsAt)
    ) {
      setError("Expiry date must be after the start date.");
      return;
    }

    setSaving(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/account/login";
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin") {
        window.location.href = "/";
        return;
      }

      /*
       * Fixed discount values are stored in paise.
       *
       * Example:
       * ₹100 = 10000 paise
       *
       * Percentage values are stored directly.
       */
      const discountValueToStore =
        discountType === "fixed"
          ? Math.round(Number(discountValue) * 100)
          : Number(discountValue);

      const maxDiscountPaise =
        discountType === "percentage" &&
        maxDiscount
          ? Math.round(Number(maxDiscount) * 100)
          : null;

      const minimumOrderPaise =
        minimumOrder
          ? Math.round(Number(minimumOrder) * 100)
          : 0;

      const { error: insertError } = await supabase
        .from("coupons")
        .insert({
          code: cleanCode,
          discount_type: discountType,
          discount_value: discountValueToStore,
          max_discount_paise: maxDiscountPaise,
          minimum_order_paise: minimumOrderPaise,
          starts_at: startsAt
            ? new Date(startsAt).toISOString()
            : null,
          expires_at: expiresAt
            ? new Date(expiresAt).toISOString()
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
        if (insertError.code === "23505") {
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

  async function toggleCoupon(coupon: Coupon) {
    if (togglingCouponId) {
      return;
    }

    setError("");
    setSuccess("");
    setTogglingCouponId(coupon.id);

    const nextActiveState = !coupon.is_active;

    try {
      const {
        data: updatedCoupon,
        error: updateError,
      } = await supabase
        .from("coupons")
        .update({
          is_active: nextActiveState,
          updated_at: new Date().toISOString(),
        })
        .eq("id", coupon.id)
        .select("*")
        .single();

      if (updateError) {
        console.error(updateError);
        throw new Error("Unable to update coupon.");
      }

      if (!updatedCoupon) {
        throw new Error("Unable to update coupon.");
      }

      /*
       * Update the local UI immediately using the
       * successfully updated database record.
       *
       * This avoids relying on a second fetch immediately
       * after the update, which could otherwise make the
       * switch appear to revert.
       */
      setCoupons((currentCoupons) =>
        currentCoupons.map((currentCoupon) =>
          currentCoupon.id === coupon.id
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

  async function deleteCoupon(coupon: Coupon) {
    const confirmed = window.confirm(
      `Delete coupon "${coupon.code}"? This cannot be undone.`,
    );

    if (!confirmed) {
      return;
    }

    setError("");
    setSuccess("");

    const { error: deleteError } = await supabase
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

  function formatRupees(paise: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);
  }

  function formatDiscount(coupon: Coupon) {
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

  function formatDate(date: string | null) {
    if (!date) {
      return "No limit";
    }

    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
    }).format(new Date(date));
  }

  function getCouponStatus(coupon: Coupon) {
    const now = new Date();

    if (!coupon.is_active) {
      return "Inactive";
    }

    if (
      coupon.starts_at &&
      new Date(coupon.starts_at) > now
    ) {
      return "Scheduled";
    }

    if (
      coupon.expires_at &&
      new Date(coupon.expires_at) < now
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
    <main className="min-h-screen bg-[#f7f7f5] text-black">
      <div className="mx-auto max-w-[1400px] px-6 py-12 lg:px-10 lg:py-16">

        {/* Header */}
        <div className="flex flex-col justify-between gap-6 border-b border-black/10 pb-8 sm:flex-row sm:items-end">
          <div>
            <Link
              href="/admin"
              className="text-xs font-semibold uppercase tracking-[0.2em] text-black/40 transition-colors hover:text-black"
            >
              ← Admin Dashboard
            </Link>

            <h1 className="mt-4 text-4xl font-semibold tracking-tight sm:text-5xl">
              Coupons
            </h1>

            <p className="mt-3 max-w-xl text-sm leading-6 text-black/45">
              Create and manage discount codes for
              your Coastal Kits store.
            </p>
          </div>

          <Link
            href="/admin"
            className="text-sm font-medium underline underline-offset-4 transition-opacity hover:opacity-60"
          >
            Back to Dashboard
          </Link>
        </div>

        {/* Messages */}
        {error && (
          <div
            role="alert"
            className="mt-8 rounded-xl border border-red-200 bg-red-50 p-4"
          >
            <p className="text-sm text-red-700">
              {error}
            </p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mt-8 rounded-xl border border-green-200 bg-green-50 p-4"
          >
            <p className="text-sm text-green-700">
              {success}
            </p>
          </div>
        )}

        <div className="mt-10 grid gap-10 lg:grid-cols-[430px_1fr]">

          {/* Create coupon */}
          <section className="h-fit rounded-2xl bg-white p-6 shadow-sm sm:p-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/35">
                New coupon
              </p>

              <h2 className="mt-3 text-2xl font-semibold">
                Create coupon
              </h2>

              <p className="mt-2 text-sm leading-6 text-black/45">
                Set the discount and usage rules for
                this coupon.
              </p>
            </div>

            <div className="mt-8 space-y-5">

              {/* Code */}
              <div>
                <label
                  htmlFor="couponCode"
                  className="text-sm font-medium"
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
                        .replace(/\s/g, ""),
                    )
                  }
                  placeholder="WELCOME10"
                  className="mt-2 h-12 w-full rounded-xl border border-black/15 px-4 text-sm font-medium uppercase outline-none transition-colors placeholder:text-black/25 focus:border-black focus:ring-2 focus:ring-black/5"
                />

                <p className="mt-2 text-xs text-black/40">
                  Customers will enter this code at
                  checkout.
                </p>
              </div>

              {/* Discount type */}
              <div>
                <label className="text-sm font-medium">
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
                    className={`h-12 rounded-xl border text-sm font-medium transition-all ${
                      discountType ===
                      "percentage"
                        ? "border-black bg-black text-white shadow-sm"
                        : "border-black/15 bg-white hover:border-black/30 hover:bg-black/[0.02]"
                    }`}
                  >
                    Percentage
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setDiscountType("fixed")
                    }
                    className={`h-12 rounded-xl border text-sm font-medium transition-all ${
                      discountType === "fixed"
                        ? "border-black bg-black text-white shadow-sm"
                        : "border-black/15 bg-white hover:border-black/30 hover:bg-black/[0.02]"
                    }`}
                  >
                    Fixed amount
                  </button>
                </div>
              </div>

              {/* Discount */}
              <div>
                <label
                  htmlFor="discountValue"
                  className="text-sm font-medium"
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
                        event.target.value,
                      )
                    }
                    placeholder={
                      discountType ===
                      "percentage"
                        ? "10"
                        : "100"
                    }
                    className="h-12 w-full rounded-xl border border-black/15 px-4 pr-12 text-sm outline-none transition-colors placeholder:text-black/25 focus:border-black focus:ring-2 focus:ring-black/5"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-black/40">
                    {discountType ===
                    "percentage"
                      ? "%"
                      : "₹"}
                  </span>
                </div>
              </div>

              {/* Max discount */}
              {discountType ===
                "percentage" && (
                <div>
                  <label
                    htmlFor="maxDiscount"
                    className="text-sm font-medium"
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
                          event.target.value,
                        )
                      }
                      placeholder="500"
                      className="h-12 w-full rounded-xl border border-black/15 px-4 pr-12 text-sm outline-none transition-colors placeholder:text-black/25 focus:border-black focus:ring-2 focus:ring-black/5"
                    />

                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-black/40">
                      ₹
                    </span>
                  </div>
                </div>
              )}

              {/* Minimum order */}
              <div>
                <label
                  htmlFor="minimumOrder"
                  className="text-sm font-medium"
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
                        event.target.value,
                      )
                    }
                    placeholder="1000"
                    className="h-12 w-full rounded-xl border border-black/15 px-4 pr-12 text-sm outline-none transition-colors placeholder:text-black/25 focus:border-black focus:ring-2 focus:ring-black/5"
                  />

                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-black/40">
                    ₹
                  </span>
                </div>
              </div>

              {/* Dates */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="startsAt"
                    className="text-sm font-medium"
                  >
                    Starts
                  </label>

                  <input
                    id="startsAt"
                    type="datetime-local"
                    value={startsAt}
                    onChange={(event) =>
                      setStartsAt(
                        event.target.value,
                      )
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-black/15 px-3 text-sm outline-none transition-colors focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="expiresAt"
                    className="text-sm font-medium"
                  >
                    Expires
                  </label>

                  <input
                    id="expiresAt"
                    type="datetime-local"
                    value={expiresAt}
                    onChange={(event) =>
                      setExpiresAt(
                        event.target.value,
                      )
                    }
                    className="mt-2 h-12 w-full rounded-xl border border-black/15 px-3 text-sm outline-none transition-colors focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>
              </div>

              {/* Usage limits */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="usageLimit"
                    className="text-sm font-medium"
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
                        event.target.value,
                      )
                    }
                    placeholder="Unlimited"
                    className="mt-2 h-12 w-full rounded-xl border border-black/15 px-4 text-sm outline-none transition-colors placeholder:text-black/25 focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>

                <div>
                  <label
                    htmlFor="perUserLimit"
                    className="text-sm font-medium"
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
                        event.target.value,
                      )
                    }
                    placeholder="Unlimited"
                    className="mt-2 h-12 w-full rounded-xl border border-black/15 px-4 text-sm outline-none transition-colors placeholder:text-black/25 focus:border-black focus:ring-2 focus:ring-black/5"
                  />
                </div>
              </div>

              {/* Active */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-black/10 p-4">
                <div>
                  <p className="text-sm font-medium">
                    Active coupon
                  </p>

                  <p className="mt-1 text-xs leading-5 text-black/40">
                    Customers can use the coupon immediately
                    if active.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setIsActive(!isActive)
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-all duration-200 ${
                    isActive
                      ? "bg-black"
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

              {/* Create */}
              <button
                type="button"
                onClick={createCoupon}
                disabled={saving}
                className="h-[52px] w-full rounded-full bg-black px-6 text-sm font-semibold text-white transition-all hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 disabled:hover:shadow-none"
              >
                {saving
                  ? "Creating coupon..."
                  : "Create Coupon"}
              </button>
            </div>
          </section>

          {/* Existing coupons */}
          <section>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/35">
                  Your coupons
                </p>

                <h2 className="mt-2 text-2xl font-semibold">
                  Existing coupons
                </h2>
              </div>

              <span className="text-sm text-black/40">
                {coupons.length}{" "}
                {coupons.length === 1
                  ? "coupon"
                  : "coupons"}
              </span>
            </div>

            {loading ? (
              <div className="mt-6 rounded-2xl bg-white p-8 text-center shadow-sm">
                <p className="text-sm text-black/45">
                  Loading coupons...
                </p>
              </div>
            ) : coupons.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-white p-10 text-center shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/30">
                  No coupons
                </p>

                <h3 className="mt-3 text-xl font-semibold">
                  Create your first coupon
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-black/45">
                  Your created coupons will appear here.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {coupons.map((coupon) => {
                  const status =
                    getCouponStatus(coupon);

                  const isToggling =
                    togglingCouponId ===
                    coupon.id;

                  return (
                    <div
                      key={coupon.id}
                      className="rounded-2xl bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
                    >
                      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-3">
                            <h3 className="text-lg font-bold tracking-wide">
                              {coupon.code}
                            </h3>

                            <span
                              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                                status ===
                                "Active"
                                  ? "bg-black text-white"
                                  : status ===
                                      "Scheduled"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-black/10 text-black/50"
                              }`}
                            >
                              {status}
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

                        <div className="flex gap-2">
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
                            className={`rounded-full border px-4 py-2 text-xs font-medium transition-all ${
                              isToggling
                                ? "cursor-wait border-black/10 bg-black/[0.03] text-black/40"
                                : "border-black/15 hover:border-black hover:bg-black hover:text-white"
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
                            className="rounded-full border border-red-200 px-4 py-2 text-xs font-medium text-red-600 transition-all hover:border-red-400 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div className="mt-6 grid gap-4 border-t border-black/10 pt-5 sm:grid-cols-2 lg:grid-cols-4">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-black/30">
                            Minimum order
                          </p>

                          <p className="mt-1 text-sm font-medium">
                            {coupon.minimum_order_paise >
                            0
                              ? formatRupees(
                                  coupon.minimum_order_paise,
                                )
                              : "No minimum"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-black/30">
                            Usage
                          </p>

                          <p className="mt-1 text-sm font-medium">
                            {coupon.usage_count}
                            {" / "}
                            {coupon.usage_limit ??
                              "∞"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-black/30">
                            Per user
                          </p>

                          <p className="mt-1 text-sm font-medium">
                            {coupon.per_user_limit ??
                              "Unlimited"}
                          </p>
                        </div>

                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-black/30">
                            Expires
                          </p>

                          <p className="mt-1 text-sm font-medium">
                            {formatDate(
                              coupon.expires_at,
                            )}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}