import { NextResponse } from "next/server";
import {
  createClient as createSupabaseServerClient,
} from "@/lib/supabase/server";
import {
  createClient as createSupabaseAdminClient,
} from "@supabase/supabase-js";

type OrderItemInput = {
  variantId: string;
  productId: string;
  productName: string;
  variantName: string | null;
  sku: string;
  quantity: number;
  pricePaise: number;
};

type CreateOrderBody = {
  fullName: string;
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  couponCode?: string | null;
  items: OrderItemInput[];
};

function generateOrderNumber() {
  const timestamp = Date.now()
    .toString(36)
    .toUpperCase();

  const random = Math.random()
    .toString(36)
    .substring(2, 7)
    .toUpperCase();

  return `CK-${timestamp}-${random}`;
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function getAdminSupabase() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const serviceRoleKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL environment variable.",
    );
  }

  if (!serviceRoleKey) {
    throw new Error(
      "Missing SUPABASE_SERVICE_ROLE_KEY environment variable.",
    );
  }

  return createSupabaseAdminClient(
    supabaseUrl,
    serviceRoleKey,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}

export async function POST(request: Request) {
  try {
    console.log(
      "========== CREATE ORDER API ==========",
    );

    /*
     * =========================================================
     * 1. READ REQUEST
     * =========================================================
     */

    const body =
      (await request.json()) as CreateOrderBody;

    const {
      fullName,
      email,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      postalCode,
      country,
      couponCode,
      items,
    } = body;

    /*
     * =========================================================
     * 2. VALIDATE CHECKOUT DETAILS
     * =========================================================
     */

    if (
      !fullName?.trim() ||
      !email?.trim() ||
      !phone?.trim() ||
      !addressLine1?.trim() ||
      !city?.trim() ||
      !state?.trim() ||
      !postalCode?.trim() ||
      !country?.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Please complete all required checkout details.",
        },
        { status: 400 },
      );
    }

    if (!isValidEmail(email.trim())) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid email address.",
        },
        { status: 400 },
      );
    }

    if (
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        {
          error: "Your cart is empty.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 3. CLIENTS
     * =========================================================
     */

    const supabase =
      await createSupabaseServerClient();

    const adminSupabase =
      getAdminSupabase();

    /*
     * =========================================================
     * 4. AUTHENTICATED USER
     * =========================================================
     */

    const {
      data: { user },
      error: userError,
    } =
      await supabase.auth.getUser();

    if (userError) {
      console.warn(
        "AUTH USER ERROR:",
        userError,
      );
    }

    console.log(
      "Authenticated user:",
      user?.id ?? "Guest",
    );

    /*
     * =========================================================
     * 5. VALIDATE VARIANT IDS
     * =========================================================
     */

    const variantIds = items.map(
      (item) => item.variantId,
    );

    const uniqueVariantIds = [
      ...new Set(variantIds),
    ];

    if (
      uniqueVariantIds.some(
        (id) =>
          typeof id !== "string" ||
          !id.trim(),
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid product variant in your cart.",
        },
        { status: 400 },
      );
    }

    if (
      uniqueVariantIds.length !==
      items.length
    ) {
      return NextResponse.json(
        {
          error:
            "Your cart contains duplicate product variants. Please refresh your cart and try again.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 6. LOAD REAL PRODUCT VARIANTS
     * =========================================================
     *
     * DATABASE PRICE IS AUTHORITATIVE.
     *
     * variant.price_paise !== null
     *     -> variant price
     *
     * variant.price_paise === null
     *     -> product base price
     * =========================================================
     */

    const {
      data: variants,
      error: variantsError,
    } =
      await adminSupabase
        .from("product_variants")
        .select(
          `
            id,
            product_id,
            sku,
            variant_name,
            price_paise,
            stock_quantity,
            reserved_quantity,
            is_active,
            products (
              id,
              base_price_paise
            )
          `,
        )
        .in(
          "id",
          uniqueVariantIds,
        );

    if (variantsError) {
      console.error(
        "VARIANT FETCH ERROR:",
        variantsError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify your cart.",
        },
        { status: 500 },
      );
    }

    if (
      !variants ||
      variants.length !==
        uniqueVariantIds.length
    ) {
      return NextResponse.json(
        {
          error:
            "One or more products in your cart are no longer available.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 7. CALCULATE REAL SUBTOTAL
     * =========================================================
     */

    let subtotalPaise = 0;

    const verifiedItems: Array<{
      variant: (typeof variants)[number];
      quantity: number;
      unitPricePaise: number;
      totalPricePaise: number;
      productName: string;
      variantName: string | null;
      sku: string;
      productId: string;
    }> = [];

    for (const item of items) {
      const variant =
        variants.find(
          (current) =>
            current.id ===
            item.variantId,
        );

      if (!variant) {
        return NextResponse.json(
          {
            error:
              "One or more products in your cart could not be found.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * Active check
       * -------------------------------------------------------
       */

      if (!variant.is_active) {
        return NextResponse.json(
          {
            error:
              "One or more products in your cart are no longer available.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * Quantity validation
       * -------------------------------------------------------
       */

      if (
        !Number.isInteger(
          item.quantity,
        ) ||
        item.quantity < 1
      ) {
        return NextResponse.json(
          {
            error:
              "Invalid product quantity.",
          },
          { status: 400 },
        );
      }

      if (item.quantity > 100) {
        return NextResponse.json(
          {
            error:
              "Maximum quantity per product is 100.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * Stock validation
       * -------------------------------------------------------
       */

      const stockQuantity =
        Number(
          variant.stock_quantity ?? 0,
        );

      const reservedQuantity =
        Number(
          variant.reserved_quantity ?? 0,
        );

      const availableStock =
        Math.max(
          0,
          stockQuantity -
            reservedQuantity,
        );

      if (
        item.quantity >
        availableStock
      ) {
        return NextResponse.json(
          {
            error:
              "One or more products do not have enough stock.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * DATABASE PRICE
       * -------------------------------------------------------
       */

      const productData =
        Array.isArray(
          variant.products,
        )
          ? variant.products[0]
          : variant.products;

      const variantPricePaise =
        variant.price_paise !== null
          ? Number(
              variant.price_paise,
            )
          : null;

      const basePricePaise =
        productData
          ? Number(
              productData.base_price_paise,
            )
          : null;

      const unitPricePaise =
        variantPricePaise !== null
          ? variantPricePaise
          : basePricePaise;

      if (
        unitPricePaise === null ||
        !Number.isInteger(
          unitPricePaise,
        ) ||
        unitPricePaise < 0
      ) {
        console.error(
          "INVALID PRODUCT/VARIANT PRICE:",
          {
            variantId:
              variant.id,
            variantPricePaise,
            basePricePaise,
          },
        );

        return NextResponse.json(
          {
            error:
              "One or more products have an invalid price.",
          },
          { status: 400 },
        );
      }

      const totalPricePaise =
        unitPricePaise *
        item.quantity;

      subtotalPaise +=
        totalPricePaise;

      verifiedItems.push({
        variant,
        quantity:
          item.quantity,
        unitPricePaise,
        totalPricePaise,
        productName:
          item.productName?.trim() ||
          "Product",
        variantName:
          variant.variant_name,
        sku:
          variant.sku,
        productId:
          variant.product_id,
      });
    }

    /*
     * =========================================================
     * 7A. TOTAL ORDER QUANTITY
     * =========================================================
     *
     * IMPORTANT:
     *
     * This is calculated from DATABASE-VERIFIED quantities.
     *
     * It is NOT taken from the browser.
     *
     * Coupon minimum quantity checks use this value.
     * =========================================================
     */

    const totalOrderQuantity =
      verifiedItems.reduce(
        (total, item) =>
          total + item.quantity,
        0,
      );

    if (
      !Number.isInteger(
        totalOrderQuantity,
      ) ||
      totalOrderQuantity < 1
    ) {
      return NextResponse.json(
        {
          error:
            "Unable to calculate a valid order quantity.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 8. VALIDATE SUBTOTAL
     * =========================================================
     */

    if (
      !Number.isInteger(
        subtotalPaise,
      ) ||
      subtotalPaise <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Unable to calculate a valid order subtotal.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 9. LOAD ADMIN STORE SETTINGS
     * =========================================================
     */

    const {
      data: storeSettings,
      error: storeSettingsError,
    } =
      await adminSupabase
        .from("site_settings")
        .select("value")
        .eq("key", "store")
        .maybeSingle();

    if (storeSettingsError) {
      console.error(
        "STORE SETTINGS FETCH ERROR:",
        storeSettingsError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load store checkout settings.",
        },
        { status: 500 },
      );
    }

    const settings =
      storeSettings?.value &&
      typeof storeSettings.value ===
        "object"
        ? (storeSettings.value as Record<
            string,
            unknown
          >)
        : {};

    /*
     * Standard delivery fee.
     */

    const configuredShippingFee =
      Number(
        settings.shipping_fee_paise ??
          4900,
      );

    /*
     * GST rate.
     */

    const configuredGstRate =
      Number(
        settings.gst_rate ?? 5,
      );

    /*
     * Whether product prices already
     * include GST.
     */

    const pricesIncludeGst =
      settings.prices_include_gst !==
      false;

    if (
      !Number.isInteger(
        configuredShippingFee,
      ) ||
      configuredShippingFee < 0
    ) {
      return NextResponse.json(
        {
          error:
            "Store delivery fee is configured incorrectly.",
        },
        { status: 500 },
      );
    }

    if (
      !Number.isFinite(
        configuredGstRate,
      ) ||
      configuredGstRate < 0 ||
      configuredGstRate > 100
    ) {
      return NextResponse.json(
        {
          error:
            "Store GST rate is configured incorrectly.",
        },
        { status: 500 },
      );
    }

    const shippingPaise =
      configuredShippingFee;

    /*
     * =========================================================
     * 10. COUPON
     * =========================================================
     */

    let couponId:
      | string
      | null = null;

    let couponCodeUsed:
      | string
      | null = null;

    let discountPaise = 0;

    const normalizedCouponCode =
      typeof couponCode === "string" &&
      couponCode.trim()
        ? couponCode
            .trim()
            .toUpperCase()
        : null;

    if (normalizedCouponCode) {
      /*
       * -------------------------------------------------------
       * Load coupon using ADMIN client.
       *
       * This prevents client-side RLS behaviour from affecting
       * the final order calculation.
       * -------------------------------------------------------
       */

      const {
        data: coupon,
        error: couponError,
      } =
        await adminSupabase
          .from("coupons")
          .select(
            `
              id,
              code,
              discount_type,
              discount_value,
              max_discount_paise,
              minimum_order_paise,
              minimum_order_quantity,
              starts_at,
              expires_at,
              usage_limit,
              usage_count,
              per_user_limit,
              is_active
            `,
          )
          .eq(
            "code",
            normalizedCouponCode,
          )
          .maybeSingle();

      if (couponError) {
        console.error(
          "COUPON FETCH ERROR:",
          couponError,
        );

        return NextResponse.json(
          {
            error:
              "Unable to verify coupon code.",
          },
          { status: 500 },
        );
      }

      if (!coupon) {
        return NextResponse.json(
          {
            error:
              "Invalid coupon code.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * Active check
       * -------------------------------------------------------
       */

      if (!coupon.is_active) {
        return NextResponse.json(
          {
            error:
              "This coupon is no longer active.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * Start date
       * -------------------------------------------------------
       */

      if (
        coupon.starts_at &&
        new Date(
          coupon.starts_at,
        ).getTime() > Date.now()
      ) {
        return NextResponse.json(
          {
            error:
              "This coupon is not active yet.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * Expiry date
       * -------------------------------------------------------
       */

      if (
        coupon.expires_at &&
        new Date(
          coupon.expires_at,
        ).getTime() < Date.now()
      ) {
        return NextResponse.json(
          {
            error:
              "This coupon has expired.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * Minimum order value
       * -------------------------------------------------------
       */

      const minimumOrderPaise =
        Number(
          coupon.minimum_order_paise ??
            0,
        );

      if (
        !Number.isInteger(
          minimumOrderPaise,
        ) ||
        minimumOrderPaise < 0
      ) {
        return NextResponse.json(
          {
            error:
              "This coupon has an invalid minimum order configuration.",
          },
          { status: 400 },
        );
      }

      if (
        subtotalPaise <
        minimumOrderPaise
      ) {
        return NextResponse.json(
          {
            error: `This coupon requires a minimum order of ${formatPrice(
              minimumOrderPaise,
            )}.`,
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * MINIMUM ORDER QUANTITY
       * -------------------------------------------------------
       *
       * IMPORTANT:
       *
       * This uses totalOrderQuantity calculated above from
       * verified database quantities.
       *
       * Example:
       *
       * Coupon requires 3 items.
       *
       * Cart:
       * Jersey A × 2
       * Jersey B × 1
       *
       * Total quantity = 3
       *
       * Coupon is valid.
       * -------------------------------------------------------
       */

      const minimumOrderQuantity =
        Number(
          coupon.minimum_order_quantity ??
            0,
        );

      if (
        !Number.isInteger(
          minimumOrderQuantity,
        ) ||
        minimumOrderQuantity < 0
      ) {
        return NextResponse.json(
          {
            error:
              "This coupon has an invalid minimum quantity configuration.",
          },
          { status: 400 },
        );
      }

      if (
        totalOrderQuantity <
        minimumOrderQuantity
      ) {
        return NextResponse.json(
          {
            error: `This coupon requires a minimum order quantity of ${minimumOrderQuantity} ${
              minimumOrderQuantity === 1
                ? "item"
                : "items"
            }.`,
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * GLOBAL USAGE LIMIT
       * -------------------------------------------------------
       */

      const usageLimit =
        coupon.usage_limit === null
          ? null
          : Number(
              coupon.usage_limit,
            );

      const usageCount =
        Number(
          coupon.usage_count ?? 0,
        );

      if (
        usageLimit !== null &&
        (
          !Number.isInteger(
            usageLimit,
          ) ||
          usageLimit < 1
        )
      ) {
        return NextResponse.json(
          {
            error:
              "This coupon has an invalid usage limit configuration.",
          },
          { status: 400 },
        );
      }

      if (
        usageLimit !== null &&
        usageCount >= usageLimit
      ) {
        return NextResponse.json(
          {
            error:
              "This coupon has reached its usage limit.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * PER-USER USAGE LIMIT
       * -------------------------------------------------------
       *
       * Only completed/paid orders count as actual coupon
       * usage here.
       *
       * Pending orders are not counted because payment may
       * never be completed.
       * -------------------------------------------------------
       */

      if (
        user &&
        coupon.per_user_limit !==
          null
      ) {
        const perUserLimit =
          Number(
            coupon.per_user_limit,
          );

        if (
          !Number.isInteger(
            perUserLimit,
          ) ||
          perUserLimit < 1
        ) {
          return NextResponse.json(
            {
              error:
                "This coupon has an invalid per-user usage configuration.",
            },
            { status: 400 },
          );
        }

        const {
          count:
            userCouponUsageCount,
          error:
            userCouponUsageError,
        } =
          await adminSupabase
            .from("orders")
            .select(
              "id",
              {
                count: "exact",
                head: true,
              },
            )
            .eq(
              "user_id",
              user.id,
            )
            .eq(
              "coupon_id",
              coupon.id,
            )
            .in(
              "payment_status",
              [
                "paid",
                "processing",
                "completed",
              ],
            );

        if (
          userCouponUsageError
        ) {
          console.error(
            "COUPON USER USAGE ERROR:",
            userCouponUsageError,
          );

          return NextResponse.json(
            {
              error:
                "Unable to verify coupon usage.",
            },
            { status: 500 },
          );
        }

        if (
          (userCouponUsageCount ??
            0) >=
          perUserLimit
        ) {
          return NextResponse.json(
            {
              error:
                "You have already reached the usage limit for this coupon.",
            },
            { status: 400 },
          );
        }
      }

      /*
       * -------------------------------------------------------
       * DISCOUNT CONFIGURATION
       * -------------------------------------------------------
       */

      const discountType =
        String(
          coupon.discount_type ??
            "",
        ).toLowerCase();

      const discountValue =
        Number(
          coupon.discount_value,
        );

      if (
        !Number.isFinite(
          discountValue,
        ) ||
        discountValue <= 0
      ) {
        return NextResponse.json(
          {
            error:
              "This coupon has an invalid discount configuration.",
          },
          { status: 400 },
        );
      }

      /*
       * Percentage coupon.
       */

      if (
        discountType ===
          "percentage" ||
        discountType === "percent"
      ) {
        if (
          discountValue > 100
        ) {
          return NextResponse.json(
            {
              error:
                "This coupon has an invalid percentage discount.",
            },
            { status: 400 },
          );
        }

        discountPaise =
          Math.floor(
            (subtotalPaise *
              discountValue) /
              100,
          );
      }

      /*
       * Fixed coupon.
       */

      else if (
        discountType === "fixed" ||
        discountType === "flat"
      ) {
        discountPaise =
          Math.floor(
            discountValue,
          );
      }

      /*
       * Unknown coupon type.
       */

      else {
        return NextResponse.json(
          {
            error:
              "This coupon has an unsupported discount type.",
          },
          { status: 400 },
        );
      }

      /*
       * -------------------------------------------------------
       * NEVER DISCOUNT MORE THAN SUBTOTAL
       * -------------------------------------------------------
       */

      discountPaise =
        Math.min(
          discountPaise,
          subtotalPaise,
        );

      /*
       * -------------------------------------------------------
       * MAXIMUM DISCOUNT
       * -------------------------------------------------------
       */

      if (
        coupon.max_discount_paise !==
        null
      ) {
        const maxDiscountPaise =
          Number(
            coupon.max_discount_paise,
          );

        if (
          !Number.isInteger(
            maxDiscountPaise,
          ) ||
          maxDiscountPaise < 0
        ) {
          return NextResponse.json(
            {
              error:
                "This coupon has an invalid maximum discount configuration.",
            },
            { status: 400 },
          );
        }

        discountPaise =
          Math.min(
            discountPaise,
            maxDiscountPaise,
          );
      }

      /*
       * Final safety normalization.
       */

      discountPaise =
        Math.max(
          0,
          Math.floor(
            discountPaise,
          ),
        );

      couponId =
        coupon.id;

      couponCodeUsed =
        coupon.code;
    }

    /*
     * =========================================================
     * 11. CALCULATE GST
     * =========================================================
     *
     * If prices_include_gst = true:
     *
     * GST is already included in product prices.
     *
     * If prices_include_gst = false:
     *
     * GST is added on top.
     * =========================================================
     */

    let taxPaise = 0;

    const taxableAmountPaise =
      Math.max(
        0,
        subtotalPaise -
          discountPaise,
      );

    if (
      configuredGstRate > 0 &&
      taxableAmountPaise > 0
    ) {
      if (pricesIncludeGst) {
        taxPaise =
          Math.round(
            (taxableAmountPaise *
              configuredGstRate) /
              (100 +
                configuredGstRate),
          );
      } else {
        taxPaise =
          Math.round(
            (taxableAmountPaise *
              configuredGstRate) /
              100,
          );
      }
    }

    /*
     * =========================================================
     * 12. CALCULATE FINAL TOTAL
     * =========================================================
     */

    const totalPaise =
      pricesIncludeGst
        ? Math.max(
            0,
            taxableAmountPaise +
              shippingPaise,
          )
        : Math.max(
            0,
            taxableAmountPaise +
              shippingPaise +
              taxPaise,
          );

    if (
      !Number.isInteger(
        totalPaise,
      ) ||
      totalPaise <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Order total must be greater than ₹0.",
        },
        { status: 400 },
      );
    }

    console.log(
      "ORDER PRICE CALCULATION:",
      {
        subtotalPaise,
        totalOrderQuantity,
        discountPaise,
        taxableAmountPaise,
        shippingPaise,
        configuredGstRate,
        pricesIncludeGst,
        taxPaise,
        totalPaise,
        couponId,
        couponCodeUsed,
      },
    );

    /*
     * =========================================================
     * 13. PROFILE
     * =========================================================
     */

    let profileId:
      | string
      | null = null;

    if (user) {
      const {
        data: profile,
        error: profileError,
      } =
        await adminSupabase
          .from("profiles")
          .select("id")
          .eq("id", user.id)
          .maybeSingle();

      if (profileError) {
        console.warn(
          "PROFILE FETCH ERROR:",
          profileError,
        );
      }

      if (profile) {
        profileId =
          profile.id;
      }
    }

    /*
     * =========================================================
     * 14. SHIPPING ADDRESS
     * =========================================================
     */

    const shippingAddress = {
      full_name:
        fullName.trim(),

      email:
        email.trim(),

      phone:
        phone.trim(),

      address_line_1:
        addressLine1.trim(),

      address_line_2:
        addressLine2?.trim() ||
        null,

      city:
        city.trim(),

      state:
        state.trim(),

      postal_code:
        postalCode.trim(),

      country:
        country.trim(),
    };

    /*
     * =========================================================
     * 15. CREATE ORDER
     * =========================================================
     */

    const orderNumber =
      generateOrderNumber();

    const {
      data: order,
      error: orderError,
    } =
      await adminSupabase
        .from("orders")
        .insert({
          order_number:
            orderNumber,

          user_id:
            profileId,

          coupon_id:
            couponId,

          status:
            "pending",

          payment_status:
            "pending",

          fulfillment_status:
            "unfulfilled",

          subtotal_paise:
            subtotalPaise,

          discount_paise:
            discountPaise,

          shipping_paise:
            shippingPaise,

          tax_paise:
            taxPaise,

          total_paise:
            totalPaise,

          currency:
            "INR",

          shipping_address:
            shippingAddress,

          billing_address:
            shippingAddress,
        })
        .select(
          `
            id,
            order_number,
            total_paise,
            subtotal_paise,
            discount_paise,
            shipping_paise,
            tax_paise,
            coupon_id
          `,
        )
        .single();

    if (
      orderError ||
      !order
    ) {
      console.error(
        "ORDER CREATE ERROR:",
        orderError,
      );

      return NextResponse.json(
        {
          error:
            orderError?.message ||
            "Unable to create your order.",
        },
        { status: 500 },
      );
    }

    /*
     * =========================================================
     * 16. CREATE ORDER ITEMS
     * =========================================================
     */

    const orderItems =
      verifiedItems.map(
        (item) => ({
          order_id:
            order.id,

          product_id:
            item.productId,

          variant_id:
            item.variant.id,

          product_name:
            item.productName,

          variant_name:
            item.variantName,

          sku:
            item.sku,

          quantity:
            item.quantity,

          unit_price_paise:
            item.unitPricePaise,

          total_price_paise:
            item.totalPricePaise,

          product_snapshot: {
            product_name:
              item.productName,

            variant_name:
              item.variantName,

            sku:
              item.sku,

            quantity:
              item.quantity,

            unit_price_paise:
              item.unitPricePaise,

            total_price_paise:
              item.totalPricePaise,
          },
        }),
      );

    const {
      error: itemsError,
    } =
      await adminSupabase
        .from("order_items")
        .insert(
          orderItems,
        );

    if (itemsError) {
      console.error(
        "ORDER ITEMS ERROR:",
        itemsError,
      );

      await adminSupabase
        .from("orders")
        .delete()
        .eq(
          "id",
          order.id,
        );

      return NextResponse.json(
        {
          error:
            itemsError.message ||
            "Unable to create your order items.",
        },
        { status: 500 },
      );
    }

    /*
     * =========================================================
     * 17. SUCCESS
     * =========================================================
     */

    console.log(
      "ORDER CREATED SUCCESSFULLY:",
      {
        orderId:
          order.id,

        orderNumber:
          order.order_number,

        subtotalPaise:
          order.subtotal_paise,

        totalOrderQuantity,

        discountPaise:
          order.discount_paise,

        shippingPaise:
          order.shipping_paise,

        taxPaise:
          order.tax_paise,

        totalPaise:
          order.total_paise,

        couponId:
          order.coupon_id,

        couponCode:
          couponCodeUsed,

        gstRate:
          configuredGstRate,

        pricesIncludeGst,
      },
    );

    /*
     * =========================================================
     * 18. RESPONSE
     * =========================================================
     */

    return NextResponse.json({
      success: true,

      order: {
        id:
          order.id,

        orderNumber:
          order.order_number,

        subtotalPaise:
          Number(
            order.subtotal_paise ??
              subtotalPaise,
          ),

        discountPaise:
          Number(
            order.discount_paise ??
              discountPaise,
          ),

        shippingPaise:
          Number(
            order.shipping_paise ??
              shippingPaise,
          ),

        taxPaise:
          Number(
            order.tax_paise ??
              taxPaise,
          ),

        totalPaise:
          Number(
            order.total_paise ??
              totalPaise,
          ),

        couponId:
          order.coupon_id,

        couponCode:
          couponCodeUsed,

        gstRate:
          configuredGstRate,

        pricesIncludeGst,
      },
    });
  } catch (error) {
    console.error(
      "CREATE ORDER ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong while creating your order.",
      },
      { status: 500 },
    );
  }
}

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
  ).format(paise / 100);
}