"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateProduct(
  productId: string,
  formData: FormData,
) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/account/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "admin") {
    redirect("/");
  }

  /*
   * =========================================================
   * FORM DATA
   * =========================================================
   */

  const name = String(
    formData.get("name") ?? "",
  ).trim();

  const slug = String(
    formData.get("slug") ?? "",
  )
    .trim()
    .toLowerCase();

  const categoryId = String(
    formData.get("categoryId") ?? "",
  ).trim();

  const shortDescription = String(
    formData.get("shortDescription") ?? "",
  ).trim();

  const description = String(
    formData.get("description") ?? "",
  ).trim();

  const brand = String(
    formData.get("brand") ?? "",
  ).trim();

  const productType = String(
    formData.get("productType") ?? "",
  ).trim();

  const basePrice = Number(
    formData.get("basePrice") ?? 0,
  );

  const compareAtPriceRaw = String(
    formData.get("compareAtPrice") ?? "",
  ).trim();

  const compareAtPrice = compareAtPriceRaw
    ? Number(compareAtPriceRaw)
    : null;

  const status = String(
    formData.get("status") ?? "draft",
  );

  const isFeatured =
    formData.get("isFeatured") === "on";

  const tagsRaw = String(
    formData.get("tags") ?? "",
  ).trim();

  const tags = tagsRaw
    ? tagsRaw
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    : [];

  const seoTitle = String(
    formData.get("seoTitle") ?? "",
  ).trim();

  const seoDescription = String(
    formData.get("seoDescription") ?? "",
  ).trim();


  /*
   * =========================================================
   * VALIDATION
   * =========================================================
   */

  if (!name) {
    throw new Error("Product name is required.");
  }

  if (!slug) {
    throw new Error("Product slug is required.");
  }

  if (!categoryId) {
    throw new Error("Product category is required.");
  }

  if (!productType) {
    throw new Error("Product type is required.");
  }

  if (!Number.isFinite(basePrice) || basePrice < 0) {
    throw new Error("Invalid base price.");
  }

  if (
    compareAtPrice !== null &&
    (!Number.isFinite(compareAtPrice) ||
      compareAtPrice < 0)
  ) {
    throw new Error("Invalid compare-at price.");
  }

  const allowedStatuses = [
    "draft",
    "active",
    "archived",
  ];

  if (!allowedStatuses.includes(status)) {
    throw new Error("Invalid product status.");
  }


  /*
   * =========================================================
   * VERIFY CATEGORY EXISTS
   * =========================================================
   */

  const { data: category, error: categoryError } =
    await supabase
      .from("categories")
      .select("id")
      .eq("id", categoryId)
      .maybeSingle();

  if (categoryError) {
    throw new Error(
      `Could not verify category: ${categoryError.message}`,
    );
  }

  if (!category) {
    throw new Error(
      "Selected category does not exist.",
    );
  }


  /*
   * =========================================================
   * PRICES
   *
   * Admin enters rupees.
   * Database stores paise.
   * =========================================================
   */

  const basePricePaise = Math.round(
    basePrice * 100,
  );

  const compareAtPricePaise =
    compareAtPrice === null
      ? null
      : Math.round(compareAtPrice * 100);


  /*
   * =========================================================
   * CHECK SLUG
   * =========================================================
   */

  const { data: existingProduct } =
    await supabase
      .from("products")
      .select("id")
      .eq("slug", slug)
      .neq("id", productId)
      .maybeSingle();

  if (existingProduct) {
    throw new Error(
      "Another product already uses this slug.",
    );
  }


  /*
   * =========================================================
   * UPDATE PRODUCT
   * =========================================================
   */

  const { error } = await supabase
    .from("products")
    .update({
      name,
      slug,

      // Category
      category_id: categoryId,

      short_description:
        shortDescription || null,

      description:
        description || null,

      brand:
        brand || null,

      product_type:
        productType,

      base_price_paise:
        basePricePaise,

      compare_at_price_paise:
        compareAtPricePaise,

      status,

      is_featured:
        isFeatured,

      tags,

      seo_title:
        seoTitle || null,

      seo_description:
        seoDescription || null,

      updated_at:
        new Date().toISOString(),
    })
    .eq("id", productId);

  if (error) {
    throw new Error(
      `Could not update product: ${error.message}`,
    );
  }


  /*
   * =========================================================
   * DONE
   * =========================================================
   */

  redirect(
    `/admin/products/${productId}`,
  );
}