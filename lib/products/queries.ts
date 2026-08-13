import { createClient } from "@/lib/supabase/server";

export async function getFeaturedProducts() {
  const supabase = await createClient();

  /*
   * =========================================================
   * 1. GET FEATURED ACTIVE PRODUCTS
   * =========================================================
   *
   * The admin product system uses:
   *
   *     active
   *     draft
   *     archived
   *
   * Therefore the homepage must use "active",
   * not "published".
   */

  const {
    data: featuredProducts,
    error: featuredError,
  } = await supabase
    .from("products")
    .select(
      `
        id,
        name,
        slug,
        short_description,
        base_price_paise,
        compare_at_price_paise,
        is_featured,

        product_images (
          id,
          image_url,
          alt_text,
          sort_order
        ),

        product_variants (
          id,
          sku,
          size,
          color,
          variant_name,
          price_paise,
          stock_quantity,
          is_active
        )
      `,
    )
    .eq("status", "active")
    .eq("is_featured", true)
    .order("created_at", {
      ascending: false,
    })
    .limit(8);

  if (featuredError) {
    console.error(
      "FEATURED PRODUCTS QUERY ERROR:",
      featuredError,
    );
  }

  /*
   * If featured products exist,
   * return them.
   */

  if (
    !featuredError &&
    featuredProducts &&
    featuredProducts.length > 0
  ) {
    return featuredProducts;
  }

  /*
   * =========================================================
   * 2. FALLBACK
   * =========================================================
   *
   * If no products are explicitly marked as featured,
   * show the latest ACTIVE products instead.
   */

  const {
    data: latestProducts,
    error: latestError,
  } = await supabase
    .from("products")
    .select(
      `
        id,
        name,
        slug,
        short_description,
        base_price_paise,
        compare_at_price_paise,
        is_featured,

        product_images (
          id,
          image_url,
          alt_text,
          sort_order
        ),

        product_variants (
          id,
          sku,
          size,
          color,
          variant_name,
          price_paise,
          stock_quantity,
          is_active
        )
      `,
    )
    .eq("status", "active")
    .order("created_at", {
      ascending: false,
    })
    .limit(8);

  if (latestError) {
    console.error(
      "LATEST PRODUCTS QUERY ERROR:",
      latestError,
    );

    return [];
  }

  return latestProducts ?? [];
}