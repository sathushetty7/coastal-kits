export const runtime = "nodejs";

import { NextResponse } from "next/server";
import crypto from "crypto";
import Razorpay from "razorpay";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type VerifyPaymentBody = {
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
};

type CompletionResult = {
  success?: boolean;
  already_paid?: boolean;
  order_id?: string;

  referral_reward_created?: boolean;
  referral_reward_paise?: number;
  referral_reward_shells?: number;
  referral_reward_percentage?: number;

  first_referral_order?: boolean;
};

export async function POST(request: Request) {
  try {
    console.log(
      "========== VERIFY PAYMENT API ==========",
    );

    /*
     * =========================================================
     * 1. READ + VALIDATE REQUEST
     * =========================================================
     */

    const body =
      (await request.json()) as Partial<VerifyPaymentBody>;

    const orderId =
      body?.orderId;

    const razorpayOrderId =
      body?.razorpayOrderId;

    const razorpayPaymentId =
      body?.razorpayPaymentId;

    const razorpaySignature =
      body?.razorpaySignature;

    if (
      !orderId ||
      typeof orderId !== "string" ||
      !razorpayOrderId ||
      typeof razorpayOrderId !== "string" ||
      !razorpayPaymentId ||
      typeof razorpayPaymentId !== "string" ||
      !razorpaySignature ||
      typeof razorpaySignature !== "string"
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid payment verification request.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 2. RAZORPAY CONFIGURATION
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
            "Razorpay payment gateway is not configured correctly.",
        },
        { status: 500 },
      );
    }

    /*
     * =========================================================
     * 3. SUPABASE CLIENTS
     * =========================================================
     */

    const supabase =
      await createClient();

    const adminSupabase =
      createAdminClient();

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
      "VERIFY USER:",
      user?.id ?? "Guest",
    );

    /*
     * =========================================================
     * 5. LOAD ORDER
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

          razorpay_order_id,
          seashell_discount_paise,

          payment_status,
          status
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
            "Unable to find the order.",
        },
        { status: 500 },
      );
    }

    if (!order) {
      return NextResponse.json(
        {
          error:
            "Order not found.",
        },
        { status: 404 },
      );
    }

    /*
     * =========================================================
     * 6. OWNERSHIP CHECK
     * =========================================================
     */

    if (order.user_id) {
      if (
        !user ||
        order.user_id !== user.id
      ) {
        return NextResponse.json(
          {
            error:
              "You are not authorized to verify this order.",
          },
          { status: 403 },
        );
      }
    }

    /*
     * =========================================================
     * 7. RAZORPAY ORDER ID CHECK
     * =========================================================
     */

    if (
      !order.razorpay_order_id ||
      order.razorpay_order_id !==
        razorpayOrderId
    ) {
      console.error(
        "RAZORPAY ORDER ID MISMATCH:",
        {
          databaseRazorpayOrderId:
            order.razorpay_order_id,

          receivedRazorpayOrderId:
            razorpayOrderId,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment does not match this order.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 8. RAZORPAY CLIENT
     * =========================================================
     */

    const razorpay =
      new Razorpay({
        key_id:
          keyId,

        key_secret:
          keySecret,
      });

    /*
     * =========================================================
     * 9. VERIFY RAZORPAY SIGNATURE
     * =========================================================
     */

    const generatedSignature =
      crypto
        .createHmac(
          "sha256",
          keySecret,
        )
        .update(
          `${razorpayOrderId}|${razorpayPaymentId}`,
        )
        .digest("hex");

    const generatedBuffer =
      Buffer.from(
        generatedSignature,
        "utf8",
      );

    const receivedBuffer =
      Buffer.from(
        razorpaySignature,
        "utf8",
      );

    if (
      generatedBuffer.length !==
      receivedBuffer.length
    ) {
      return NextResponse.json(
        {
          error:
            "Payment signature verification failed.",
        },
        { status: 400 },
      );
    }

    const signatureValid =
      crypto.timingSafeEqual(
        generatedBuffer,
        receivedBuffer,
      );

    if (!signatureValid) {
      return NextResponse.json(
        {
          error:
            "Payment verification failed. Invalid signature.",
        },
        { status: 400 },
      );
    }

    console.log(
      "RAZORPAY SIGNATURE VERIFIED",
    );

    /*
     * =========================================================
     * 10. FETCH RAZORPAY ORDER
     * =========================================================
     *
     * We do NOT trust the browser's amount.
     *
     * We fetch the actual Razorpay order from Razorpay.
     * =========================================================
     */

    let razorpayOrder: any;

    try {
      razorpayOrder =
        await razorpay.orders.fetch(
          razorpayOrderId,
        );
    } catch (error) {
      console.error(
        "RAZORPAY ORDER FETCH ERROR:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify the Razorpay order.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 11. LOAD ACTUAL RAZORPAY PAYMENT
     * =========================================================
     *
     * THIS IS AN IMPORTANT SECURITY CHECK.
     *
     * Signature verification alone is not enough for the
     * complete payment verification flow.
     *
     * We additionally verify:
     *
     *   payment.order_id
     *   payment.amount
     *   payment.currency
     *   payment.status
     * =========================================================
     */

    let razorpayPayment: any;

    try {
      razorpayPayment =
        await razorpay.payments.fetch(
          razorpayPaymentId,
        );
    } catch (error) {
      console.error(
        "RAZORPAY PAYMENT FETCH ERROR:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Unable to verify the Razorpay payment.",
        },
        { status: 400 },
      );
    }

    if (!razorpayPayment) {
      return NextResponse.json(
        {
          error:
            "Razorpay payment could not be found.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 12. VERIFY PAYMENT BELONGS TO RAZORPAY ORDER
     * =========================================================
     */

    if (
      razorpayPayment.order_id !==
      razorpayOrderId
    ) {
      console.error(
        "RAZORPAY PAYMENT ORDER MISMATCH:",
        {
          expected:
            razorpayOrderId,

          received:
            razorpayPayment.order_id,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment does not belong to this Razorpay order.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 13. SERVER-SIDE ORDER TOTAL
     * =========================================================
     */

    const originalTotalPaise =
      Number(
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
            "Invalid order total.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 14. READ APPROVED C-SHELL DISCOUNT
     * =========================================================
     */

    const shellDiscountFromRazorpay =
      Number(
        razorpayOrder.notes
          ?.seashell_discount_paise ??
          0,
      );

    const shellDiscountFromDatabase =
      Number(
        order.seashell_discount_paise ??
          0,
      );

    if (
      !Number.isInteger(
        shellDiscountFromRazorpay,
      ) ||
      shellDiscountFromRazorpay < 0
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid C-Shell discount information.",
        },
        { status: 400 },
      );
    }

    if (
      !Number.isInteger(
        shellDiscountFromDatabase,
      ) ||
      shellDiscountFromDatabase < 0
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid stored C-Shell discount.",
        },
        { status: 400 },
      );
    }

    /*
     * Razorpay and our database MUST agree.
     */

    if (
      shellDiscountFromRazorpay !==
      shellDiscountFromDatabase
    ) {
      console.error(
        "C-SHELL DISCOUNT MISMATCH:",
        {
          razorpay:
            shellDiscountFromRazorpay,

          database:
            shellDiscountFromDatabase,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment C-Shell discount does not match the order.",
        },
        { status: 400 },
      );
    }

    /*
     * C-Shells must never cover the entire order.
     */

    if (
      shellDiscountFromRazorpay >=
      originalTotalPaise
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid C-Shell discount amount.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 15. CALCULATE EXPECTED FINAL AMOUNT
     * =========================================================
     */

    const expectedFinalAmount =
      originalTotalPaise -
      shellDiscountFromRazorpay;

    if (
      !Number.isInteger(
        expectedFinalAmount,
      ) ||
      expectedFinalAmount <= 0
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid final payment amount.",
        },
        { status: 400 },
      );
    }

    const expectedCurrency =
      order.currency ||
      "INR";

    const razorpayOrderAmount =
      Number(
        razorpayOrder.amount ?? 0,
      );

    const razorpayOrderCurrency =
      razorpayOrder.currency ||
      "INR";

    const razorpayPaymentAmount =
      Number(
        razorpayPayment.amount ?? 0,
      );

    const razorpayPaymentCurrency =
      razorpayPayment.currency ||
      "INR";

    /*
     * =========================================================
     * 16. VERIFY RAZORPAY ORDER AMOUNT
     * =========================================================
     */

    if (
      razorpayOrderAmount !==
        expectedFinalAmount ||
      razorpayOrderCurrency !==
        expectedCurrency
    ) {
      console.error(
        "RAZORPAY ORDER AMOUNT/CURRENCY MISMATCH:",
        {
          orderId,

          expectedFinalAmount,

          razorpayOrderAmount,

          expectedCurrency,

          razorpayOrderCurrency,
        },
      );

      return NextResponse.json(
        {
          error:
            "Payment amount does not match the order.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 17. VERIFY ACTUAL PAYMENT AMOUNT
     * =========================================================
     */

    if (
      razorpayPaymentAmount !==
        expectedFinalAmount ||
      razorpayPaymentCurrency !==
        expectedCurrency
    ) {
      console.error(
        "RAZORPAY PAYMENT AMOUNT/CURRENCY MISMATCH:",
        {
          orderId,

          expectedFinalAmount,

          razorpayPaymentAmount,

          expectedCurrency,

          razorpayPaymentCurrency,
        },
      );

      return NextResponse.json(
        {
          error:
            "The actual payment amount does not match the order.",
        },
        { status: 400 },
      );
    }

    /*
     * =========================================================
     * 18. VERIFY PAYMENT STATUS
     * =========================================================
     *
     * We only complete the order after Razorpay confirms
     * that the payment is captured.
     *
     * "authorized" is NOT enough.
     * "failed" is NOT enough.
     * =========================================================
     */

    if (
      razorpayPayment.status !==
      "captured"
    ) {
      console.error(
        "RAZORPAY PAYMENT NOT CAPTURED:",
        {
          paymentId:
            razorpayPaymentId,

          status:
            razorpayPayment.status,
        },
      );

      return NextResponse.json(
        {
          error:
            razorpayPayment.status ===
            "authorized"
              ? "Payment is authorized but has not been captured yet."
              : "Payment has not been successfully captured.",
        },
        { status: 400 },
      );
    }

    console.log(
      "RAZORPAY PAYMENT FULLY VERIFIED:",
      {
        paymentId:
          razorpayPaymentId,

        orderId:
          razorpayOrderId,

        amount:
          razorpayPaymentAmount,

        currency:
          razorpayPaymentCurrency,

        status:
          razorpayPayment.status,
      },
    );

    /*
     * =========================================================
     * 19. LOAD ORDER ITEMS
     * =========================================================
     */

    const {
      data: orderItems,
      error: orderItemsError,
    } = await adminSupabase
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
          total_price_paise
        `,
      )
      .eq(
        "order_id",
        order.id,
      );

    if (orderItemsError) {
      console.error(
        "ORDER ITEMS FETCH ERROR:",
        orderItemsError,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load order items.",
        },
        { status: 500 },
      );
    }

    if (
      !orderItems ||
      orderItems.length === 0
    ) {
      return NextResponse.json(
        {
          error:
            "This order has no products.",
        },
        { status: 400 },
      );
    }

    /*
     * Validate order items.
     */

    for (
      const item of orderItems
    ) {
      if (!item.variant_id) {
        return NextResponse.json(
          {
            error:
              "One or more products in this order have no inventory variant.",
          },
          { status: 400 },
        );
      }

      const quantity =
        Number(
          item.quantity ?? 0,
        );

      if (
        !Number.isInteger(
          quantity,
        ) ||
        quantity <= 0
      ) {
        return NextResponse.json(
          {
            error:
              "Invalid product quantity.",
          },
          { status: 400 },
        );
      }
    }

    /*
     * =========================================================
     * 20. COMPLETE PAID ORDER
     * =========================================================
     */

    let completionResult:
      | CompletionResult
      | null = null;

    const alreadyPaid =
      order.payment_status ===
      "paid";

    if (!alreadyPaid) {
      const {
        data,
        error:
          completionError,
      } = await adminSupabase.rpc(
        "complete_paid_order",
        {
          p_order_id:
            order.id,

          p_referral_reward_paise:
            0,
        },
      );

      if (completionError) {
        console.error(
          "ORDER COMPLETION ERROR:",
          completionError,
        );

        const message =
          completionError.message ||
          "";

        if (
          message.includes(
            "INSUFFICIENT_STOCK",
          )
        ) {
          return NextResponse.json(
            {
              error:
                "One or more jerseys are no longer available in the requested quantity. Your payment has NOT been completed.",
            },
            { status: 409 },
          );
        }

        if (
          message.includes(
            "PRODUCT_VARIANT_NOT_FOUND",
          )
        ) {
          return NextResponse.json(
            {
              error:
                "One of the selected jersey variants is no longer available.",
            },
            { status: 409 },
          );
        }

        if (
          message.includes(
            "INVALID_ORDER_ITEM_QUANTITY",
          )
        ) {
          return NextResponse.json(
            {
              error:
                "Invalid quantity found in this order.",
            },
            { status: 400 },
          );
        }

        if (
          message.includes(
            "INVALID_REFERRAL_PROBABILITY_TOTAL",
          ) ||
          message.includes(
            "INVALID_REFERRAL_PROBABILITY_SETTINGS",
          ) ||
          message.includes(
            "INVALID_REFERRAL_PROBABILITY_VALUE",
          )
        ) {
          return NextResponse.json(
            {
              error:
                "Referral reward settings are invalid. Please contact the administrator.",
            },
            { status: 500 },
          );
        }

        if (
          message.includes(
            "REFERRER_ACCOUNT_NOT_FOUND",
          )
        ) {
          console.error(
            "REFERRER ACCOUNT ERROR:",
            message,
          );

          return NextResponse.json(
            {
              error:
                "The referral account could not be completed.",
            },
            { status: 500 },
          );
        }

        return NextResponse.json(
          {
            error:
              "Payment was verified, but the order could not be completed.",
          },
          { status: 500 },
        );
      }

      completionResult =
        (data ??
          null) as CompletionResult | null;

      console.log(
        "COMPLETE PAID ORDER RESULT:",
        completionResult,
      );
    } else {
      console.log(
        "ORDER WAS ALREADY PAID:",
        order.id,
      );
    }

    /*
     * =========================================================
     * 21. REFERRAL RESULT
     * =========================================================
     */

    const referralRewarded =
      completionResult
        ?.referral_reward_created ===
      true;

    const referralRewardCreditPaise =
      Number(
        completionResult
          ?.referral_reward_paise ??
          0,
      );

    const referralRewardShells =
      Number(
        completionResult
          ?.referral_reward_shells ??
          0,
      );

    const referralRewardPercentage =
      Number(
        completionResult
          ?.referral_reward_percentage ??
          0,
      );

    const firstReferralOrder =
      completionResult
        ?.first_referral_order ===
      true;

    /*
     * =========================================================
     * 22. C-SHELL REDEMPTION
     * =========================================================
     */

    let shellsRedeemed =
      false;

    let shellsRedeemedPaise =
      0;

    if (
      order.user_id &&
      shellDiscountFromRazorpay > 0
    ) {
      const shellDeductionPaise =
        shellDiscountFromRazorpay;

      console.log(
        "STARTING C-SHELL REDEMPTION:",
        {
          userId:
            order.user_id,

          orderId:
            order.id,

          shellDeductionPaise,

          shells:
            shellDeductionPaise / 100,
        },
      );

      const {
        data:
          existingShellDeduction,
        error:
          shellDeductionCheckError,
      } = await adminSupabase
        .from(
          "seashell_rewards",
        )
        .select(
          "id, amount_paise",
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

      if (
        shellDeductionCheckError
      ) {
        console.error(
          "C-SHELL DEDUCTION CHECK ERROR:",
          shellDeductionCheckError,
        );
      } else if (
        existingShellDeduction
      ) {
        shellsRedeemed =
          true;

        shellsRedeemedPaise =
          Math.abs(
            Number(
              existingShellDeduction.amount_paise ??
                0,
            ),
          );
      } else {
        const {
          data: account,
          error:
            accountFetchError,
        } = await adminSupabase
          .from(
            "referral_accounts",
          )
          .select(
            "user_id, balance_paise",
          )
          .eq(
            "user_id",
            order.user_id,
          )
          .maybeSingle();

        if (
          accountFetchError
        ) {
          console.error(
            "C-SHELL ACCOUNT FETCH ERROR:",
            accountFetchError,
          );
        } else if (
          !account
        ) {
          console.error(
            "C-SHELL ACCOUNT NOT FOUND:",
            order.user_id,
          );
        } else {
          const currentBalance =
            Number(
              account.balance_paise ??
                0,
            );

          if (
            !Number.isInteger(
              currentBalance,
            ) ||
            currentBalance <
              shellDeductionPaise
          ) {
            console.error(
              "INSUFFICIENT C-SHELL BALANCE AFTER PAYMENT:",
              {
                currentBalance,
                shellDeductionPaise,
              },
            );
          } else {
            const newBalance =
              currentBalance -
              shellDeductionPaise;

            const {
              data:
                updatedAccount,
              error:
                balanceUpdateError,
            } = await adminSupabase
              .from(
                "referral_accounts",
              )
              .update({
                balance_paise:
                  newBalance,

                updated_at:
                  new Date().toISOString(),
              })
              .eq(
                "user_id",
                order.user_id,
              )
              .eq(
                "balance_paise",
                currentBalance,
              )
              .select(
                "user_id, balance_paise",
              )
              .maybeSingle();

            if (
              balanceUpdateError
            ) {
              console.error(
                "C-SHELL BALANCE UPDATE ERROR:",
                balanceUpdateError,
              );
            } else if (
              updatedAccount
            ) {
              const {
                data:
                  insertedDeduction,
                error:
                  shellDeductionInsertError,
              } = await adminSupabase
                .from(
                  "seashell_rewards",
                )
                .insert({
                  user_id:
                    order.user_id,

                  order_id:
                    order.id,

                  amount_paise:
                    -shellDeductionPaise,

                  reason:
                    "shell_redemption",
                })
                .select(
                  "id, amount_paise",
                )
                .maybeSingle();

              if (
                shellDeductionInsertError
              ) {
                console.error(
                  "C-SHELL DEDUCTION RECORD ERROR:",
                  shellDeductionInsertError,
                );

                await adminSupabase
                  .from(
                    "referral_accounts",
                  )
                  .update({
                    balance_paise:
                      currentBalance,

                    updated_at:
                      new Date().toISOString(),
                  })
                  .eq(
                    "user_id",
                    order.user_id,
                  )
                  .eq(
                    "balance_paise",
                    newBalance,
                  );
              } else if (
                insertedDeduction
              ) {
                shellsRedeemed =
                  true;

                shellsRedeemedPaise =
                  shellDeductionPaise;

                console.log(
                  "C-SHELLS SUCCESSFULLY DEDUCTED:",
                  shellDeductionPaise /
                    100,
                );
              }
            }
          }
        }
      }
    }

    /*
     * =========================================================
     * 23. BUYER C-SHELL REWARD
     * =========================================================
     *
     * 10 C-Shells per product quantity.
     *
     * 1 jersey = 10 C-Shells
     * 2 jerseys = 20 C-Shells
     *
     * No purchase reward when C-Shells were used.
     * =========================================================
     */

    if (
      order.user_id &&
      shellDiscountFromRazorpay ===
        0
    ) {
      const totalProductQuantity =
        orderItems.reduce(
          (
            total,
            item,
          ) => {
            const quantity =
              Number(
                item.quantity ?? 0,
              );

            return Number.isInteger(
              quantity,
            ) &&
              quantity > 0
              ? total + quantity
              : total;
          },
          0,
        );

      const buyerRewardPaise =
        totalProductQuantity *
        1000;

      if (
        buyerRewardPaise > 0
      ) {
        const {
          data:
            existingShellReward,
          error:
            shellRewardCheckError,
        } = await adminSupabase
          .from(
            "seashell_rewards",
          )
          .select("id")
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
            "product_purchase",
          )
          .maybeSingle();

        if (
          shellRewardCheckError
        ) {
          console.error(
            "C-SHELL REWARD CHECK ERROR:",
            shellRewardCheckError,
          );
        } else if (
          !existingShellReward
        ) {
          const {
            data: account,
            error:
              accountFetchError,
          } = await adminSupabase
            .from(
              "referral_accounts",
            )
            .select(
              "balance_paise",
            )
            .eq(
              "user_id",
              order.user_id,
            )
            .maybeSingle();

          if (
            accountFetchError ||
            !account
          ) {
            console.error(
              "C-SHELL REWARD ACCOUNT FETCH ERROR:",
              accountFetchError,
            );
          } else {
            const currentBalance =
              Number(
                account.balance_paise ??
                  0,
              );

            if (
              Number.isInteger(
                currentBalance,
              ) &&
              currentBalance >= 0
            ) {
              const {
                data:
                  updatedAccount,
                error:
                  balanceUpdateError,
              } = await adminSupabase
                .from(
                  "referral_accounts",
                )
                .update({
                  balance_paise:
                    currentBalance +
                    buyerRewardPaise,

                  updated_at:
                    new Date().toISOString(),
                })
                .eq(
                  "user_id",
                  order.user_id,
                )
                .eq(
                  "balance_paise",
                  currentBalance,
                )
                .select(
                  "user_id",
                )
                .maybeSingle();

              if (
                balanceUpdateError ||
                !updatedAccount
              ) {
                console.error(
                  "C-SHELL REWARD BALANCE UPDATE ERROR:",
                  balanceUpdateError ||
                    "Balance changed before reward update.",
                );
              } else {
                const {
                  error:
                    shellRewardError,
                } = await adminSupabase
                  .from(
                    "seashell_rewards",
                  )
                  .insert({
                    user_id:
                      order.user_id,

                    order_id:
                      order.id,

                    amount_paise:
                      buyerRewardPaise,

                    reason:
                      "product_purchase",
                  });

                if (
                  shellRewardError
                ) {
                  console.error(
                    "C-SHELL REWARD INSERT ERROR:",
                    shellRewardError,
                  );

                  await adminSupabase
                    .from(
                      "referral_accounts",
                    )
                    .update({
                      balance_paise:
                        currentBalance,

                      updated_at:
                        new Date().toISOString(),
                    })
                    .eq(
                      "user_id",
                      order.user_id,
                    )
                    .eq(
                      "balance_paise",
                      currentBalance +
                        buyerRewardPaise,
                    );
                }
              }
            }
          }
        }
      }
    }

    /*
     * =========================================================
     * 24. COUPON REDEMPTION
     * =========================================================
     */

    if (
      order.coupon_id
    ) {
      const {
        data:
          existingRedemption,
        error:
          redemptionCheckError,
      } = await adminSupabase
        .from(
          "coupon_redemptions",
        )
        .select("id")
        .eq(
          "order_id",
          order.id,
        )
        .maybeSingle();

      if (
        redemptionCheckError
      ) {
        console.error(
          "COUPON REDEMPTION CHECK ERROR:",
          redemptionCheckError,
        );
      } else if (
        !existingRedemption
      ) {
        const {
          error:
            redemptionError,
        } = await adminSupabase
          .from(
            "coupon_redemptions",
          )
          .insert({
            coupon_id:
              order.coupon_id,

            user_id:
              order.user_id,

            order_id:
              order.id,

            discount_paise:
              Number(
                order.discount_paise ??
                  0,
              ),
          });

        if (
          redemptionError
        ) {
          console.error(
            "COUPON REDEMPTION ERROR:",
            redemptionError,
          );
        } else {
          /*
           * Atomic increment using the database-side
           * increment RPC is preferable.
           *
           * If you do not have the RPC yet, the fallback
           * below preserves your current behavior.
           */

          const {
            data: coupon,
            error:
              couponFetchError,
          } = await adminSupabase
            .from("coupons")
            .select(
              "usage_count",
            )
            .eq(
              "id",
              order.coupon_id,
            )
            .maybeSingle();

          if (
            !couponFetchError &&
            coupon
          ) {
            const currentUsage =
              Number(
                coupon.usage_count ??
                  0,
              );

            const {
              error:
                couponUpdateError,
            } = await adminSupabase
              .from("coupons")
              .update({
                usage_count:
                  currentUsage + 1,
              })
              .eq(
                "id",
                order.coupon_id,
              )
              .eq(
                "usage_count",
                currentUsage,
              );

            if (
              couponUpdateError
            ) {
              console.error(
                "COUPON USAGE UPDATE ERROR:",
                couponUpdateError,
              );
            }
          }
        }
      }
    }

    /*
     * =========================================================
     * 25. GET UPDATED ORDER
     * =========================================================
     */

    const {
      data: updatedOrder,
      error:
        updatedOrderError,
    } = await adminSupabase
      .from("orders")
      .select(
        `
          id,
          order_number,
          payment_status,
          status,
          subtotal_paise,
          discount_paise,
          shipping_paise,
          tax_paise,
          total_paise,
          seashell_discount_paise
        `,
      )
      .eq(
        "id",
        order.id,
      )
      .maybeSingle();

    if (updatedOrderError) {
      console.error(
        "UPDATED ORDER FETCH ERROR:",
        updatedOrderError,
      );

      return NextResponse.json(
        {
          error:
            "Payment completed, but the updated order could not be loaded.",
        },
        { status: 500 },
      );
    }

    if (!updatedOrder) {
      return NextResponse.json(
        {
          error:
            "Payment completed, but the updated order could not be found.",
        },
        { status: 500 },
      );
    }

    /*
     * =========================================================
     * 26. FINAL LOG
     * =========================================================
     */

    console.log(
      "PAYMENT VERIFIED + ORDER COMPLETED:",
      {
        orderId,

        razorpayOrderId,

        razorpayPaymentId,

        subtotalPaise:
          updatedOrder.subtotal_paise,

        discountPaise:
          updatedOrder.discount_paise,

        shippingPaise:
          updatedOrder.shipping_paise,

        taxPaise:
          updatedOrder.tax_paise,

        originalTotalPaise,

        shellDiscount:
          shellDiscountFromRazorpay,

        paidAmount:
          razorpayPaymentAmount,

        paymentStatus:
          razorpayPayment.status,

        shellsRedeemed,

        shellsRedeemedPaise,

        referralRewarded,

        referralRewardCreditPaise,

        referralRewardShells,

        referralRewardPercentage,

        firstReferralOrder,
      },
    );

    /*
     * =========================================================
     * 27. SUCCESS RESPONSE
     * =========================================================
     */

    return NextResponse.json({
      success: true,

      alreadyPaid,

      order: {
        id:
          updatedOrder.id,

        orderNumber:
          updatedOrder.order_number,

        paymentStatus:
          updatedOrder.payment_status,

        status:
          updatedOrder.status,

        subtotalPaise:
          Number(
            updatedOrder.subtotal_paise ??
              0,
          ),

        discountPaise:
          Number(
            updatedOrder.discount_paise ??
              0,
          ),

        shippingPaise:
          Number(
            updatedOrder.shipping_paise ??
              0,
          ),

        taxPaise:
          Number(
            updatedOrder.tax_paise ??
              0,
          ),

        totalPaise:
          Number(
            updatedOrder.total_paise ??
              0,
          ),

        seashellDiscountPaise:
          Number(
            updatedOrder.seashell_discount_paise ??
              0,
          ),
      },

      payment: {
        razorpayOrderId,

        razorpayPaymentId,

        amountPaise:
          razorpayPaymentAmount,

        originalAmountPaise:
          originalTotalPaise,

        seashellDiscountPaise:
          shellDiscountFromRazorpay,

        status:
          razorpayPayment.status,
      },

      inventory: {
        updated:
          true,
      },

      seashells: {
        redeemed:
          shellsRedeemed,

        redeemedPaise:
          shellsRedeemedPaise,
      },

      referral: {
        rewarded:
          referralRewarded,

        rewardPaise:
          referralRewardCreditPaise,

        rewardShells:
          referralRewardShells,

        rewardPercentage:
          referralRewardPercentage,

        firstReferralOrder,
      },
    });
  } catch (error) {
    console.error(
      "VERIFY PAYMENT ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Something went wrong while verifying payment.",
      },
      { status: 500 },
    );
  }
}