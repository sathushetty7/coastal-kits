export const runtime = "nodejs";

import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type StoreSettings = {
  shipping_fee_paise?: number;
  gst_rate?: number;
  prices_include_gst?: boolean;
};

export async function POST(request: Request) {
  try {
    console.log(
      "========== CREATE RAZORPAY ORDER API ==========",
    );

    const body = await request.json();

    const orderId = body?.orderId;

    const requestedShellDiscountPaise = Number(
      body?.seashellDiscountPaise ?? 0,
    );

    /*
     * =========================================================
     * 1. VALIDATE REQUEST
     * =========================================================
     */

    if (
      !orderId ||
      typeof orderId !== "string"
    ) {
      return NextResponse.json(
        {
          error: "Order ID is required.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(
        requestedShellDiscountPaise,
      ) ||
      requestedShellDiscountPaise < 0
    ) {
      return NextResponse.json(
        {
          error: "Invalid C-Shell discount.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 2. AUTHENTICATED USER
     * =========================================================
     */

    const supabase = await createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) {
      console.warn(
        "AUTH USER ERROR:",
        userError,
      );
    }

    console.log(
      "Payment user:",
      user?.id ?? "Guest",
    );

    /*
     * =========================================================
     * 3. ADMIN CLIENT
     * =========================================================
     */

    const adminSupabase =
      createAdminClient();

    /*
     * =========================================================
     * 4. LOAD ORDER
     * =========================================================
     */

    const {
      data: order,
      error: orderError,
    } = await adminSupabase
      .from("orders")
      .select(
        `
          id,
          order_number,
          user_id,
          coupon_id,

          subtotal_paise,
          discount_paise,
          shipping_paise,
          tax_paise,
          total_paise,

          currency,
          payment_status,
          status,
          razorpay_order_id,
          seashell_discount_paise
        `,
      )
      .eq("id", orderId)
      .maybeSingle();

    if (orderError) {
      console.error(
        "ORDER FETCH ERROR:",
        orderError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to find the order.",
        },
        { status: 500 },
      );
    }

    if (!order) {
      console.error(
        "ORDER NOT FOUND:",
        orderId,
      );

      return NextResponse.json(
        {
          error: "Order not found.",
        },
        { status: 404 },
      );
    }

    /*
     * =========================================================
     * 5. ORDER OWNERSHIP
     * =========================================================
     */

    if (order.user_id !== null) {
      if (
        !user ||
        order.user_id !== user.id
      ) {
        return NextResponse.json(
          {
            error:
              "You are not authorized to pay for this order.",
          },
          { status: 403 },
        );
      }
    }

    /*
     * =========================================================
     * 6. ALREADY PAID
     * =========================================================
     */

    if (
      order.payment_status === "paid"
    ) {
      return NextResponse.json(
        {
          error:
            "This order has already been paid.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 7. VALIDATE STORED ORDER TOTAL
     * =========================================================
     *
     * IMPORTANT:
     *
     * The checkout/order creation process is responsible for
     * calculating:
     *
     * subtotal
     * - coupon discount
     * + delivery
     * + GST
     * = order total
     *
     * This payment route DOES NOT recalculate that total from
     * browser data.
     *
     * It trusts only the server-created order.
     * =========================================================
     */

    const originalTotalPaise = Number(
      order.total_paise ?? 0,
    );

    if (
      !Number.isInteger(
        originalTotalPaise,
      ) ||
      originalTotalPaise <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid order amount.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 8. C-SHELL VALIDATION
     * =========================================================
     *
     * Browser sends only a REQUEST.
     *
     * Server decides the approved amount.
     * =========================================================
     */

    let approvedShellDiscountPaise = 0;

    if (
      requestedShellDiscountPaise > 0
    ) {
      /*
       * C-Shells require a logged-in customer.
       */

      if (
        !order.user_id ||
        !user
      ) {
        return NextResponse.json(
          {
            error:
              "You must be logged in to use C-Shells.",
          },
          { status: 400 },
        );
      }

      /*
       * Ownership check.
       */

      if (
        order.user_id !== user.id
      ) {
        return NextResponse.json(
          {
            error:
              "You are not authorized to use C-Shells on this order.",
          },
          { status: 403 },
        );
      }

      /*
       * Load current balance.
       */

      const {
        data: referralAccount,
        error: balanceError,
      } = await adminSupabase
        .from("referral_accounts")
        .select(
          "balance_paise",
        )
        .eq(
          "user_id",
          user.id,
        )
        .maybeSingle();

      if (balanceError) {
        console.error(
          "C-SHELL BALANCE FETCH ERROR:",
          balanceError,
        );

        return NextResponse.json(
          {
            error:
              "Unable to check your C-Shell balance.",
          },
          { status: 500 },
        );
      }

      const availableShellBalancePaise =
        Number(
          referralAccount?.balance_paise ??
            0,
        );

      if (
        !Number.isInteger(
          availableShellBalancePaise,
        ) ||
        availableShellBalancePaise < 0
      ) {
        return NextResponse.json(
          {
            error:
              "Invalid C-Shell balance.",
          },
          { status: 400 },
        );
      }

      /*
       * Keep at least ₹1 for Razorpay.
       */

      const maximumUsableShellDiscountPaise =
        Math.min(
          availableShellBalancePaise,
          Math.max(
            0,
            originalTotalPaise - 100,
          ),
        );

      if (
        requestedShellDiscountPaise >
        maximumUsableShellDiscountPaise
      ) {
        return NextResponse.json(
          {
            error:
              "The requested C-Shell discount is greater than the amount you can use.",
          },
          { status: 400 },
        );
      }

      approvedShellDiscountPaise =
        requestedShellDiscountPaise;
    }

    /*
     * =========================================================
     * 9. FINAL PAYMENT AMOUNT
     * =========================================================
     */

    const finalTotalPaise =
      originalTotalPaise -
      approvedShellDiscountPaise;

    if (
      !Number.isInteger(
        finalTotalPaise,
      ) ||
      finalTotalPaise <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid final payment amount.",
        },
        { status: 400 },
      );
    }

    console.log(
      "PAYMENT CALCULATION:",
      {
        orderId,

        subtotalPaise:
          order.subtotal_paise,

        couponDiscountPaise:
          order.discount_paise,

        shippingPaise:
          order.shipping_paise,

        taxPaise:
          order.tax_paise,

        originalTotalPaise,

        requestedShellDiscountPaise,

        approvedShellDiscountPaise,

        finalTotalPaise,
      },
    );

    /*
     * =========================================================
     * 10. RAZORPAY CONFIGURATION
     * =========================================================
     */

    const keyId =
      process.env.RAZORPAY_KEY_ID;

    const keySecret =
      process.env.RAZORPAY_KEY_SECRET;

    if (
      !keyId ||
      !keySecret
    ) {
      return NextResponse.json(
        {
          error:
            "Payment gateway is not configured.",
        },
        { status: 500 },
      );
    }

    const razorpay =
      new Razorpay({
        key_id: keyId,
        key_secret: keySecret,
      });

    const expectedCurrency =
      order.currency || "INR";

    /*
     * =========================================================
     * 11. REUSE EXISTING RAZORPAY ORDER
     * =========================================================
     */

    if (
      order.razorpay_order_id
    ) {
      try {
        const existing =
          await razorpay.orders.fetch(
            order.razorpay_order_id,
          );

        const existingAmount =
          Number(
            existing.amount ?? 0,
          );

        const existingCurrency =
          existing.currency ||
          "INR";

        const existingShellDiscount =
          Number(
            existing.notes
              ?.seashell_discount_paise ??
              0,
          );

        if (
          existingAmount ===
            finalTotalPaise &&
          existingCurrency ===
            expectedCurrency &&
          existingShellDiscount ===
            approvedShellDiscountPaise &&
          existing.status !== "paid"
        ) {
          console.log(
            "REUSING RAZORPAY ORDER:",
            existing.id,
          );

          /*
           * Keep approved C-Shell amount on the order.
           */

          await adminSupabase
            .from("orders")
            .update({
              seashell_discount_paise:
                approvedShellDiscountPaise,

              updated_at:
                new Date().toISOString(),
            })
            .eq(
              "id",
              order.id,
            )
            .eq(
              "payment_status",
              "pending",
            );

          return NextResponse.json({
            success: true,

            razorpayOrder: {
              id:
                existing.id,

              amount:
                existing.amount,

              currency:
                existing.currency,
            },

            order: {
              id:
                order.id,

              orderNumber:
                order.order_number,

              totalPaise:
                finalTotalPaise,

              originalTotalPaise,

              seashellDiscountPaise:
                approvedShellDiscountPaise,

              razorpayOrderId:
                existing.id,
            },

            keyId,
          });
        }
      } catch (error) {
        console.warn(
          "EXISTING RAZORPAY ORDER COULD NOT BE FETCHED:",
          error,
        );
      }
    }

    /*
     * =========================================================
     * 12. CREATE NEW RAZORPAY ORDER
     * =========================================================
     */

    const razorpayOrder =
      await razorpay.orders.create({
        amount:
          finalTotalPaise,

        currency:
          expectedCurrency,

        receipt:
          order.order_number,

        notes: {
          coastal_order_id:
            order.id,

          order_number:
            order.order_number,

          /*
           * Useful for verification/debugging.
           */

          subtotal_paise:
            String(
              order.subtotal_paise ??
                0,
            ),

          coupon_discount_paise:
            String(
              order.discount_paise ??
                0,
            ),

          shipping_paise:
            String(
              order.shipping_paise ??
                0,
            ),

          tax_paise:
            String(
              order.tax_paise ??
                0,
            ),

          original_total_paise:
            String(
              originalTotalPaise,
            ),

          seashell_discount_paise:
            String(
              approvedShellDiscountPaise,
            ),

          final_total_paise:
            String(
              finalTotalPaise,
            ),
        },
      });

    console.log(
      "RAZORPAY ORDER CREATED:",
      razorpayOrder.id,
      razorpayOrder.amount,
    );

    /*
     * =========================================================
     * 13. SAVE RAZORPAY ORDER ID
     * =========================================================
     */

    const {
      data: updatedPaymentOrder,
      error: updateError,
    } = await adminSupabase
      .from("orders")
      .update({
        razorpay_order_id:
          razorpayOrder.id,

        seashell_discount_paise:
          approvedShellDiscountPaise,

        updated_at:
          new Date().toISOString(),
      })
      .eq(
        "id",
        order.id,
      )
      .eq(
        "payment_status",
        "pending",
      )
      .select(
        `
          id,
          razorpay_order_id,
          payment_status,
          seashell_discount_paise
        `,
      )
      .maybeSingle();

    if (updateError) {
      console.error(
        "RAZORPAY ORDER ID SAVE ERROR:",
        updateError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to save payment information.",
        },
        { status: 500 },
      );
    }

    if (
      !updatedPaymentOrder
    ) {
      console.error(
        "RAZORPAY ORDER ID WAS NOT SAVED:",
        {
          orderId:
            order.id,

          razorpayOrderId:
            razorpayOrder.id,
        },
      );

      return NextResponse.json(
        {
          error:
            "Unable to attach the payment session to this order.",
        },
        { status: 500 },
      );
    }

    /*
     * =========================================================
     * 14. RETURN PAYMENT DATA
     * =========================================================
     */

    return NextResponse.json({
      success: true,

      razorpayOrder: {
        id:
          razorpayOrder.id,

        amount:
          razorpayOrder.amount,

        currency:
          razorpayOrder.currency,
      },

      order: {
        id:
          order.id,

        orderNumber:
          order.order_number,

        /*
         * This is the amount actually going to Razorpay.
         */

        totalPaise:
          finalTotalPaise,

        /*
         * This is the Coastal Kits order total before
         * C-Shell redemption.
         */

        originalTotalPaise,

        /*
         * C-Shell discount approved by the server.
         */

        seashellDiscountPaise:
          approvedShellDiscountPaise,

        razorpayOrderId:
          razorpayOrder.id,
      },

      keyId,
    });
  } catch (error) {
    console.error(
      "CREATE RAZORPAY ORDER ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create payment order.",
      },
      { status: 500 },
    );
  }
}