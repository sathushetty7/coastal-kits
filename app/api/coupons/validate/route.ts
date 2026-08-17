import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type ValidateCouponBody = {
  code: string;
  subtotalPaise: number;
  totalQuantity: number;
};

export async function POST(request: Request) {
  try {
    const body =
      (await request.json()) as ValidateCouponBody;

    const code =
      body?.code?.trim().toUpperCase();

    const subtotalPaise = Number(
      body?.subtotalPaise,
    );

    const totalQuantity = Number(
      body?.totalQuantity,
    );

    if (!code) {
      return NextResponse.json(
        {
          valid: false,
          error: "Please enter a coupon code.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isFinite(subtotalPaise) ||
      subtotalPaise < 0
    ) {
      return NextResponse.json(
        {
          valid: false,
          error: "Invalid order amount.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(totalQuantity) ||
      totalQuantity < 1
    ) {
      return NextResponse.json(
        {
          valid: false,
          error: "Invalid order quantity.",
        },
        { status: 400 },
      );
    }

    const supabase = await createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { data: coupon, error: couponError } =
      await supabase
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
        .eq("code", code)
        .maybeSingle();

    if (couponError) {
      console.error(
        "COUPON FETCH ERROR:",
        couponError,
      );

      return NextResponse.json(
        {
          valid: false,
          error: "Unable to validate coupon.",
        },
        { status: 500 },
      );
    }

    if (!coupon) {
      return NextResponse.json(
        {
          valid: false,
          error: "Invalid coupon code.",
        },
        { status: 400 },
      );
    }

    if (!coupon.is_active) {
      return NextResponse.json(
        {
          valid: false,
          error: "This coupon is no longer active.",
        },
        { status: 400 },
      );
    }

    const now = new Date();

    if (
      coupon.starts_at &&
      new Date(coupon.starts_at) > now
    ) {
      return NextResponse.json(
        {
          valid: false,
          error: "This coupon is not active yet.",
        },
        { status: 400 },
      );
    }

    if (
      coupon.expires_at &&
      new Date(coupon.expires_at) < now
    ) {
      return NextResponse.json(
        {
          valid: false,
          error: "This coupon has expired.",
        },
        { status: 400 },
      );
    }

    /*
     * Minimum order value.
     */
    if (
      subtotalPaise <
      Number(coupon.minimum_order_paise ?? 0)
    ) {
      return NextResponse.json(
        {
          valid: false,
          error: `This coupon requires a minimum order of ${formatPrice(
            Number(
              coupon.minimum_order_paise ?? 0,
            ),
          )}.`,
          minimumOrderPaise:
            Number(
              coupon.minimum_order_paise ?? 0,
            ),
        },
        { status: 400 },
      );
    }

    /*
     * Minimum order quantity.
     */
    const minimumOrderQuantity =
      Number(
        coupon.minimum_order_quantity ?? 0,
      );

    if (
      totalQuantity <
      minimumOrderQuantity
    ) {
      return NextResponse.json(
        {
          valid: false,
          error: `This coupon requires a minimum order quantity of ${minimumOrderQuantity} ${
            minimumOrderQuantity === 1
              ? "item"
              : "items"
          }.`,
          minimumOrderQuantity,
        },
        { status: 400 },
      );
    }

    /*
     * Global usage limit.
     */
    if (
      coupon.usage_limit !== null &&
      coupon.usage_count >=
        coupon.usage_limit
    ) {
      return NextResponse.json(
        {
          valid: false,
          error:
            "This coupon has reached its usage limit.",
        },
        { status: 400 },
      );
    }

    /*
     * Per-user usage limit.
     */
    if (
      user &&
      coupon.per_user_limit !== null
    ) {
      const {
        count,
        error: usageError,
      } = await supabase
        .from("coupon_redemptions")
        .select("id", {
          count: "exact",
          head: true,
        })
        .eq("coupon_id", coupon.id)
        .eq("user_id", user.id);

      if (usageError) {
        console.error(
          "COUPON REDEMPTION CHECK ERROR:",
          usageError,
        );

        return NextResponse.json(
          {
            valid: false,
            error:
              "Unable to validate coupon usage.",
          },
          { status: 500 },
        );
      }

      if (
        (count ?? 0) >=
        coupon.per_user_limit
      ) {
        return NextResponse.json(
          {
            valid: false,
            error:
              "You have already used this coupon the maximum number of times.",
          },
          { status: 400 },
        );
      }
    }

    /*
     * Calculate discount.
     */
    let discountPaise = 0;

    if (
      coupon.discount_type ===
      "percentage"
    ) {
      discountPaise = Math.floor(
        (subtotalPaise *
          Number(coupon.discount_value)) /
          100,
      );
    } else if (
      coupon.discount_type ===
      "fixed"
    ) {
      discountPaise = Math.floor(
        Number(coupon.discount_value),
      );
    } else {
      return NextResponse.json(
        {
          valid: false,
          error:
            "Invalid coupon configuration.",
        },
        { status: 400 },
      );
    }

    discountPaise = Math.min(
      discountPaise,
      subtotalPaise,
    );

    if (
      coupon.max_discount_paise !== null
    ) {
      discountPaise = Math.min(
        discountPaise,
        Number(
          coupon.max_discount_paise,
        ),
      );
    }

    const totalPaise =
      subtotalPaise -
      discountPaise;

    return NextResponse.json({
      valid: true,

      coupon: {
        id: coupon.id,
        code: coupon.code,
        discountType:
          coupon.discount_type,
        discountValue:
          coupon.discount_value,
      },

      subtotalPaise,

      discountPaise,

      totalPaise,
    });
  } catch (error) {
    console.error(
      "VALIDATE COUPON ERROR:",
      error,
    );

    return NextResponse.json(
      {
        valid: false,
        error:
          "Something went wrong while validating the coupon.",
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