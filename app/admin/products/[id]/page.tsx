import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  deleteProductImage,
  moveProductImage,
} from "./images/new/actions";
import DeleteImageButton from "./images/DeleteImageButton";
import MoveImageButton from "./images/MoveImageButton";
import Link from "next/link";

type ProductEditorProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductEditorPage({
  params,
}: ProductEditorProps) {
  const { id } = await params;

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
   * LOAD PRODUCT
   * =========================================================
   *
   * We also load the product's category through category_id.
   */
  const { data: product, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      category_id,
      category:categories (
        id,
        name,
        slug
      ),
      short_description,
      description,
      brand,
      product_type,
      base_price_paise,
      compare_at_price_paise,
      status,
      is_featured,
      tags,
      seo_title,
      seo_description,
      created_at,
      updated_at,
      product_variants (
        id,
        sku,
        size,
        color,
        variant_name,
        price_paise,
        stock_quantity,
        reserved_quantity,
        low_stock_threshold,
        weight_grams,
        is_active
      ),
      product_images (
        id,
        image_url,
        alt_text,
        sort_order
      )
    `)
    .eq("id", id)
    .single();

  if (error || !product) {
    console.error("Error loading product:", error);
    notFound();
  }

  const variants = [
    ...(product.product_variants ?? []),
  ].sort((a, b) => {
    const sizeA = a.size ?? "";
    const sizeB = b.size ?? "";

    return sizeA.localeCompare(sizeB);
  });

  const images = [
    ...(product.product_images ?? []),
  ].sort(
    (a, b) =>
      a.sort_order - b.sort_order,
  );

  const formatPrice = (
    paise: number | null,
  ) => {
    if (paise === null) {
      return "Default";
    }

    return new Intl.NumberFormat(
      "en-IN",
      {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      },
    ).format(paise / 100);
  };

  const totalStock =
    variants.reduce(
      (total, variant) =>
        total +
        variant.stock_quantity,
      0,
    );

  const activeVariants =
    variants.filter(
      (variant) =>
        variant.is_active,
    );

  /*
   * =========================================================
   * CATEGORY
   * =========================================================
   *
   * Supabase can return the relationship as an object or
   * array depending on the relationship configuration.
   *
   * Handle both safely.
   */
  const categoryData =
    product.category;

  const category = Array.isArray(
    categoryData,
  )
    ? categoryData[0]
    : categoryData;

  const statusLabel =
    product.status === "active"
      ? "Active"
      : product.status === "draft"
        ? "Draft"
        : product.status;

  const statusClass =
    product.status === "active"
      ? "border-black bg-black text-white"
      : product.status === "draft"
        ? "border-black/10 bg-black/[0.035] text-black/55"
        : "border-red-200 bg-red-50 text-red-700";

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-[#111111] selection:bg-black selection:text-white">
      <div className="mx-auto w-full max-w-[1480px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-12 xl:px-12">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <header className="border-b border-black/10 pb-8 sm:pb-10">

          <div className="flex items-center justify-between gap-4">
            <Link
              href="/admin/products"
              className="group inline-flex items-center gap-2 text-[13px] font-medium text-black/50 transition-colors duration-200 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2"
            >
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
              >
                ←
              </span>
              Products
            </Link>

            <a
              href={`/products/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="hidden text-[13px] font-medium text-black/50 transition-colors duration-200 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2 sm:inline-flex sm:items-center sm:gap-1.5"
            >
              View store
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div className="min-w-0 max-w-4xl">

              <div className="flex flex-wrap items-center gap-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-black/40">
                  Product editor
                </p>

                <span className="h-1 w-1 rounded-full bg-black/20" />

                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${statusClass}`}
                >
                  {statusLabel}
                </span>
              </div>

              <h1 className="mt-4 max-w-4xl text-[2.35rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-[4rem]">
                {product.name}
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-6 text-black/50 sm:text-[15px]">
                Manage product information, variants, inventory and
                customer-facing imagery from one place.
              </p>

            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={`/admin/products/${product.id}/edit`}
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-black/15 bg-white px-5 text-sm font-semibold text-black transition-all duration-200 hover:border-black/30 hover:bg-black/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                Edit details
              </a>

              <a
                href={`/admin/products/${product.id}/variants/new`}
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-black px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
              >
                Add variant
              </a>
            </div>

          </div>
        </header>


        {/* =====================================================
            SUMMARY
        ====================================================== */}

        <section
          aria-label="Product summary"
          className="border-b border-black/10"
        >
          <div className="grid grid-cols-2 divide-x divide-y divide-black/10 sm:grid-cols-4 sm:divide-y-0">

            <div className="py-6 pr-5 sm:py-7 sm:pr-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/38">
                Price
              </p>

              <p className="mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
                {formatPrice(
                  product.base_price_paise,
                )}
              </p>

              <p className="mt-1 text-xs text-black/35">
                Base price
              </p>
            </div>

            <div className="py-6 pl-5 sm:py-7 sm:pl-7 sm:pr-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/38">
                Variants
              </p>

              <p className="mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
                {activeVariants.length}
              </p>

              <p className="mt-1 text-xs text-black/35">
                Active options
              </p>
            </div>

            <div className="py-6 pr-5 sm:py-7 sm:pr-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/38">
                Inventory
              </p>

              <p className="mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
                {totalStock}
              </p>

              <p className="mt-1 text-xs text-black/35">
                Total units
              </p>
            </div>

            <div className="py-6 pl-5 sm:py-7 sm:pl-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/38">
                Media
              </p>

              <p className="mt-2 text-xl font-semibold tracking-[-0.025em] sm:text-2xl">
                {images.length}
              </p>

              <p className="mt-1 text-xs text-black/35">
                Product images
              </p>
            </div>

          </div>
        </section>


        {/* =====================================================
            PRODUCT INFORMATION
        ====================================================== */}

        <section className="mt-10 overflow-hidden rounded-[20px] border border-black/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-12">

          <div className="flex flex-col justify-between gap-5 border-b border-black/8 px-5 py-6 sm:flex-row sm:items-center sm:px-8 sm:py-7">

            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />
                <h2 className="text-base font-semibold tracking-[-0.01em]">
                  Product information
                </h2>
              </div>

              <p className="mt-1.5 text-sm text-black/45">
                Current catalog information and merchandising details.
              </p>
            </div>

            <a
              href={`/admin/products/${product.id}/edit`}
              className="inline-flex min-h-10 w-fit items-center justify-center rounded-full border border-black/15 px-4.5 text-sm font-semibold transition-all duration-200 hover:border-black/30 hover:bg-black/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Edit details
            </a>

          </div>

          <div className="px-5 py-7 sm:px-8 sm:py-8">

            <div className="grid gap-x-10 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Name
                </p>
                <p className="mt-2 text-sm font-medium leading-5">
                  {product.name}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Slug
                </p>
                <p className="mt-2 break-all text-sm font-medium leading-5 text-black/75">
                  /{product.slug}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Brand
                </p>
                <p className="mt-2 text-sm font-medium leading-5">
                  {product.brand || "—"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Product type
                </p>
                <p className="mt-2 text-sm font-medium capitalize leading-5">
                  {product.product_type}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Category
                </p>
                <p className="mt-2 text-sm font-medium leading-5">
                  {category?.name || "No category"}
                </p>
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Featured
                </p>

                <div className="mt-2 flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      product.is_featured
                        ? "bg-black"
                        : "bg-black/20"
                    }`}
                  />
                  <p className="text-sm font-medium">
                    {product.is_featured ? "Yes" : "No"}
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 lg:col-span-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Tags
                </p>

                {product.tags?.length ? (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                   {product.tags.map((tag: string) => (
  <span
    key={tag}
    className="rounded-full border border-black/10 bg-[#f7f7f4] px-3 py-1.5 text-xs font-medium text-black/65"
  >
    {tag}
  </span>
))}
                  </div>
                ) : (
                  <p className="mt-2 text-sm font-medium text-black/45">
                    No tags
                  </p>
                )}
              </div>

            </div>

            {product.short_description && (
              <div className="mt-8 border-t border-black/8 pt-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                  Short description
                </p>

                <p className="mt-2.5 max-w-4xl text-sm leading-6 text-black/60">
                  {product.short_description}
                </p>
              </div>
            )}

          </div>
        </section>


        {/* =====================================================
            VARIANTS
        ====================================================== */}

        <section className="mt-6 overflow-hidden rounded-[20px] border border-black/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-7">

          <div className="flex flex-col justify-between gap-5 border-b border-black/8 px-5 py-6 sm:flex-row sm:items-center sm:px-8 sm:py-7">

            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />
                <h2 className="text-base font-semibold tracking-[-0.01em]">
                  Variants &amp; stock
                </h2>
              </div>

              <p className="mt-1.5 text-sm text-black/45">
                Sizes, SKUs, pricing and inventory availability.
              </p>
            </div>

            <a
              href={`/admin/products/${product.id}/variants/new`}
              className="inline-flex min-h-10 w-fit items-center justify-center rounded-full bg-black px-5 text-sm font-semibold text-white transition-all duration-200 hover:bg-black/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Add variant
            </a>

          </div>

          {variants.length === 0 ? (
            <div className="px-5 py-16 sm:px-8 sm:py-20">
              <div className="mx-auto max-w-md text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-[#f7f7f4]">
                  <span className="text-sm font-semibold">+</span>
                </div>

                <p className="mt-5 text-sm font-semibold">
                  No variants yet
                </p>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-black/40">
                  Add sizes such as S, M, L and XL to make this product
                  purchasable.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px] text-left">

                <thead>
                  <tr className="border-b border-black/8 bg-[#fafaf8]">
                    <th className="px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/38">
                      Variant
                    </th>

                    <th className="px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/38">
                      SKU
                    </th>

                    <th className="px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/38">
                      Price
                    </th>

                    <th className="px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/38">
                      Available
                    </th>

                    <th className="px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/38">
                      Reserved
                    </th>

                    <th className="px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-black/38">
                      Status
                    </th>

                    <th className="px-6 py-3.5 text-right text-[10px] font-semibold uppercase tracking-[0.16em] text-black/38">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {variants.map(
                    (variant) => {
                      const availableStock =
                        Math.max(
                          0,
                          variant.stock_quantity -
                            variant.reserved_quantity,
                        );

                      return (
                        <tr
                          key={variant.id}
                          className="group border-b border-black/6 last:border-0 transition-colors duration-150 hover:bg-[#fafaf8] motion-reduce:transition-none"
                        >

                          <td className="px-6 py-5 align-middle">
                            <p className="text-sm font-semibold">
                              {variant.variant_name ||
                                variant.size ||
                                variant.color ||
                                "Variant"}
                            </p>

                            {(variant.size ||
                              variant.color) && (
                              <p className="mt-1 text-xs text-black/40">
                                {[
                                  variant.size,
                                  variant.color,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </p>
                            )}
                          </td>

                          <td className="px-6 py-5 align-middle text-sm text-black/55">
                            <span className="font-mono text-[12px]">
                              {variant.sku}
                            </span>
                          </td>

                          <td className="px-6 py-5 align-middle text-sm font-semibold">
                            {formatPrice(
                              variant.price_paise,
                            )}
                          </td>

                          <td className="px-6 py-5 align-middle">
                            <p className="text-sm font-semibold">
                              {availableStock}
                            </p>

                            {availableStock <=
                              variant.low_stock_threshold &&
                              availableStock > 0 && (
                                <p className="mt-1 text-[11px] font-medium text-amber-700">
                                  Low stock
                                </p>
                              )}

                            {availableStock === 0 && (
                              <p className="mt-1 text-[11px] font-medium text-red-600">
                                Sold out
                              </p>
                            )}
                          </td>

                          <td className="px-6 py-5 align-middle text-sm text-black/45">
                            {variant.reserved_quantity}
                          </td>

                          <td className="px-6 py-5 align-middle">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.1em] ${
                                variant.is_active
                                  ? "border-black/10 bg-black text-white"
                                  : "border-black/8 bg-black/[0.035] text-black/40"
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  variant.is_active
                                    ? "bg-white"
                                    : "bg-black/25"
                                }`}
                              />
                              {variant.is_active
                                ? "Active"
                                : "Inactive"}
                            </span>
                          </td>

                          <td className="px-6 py-5 text-right align-middle">
                            <a
                              href={`/admin/products/${product.id}/variants/${variant.id}/edit`}
                              className="inline-flex min-h-9 items-center justify-center rounded-full border border-transparent px-3 text-xs font-semibold text-black/60 underline decoration-black/20 underline-offset-4 transition-all duration-200 hover:border-black/10 hover:bg-white hover:text-black hover:no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2"
                            >
                              Edit
                            </a>
                          </td>

                        </tr>
                      );
                    },
                  )}
                </tbody>

              </table>
            </div>
          )}
        </section>


        {/* =====================================================
            IMAGES
        ====================================================== */}

        <section className="mt-6 overflow-hidden rounded-[20px] border border-black/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-7">

          <div className="flex flex-col justify-between gap-5 border-b border-black/8 px-5 py-6 sm:flex-row sm:items-center sm:px-8 sm:py-7">

            <div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-black" />
                <h2 className="text-base font-semibold tracking-[-0.01em]">
                  Product images
                </h2>
              </div>

              <p className="mt-1.5 text-sm text-black/45">
                Manage the imagery customers see on the product page.
              </p>
            </div>

            <a
              href={`/admin/products/${product.id}/images/new`}
              className="inline-flex min-h-10 w-fit items-center justify-center rounded-full border border-black/15 px-5 text-sm font-semibold transition-all duration-200 hover:border-black/30 hover:bg-black/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100"
            >
              Add image
            </a>

          </div>

          {images.length === 0 ? (
            <div className="px-5 py-10 sm:px-8 sm:py-12">
              <div className="rounded-2xl border border-dashed border-black/12 bg-[#fafaf8] px-6 py-14 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white">
                  <span className="text-sm">+</span>
                </div>

                <p className="mt-5 text-sm font-semibold">
                  No product images
                </p>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-black/40">
                  Add high-quality imagery to make the product ready for
                  customers.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-px bg-black/8 sm:grid-cols-2 lg:grid-cols-4">

              {images.map(
                (image) => (
                  <div
                    key={image.id}
                    className="group bg-white"
                  >

                    {/* Image preview */}

                    <div className="relative aspect-[4/5] overflow-hidden bg-[#eeeeeb]">

                      <img
                        src={image.image_url}
                        alt={
                          image.alt_text ||
                          product.name
                        }
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                      />

                      {image.sort_order === 0 && (
                        <div className="absolute left-3 top-3">
                          <span className="inline-flex items-center rounded-full bg-white/95 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-black shadow-sm backdrop-blur-sm">
                            Primary
                          </span>
                        </div>
                      )}

                    </div>


                    {/* Image information */}

                    <div className="p-4 sm:p-5">

                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-black/35">
                          Position {image.sort_order + 1}
                        </p>
                      </div>

                      <p className="mt-2 truncate text-sm font-semibold">
                        {image.alt_text || "Product image"}
                      </p>

                      {/* Move buttons */}

                      <div className="mt-4 flex items-center gap-2">
                        <MoveImageButton
                          direction="left"
                          disabled={
                            image.sort_order === 0
                          }
                          action={moveProductImage.bind(
                            null,
                            product.id,
                            image.id,
                            "left",
                          )}
                        />

                        <MoveImageButton
                          direction="right"
                          disabled={
                            image.sort_order ===
                            images.length - 1
                          }
                          action={moveProductImage.bind(
                            null,
                            product.id,
                            image.id,
                            "right",
                          )}
                        />
                      </div>

                      {/* Edit / Delete */}

                      <div className="mt-4 flex items-center justify-between border-t border-black/8 pt-4">

                        <Link
                          href={`/admin/products/${product.id}/images/${image.id}/edit`}
                          className="text-xs font-semibold text-black/65 underline decoration-black/20 underline-offset-4 transition-colors duration-200 hover:text-black hover:decoration-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2"
                        >
                          Edit image
                        </Link>

                        <DeleteImageButton
                          action={deleteProductImage.bind(
                            null,
                            product.id,
                            image.id,
                          )}
                        />

                      </div>

                    </div>
                  </div>
                ),
              )}

            </div>
          )}
        </section>


        {/* =====================================================
            SEO
        ====================================================== */}

        <section className="mt-6 overflow-hidden rounded-[20px] border border-black/10 bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03)] sm:mt-7">

          <div className="border-b border-black/8 px-5 py-6 sm:px-8 sm:py-7">
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-black" />
              <h2 className="text-base font-semibold tracking-[-0.01em]">
                SEO
              </h2>
            </div>

            <p className="mt-1.5 text-sm text-black/45">
              Search-facing metadata configured for this product.
            </p>
          </div>

          <div className="grid gap-0 divide-y divide-black/8 sm:grid-cols-2 sm:divide-x sm:divide-y-0">

            <div className="px-5 py-6 sm:px-8 sm:py-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                SEO title
              </p>

              <p className="mt-3 text-sm leading-6">
                {product.seo_title || (
                  <span className="text-black/35">
                    Not configured
                  </span>
                )}
              </p>
            </div>

            <div className="px-5 py-6 sm:px-8 sm:py-7">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-black/35">
                SEO description
              </p>

              <p className="mt-3 text-sm leading-6 text-black/60">
                {product.seo_description || (
                  <span className="text-black/35">
                    Not configured
                  </span>
                )}
              </p>
            </div>

          </div>
        </section>


        {/* =====================================================
            FOOTER
        ====================================================== */}

        <footer className="mt-8 border-t border-black/10 py-8 sm:mt-10">

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/30">
                Coastal Kits
              </p>

              <p className="mt-1 text-xs text-black/40">
                Product administration workspace
              </p>
            </div>

            <a
              href={`/products/${product.slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-black/55 underline decoration-black/20 underline-offset-4 transition-colors duration-200 hover:text-black hover:decoration-black/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 focus-visible:ring-offset-2"
            >
              View product on store
              <span aria-hidden="true">↗</span>
            </a>

          </div>

        </footer>

      </div>
    </main>
  );
}