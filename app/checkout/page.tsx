"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { getCart } from "@/lib/cart/cart-store";

import {
  getBuyNowItem,
  clearBuyNowItem,
} from "@/lib/checkout/checkout-store";

import type { Cart } from "@/lib/cart/types";

import {
  getCheckoutDetails,
  saveCheckoutDetails,
  type CheckoutDetails,
} from "@/lib/checkout/checkout-store";

import { createClient } from "@/lib/supabase/client";

const countries = [
  "India",
  "United States",
  "United Kingdom",
  "United Arab Emirates",
  "Canada",
  "Australia",
  "Singapore",
  "Other",
];

type SavedAddress = {
  id: string;
  user_id: string;
  address_name: string | null;
  full_name: string;
  phone: string;
  address_line_1: string;
  address_line_2: string | null;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
};

type CouponResult = {
  valid: boolean;
  error?: string;
  coupon?: {
    id: string;
    code: string;
    discountType: string;
    discountValue: number;
  };
  subtotalPaise?: number;
  discountPaise?: number;
  totalPaise?: number;
};

type CreatedOrderResponse = {
  success?: boolean;
  order?: {
    id: string;
    orderNumber?: string;
    subtotalPaise?: number;
    discountPaise?: number;
    shippingPaise?: number;
    taxPaise?: number;
    totalPaise?: number;
    couponId?: string | null;
    couponCode?: string | null;
    gstRate?: number;
    pricesIncludeGst?: boolean;
  };
  error?: string;
};

type CheckoutSettingsResponse = {
  success?: boolean;
  shippingPaise?: number;
  gstRate?: number;
  pricesIncludeGst?: boolean;
  error?: string;
};

function OceanCheckoutStyles() {
  return (
    <style jsx global>{`
      /* =====================================================
         OCEAN MODE — CHECKOUT
         ===================================================== */

      :global(.ocean-mode) .ocean-page {
        background:
          radial-gradient(
            circle at 8% 0%,
            rgba(28, 193, 215, 0.12),
            transparent 27%
          ),
          radial-gradient(
            circle at 92% 8%,
            rgba(0, 115, 139, 0.12),
            transparent 30%
          ),
          linear-gradient(
            180deg,
            #06151a 0%,
            #071c22 48%,
            #06151a 100%
          ) !important;

        color: #e9fbff !important;
      }

      :global(.ocean-mode) .ocean-page::before {
        content: "";
        position: fixed;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        opacity: 0.28;

        background-image:
          radial-gradient(
            circle,
            rgba(92, 218, 233, 0.08) 0 1px,
            transparent 1.5px
          ),
          radial-gradient(
            circle,
            rgba(92, 218, 233, 0.045) 0 1px,
            transparent 1.5px
          );

        background-size:
          48px 48px,
          72px 72px;
      }

      :global(.ocean-mode) .ocean-page > div {
        position: relative;
        z-index: 1;
      }

      /* =====================================================
         MAIN TEXT
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .text-\\[\\#111111\\] {
        color: #e9fbff !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-black\\/70 {
        color: rgba(220, 246, 250, 0.72) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-black\\/50 {
        color: rgba(201, 239, 245, 0.62) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-black\\/45 {
        color: rgba(194, 235, 241, 0.57) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-black\\/40 {
        color: rgba(187, 230, 237, 0.49) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-black\\/35 {
        color: rgba(180, 226, 234, 0.42) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-black\\/30 {
        color: rgba(174, 221, 230, 0.35) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-black\\/25 {
        color: rgba(169, 218, 228, 0.29) !important;
      }

      /* =====================================================
         ALL WHITE CHECKOUT CARDS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .bg-white {
        background:
          linear-gradient(
            145deg,
            rgba(10, 40, 48, 0.98),
            rgba(6, 28, 35, 0.98)
          ) !important;

        border-color: rgba(100, 210, 226, 0.13) !important;

        color: #e9fbff !important;

        box-shadow:
          0 22px 65px rgba(0, 0, 0, 0.25),
          inset 0 1px 0 rgba(145, 228, 239, 0.025) !important;
      }

      /* =====================================================
         INPUTS / SELECTS / TEXTAREAS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        input,
      :global(.ocean-mode) .ocean-page
        textarea,
      :global(.ocean-mode) .ocean-page
        select {
        background:
          rgba(5, 28, 35, 0.88) !important;

        color: #e8fbff !important;

        border-color:
          rgba(101, 207, 223, 0.16) !important;
      }

      :global(.ocean-mode) .ocean-page
        input::placeholder,
      :global(.ocean-mode) .ocean-page
        textarea::placeholder {
        color:
          rgba(182, 226, 234, 0.35) !important;
      }

      :global(.ocean-mode) .ocean-page
        input:hover,
      :global(.ocean-mode) .ocean-page
        textarea:hover,
      :global(.ocean-mode) .ocean-page
        select:hover {
        border-color:
          rgba(83, 208, 226, 0.32) !important;
      }

      :global(.ocean-mode) .ocean-page
        input:focus,
      :global(.ocean-mode) .ocean-page
        textarea:focus,
      :global(.ocean-mode) .ocean-page
        select:focus {
        background:
          rgba(6, 34, 42, 0.98) !important;

        border-color:
          rgba(66, 210, 229, 0.65) !important;

        box-shadow:
          0 0 0 4px rgba(40, 196, 218, 0.09) !important;
      }

      :global(.ocean-mode) .ocean-page
        select option {
        background: #08232b !important;
        color: #e9fbff !important;
      }

      /* =====================================================
         SECTION NUMBER CIRCLES
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .bg-black {
        background:
          linear-gradient(
            145deg,
            #0c879c,
            #07586a
          ) !important;

        color: #effeff !important;
      }

      /* =====================================================
         BLACK BUTTONS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        button.bg-black {
        background:
          linear-gradient(
            135deg,
            #0b8499,
            #07596b
          ) !important;

        color: #f1feff !important;

        box-shadow:
          0 12px 32px rgba(0, 181, 207, 0.14) !important;
      }

      :global(.ocean-mode) .ocean-page
        button.bg-black:hover {
        background:
          linear-gradient(
            135deg,
            #0da0b7,
            #086c80
          ) !important;
      }

      /* =====================================================
         LIGHT BACKGROUNDS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .bg-\\[\\#fafaf8\\],
      :global(.ocean-mode) .ocean-page
        .bg-\\[\\#f5f5f2\\] {
        background:
          rgba(7, 34, 42, 0.72) !important;

        color: #e9fbff !important;
      }

      :global(.ocean-mode) .ocean-page
        .bg-black\\/\\[0\\.025\\],
      :global(.ocean-mode) .ocean-page
        .bg-black\\/\\[0\\.04\\],
      :global(.ocean-mode) .ocean-page
        .bg-black\\/\\[0\\.05\\] {
        background:
          rgba(71, 190, 207, 0.055) !important;
      }

      /* =====================================================
         BORDERS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .border-black\\/10,
      :global(.ocean-mode) .ocean-page
        .border-black\\/\\[0\\.06\\],
      :global(.ocean-mode) .ocean-page
        .border-black\\/\\[0\\.07\\],
      :global(.ocean-mode) .ocean-page
        .border-black\\/\\[0\\.08\\],
      :global(.ocean-mode) .ocean-page
        .border-black\\/\\[0\\.09\\] {
        border-color:
          rgba(103, 210, 226, 0.13) !important;
      }

      /* =====================================================
         DIVIDERS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .divide-black\\/\\[0\\.08\\]
        > :not([hidden])
        ~ :not([hidden]) {
        border-color:
          rgba(103, 210, 226, 0.11) !important;
      }

      /* =====================================================
         SAVED ADDRESS HOVER
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        button.group:hover {
        background:
          rgba(16, 67, 78, 0.55) !important;

        border-color:
          rgba(75, 208, 226, 0.30) !important;
      }

      /* =====================================================
         SHIPPING / PAYMENT INFO BOXES
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .bg-\\[\\#fafaf8\\],
      :global(.ocean-mode) .ocean-page
        .bg-black\\/\\[0\\.025\\] {
        background:
          linear-gradient(
            145deg,
            rgba(11, 48, 57, 0.88),
            rgba(7, 34, 42, 0.88)
          ) !important;
      }

      /* =====================================================
         GREEN COUPON SUCCESS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .bg-emerald-50 {
        background:
          rgba(18, 103, 91, 0.18) !important;

        border-color:
          rgba(66, 218, 178, 0.22) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-emerald-700,
      :global(.ocean-mode) .ocean-page
        .text-emerald-800,
      :global(.ocean-mode) .ocean-page
        .text-emerald-900 {
        color: #61e2b6 !important;
      }

      /* =====================================================
         RED ERRORS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .bg-red-50 {
        background:
          rgba(116, 31, 43, 0.22) !important;

        border-color:
          rgba(255, 102, 122, 0.20) !important;
      }

      :global(.ocean-mode) .ocean-page
        .text-red-600,
      :global(.ocean-mode) .ocean-page
        .text-red-700 {
        color: #ff9aa9 !important;
      }

      /* =====================================================
         CART PRODUCT IMAGE PLACEHOLDER
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        .bg-\\[\\#efefeb\\] {
        background:
          linear-gradient(
            145deg,
            #0d333d,
            #08262e
          ) !important;
      }

      /* =====================================================
         CHECKOUT LINK
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        a {
        color: #dffaff;
      }

      :global(.ocean-mode) .ocean-page
        a:hover {
        color: #72e4f2;
      }

      /* =====================================================
         PRIMARY CONTINUE BUTTON
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        button.group {
        color: #effeff;
      }

      /* =====================================================
         SUBTLE OCEAN GLOW AROUND MAIN CHECKOUT
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        section.rounded-\\[20px\\]::after {
        content: "";
        position: absolute;
        inset: 0;
        pointer-events: none;
        border-radius: inherit;
        box-shadow:
          inset 0 1px 0 rgba(130, 229, 240, 0.025);
      }

      /* =====================================================
         DISABLED BUTTONS
         ===================================================== */

      :global(.ocean-mode) .ocean-page
        button:disabled {
        filter: saturate(0.55);
      }

      /* =====================================================
         SELECTION
         ===================================================== */

      :global(.ocean-mode) .ocean-page {
        selection-background-color: #0d899d;
        selection-color: #effeff;
      }

      /* =====================================================
         SCROLLBAR
         ===================================================== */

      :global(.ocean-mode) {
        scrollbar-color: #0d6171 #06171c;
      }

      :global(.ocean-mode)::-webkit-scrollbar {
        width: 10px;
      }

      :global(.ocean-mode)::-webkit-scrollbar-track {
        background: #06171c;
      }

      :global(.ocean-mode)::-webkit-scrollbar-thumb {
        background: #0d6171;
        border-radius: 999px;
        border: 2px solid #06171c;
      }

      :global(.ocean-mode)::-webkit-scrollbar-thumb:hover {
        background: #11869a;
      }
    `}</style>
  );
}

export default function CheckoutPage() {
  const router = useRouter();

  const [cart, setCart] = useState<Cart>({
    items: [],
  });

  const [loaded, setLoaded] = useState(false);

  const [savedAddresses, setSavedAddresses] = useState<
    SavedAddress[]
  >([]);

  const [selectedAddressId, setSelectedAddressId] =
    useState<string | null>(null);

  const [loadingAddresses, setLoadingAddresses] =
    useState(false);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  /*
   * ---------------------------------------------------------
   * CHECKOUT PRICING SETTINGS
   * ---------------------------------------------------------
   */

  const [shippingPaise, setShippingPaise] =
    useState<number | null>(null);

  const [gstRate, setGstRate] =
    useState<number | null>(null);

  const [pricesIncludeGst, setPricesIncludeGst] =
    useState(true);

  const [loadingPricing, setLoadingPricing] =
    useState(true);

  /*
   * ---------------------------------------------------------
   * COUPON
   * ---------------------------------------------------------
   */

  const [couponCode, setCouponCode] = useState("");

  const [couponLoading, setCouponLoading] =
    useState(false);

  const [couponError, setCouponError] =
    useState("");

  const [couponSuccess, setCouponSuccess] =
    useState("");

  const [appliedCoupon, setAppliedCoupon] =
    useState<CouponResult | null>(null);

  /*
   * ---------------------------------------------------------
   * CHECKOUT DETAILS
   * ---------------------------------------------------------
   */

  const [details, setDetails] =
    useState<CheckoutDetails>({
      fullName: "",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
    });

  /*
   * ---------------------------------------------------------
   * PRICE FORMAT
   * ---------------------------------------------------------
   */

  function formatPrice(paise: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);
  }

  /*
   * ---------------------------------------------------------
   * SAVED ADDRESS
   * ---------------------------------------------------------
   */

  function applySavedAddress(
    savedAddress: SavedAddress,
  ) {
    const combinedAddress = [
      savedAddress.address_line_1,
      savedAddress.address_line_2,
    ]
      .filter(Boolean)
      .join("\n");

    setDetails((current) => ({
      ...current,
      fullName: savedAddress.full_name,
      phone: savedAddress.phone,
      address: combinedAddress,
      city: savedAddress.city,
      state: savedAddress.state,
      pincode: savedAddress.postal_code,
      country: savedAddress.country || "India",
    }));

    setSelectedAddressId(savedAddress.id);
    setError("");
  }

  /*
   * ---------------------------------------------------------
   * LOAD CHECKOUT
   * ---------------------------------------------------------
   */

  useEffect(() => {
    let cancelled = false;

    async function loadCheckout() {
      let pricingFinished = false;

      try {
        /*
         * -----------------------------------------------------
         * LOAD CHECKOUT ITEMS
         * -----------------------------------------------------
         */

        const buyNowItem = getBuyNowItem();

        const currentCart: Cart = buyNowItem
          ? {
              items: [buyNowItem],
            }
          : getCart();

        if (cancelled) {
          return;
        }

        setCart(currentCart);

        /*
         * -----------------------------------------------------
         * RESTORE CHECKOUT DETAILS
         * -----------------------------------------------------
         */

        const savedDetails =
          getCheckoutDetails();

        if (savedDetails && !cancelled) {
          setDetails(savedDetails);
        }

        /*
         * -----------------------------------------------------
         * RESTORE COUPON CODE
         *
         * IMPORTANT:
         *
         * We restore only the code.
         *
         * We DO NOT restore the old discount.
         *
         * The coupon must be validated again against the
         * current cart subtotal and quantity.
         * -----------------------------------------------------
         */

        const savedCoupon =
          sessionStorage.getItem(
            "coastal-kits-coupon",
          );

        if (savedCoupon && !cancelled) {
          setCouponCode(
            savedCoupon
              .trim()
              .toUpperCase(),
          );
        }

        /*
         * -----------------------------------------------------
         * LOAD CHECKOUT PRICING SETTINGS
         * -----------------------------------------------------
         */

        try {
          const pricingResponse =
            await fetch(
              "/api/store/checkout-settings",
              {
                method: "GET",
                cache: "no-store",
              },
            );

          const pricingData =
            (await pricingResponse
              .json()
              .catch(() => null)) as
              | CheckoutSettingsResponse
              | null;

          if (
            pricingResponse.ok &&
            pricingData?.success
          ) {
            const serverShipping =
              Number(
                pricingData.shippingPaise ??
                  0,
              );

            const serverGstRate =
              Number(
                pricingData.gstRate ??
                  0,
              );

            if (
              Number.isInteger(
                serverShipping,
              ) &&
              serverShipping >= 0
            ) {
              setShippingPaise(
                serverShipping,
              );
            }

            if (
              Number.isFinite(
                serverGstRate,
              ) &&
              serverGstRate >= 0 &&
              serverGstRate <= 100
            ) {
              setGstRate(
                serverGstRate,
              );
            }

            setPricesIncludeGst(
              pricingData.pricesIncludeGst !==
                false,
            );
          } else {
            console.error(
              "Unable to load checkout pricing settings:",
              pricingData?.error,
            );
          }
        } catch (pricingError) {
          console.error(
            "Checkout pricing settings error:",
            pricingError,
          );
        } finally {
          pricingFinished = true;

          if (!cancelled) {
            setLoadingPricing(false);
          }
        }

        /*
         * -----------------------------------------------------
         * AUTHENTICATION
         * -----------------------------------------------------
         */

        setLoadingAddresses(true);

        const supabase =
          createClient();

        const {
          data: { session },
          error: sessionError,
        } =
          await supabase.auth.getSession();

        if (sessionError) {
          console.error(
            "Unable to get Supabase session:",
            sessionError,
          );

          return;
        }

        const user =
          session?.user ?? null;

        /*
         * Guest checkout page is allowed.
         *
         * Login is required only when the customer
         * continues to payment.
         */

        if (!user) {
          return;
        }

        /*
         * -----------------------------------------------------
         * LOAD SAVED ADDRESSES
         * -----------------------------------------------------
         */

        const {
          data: addresses,
          error: addressError,
        } =
          await supabase
            .from("addresses")
            .select(
              `
                id,
                user_id,
                address_name,
                full_name,
                phone,
                address_line_1,
                address_line_2,
                city,
                state,
                postal_code,
                country,
                is_default,
                created_at,
                updated_at
              `,
            )
            .eq(
              "user_id",
              user.id,
            )
            .order(
              "is_default",
              {
                ascending: false,
              },
            )
            .order(
              "created_at",
              {
                ascending: false,
              },
            );

        if (cancelled) {
          return;
        }

        if (addressError) {
          console.error(
            "Unable to load saved addresses:",
            addressError,
          );

          return;
        }

        if (addresses) {
          const typedAddresses =
            addresses as SavedAddress[];

          setSavedAddresses(
            typedAddresses,
          );

          if (
            !savedDetails &&
            typedAddresses.length > 0
          ) {
            const defaultAddress =
              typedAddresses.find(
                (address) =>
                  address.is_default,
              ) ??
              typedAddresses[0];

            applySavedAddress(
              defaultAddress,
            );
          }
        }
      } catch (loadError) {
        console.error(
          "Checkout loading error:",
          loadError,
        );
      } finally {
        if (!cancelled) {
          setLoadingAddresses(false);

          /*
           * Pricing is normally already finished.
           * Keep loaded state independent so the checkout
           * skeleton does not get stuck if pricing fails.
           */
          setLoaded(true);

          if (!pricingFinished) {
            setLoadingPricing(false);
          }
        }
      }
    }

    void loadCheckout();

    return () => {
      cancelled = true;
    };
  }, []);

  /*
   * ---------------------------------------------------------
   * CART TOTALS
   * ---------------------------------------------------------
   */

  const subtotal = cart.items.reduce(
    (total, item) =>
      total +
      Number(item.pricePaise) *
        item.quantity,
    0,
  );

  const totalQuantity = cart.items.reduce(
    (total, item) =>
      total +
      Number(item.quantity),
    0,
  );

  /*
   * Only use a coupon discount when the coupon was actually
   * validated for the current cart.
   */

  const discountPaise = Math.min(
    Math.max(
      0,
      Number(
        appliedCoupon?.discountPaise ??
          0,
      ),
    ),
    subtotal,
  );

  /*
   * Amount after coupon.
   */

  const taxableAmountPaise =
    Math.max(
      0,
      subtotal -
        discountPaise,
    );

  /*
   * ---------------------------------------------------------
   * GST DISPLAY CALCULATION
   * ---------------------------------------------------------
   */

  let estimatedTaxPaise = 0;

  if (
    gstRate !== null &&
    gstRate > 0 &&
    taxableAmountPaise > 0
  ) {
    if (pricesIncludeGst) {
      estimatedTaxPaise =
        Math.round(
          (taxableAmountPaise *
            gstRate) /
            (100 + gstRate),
        );
    } else {
      estimatedTaxPaise =
        Math.round(
          (taxableAmountPaise *
            gstRate) /
            100,
        );
    }
  }

  /*
   * ---------------------------------------------------------
   * ESTIMATED TOTAL
   * ---------------------------------------------------------
   */

  const estimatedShippingPaise =
    shippingPaise ?? 0;

  const estimatedTotalPaise =
    pricesIncludeGst
      ? Math.max(
          0,
          taxableAmountPaise +
            estimatedShippingPaise,
        )
      : Math.max(
          0,
          taxableAmountPaise +
            estimatedShippingPaise +
            estimatedTaxPaise,
        );

  /*
   * ---------------------------------------------------------
   * UPDATE FIELD
   * ---------------------------------------------------------
   */

  function updateField(
    field: keyof CheckoutDetails,
    value: string,
  ) {
    setDetails((current) => ({
      ...current,
      [field]: value,
    }));

    setError("");

    if (
      field === "fullName" ||
      field === "phone" ||
      field === "address" ||
      field === "city" ||
      field === "state" ||
      field === "pincode" ||
      field === "country"
    ) {
      setSelectedAddressId(null);
    }
  }

  /*
   * ---------------------------------------------------------
   * NEW ADDRESS
   * ---------------------------------------------------------
   */

  function useNewAddress() {
    setSelectedAddressId(null);

    setDetails((current) => ({
      ...current,
      fullName: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      country: "India",
    }));

    setError("");
  }

  /*
   * ---------------------------------------------------------
   * COUPON INPUT
   * ---------------------------------------------------------
   */

  function handleCouponChange(
    value: string,
  ) {
    const normalized =
      value
        .trimStart()
        .toUpperCase()
        .replace(/\s/g, "");

    setCouponCode(
      normalized,
    );

    /*
     * Changing the code invalidates the previous
     * server validation.
     */

    setAppliedCoupon(null);
    setCouponError("");
    setCouponSuccess("");
    setError("");

    sessionStorage.removeItem(
      "coastal-kits-coupon",
    );
  }

  /*
   * ---------------------------------------------------------
   * APPLY COUPON
   * ---------------------------------------------------------
   */

  async function applyCoupon() {
    const normalizedCode =
      couponCode
        .trim()
        .toUpperCase()
        .replace(/\s/g, "");

    if (!normalizedCode) {
      setCouponError(
        "Please enter a coupon code.",
      );

      setCouponSuccess("");
      setAppliedCoupon(null);

      return;
    }

    if (subtotal <= 0) {
      setCouponError(
        "Your order subtotal must be greater than zero.",
      );

      setCouponSuccess("");
      setAppliedCoupon(null);

      return;
    }

    if (
      !Number.isInteger(
        totalQuantity,
      ) ||
      totalQuantity < 1
    ) {
      setCouponError(
        "Your order quantity is invalid.",
      );

      setCouponSuccess("");
      setAppliedCoupon(null);

      return;
    }

    setCouponLoading(true);
    setCouponError("");
    setCouponSuccess("");
    setAppliedCoupon(null);

    try {
      const response =
        await fetch(
          "/api/coupons/validate",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            cache: "no-store",

            body: JSON.stringify({
              code:
                normalizedCode,

              subtotalPaise:
                subtotal,

              totalQuantity:
                totalQuantity,
            }),
          },
        );

      const data =
        (await response
          .json()
          .catch(
            () => null,
          )) as
          | CouponResult
          | null;

      if (
        !response.ok ||
        !data?.valid
      ) {
        setAppliedCoupon(null);
        setCouponSuccess("");

        setCouponError(
          data?.error ||
            "Invalid coupon code.",
        );

        sessionStorage.removeItem(
          "coastal-kits-coupon",
        );

        return;
      }

      /*
       * -----------------------------------------------------
       * VERIFY SERVER COUPON RESPONSE
       * -----------------------------------------------------
       */

      const serverSubtotal =
        Number(
          data.subtotalPaise ??
            subtotal,
        );

      const discount =
        Number(
          data.discountPaise ??
            0,
        );

      const serverTotal =
        Number(
          data.totalPaise ??
            0,
        );

      if (
        !Number.isInteger(
          serverSubtotal,
        ) ||
        serverSubtotal !==
          subtotal
      ) {
        throw new Error(
          "The coupon response subtotal was invalid.",
        );
      }

      if (
        !Number.isInteger(
          discount,
        ) ||
        discount < 0
      ) {
        throw new Error(
          "Invalid coupon discount.",
        );
      }

      if (
        !Number.isInteger(
          serverTotal,
        ) ||
        serverTotal < 0
      ) {
        throw new Error(
          "Invalid coupon total.",
        );
      }

      const expectedCouponTotal =
        Math.max(
          0,
          subtotal -
            discount,
        );

      if (
        discount >
          subtotal ||
        serverTotal !==
          expectedCouponTotal
      ) {
        throw new Error(
          "The coupon response was invalid.",
        );
      }

      /*
       * Coupon identity must also be present.
       */

      const finalCouponCode =
        data.coupon?.code ||
        normalizedCode;

      if (
        !finalCouponCode
      ) {
        throw new Error(
          "The coupon response did not contain a valid coupon code.",
        );
      }

      const validatedCoupon: CouponResult =
        {
          ...data,

          valid: true,

          subtotalPaise:
            serverSubtotal,

          discountPaise:
            discount,

          totalPaise:
            serverTotal,

          coupon: data.coupon
            ? {
                ...data.coupon,

                code:
                  data.coupon.code
                    .trim()
                    .toUpperCase(),
              }
            : {
                id: "",
                code:
                  finalCouponCode,
                discountType:
                  "",
                discountValue:
                  0,
              },
        };

      setAppliedCoupon(
        validatedCoupon,
      );

      setCouponError("");

      setCouponCode(
        finalCouponCode
          .trim()
          .toUpperCase(),
      );

      setCouponSuccess(
        `Coupon applied successfully. You save ${formatPrice(
          discount,
        )}.`,
      );

      sessionStorage.setItem(
        "coastal-kits-coupon",
        finalCouponCode
          .trim()
          .toUpperCase(),
      );
    } catch (
      couponApplyError
    ) {
      console.error(
        "COUPON ERROR:",
        couponApplyError,
      );

      setAppliedCoupon(null);
      setCouponSuccess("");

      setCouponError(
        couponApplyError instanceof
          Error
          ? couponApplyError.message
          : "Unable to apply coupon.",
      );

      sessionStorage.removeItem(
        "coastal-kits-coupon",
      );
    } finally {
      setCouponLoading(false);
    }
  }

  /*
   * ---------------------------------------------------------
   * REMOVE COUPON
   * ---------------------------------------------------------
   */

  function removeCoupon() {
    setCouponCode("");
    setCouponError("");
    setCouponSuccess("");
    setAppliedCoupon(null);

    sessionStorage.removeItem(
      "coastal-kits-coupon",
    );
  }

  /*
   * ---------------------------------------------------------
   * CONTINUE TO PAYMENT
   * ---------------------------------------------------------
   */

  async function handleContinueToPayment() {
    if (submitting) {
      return;
    }

    setError("");

    /*
     * -------------------------------------------------------
     * BASIC CHECKOUT VALIDATION
     * -------------------------------------------------------
     */

    if (
      !details.fullName.trim() ||
      !details.email.trim() ||
      !details.phone.trim() ||
      !details.address.trim() ||
      !details.city.trim() ||
      !details.state.trim() ||
      !details.pincode.trim() ||
      !details.country.trim()
    ) {
      setError(
        "Please complete all required checkout fields.",
      );

      return;
    }

    if (
      cart.items.length ===
      0
    ) {
      setError(
        "Your cart is empty.",
      );

      return;
    }

    if (
      !Number.isInteger(
        totalQuantity,
      ) ||
      totalQuantity < 1
    ) {
      setError(
        "Your order quantity is invalid.",
      );

      return;
    }

    if (
      couponCode.trim() &&
      !appliedCoupon
    ) {
      setError(
        "Please apply your coupon before continuing.",
      );

      return;
    }

    if (
      subtotal <= 0
    ) {
      setError(
        "Your order total must be greater than zero.",
      );

      return;
    }

    if (
      shippingPaise === null
    ) {
      setError(
        "Unable to determine the delivery fee. Please refresh and try again.",
      );

      return;
    }

    if (
      gstRate === null
    ) {
      setError(
        "Unable to determine the GST settings. Please refresh and try again.",
      );

      return;
    }

    /*
     * -------------------------------------------------------
     * AUTHENTICATION CHECK
     * -------------------------------------------------------
     */

    try {
      const supabase =
        createClient();

      const {
        data: { session },
        error: sessionError,
      } =
        await supabase.auth.getSession();

      if (sessionError) {
        console.error(
          "Unable to check authentication:",
          sessionError,
        );

        setError(
          "Unable to verify your account. Please try again.",
        );

        return;
      }

      /*
       * -----------------------------------------------------
       * NOT LOGGED IN
       * -----------------------------------------------------
       */

      if (!session?.user) {
        saveCheckoutDetails(
          details,
        );

        const normalizedCouponCode =
          appliedCoupon
            ?.coupon?.code ||
          couponCode
            .trim()
            .toUpperCase();

        if (
          normalizedCouponCode
        ) {
          sessionStorage.setItem(
            "coastal-kits-coupon",
            normalizedCouponCode,
          );
        }

        router.push(
          `/account/login?redirect=${encodeURIComponent(
            "/checkout",
          )}`,
        );

        return;
      }

      /*
       * -----------------------------------------------------
       * LOGGED IN
       * -----------------------------------------------------
       */

      setSubmitting(true);

      saveCheckoutDetails(
        details,
      );

      const normalizedCouponCode =
        appliedCoupon
          ?.coupon?.code ||
        couponCode
          .trim()
          .toUpperCase() ||
        null;

      /*
       * -----------------------------------------------------
       * CREATE ORDER
       *
       * IMPORTANT:
       *
       * The API re-checks:
       *
       * - product availability
       * - stock
       * - real database prices
       * - coupon validity
       * - coupon limits
       * - shipping
       * - GST
       * - final total
       *
       * Browser prices are never trusted.
       * -----------------------------------------------------
       */

      const response =
        await fetch(
          "/api/orders/create",
          {
            method: "POST",

            headers: {
              "Content-Type":
                "application/json",
            },

            cache: "no-store",

            body: JSON.stringify({
              fullName:
                details.fullName.trim(),

              email:
                details.email.trim(),

              phone:
                details.phone.trim(),

              addressLine1:
                details.address.trim(),

              addressLine2:
                "",

              city:
                details.city.trim(),

              state:
                details.state.trim(),

              postalCode:
                details.pincode.trim(),

              country:
                details.country.trim(),

              couponCode:
                normalizedCouponCode,

              items:
                cart.items.map(
                  (item) => ({
                    variantId:
                      item.variantId,

                    productId:
                      item.productId,

                    productName:
                      item.productName,

                    variantName:
                      item.variantName,

                    sku:
                      item.sku,

                    quantity:
                      item.quantity,

                    /*
                     * Sent for compatibility,
                     * but the server does NOT trust
                     * this price.
                     */
                    pricePaise:
                      item.pricePaise,
                  }),
                ),
            }),
          },
        );

      const data =
        (await response
          .json()
          .catch(
            () => null,
          )) as
          | CreatedOrderResponse
          | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Unable to create your order.",
        );
      }

      if (
        !data?.success ||
        !data?.order?.id
      ) {
        throw new Error(
          "Order was created but no order ID was returned.",
        );
      }

      const serverOrder =
        data.order;

      /*
       * -----------------------------------------------------
       * SERVER PRICING
       * -----------------------------------------------------
       */

      const serverSubtotal =
        Number(
          serverOrder.subtotalPaise ??
            0,
        );

      const serverDiscount =
        Number(
          serverOrder.discountPaise ??
            0,
        );

      const serverShipping =
        Number(
          serverOrder.shippingPaise ??
            0,
        );

      const serverTax =
        Number(
          serverOrder.taxPaise ??
            0,
        );

      const serverTotal =
        Number(
          serverOrder.totalPaise ??
            0,
        );

      if (
        !Number.isInteger(
          serverSubtotal,
        ) ||
        serverSubtotal <= 0
      ) {
        throw new Error(
          "The server returned an invalid subtotal.",
        );
      }

      if (
        !Number.isInteger(
          serverDiscount,
        ) ||
        serverDiscount < 0
      ) {
        throw new Error(
          "The server returned an invalid discount.",
        );
      }

      if (
        !Number.isInteger(
          serverShipping,
        ) ||
        serverShipping < 0
      ) {
        throw new Error(
          "The server returned an invalid delivery fee.",
        );
      }

      if (
        !Number.isInteger(
          serverTax,
        ) ||
        serverTax < 0
      ) {
        throw new Error(
          "The server returned an invalid GST amount.",
        );
      }

      if (
        !Number.isInteger(
          serverTotal,
        ) ||
        serverTotal <= 0
      ) {
        throw new Error(
          "The server returned an invalid order total.",
        );
      }

      /*
       * -----------------------------------------------------
       * SAVE AUTHORITATIVE ORDER DATA
       * -----------------------------------------------------
       */

      sessionStorage.setItem(
        "coastal-kits-order",
        JSON.stringify({
          orderId:
            serverOrder.id,

          orderNumber:
            serverOrder.orderNumber ||
            "",

          subtotalPaise:
            serverSubtotal,

          discountPaise:
            serverDiscount,

          shippingPaise:
            serverShipping,

          taxPaise:
            serverTax,

          totalPaise:
            serverTotal,

          couponId:
            serverOrder.couponId ??
            null,

          couponCode:
            serverOrder.couponCode ??
            normalizedCouponCode ??
            null,

          gstRate:
            Number(
              serverOrder.gstRate ??
                gstRate ??
                0,
            ),

          pricesIncludeGst:
            serverOrder.pricesIncludeGst ??
            pricesIncludeGst,
        }),
      );

      /*
       * Buy Now item is no longer needed once the order
       * has been successfully created.
       */

      clearBuyNowItem();

      /*
       * -----------------------------------------------------
       * PAYMENT PAGE
       * -----------------------------------------------------
       */

      router.push(
        `/checkout/payment?orderId=${encodeURIComponent(
          serverOrder.id,
        )}`,
      );
    } catch (
      checkoutError
    ) {
      console.error(
        "CHECKOUT ERROR:",
        checkoutError,
      );

      setError(
        checkoutError instanceof
          Error
          ? checkoutError.message
          : "Something went wrong. Please try again.",
      );

      setSubmitting(false);
    }
  }

  /*
   * ---------------------------------------------------------
   * LOADING
   * ---------------------------------------------------------
   */

  if (!loaded) {
    return (
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto max-w-[1440px] px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
          <div className="animate-pulse">
            <div className="h-3 w-20 rounded-full bg-black/10" />

            <div className="mt-6 h-10 w-44 rounded-md bg-black/10 sm:h-12 sm:w-56" />

            <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_390px]">
              <div className="rounded-[20px] bg-white p-6 sm:p-9">
                <div className="h-5 w-48 rounded bg-black/10" />

                <div className="mt-8 space-y-5">
                  <div className="h-12 rounded-xl bg-black/[0.06]" />
                  <div className="h-12 rounded-xl bg-black/[0.06]" />
                  <div className="h-12 rounded-xl bg-black/[0.06]" />
                  <div className="h-28 rounded-xl bg-black/[0.06]" />
                </div>
              </div>

              <div className="h-[420px] rounded-[20px] bg-white p-7" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ---------------------------------------------------------
   * EMPTY CART
   * ---------------------------------------------------------
   */

  if (
    cart.items.length ===
    0
  ) {
    return (
      <main className="min-h-screen bg-[#f5f5f2] text-black">
        <div className="mx-auto flex min-h-[78vh] max-w-[760px] items-center justify-center px-6 py-16">
          <div className="w-full text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white shadow-[0_12px_40px_rgba(0,0,0,0.05)]">
              <span className="text-sm font-semibold tracking-[-0.04em]">
                CK
              </span>
            </div>

            <p className="mt-8 text-[10px] font-semibold uppercase tracking-[0.28em] text-black/40">
              Coastal Kits · Checkout
            </p>

            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl">
              Your bag is empty.
            </h1>

            <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-black/50">
              There’s nothing waiting for checkout yet.
              Explore the collection and find your next
              kit.
            </p>

            <Link
              href="/shop"
              className="group mt-9 inline-flex h-12 items-center justify-center gap-3 rounded-full bg-black px-7 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-4 focus:ring-offset-[#f5f5f2] motion-reduce:transform-none"
            >
              Continue shopping

              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none"
              >
                →
              </span>
            </Link>

            <p className="mt-8 text-[11px] text-black/30">
              Where every thread has a story.
            </p>
          </div>
        </div>
      </main>
    );
  }

  /*
   * ---------------------------------------------------------
   * MAIN CHECKOUT
   * ---------------------------------------------------------
   */

  return (
    <main className="ocean-page min-h-screen bg-[#f5f5f2] text-[#111111] selection:bg-black selection:text-white">
      <style jsx>{`
        @keyframes checkoutFadeUp {
          from {
            opacity: 0;
            transform: translateY(10px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .checkout-reveal {
          animation: checkoutFadeUp 500ms
            cubic-bezier(0.22, 1, 0.36, 1)
            both;
        }

        .checkout-reveal-delay {
          animation-delay: 90ms;
        }

        .checkout-reveal-delay-2 {
          animation-delay: 160ms;
        }

        @media (prefers-reduced-motion: reduce) {
          .checkout-reveal,
          .checkout-reveal-delay,
          .checkout-reveal-delay-2 {
            animation: none;
          }
        }
      `}</style>

      <div className="mx-auto max-w-[1440px] px-5 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-14">
        <header
  className="checkout-reveal border-b border-black/10 bg-transparent pb-8 sm:pb-10"
  style={{
    background: "transparent",
  }}
>
          <div className="flex items-center gap-2 text-[11px] font-medium text-black/35">
            <Link
              href="/cart"
              className="transition-colors duration-200 hover:text-black focus:outline-none focus:text-black"
            >
              Bag
            </Link>

            <span aria-hidden="true">
              /
            </span>

            <span className="text-black/70">
              Checkout
            </span>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-6 sm:mt-10 md:flex-row md:items-end">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/40">
                Coastal Kits
              </p>

              <h1 className="mt-3 max-w-xl text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.055em] sm:text-5xl lg:text-[3.75rem]">
                Checkout
              </h1>
            </div>

            <div className="max-w-sm md:pb-1">
              <p className="text-sm leading-6 text-black/50">
                Complete your details and we’ll prepare
                everything for the next step.
              </p>

              <p className="mt-3 text-[11px] font-medium tracking-wide text-black/30">
                WHERE EVERY THREAD HAS A STORY.
              </p>
            </div>
          </div>
        </header>

        <div className="mt-8 grid gap-7 lg:grid-cols-[minmax(0,1fr)_390px] lg:items-start lg:gap-10 xl:grid-cols-[minmax(0,1fr)_410px] xl:gap-14">
          <section
            aria-label="Checkout information"
            className="checkout-reveal checkout-reveal-delay rounded-[20px] border border-black/[0.06] bg-white shadow-[0_18px_55px_rgba(0,0,0,0.045)]"
          >
            <div className="p-5 sm:p-8 lg:p-10">
              {/* CONTACT */}

              <div>
                <div className="flex items-start gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                    01
                  </span>

                  <div>
                    <h2 className="text-lg font-semibold tracking-[-0.02em]">
                      Contact information
                    </h2>

                    <p className="mt-1.5 text-sm leading-6 text-black/45">
                      We’ll use these details to contact you
                      about your order.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8 grid gap-5">
                <div>
                  <label
                    htmlFor="fullName"
                    className="text-[12px] font-semibold tracking-wide text-black/70"
                  >
                    Full name
                  </label>

                  <input
                    id="fullName"
                    type="text"
                    value={
                      details.fullName
                    }
                    onChange={(event) =>
                      updateField(
                        "fullName",
                        event.target.value,
                      )
                    }
                    placeholder="Your full name"
                    autoComplete="name"
                    className="mt-2 h-[52px] w-full rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 text-sm text-black outline-none transition duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                  />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="email"
                      className="text-[12px] font-semibold tracking-wide text-black/70"
                    >
                      Email address
                    </label>

                    <input
                      id="email"
                      type="email"
                      value={
                        details.email
                      }
                      onChange={(event) =>
                        updateField(
                          "email",
                          event.target.value,
                        )
                      }
                      placeholder="you@example.com"
                      autoComplete="email"
                      className="mt-2 h-[52px] w-full rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 text-sm text-black outline-none transition duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="text-[12px] font-semibold tracking-wide text-black/70"
                    >
                      Phone number
                    </label>

                    <input
                      id="phone"
                      type="tel"
                      value={
                        details.phone
                      }
                      onChange={(event) =>
                        updateField(
                          "phone",
                          event.target.value,
                        )
                      }
                      placeholder="+91 XXXXX XXXXX"
                      autoComplete="tel"
                      className="mt-2 h-[52px] w-full rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 text-sm text-black outline-none transition duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                    />
                  </div>
                </div>
              </div>

              {/* SAVED ADDRESSES */}

              {savedAddresses.length >
                0 && (
                <div className="mt-12 border-t border-black/[0.08] pt-9">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <h2 className="text-base font-semibold tracking-[-0.02em]">
                          Saved addresses
                        </h2>

                        <span className="rounded-full bg-black/[0.05] px-2 py-0.5 text-[10px] font-semibold text-black/45">
                          {savedAddresses.length}
                        </span>
                      </div>

                      <p className="mt-1.5 text-sm leading-6 text-black/45">
                        Select an address saved to your
                        account.
                      </p>
                    </div>

                    {loadingAddresses && (
                      <span className="shrink-0 text-[11px] font-medium text-black/35">
                        Loading…
                      </span>
                    )}
                  </div>

                  <div className="mt-6 grid gap-3">
                    {savedAddresses.map(
                      (address) => {
                        const selected =
                          selectedAddressId ===
                          address.id;

                        return (
                          <button
                            key={
                              address.id
                            }
                            type="button"
                            onClick={() =>
                              applySavedAddress(
                                address,
                              )
                            }
                            aria-pressed={
                              selected
                            }
                            className={`group w-full rounded-[15px] border p-4 text-left transition duration-200 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                              selected
                                ? "border-black bg-black/[0.025] shadow-[0_8px_25px_rgba(0,0,0,0.045)]"
                                : "border-black/[0.09] bg-white hover:-translate-y-0.5 hover:border-black/25 hover:shadow-[0_8px_25px_rgba(0,0,0,0.04)] motion-reduce:transform-none"
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <span
                                className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                                  selected
                                    ? "border-black"
                                    : "border-black/20 group-hover:border-black/40"
                                }`}
                              >
                                {selected && (
                                  <span className="h-2.5 w-2.5 rounded-full bg-black" />
                                )}
                              </span>

                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                  <p className="text-sm font-semibold">
                                    {address.address_name ||
                                      "Saved address"}
                                  </p>

                                  {address.is_default && (
                                    <span className="rounded-full bg-black px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
                                      Default
                                    </span>
                                  )}
                                </div>

                                <p className="mt-2.5 text-sm font-medium">
                                  {
                                    address.full_name
                                  }
                                </p>

                                <p className="mt-1.5 whitespace-pre-line text-xs leading-5 text-black/45">
                                  {[
                                    address.address_line_1,
                                    address.address_line_2,
                                    address.city,
                                    address.state,
                                    address.postal_code,
                                    address.country,
                                  ]
                                    .filter(
                                      Boolean,
                                    )
                                    .join(
                                      "\n",
                                    )}
                                </p>

                                <p className="mt-2 text-xs text-black/40">
                                  {
                                    address.phone
                                  }
                                </p>
                              </div>
                            </div>
                          </button>
                        );
                      },
                    )}

                    <button
                      type="button"
                      onClick={
                        useNewAddress
                      }
                      className={`group rounded-[15px] border border-dashed p-4 text-left transition duration-200 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                        selectedAddressId ===
                        null
                          ? "border-black bg-black/[0.025]"
                          : "border-black/15 hover:border-black/35 hover:bg-black/[0.015]"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-black/10 bg-white text-lg leading-none text-black/55 transition group-hover:border-black/25 group-hover:text-black">
                          +
                        </span>

                        <div>
                          <p className="text-sm font-semibold">
                            Enter a new address
                          </p>

                          <p className="mt-1 text-xs text-black/40">
                            Use a different delivery
                            address.
                          </p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* SHIPPING ADDRESS */}

              <div className="mt-12 border-t border-black/[0.08] pt-9">
                <div className="flex items-start gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                    02
                  </span>

                  <div>
                    <h2 className="text-lg font-semibold tracking-[-0.02em]">
                      Shipping address
                    </h2>

                    <p className="mt-1.5 text-sm leading-6 text-black/45">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>

                <div className="mt-8 grid gap-5">
                  <div>
                    <label
                      htmlFor="address"
                      className="text-[12px] font-semibold tracking-wide text-black/70"
                    >
                      Address
                    </label>

                    <textarea
                      id="address"
                      rows={3}
                      value={
                        details.address
                      }
                      onChange={(event) =>
                        updateField(
                          "address",
                          event.target.value,
                        )
                      }
                      placeholder="House number, street, area"
                      autoComplete="street-address"
                      className="mt-2 min-h-[112px] w-full resize-none rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 py-3.5 text-sm leading-6 text-black outline-none transition duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                    />
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="city"
                        className="text-[12px] font-semibold tracking-wide text-black/70"
                      >
                        City
                      </label>

                      <input
                        id="city"
                        type="text"
                        value={
                          details.city
                        }
                        onChange={(event) =>
                          updateField(
                            "city",
                            event.target.value,
                          )
                        }
                        placeholder="City"
                        autoComplete="address-level2"
                        className="mt-2 h-[52px] w-full rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 text-sm outline-none transition duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="state"
                        className="text-[12px] font-semibold tracking-wide text-black/70"
                      >
                        State
                      </label>

                      <input
                        id="state"
                        type="text"
                        value={
                          details.state
                        }
                        onChange={(event) =>
                          updateField(
                            "state",
                            event.target.value,
                          )
                        }
                        placeholder="State"
                        autoComplete="address-level1"
                        className="mt-2 h-[52px] w-full rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 text-sm outline-none transition duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="pincode"
                        className="text-[12px] font-semibold tracking-wide text-black/70"
                      >
                        PIN / Postal code
                      </label>

                      <input
                        id="pincode"
                        type="text"
                        inputMode="numeric"
                        value={
                          details.pincode
                        }
                        onChange={(event) =>
                          updateField(
                            "pincode",
                            event.target.value,
                          )
                        }
                        placeholder="560001"
                        autoComplete="postal-code"
                        className="mt-2 h-[52px] w-full rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 text-sm outline-none transition duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="country"
                        className="text-[12px] font-semibold tracking-wide text-black/70"
                      >
                        Country
                      </label>

                      <select
                        id="country"
                        value={
                          details.country
                        }
                        onChange={(event) =>
                          updateField(
                            "country",
                            event.target.value,
                          )
                        }
                        autoComplete="country-name"
                        className="mt-2 h-[52px] w-full cursor-pointer rounded-[13px] border border-black/10 bg-[#fafaf8] px-4 text-sm outline-none transition duration-200 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                      >
                        {countries.map(
                          (country) => (
                            <option
                              key={
                                country
                              }
                              value={
                                country
                              }
                            >
                              {country}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              {/* COUPON */}

              <div className="mt-12 border-t border-black/[0.08] pt-9">
                <div className="flex items-start gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                    03
                  </span>

                  <div>
                    <h2 className="text-lg font-semibold tracking-[-0.02em]">
                      Coupon code
                    </h2>

                    <p className="mt-1.5 text-sm leading-6 text-black/45">
                      Have a discount code? Enter it below.
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <input
                    type="text"
                    value={
                      couponCode
                    }
                    onChange={(event) =>
                      handleCouponChange(
                        event.target.value,
                      )
                    }
                    onKeyDown={(event) => {
                      if (
                        event.key ===
                        "Enter"
                      ) {
                        event.preventDefault();

                        if (
                          !couponLoading &&
                          !submitting
                        ) {
                          void applyCoupon();
                        }
                      }
                    }}
                    placeholder="ENTER COUPON CODE"
                    autoCapitalize="characters"
                    autoComplete="off"
                    disabled={
                      couponLoading ||
                      submitting ||
                      !!appliedCoupon
                    }
                    aria-invalid={
                      !!couponError
                    }
                    className={`h-[52px] min-w-0 flex-1 rounded-[13px] border bg-[#fafaf8] px-4 text-sm uppercase tracking-wide outline-none transition duration-200 placeholder:text-[11px] placeholder:font-medium placeholder:tracking-[0.12em] placeholder:text-black/25 disabled:cursor-not-allowed disabled:bg-black/[0.025] ${
                      couponError
                        ? "border-red-400 focus:border-red-500 focus:ring-4 focus:ring-red-500/10"
                        : "border-black/10 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.04]"
                    }`}
                  />

                  {!appliedCoupon ? (
                    <button
                      type="button"
                      onClick={() =>
                        void applyCoupon()
                      }
                      disabled={
                        couponLoading ||
                        submitting ||
                        !couponCode.trim()
                      }
                      className="h-[52px] rounded-[13px] bg-black px-7 text-sm font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:cursor-not-allowed disabled:bg-black/25 disabled:hover:translate-y-0 motion-reduce:transform-none"
                    >
                      {couponLoading
                        ? "Checking…"
                        : "Apply"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={
                        removeCoupon
                      }
                      disabled={
                        submitting
                      }
                      className="h-[52px] rounded-[13px] border border-black/10 bg-white px-6 text-sm font-semibold transition duration-200 hover:border-black hover:bg-black/[0.02] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 disabled:opacity-50"
                    >
                      Remove
                    </button>
                  )}
                </div>

                {couponError && (
                  <div className="mt-3 flex items-start gap-2.5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 text-xs font-bold text-red-600"
                    >
                      !
                    </span>

                    <p className="text-xs font-medium leading-5 text-red-700">
                      {couponError}
                    </p>
                  </div>
                )}

                {couponSuccess &&
                  appliedCoupon && (
                    <div className="mt-4 rounded-[14px] border border-emerald-200/80 bg-emerald-50/70 p-4">
                      <div className="flex items-start gap-3">
                        <span
                          aria-hidden="true"
                          className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-[10px] font-bold text-white"
                        >
                          ✓
                        </span>

                        <div>
                          <p className="text-sm font-semibold text-emerald-900">
                            {couponSuccess}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-emerald-800/75">
                            Coupon{" "}
                            <span className="font-semibold">
                              {appliedCoupon
                                .coupon
                                ?.code ||
                                couponCode}
                            </span>{" "}
                            has been applied to your
                            order.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
              </div>

              {/* DELIVERY */}

              <div className="mt-12 border-t border-black/[0.08] pt-9">
                <div className="flex items-start gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                    04
                  </span>

                  <div>
                    <h2 className="text-lg font-semibold tracking-[-0.02em]">
                      Delivery
                    </h2>

                    <p className="mt-1.5 text-sm leading-6 text-black/45">
                      Your available delivery option.
                    </p>
                  </div>
                </div>

                <div className="mt-7 rounded-[15px] border border-black/10 bg-[#fafaf8] p-5">
                  <div className="flex items-start justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-black" />

                        <p className="text-sm font-semibold">
                          Standard delivery
                        </p>
                      </div>

                      <p className="mt-2 max-w-md text-xs leading-5 text-black/40">
                        Standard delivery fee configured by
                        Coastal Kits.
                      </p>
                    </div>

                    <span className="shrink-0 text-sm font-semibold">
                      {loadingPricing
                        ? "…"
                        : shippingPaise !==
                            null
                          ? formatPrice(
                              shippingPaise,
                            )
                          : "Unavailable"}
                    </span>
                  </div>
                </div>
              </div>

              {/* PAYMENT NOTICE */}

              <div className="mt-12 border-t border-black/[0.08] pt-9">
                <div className="flex items-start gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-[11px] font-semibold text-white">
                    05
                  </span>

                  <div>
                    <h2 className="text-lg font-semibold tracking-[-0.02em]">
                      Payment
                    </h2>

                    <p className="mt-1.5 text-sm leading-6 text-black/45">
                      Payment is completed at the next step.
                    </p>
                  </div>
                </div>

                <div className="mt-7 rounded-[15px] border border-black/[0.07] bg-[#f5f5f2] p-5">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-xs shadow-sm"
                    >
                      →
                    </span>

                    <div>
                      <p className="text-sm font-semibold">
                        Payment will be available at the
                        next step.
                      </p>

                      <p className="mt-1.5 text-xs leading-5 text-black/40">
                        Your payment details are not
                        collected on this page.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* GENERAL ERROR */}

              {error && (
                <div
                  role="alert"
                  className="mt-9 rounded-[14px] border border-red-200 bg-red-50 p-4"
                >
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white"
                    >
                      !
                    </span>

                    <p className="text-sm font-medium leading-6 text-red-700">
                      {error}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* ORDER SUMMARY */}

          <aside className="checkout-reveal checkout-reveal-delay-2 h-fit lg:sticky lg:top-8">
            <div className="overflow-hidden rounded-[20px] border border-black/[0.06] bg-white shadow-[0_18px_55px_rgba(0,0,0,0.055)]">
              {/* SUMMARY HEADER */}

              <div className="border-b border-black/[0.08] px-5 py-5 sm:px-7">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-black/35">
                      Order summary
                    </p>

                    <h2 className="mt-1 text-lg font-semibold tracking-[-0.025em]">
                      Your order
                    </h2>
                  </div>

                  <Link
                    href="/cart"
                    className="text-xs font-semibold text-black/50 underline decoration-black/20 underline-offset-4 transition hover:text-black hover:decoration-black focus:outline-none focus:text-black"
                  >
                    Edit bag
                  </Link>
                </div>
              </div>

              {/* ITEMS */}

              <div className="px-5 py-6 sm:px-7">
                <div className="space-y-5">
                  {cart.items.map(
                    (item) => (
                      <div
                        key={
                          item.variantId
                        }
                        className="flex gap-4"
                      >
                        <div className="relative h-[88px] w-[70px] shrink-0 overflow-hidden rounded-[10px] bg-[#efefeb]">
                          {item.imageUrl ? (
                            <img
                              src={
                                item.imageUrl
                              }
                              alt={
                                item.productName
                              }
                              className="h-full w-full object-cover transition duration-500 hover:scale-[1.04] motion-reduce:transform-none"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <span className="text-[8px] font-semibold uppercase tracking-[0.2em] text-black/25">
                                CK
                              </span>
                            </div>
                          )}

                          <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[9px] font-semibold text-white shadow-sm">
                            {
                              item.quantity
                            }
                          </span>
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="min-w-0 text-sm font-semibold leading-5">
                              {
                                item.productName
                              }
                            </p>

                            <p className="shrink-0 text-sm font-semibold">
                              {formatPrice(
                                Number(
                                  item.pricePaise,
                                ) *
                                  item.quantity,
                              )}
                            </p>
                          </div>

                          <p className="mt-1.5 text-xs text-black/45">
                            {item.variantName ||
                              item.size ||
                              item.color ||
                              item.sku}
                          </p>

                          {item.color &&
                            item.variantName && (
                              <p className="mt-1 text-xs text-black/35">
                                {
                                  item.color
                                }
                              </p>
                            )}
                        </div>
                      </div>
                    ),
                  )}
                </div>

                {/* TOTALS */}

                <div className="mt-7 border-t border-black/[0.08] pt-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-black/45">
                      Subtotal
                    </span>

                    <span className="font-medium">
                      {formatPrice(
                        subtotal,
                      )}
                    </span>
                  </div>

                  {appliedCoupon &&
                    discountPaise >
                      0 && (
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-black/45">
                          Discount

                          <span className="ml-1.5 text-[10px] text-black/30">
                            (
                            {
                              appliedCoupon
                                .coupon
                                ?.code
                            }
                            )
                          </span>
                        </span>

                        <span className="font-semibold text-emerald-700">
                          −
                          {formatPrice(
                            discountPaise,
                          )}
                        </span>
                      </div>
                    )}

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-black/45">
                      Standard delivery
                    </span>

                    <span className="font-medium">
                      {loadingPricing
                        ? "…"
                        : shippingPaise !==
                            null
                          ? formatPrice(
                              shippingPaise,
                            )
                          : "—"}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm">
                    <span className="text-black/45">
                      GST

                      {gstRate !==
                        null && (
                        <span className="ml-1.5 text-[10px] text-black/30">
                          (
                          {gstRate}
                          %)
                        </span>
                      )}
                    </span>

                    <span className="font-medium">
                      {loadingPricing
                        ? "…"
                        : gstRate !==
                            null
                          ? formatPrice(
                              estimatedTaxPaise,
                            )
                          : "—"}
                    </span>
                  </div>

                  {pricesIncludeGst &&
                    gstRate !==
                      null &&
                    gstRate > 0 && (
                      <p className="mt-3 rounded-[10px] bg-black/[0.025] px-3 py-2.5 text-[10px] leading-4 text-black/35">
                        GST is already included in the
                        product prices and is shown here
                        for transparency.
                      </p>
                    )}

                  {/* TOTAL */}

                  <div className="mt-6 flex items-end justify-between border-t border-black/[0.08] pt-6">
                    <div>
                      <p className="text-sm font-semibold">
                        Total
                      </p>

                      <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-black/30">
                        Inclusive of applicable charges
                      </p>
                    </div>

                    <div className="text-right">
                      {appliedCoupon &&
                        discountPaise >
                          0 && (
                          <p className="mb-1 text-xs text-black/25 line-through">
                            {formatPrice(
                              subtotal +
                                estimatedShippingPaise,
                            )}
                          </p>
                        )}

                      <span className="text-[1.45rem] font-semibold tracking-[-0.04em]">
                        {loadingPricing
                          ? "…"
                          : formatPrice(
                              estimatedTotalPaise,
                            )}
                      </span>
                    </div>
                  </div>

                  {/* SAVINGS */}

                  {appliedCoupon &&
                    discountPaise >
                      0 && (
                      <div className="mt-5 flex items-center justify-between rounded-[12px] bg-emerald-50 px-4 py-3">
                        <span className="text-xs font-medium text-emerald-800/70">
                          Your savings
                        </span>

                        <span className="text-xs font-bold text-emerald-800">
                          {formatPrice(
                            discountPaise,
                          )}
                        </span>
                      </div>
                    )}
                </div>

                {/* CONTINUE */}

                <button
                  type="button"
                  onClick={() =>
                    void handleContinueToPayment()
                  }
                  disabled={
                    submitting ||
                    couponLoading ||
                    loadingPricing ||
                    shippingPaise ===
                      null ||
                    gstRate === null
                  }
                  className="group mt-7 flex h-[56px] w-full items-center justify-between rounded-full bg-black px-6 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(0,0,0,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_14px_35px_rgba(0,0,0,0.16)] focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-3 disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 motion-reduce:transform-none"
                >
                  <span>
                    {submitting
                      ? "Creating order…"
                      : loadingPricing
                        ? "Loading price…"
                        : "Continue to payment"}
                  </span>

                  {!submitting &&
                    !loadingPricing && (
                      <span className="flex items-center gap-2">
                        <span className="text-white/40">
                          ·
                        </span>

                        <span>
                          {formatPrice(
                            estimatedTotalPaise,
                          )}
                        </span>

                        <span
                          aria-hidden="true"
                          className="ml-1 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transform-none"
                        >
                          →
                        </span>
                      </span>
                    )}
                </button>

                <p className="mt-4 text-center text-[10px] leading-5 text-black/35">
                  By continuing, you agree to our terms
                  and purchase conditions.
                </p>
              </div>
            </div>

            {/* TRUST */}

            <div className="mt-4 grid gap-px overflow-hidden rounded-[18px] border border-black/[0.06] bg-black/[0.06]">
              <div className="bg-white p-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-xs font-semibold">
                    ✓
                  </span>

                  <div>
                    <p className="text-sm font-semibold">
                      Secure checkout
                    </p>

                    <p className="mt-1 text-xs leading-5 text-black/40">
                      Your order information is handled
                      securely.
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-5">
                <div className="flex items-start gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-black/[0.04] text-xs font-semibold">
                    CK
                  </span>

                  <div>
                    <p className="text-sm font-semibold">
                      Coastal Kits support
                    </p>

                    <p className="mt-1 text-xs leading-5 text-black/40">
                      Need help with your order? Our team
                      is here to help.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <p className="mt-5 hidden text-center text-[10px] uppercase tracking-[0.22em] text-black/25 lg:block">
              Where every thread has a story.
            </p>
          </aside>
        </div>
      </div>
     <OceanCheckoutStyles />
    </main>
  );
}