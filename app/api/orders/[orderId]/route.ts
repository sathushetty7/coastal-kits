import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{
    orderId: string;
  }>;
};

export async function GET(
  request: Request,
  context: RouteContext,
) {
  try {
    console.log(
      "========== GET ORDER API ==========",
    );

    const { orderId } =
      await context.params;

    /*
     * ---------------------------------------------------------
     * 1. VALIDATE ORDER ID
     * ---------------------------------------------------------
     */

    if (
      !orderId ||
      typeof orderId !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "Order ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    /*
     * ---------------------------------------------------------
     * 2. ADMIN SUPABASE CLIENT
     * ---------------------------------------------------------
     *
     * IMPORTANT:
     *
     * This page must work for guest orders too.
     *
     * Guest orders have:
     *
     *     user_id = NULL
     *
     * Therefore we cannot depend on the browser's Supabase
     * session or normal client-side RLS access here.
     * ---------------------------------------------------------
     */

    const supabase =
      createAdminClient();

    /*
     * ---------------------------------------------------------
     * 3. LOAD ORDER
     * ---------------------------------------------------------
     */

    const {
      data: order,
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
          currency,
          shipping_address,
          created_at
        `,
      )
      .eq(
        "id",
        orderId,
      )
      .maybeSingle();

    if (orderError) {
      console.error(
        "ORDER FETCH ERROR:",
        orderError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load your order.",
        },
        {
          status: 500,
        },
      );
    }

    if (!order) {
      console.error(
        "ORDER NOT FOUND:",
        orderId,
      );

      return NextResponse.json(
        {
          error:
            "Order not found.",
        },
        {
          status: 404,
        },
      );
    }

    console.log(
      "ORDER FOUND:",
      {
        id: order.id,
        orderNumber:
          order.order_number,
        paymentStatus:
          order.payment_status,
        status:
          order.status,
        userId:
          order.user_id,
      },
    );

    /*
     * ---------------------------------------------------------
     * 4. ONLY RETURN PAID ORDERS
     * ---------------------------------------------------------
     *
     * Never allow the success page to display a pending order.
     * ---------------------------------------------------------
     */

    if (
      order.payment_status !==
      "paid"
    ) {
      return NextResponse.json(
        {
          error:
            "This order has not been confirmed as paid yet.",
          order: {
            id: order.id,
            orderNumber:
              order.order_number,
            paymentStatus:
              order.payment_status,
            status:
              order.status,
          },
        },
        {
          status: 409,
        },
      );
    }

    /*
     * ---------------------------------------------------------
     * 5. LOAD ORDER ITEMS
     * ---------------------------------------------------------
     */

    const {
      data: items,
      error: itemsError,
    } =
      await supabase
        .from("order_items")
        .select(
          `
            id,
            product_name,
            variant_name,
            sku,
            quantity,
            unit_price_paise,
            total_price_paise,
            product_snapshot,
            created_at
          `,
        )
        .eq(
          "order_id",
          order.id,
        )
        .order(
          "created_at",
          {
            ascending: true,
          },
        );

    if (itemsError) {
      console.error(
        "ORDER ITEMS FETCH ERROR:",
        itemsError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load your order items.",
        },
        {
          status: 500,
        },
      );
    }

    /*
     * ---------------------------------------------------------
     * 6. LOAD C-SHELL REWARD
     * ---------------------------------------------------------
     *
     * This is optional.
     *
     * If the order has a product_purchase reward,
     * return it to the success page.
     * ---------------------------------------------------------
     */

    let shellsEarned = 0;

    if (order.user_id) {
      const {
        data: shellReward,
        error: shellRewardError,
      } =
        await supabase
          .from(
            "seashell_rewards",
          )
          .select(
            "amount_paise",
          )
          .eq(
            "order_id",
            order.id,
          )
          .eq(
            "user_id",
            order.user_id,
          )
          .eq(
            "reason",
            "product_purchase",
          )
          .maybeSingle();

      if (
        shellRewardError
      ) {
        console.error(
          "C-SHELL REWARD FETCH ERROR:",
          shellRewardError,
        );
      } else if (
        shellReward
      ) {
        const rewardPaise =
          Number(
            shellReward.amount_paise ??
              0,
          );

        if (
          Number.isInteger(
            rewardPaise,
          ) &&
          rewardPaise > 0
        ) {
          /*
           * 1 C-Shell = ₹1
           *
           * amount_paise is stored in paise.
           */
          shellsEarned =
            rewardPaise / 100;
        }
      }
    }

    /*
     * ---------------------------------------------------------
     * 7. RESPONSE
     * ---------------------------------------------------------
     */

    return NextResponse.json(
      {
        success: true,

        order: {
          id:
            order.id,

          order_number:
            order.order_number,

          status:
            order.status,

          payment_status:
            order.payment_status,

          fulfillment_status:
            order.fulfillment_status,

          subtotal_paise:
            Number(
              order.subtotal_paise ??
                0,
            ),

          discount_paise:
            Number(
              order.discount_paise ??
                0,
            ),

          shipping_paise:
            Number(
              order.shipping_paise ??
                0,
            ),

          tax_paise:
            Number(
              order.tax_paise ??
                0,
            ),

          total_paise:
            Number(
              order.total_paise ??
                0,
            ),

          currency:
            order.currency ||
            "INR",

          shipping_address:
            order.shipping_address,

          created_at:
            order.created_at,
        },

        items:
          (items ?? []).map(
            (item) => ({
              id:
                item.id,

              product_name:
                item.product_name,

              variant_name:
                item.variant_name,

              sku:
                item.sku,

              quantity:
                Number(
                  item.quantity ??
                    0,
                ),

              unit_price_paise:
                Number(
                  item.unit_price_paise ??
                    0,
                ),

              total_price_paise:
                Number(
                  item.total_price_paise ??
                    0,
                ),

              product_snapshot:
                item.product_snapshot,
            }),
          ),

        shellsEarned,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(
      "GET ORDER API ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load your order.",
      },
      {
        status: 500,
      },
    );
  }
}