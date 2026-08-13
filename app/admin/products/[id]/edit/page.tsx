import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { updateProduct } from "./actions";

type EditProductPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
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
   */

  const { data: product, error } = await supabase
    .from("products")
    .select(`
      id,
      name,
      slug,
      category_id,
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
      seo_description
    `)
    .eq("id", id)
    .single();

  if (error || !product) {
    notFound();
  }

  /*
   * =========================================================
   * LOAD CATEGORIES
   * =========================================================
   */

  const {
    data: categories,
    error: categoriesError,
  } = await supabase
    .from("categories")
    .select(`
      id,
      name,
      slug
    `)
    .order("name", {
      ascending: true,
    });

  if (categoriesError) {
    console.error(
      "Error loading categories:",
      categoriesError,
    );
  }

  const categoryList = categories ?? [];

  /*
   * =========================================================
   * UPDATE ACTION
   * =========================================================
   */

  const updateAction = updateProduct.bind(
    null,
    product.id,
  );

  const basePrice =
    product.base_price_paise !== null
      ? product.base_price_paise / 100
      : "";

  const compareAtPrice =
    product.compare_at_price_paise !== null
      ? product.compare_at_price_paise / 100
      : "";

  return (
    <main className="min-h-screen bg-[#f5f5f2] text-black selection:bg-black selection:text-white">
      <div className="mx-auto max-w-[1180px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-14">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <header className="border-b border-black/10 pb-8 sm:pb-10">

          <a
            href={`/admin/products/${product.id}`}
            className="group inline-flex items-center gap-2 text-sm font-medium text-black/45 transition-colors duration-200 hover:text-black"
          >
            <span className="transition-transform duration-200 group-hover:-translate-x-1">
              ←
            </span>

            <span className="max-w-[260px] truncate">
              {product.name}
            </span>
          </a>

          <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">

            <div className="max-w-3xl">

              <div className="flex items-center gap-3">

                <span className="h-1.5 w-1.5 rounded-full bg-black" />

                <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-black/40 sm:text-xs">
                  Product Editor
                </p>

              </div>

              <h1 className="mt-4 text-[2.65rem] font-semibold leading-[0.98] tracking-[-0.045em] sm:text-5xl lg:text-[4rem]">
                Edit Product
              </h1>

              <p className="mt-5 max-w-2xl text-sm leading-6 text-black/50 sm:text-[15px]">
                Refine the product details, pricing, storefront
                visibility, tags and search information.
              </p>

            </div>

            <div className="hidden shrink-0 lg:block">

              <div className="rounded-full border border-black/10 bg-white px-4 py-2 text-xs font-medium text-black/45 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
                Editing
                <span className="mx-2 text-black/20">•</span>
                {product.name}
              </div>

            </div>

          </div>

        </header>

        {/* =====================================================
            FORM
        ====================================================== */}

        <form
          action={updateAction}
          className="mt-8 sm:mt-10"
        >

          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start">

            {/* =================================================
                MAIN EDITOR
            ================================================= */}

            <div className="space-y-6">

              {/* =================================================
                  BASIC INFORMATION
              ================================================== */}

              <section className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_35px_rgba(0,0,0,0.035)]">

                <div className="border-b border-black/[0.07] px-6 py-6 sm:px-8 sm:py-7">

                  <div className="flex items-start justify-between gap-6">

                    <div>

                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30">
                        01
                      </p>

                      <h2 className="mt-2 text-lg font-semibold tracking-tight">
                        Basic information
                      </h2>

                      <p className="mt-1.5 max-w-xl text-sm leading-5 text-black/45">
                        The core product information customers will
                        see across the storefront.
                      </p>

                    </div>

                  </div>

                </div>

                <div className="px-6 py-6 sm:px-8 sm:py-8">

                  <div className="space-y-6">

                    {/* Name */}

                    <div>

                      <label
                        htmlFor="name"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Product name <span className="text-black/30">*</span>
                      </label>

                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        defaultValue={product.name}
                        className="h-13 w-full rounded-xl border border-black/12 bg-[#fafaf8] px-4 text-sm outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                      />

                    </div>

                    {/* Slug */}

                    <div>

                      <label
                        htmlFor="slug"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Slug <span className="text-black/30">*</span>
                      </label>

                      <div className="flex overflow-hidden rounded-xl border border-black/12 bg-[#fafaf8] transition-all duration-200 hover:border-black/20 focus-within:border-black focus-within:bg-white focus-within:ring-4 focus-within:ring-black/[0.045]">

                        <span className="flex h-13 items-center border-r border-black/[0.06] px-4 text-sm font-medium text-black/30">
                          /
                        </span>

                        <input
                          id="slug"
                          name="slug"
                          type="text"
                          required
                          defaultValue={product.slug}
                          className="h-13 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                        />

                      </div>

                      <p className="mt-2 text-xs leading-5 text-black/35">
                        Used as the public product URL.
                      </p>

                    </div>

                    {/* Brand + Product type */}

                    <div className="grid gap-5 sm:grid-cols-2">

                      <div>

                        <label
                          htmlFor="brand"
                          className="mb-2.5 block text-sm font-semibold"
                        >
                          Brand
                        </label>

                        <input
                          id="brand"
                          name="brand"
                          type="text"
                          defaultValue={product.brand ?? ""}
                          placeholder="Coastal Kits"
                          className="h-13 w-full rounded-xl border border-black/12 bg-[#fafaf8] px-4 text-sm outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                        />

                      </div>

                      <div>

                        <label
                          htmlFor="productType"
                          className="mb-2.5 block text-sm font-semibold"
                        >
                          Product type <span className="text-black/30">*</span>
                        </label>

                        <input
                          id="productType"
                          name="productType"
                          type="text"
                          required
                          defaultValue={product.product_type}
                          placeholder="Jersey"
                          className="h-13 w-full rounded-xl border border-black/12 bg-[#fafaf8] px-4 text-sm outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                        />

                      </div>

                    </div>

                    {/* Category */}

                    <div>

                      <label
                        htmlFor="categoryId"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Category <span className="text-black/30">*</span>
                      </label>

                      <select
                        id="categoryId"
                        name="categoryId"
                        required
                        defaultValue={product.category_id ?? ""}
                        className="h-13 w-full appearance-none rounded-xl border border-black/12 bg-[#fafaf8] px-4 text-sm outline-none transition-all duration-200 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                      >
                        <option value="" disabled>
                          Select a category
                        </option>

                        {categoryList.map(
                          (category) => (
                            <option
                              key={category.id}
                              value={category.id}
                            >
                              {category.name}
                            </option>
                          ),
                        )}
                      </select>

                      <p className="mt-2 text-xs leading-5 text-black/35">
                        Choose the sport category this product belongs to.
                      </p>

                      {categoryList.length === 0 && (
                        <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
                          No categories are available. Please add
                          categories first.
                        </p>
                      )}

                    </div>

                    {/* Short description */}

                    <div>

                      <label
                        htmlFor="shortDescription"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Short description
                      </label>

                      <textarea
                        id="shortDescription"
                        name="shortDescription"
                        rows={3}
                        defaultValue={
                          product.short_description ?? ""
                        }
                        placeholder="A short description of the product..."
                        className="w-full resize-none rounded-xl border border-black/12 bg-[#fafaf8] p-4 text-sm leading-6 outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                      />

                    </div>

                    {/* Description */}

                    <div>

                      <div className="flex items-end justify-between gap-4">

                        <label
                          htmlFor="description"
                          className="mb-2.5 block text-sm font-semibold"
                        >
                          Full description
                        </label>

                        <span className="mb-2.5 hidden text-[10px] font-medium uppercase tracking-[0.12em] text-black/25 sm:block">
                          Product story
                        </span>

                      </div>

                      <textarea
                        id="description"
                        name="description"
                        rows={8}
                        defaultValue={
                          product.description ?? ""
                        }
                        placeholder="Describe the product in detail..."
                        className="w-full resize-y rounded-xl border border-black/12 bg-[#fafaf8] p-4 text-sm leading-6 outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                      />

                    </div>

                  </div>

                </div>

              </section>

              {/* =================================================
                  PRICING
              ================================================== */}

              <section className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_35px_rgba(0,0,0,0.035)]">

                <div className="border-b border-black/[0.07] px-6 py-6 sm:px-8 sm:py-7">

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30">
                    02
                  </p>

                  <h2 className="mt-2 text-lg font-semibold tracking-tight">
                    Pricing
                  </h2>

                  <p className="mt-1.5 text-sm leading-5 text-black/45">
                    Set the customer-facing price and optional
                    comparison price in Indian Rupees.
                  </p>

                </div>

                <div className="px-6 py-6 sm:px-8 sm:py-8">

                  <div className="grid gap-5 sm:grid-cols-2">

                    {/* Base price */}

                    <div>

                      <label
                        htmlFor="basePrice"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Base price <span className="text-black/30">*</span>
                      </label>

                      <div className="flex overflow-hidden rounded-xl border border-black/12 bg-[#fafaf8] transition-all duration-200 hover:border-black/20 focus-within:border-black focus-within:bg-white focus-within:ring-4 focus-within:ring-black/[0.045]">

                        <span className="flex h-13 items-center border-r border-black/[0.06] px-4 text-sm font-semibold text-black/35">
                          ₹
                        </span>

                        <input
                          id="basePrice"
                          name="basePrice"
                          type="number"
                          min="0"
                          step="0.01"
                          required
                          defaultValue={basePrice}
                          className="h-13 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                        />

                      </div>

                    </div>

                    {/* Compare price */}

                    <div>

                      <label
                        htmlFor="compareAtPrice"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Compare-at price
                      </label>

                      <div className="flex overflow-hidden rounded-xl border border-black/12 bg-[#fafaf8] transition-all duration-200 hover:border-black/20 focus-within:border-black focus-within:bg-white focus-within:ring-4 focus-within:ring-black/[0.045]">

                        <span className="flex h-13 items-center border-r border-black/[0.06] px-4 text-sm font-semibold text-black/35">
                          ₹
                        </span>

                        <input
                          id="compareAtPrice"
                          name="compareAtPrice"
                          type="number"
                          min="0"
                          step="0.01"
                          defaultValue={compareAtPrice}
                          className="h-13 min-w-0 flex-1 bg-transparent px-3 text-sm outline-none"
                        />

                      </div>

                      <p className="mt-2 text-xs leading-5 text-black/35">
                        Optional original price shown for comparison.
                      </p>

                    </div>

                  </div>

                  <div className="mt-6 flex items-start gap-3 rounded-xl bg-[#f7f7f4] px-4 py-3.5">

                    <span className="mt-0.5 text-xs text-black/35">
                      ₹
                    </span>

                    <p className="text-xs leading-5 text-black/40">
                      Keep pricing consistent with the storefront's
                      currency and promotional strategy.
                    </p>

                  </div>

                </div>

              </section>

              {/* =================================================
                  VISIBILITY
              ================================================== */}

              <section className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_35px_rgba(0,0,0,0.035)]">

                <div className="border-b border-black/[0.07] px-6 py-6 sm:px-8 sm:py-7">

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30">
                    03
                  </p>

                  <h2 className="mt-2 text-lg font-semibold tracking-tight">
                    Visibility
                  </h2>

                  <p className="mt-1.5 text-sm leading-5 text-black/45">
                    Control the product's availability and storefront
                    placement.
                  </p>

                </div>

                <div className="px-6 py-6 sm:px-8 sm:py-8">

                  <div className="space-y-6">

                    {/* Status */}

                    <div>

                      <label
                        htmlFor="status"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        Product status
                      </label>

                      <select
                        id="status"
                        name="status"
                        defaultValue={product.status}
                        className="h-13 w-full appearance-none rounded-xl border border-black/12 bg-[#fafaf8] px-4 text-sm outline-none transition-all duration-200 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045] sm:max-w-md"
                      >
                        <option value="draft">
                          Draft
                        </option>

                        <option value="active">
                          Active
                        </option>

                        <option value="archived">
                          Archived
                        </option>
                      </select>

                    </div>

                    {/* Featured */}

                    <label className="group flex cursor-pointer items-start gap-4 rounded-xl border border-black/[0.07] bg-[#fafaf8] p-4 transition-all duration-200 hover:border-black/15 hover:bg-white">

                      <input
                        type="checkbox"
                        name="isFeatured"
                        defaultChecked={product.is_featured}
                        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-black/20 accent-black"
                      />

                      <span className="min-w-0">

                        <span className="block text-sm font-semibold">
                          Featured product
                        </span>

                        <span className="mt-1 block max-w-lg text-xs leading-5 text-black/40">
                          Show this product in featured areas of the
                          storefront.
                        </span>

                      </span>

                    </label>

                  </div>

                </div>

              </section>

              {/* =================================================
                  TAGS
              ================================================== */}

              <section className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_35px_rgba(0,0,0,0.035)]">

                <div className="border-b border-black/[0.07] px-6 py-6 sm:px-8 sm:py-7">

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30">
                    04
                  </p>

                  <h2 className="mt-2 text-lg font-semibold tracking-tight">
                    Tags
                  </h2>

                  <p className="mt-1.5 text-sm leading-5 text-black/45">
                    Add searchable descriptors to help organize the catalog.
                  </p>

                </div>

                <div className="px-6 py-6 sm:px-8 sm:py-8">

                  <input
                    id="tags"
                    name="tags"
                    type="text"
                    defaultValue={
                      product.tags?.join(", ") ?? ""
                    }
                    placeholder="football, jersey, premium, madrid"
                    className="h-13 w-full rounded-xl border border-black/12 bg-[#fafaf8] px-4 text-sm outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                  />

                  <p className="mt-2 text-xs leading-5 text-black/35">
                    Separate multiple tags with commas.
                  </p>

                </div>

              </section>

              {/* =================================================
                  SEO
              ================================================== */}

              <section className="overflow-hidden rounded-[20px] border border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(0,0,0,0.03),0_12px_35px_rgba(0,0,0,0.035)]">

                <div className="border-b border-black/[0.07] px-6 py-6 sm:px-8 sm:py-7">

                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30">
                    05
                  </p>

                  <h2 className="mt-2 text-lg font-semibold tracking-tight">
                    SEO
                  </h2>

                  <p className="mt-1.5 max-w-xl text-sm leading-5 text-black/45">
                    Optional information used to help search engines
                    understand this product.
                  </p>

                </div>

                <div className="px-6 py-6 sm:px-8 sm:py-8">

                  <div className="space-y-6">

                    {/* SEO title */}

                    <div>

                      <label
                        htmlFor="seoTitle"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        SEO title
                      </label>

                      <input
                        id="seoTitle"
                        name="seoTitle"
                        type="text"
                        defaultValue={
                          product.seo_title ?? ""
                        }
                        placeholder="Premium Football Jersey | Coastal Kits"
                        className="h-13 w-full rounded-xl border border-black/12 bg-[#fafaf8] px-4 text-sm outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                      />

                    </div>

                    {/* SEO description */}

                    <div>

                      <label
                        htmlFor="seoDescription"
                        className="mb-2.5 block text-sm font-semibold"
                      >
                        SEO description
                      </label>

                      <textarea
                        id="seoDescription"
                        name="seoDescription"
                        rows={4}
                        defaultValue={
                          product.seo_description ?? ""
                        }
                        placeholder="Shop premium football jerseys from Coastal Kits..."
                        className="w-full resize-none rounded-xl border border-black/12 bg-[#fafaf8] p-4 text-sm leading-6 outline-none transition-all duration-200 placeholder:text-black/25 hover:border-black/20 focus:border-black focus:bg-white focus:ring-4 focus:ring-black/[0.045]"
                      />

                    </div>

                  </div>

                </div>

              </section>

            </div>

            {/* =================================================
                SIDEBAR
            ================================================== */}

            <aside className="space-y-5 lg:sticky lg:top-6">

              {/* Product snapshot */}

              <div className="rounded-[20px] border border-black/[0.07] bg-[#111] p-6 text-white shadow-[0_12px_35px_rgba(0,0,0,0.08)]">

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">
                  Current product
                </p>

                <h2 className="mt-4 text-xl font-semibold leading-tight tracking-tight">
                  {product.name}
                </h2>

                <div className="mt-6 space-y-3 border-t border-white/10 pt-5">

                  <div className="flex items-center justify-between gap-4 text-xs">

                    <span className="text-white/45">
                      Status
                    </span>

                    <span className="font-medium capitalize">
                      {product.status}
                    </span>

                  </div>

                  <div className="flex items-center justify-between gap-4 text-xs">

                    <span className="text-white/45">
                      Featured
                    </span>

                    <span className="font-medium">
                      {product.is_featured
                        ? "Yes"
                        : "No"}
                    </span>

                  </div>

                  <div className="flex items-center justify-between gap-4 text-xs">

                    <span className="text-white/45">
                      Product type
                    </span>

                    <span className="max-w-[150px] truncate text-right font-medium">
                      {product.product_type}
                    </span>

                  </div>

                </div>

              </div>

              {/* Editing guidance */}

              <div className="rounded-[20px] border border-black/[0.07] bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.03),0_10px_25px_rgba(0,0,0,0.025)]">

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30">
                  Editor note
                </p>

                <p className="mt-4 text-sm font-medium leading-6">
                  Keep the product presentation clear, concise and
                  consistent with the Coastal Kits brand.
                </p>

                <p className="mt-3 text-xs leading-5 text-black/40">
                  Changes will use the existing product update process.
                </p>

              </div>

              {/* Brand statement */}

              <div className="hidden rounded-[20px] border border-black/[0.07] bg-[#e9e9e4] p-6 lg:block">

                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30">
                  Coastal Kits
                </p>

                <p className="mt-5 text-lg font-medium leading-7 tracking-tight">
                  Where every thread has a story.
                </p>

              </div>

            </aside>

          </div>

          {/* =====================================================
              ACTIONS
          ====================================================== */}

          <div className="mt-8 border-t border-black/10 pt-6 sm:mt-10 sm:pt-8">

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">

              <a
                href={`/admin/products/${product.id}`}
                className="inline-flex h-12 items-center justify-center rounded-full border border-black/12 bg-white px-7 text-sm font-semibold transition-all duration-200 hover:border-black hover:bg-black/[0.02] focus:outline-none focus:ring-4 focus:ring-black/[0.08] sm:h-13"
              >
                Cancel
              </a>

              <button
                type="submit"
                className="group inline-flex h-12 items-center justify-center gap-3 rounded-full bg-black px-8 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_10px_24px_rgba(0,0,0,0.16)] focus:outline-none focus:ring-4 focus:ring-black/15 active:translate-y-0 sm:h-13 sm:px-10"
              >
                Save Changes

                <span className="text-white/50 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-white">
                  →
                </span>
              </button>

            </div>

          </div>

        </form>

      </div>
    </main>
  );
}