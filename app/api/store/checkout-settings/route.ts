import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const supabase = createAdminClient();

    const {
      data: storeSettings,
      error,
    } = await supabase
      .from("site_settings")
      .select("value")
      .eq("key", "store")
      .maybeSingle();

    if (error) {
      console.error(
        "CHECKOUT SETTINGS FETCH ERROR:",
        error,
      );

      return NextResponse.json(
        {
          error:
            "Unable to load checkout settings.",
        },
        { status: 500 },
      );
    }

    const settings =
      storeSettings?.value &&
      typeof storeSettings.value === "object"
        ? (storeSettings.value as Record<
            string,
            unknown
          >)
        : {};

    /*
     * Delivery fee is stored in paise.
     *
     * Example:
     * ₹49 = 4900 paise
     */
    const shippingPaise = Number(
      settings.shipping_fee_paise ?? 4900,
    );

    /*
     * GST percentage.
     *
     * Example:
     * 5% = 5
     */
    const gstRate = Number(
      settings.gst_rate ?? 5,
    );

    /*
     * Whether product prices already contain GST.
     *
     * If this setting is missing, we default to true.
     */
    const pricesIncludeGst =
      settings.prices_include_gst !== false;

    /*
     * Validate delivery fee.
     */
    if (
      !Number.isInteger(shippingPaise) ||
      shippingPaise < 0
    ) {
      return NextResponse.json(
        {
          error:
            "Store delivery fee is configured incorrectly.",
        },
        { status: 500 },
      );
    }

    /*
     * Validate GST.
     */
    if (
      !Number.isFinite(gstRate) ||
      gstRate < 0 ||
      gstRate > 100
    ) {
      return NextResponse.json(
        {
          error:
            "Store GST rate is configured incorrectly.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,

      shippingPaise,

      gstRate,

      pricesIncludeGst,
    });
  } catch (error) {
    console.error(
      "CHECKOUT SETTINGS ROUTE ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to load checkout settings.",
      },
      { status: 500 },
    );
  }
}