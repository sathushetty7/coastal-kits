"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

type FulfillmentStatus =
  | "unfulfilled"
  | "processing"
  | "shipped"
  | "received"
  | "cancelled";

export async function updateOrderFulfillmentStatus(
  orderId: string,
  newStatus: FulfillmentStatus,
) {
  /*
   * Regular client:
   * Used to identify the currently logged-in user.
   */
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      success: false,
      error: "You must be logged in.",
    };
  }

  /*
   * Verify that the logged-in user is an admin.
   */
  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

  if (
    profileError ||
    !profile ||
    profile.role !== "admin"
  ) {
    return {
      success: false,
      error: "You do not have permission to update orders.",
    };
  }

  /*
   * Only allow valid fulfillment statuses.
   */
  const allowedStatuses: FulfillmentStatus[] = [
    "unfulfilled",
    "processing",
    "shipped",
    "received",
    "cancelled",
  ];

  if (!allowedStatuses.includes(newStatus)) {
    return {
      success: false,
      error: "Invalid fulfillment status.",
    };
  }

  /*
   * Admin client:
   *
   * The service-role client bypasses Supabase RLS.
   *
   * IMPORTANT:
   * We only create/use this client AFTER
   * verifying that the logged-in user is an admin.
   */
  const adminSupabase = createAdminClient();

  /*
   * Make sure the order exists and get its
   * current fulfillment status.
   */
  const { data: order, error: orderError } =
    await adminSupabase
      .from("orders")
      .select("id, fulfillment_status")
      .eq("id", orderId)
      .single();

  if (orderError || !order) {
    console.error(
      "ADMIN ORDER LOOKUP ERROR:",
      orderError,
    );

    return {
      success: false,
      error: "Order not found.",
    };
  }

  const currentStatus =
    order.fulfillment_status as FulfillmentStatus;

  /*
   * Allowed fulfillment flow:
   *
   * unfulfilled → processing → shipped → received
   *
   * Cancellation is also allowed before completion.
   */
  const validTransitions: Record<
    FulfillmentStatus,
    FulfillmentStatus[]
  > = {
    unfulfilled: [
      "processing",
      "shipped",
      "cancelled",
    ],

    processing: [
      "shipped",
      "cancelled",
    ],

    shipped: [
      "received",
    ],

    received: [],

    cancelled: [],
  };

  if (
    currentStatus !== newStatus &&
    !validTransitions[currentStatus]?.includes(
      newStatus,
    )
  ) {
    return {
      success: false,
      error: `Cannot change fulfillment status from "${currentStatus}" to "${newStatus}".`,
    };
  }

  /*
   * Update the order using the admin client.
   */
  const { error: updateError } =
    await adminSupabase
      .from("orders")
      .update({
        fulfillment_status: newStatus,
        updated_at: new Date().toISOString(),
      })
      .eq("id", orderId);

  if (updateError) {
    console.error(
      "ADMIN UPDATE ORDER FULFILLMENT ERROR:",
      updateError,
    );

    return {
      success: false,
      error:
        updateError.message ||
        "Unable to update the order.",
    };
  }

  /*
   * Refresh the admin order page and
   * main admin orders page.
   */
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/admin/orders");

  return {
    success: true,
    status: newStatus,
  };
}