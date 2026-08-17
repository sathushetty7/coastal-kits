import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function NewProductPage() {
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
   * LOAD CATEGORIES
   * =========================================================
   */

  const {
    data: categories,
    error: categoriesError,
  } = await supabase
    .from("categories")
    .select(
      `
        id,
        name,
        slug,
        is_active,
        sort_order
      `,
    )
    .eq("is_active", true)
    .order("sort_order", {
      ascending: true,
    });

  if (categoriesError) {
    console.error("Error loading categories:", categoriesError);
  }

  const categoryList = categories ?? [];

  /*
   * =========================================================
   * CREATE PRODUCT
   * =========================================================
   */

  async function createProduct(formData: FormData) {
    "use server";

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

    const name = String(formData.get("name") ?? "").trim();

    const slug = String(formData.get("slug") ?? "").trim();

    const shortDescription = String(
      formData.get("shortDescription") ?? "",
    ).trim();

    const description = String(
      formData.get("description") ?? "",
    ).trim();

    const brand = String(formData.get("brand") ?? "").trim();

    const productType = String(
      formData.get("productType") ?? "jersey",
    ).trim();

    const categoryId = String(
      formData.get("categoryId") ?? "",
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
    );

    const tags = tagsRaw
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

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

    if (!name || !slug) {
      throw new Error(
        "Product name and slug are required.",
      );
    }

    if (!categoryId) {
      throw new Error(
        "Please select a product category.",
      );
    }

    if (
      !Number.isFinite(basePrice) ||
      basePrice < 0
    ) {
      throw new Error("Invalid base price.");
    }

    if (
      compareAtPrice !== null &&
      (!Number.isFinite(compareAtPrice) ||
        compareAtPrice < 0)
    ) {
      throw new Error(
        "Invalid compare-at price.",
      );
    }

    if (
      ![
        "draft",
        "active",
        "archived",
      ].includes(status)
    ) {
      throw new Error(
        "Invalid product status.",
      );
    }

    /*
     * =========================================================
     * VERIFY CATEGORY
     * =========================================================
     */

    const {
      data: category,
      error: categoryError,
    } = await supabase
      .from("categories")
      .select("id")
      .eq("id", categoryId)
      .eq("is_active", true)
      .maybeSingle();

    if (categoryError) {
      throw new Error(
        "Unable to verify product category.",
      );
    }

    if (!category) {
      throw new Error(
        "Selected product category is invalid.",
      );
    }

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
        .maybeSingle();

    if (existingProduct) {
      throw new Error(
        "A product with this slug already exists.",
      );
    }

    /*
     * =========================================================
     * CREATE PRODUCT
     * =========================================================
     */

    const { error } = await supabase
      .from("products")
      .insert({
        name,
        slug,
        short_description:
          shortDescription || null,
        description:
          description || null,
        brand:
          brand || "Coastal Kits",
        product_type:
          productType || "jersey",
        category_id:
          categoryId,
        base_price_paise:
          Math.round(basePrice * 100),
        compare_at_price_paise:
          compareAtPrice !== null
            ? Math.round(compareAtPrice * 100)
            : null,
        status,
        is_featured:
          isFeatured,
        tags,
        seo_title:
          seoTitle || null,
        seo_description:
          seoDescription || null,
      });

    if (error) {
      throw new Error(error.message);
    }

    redirect("/admin/products");
  }

  /*
   * =========================================================
   * SHARED FIELD STYLES
   * =========================================================
   */

  const fieldClass = `
    h-[52px]
    w-full
    rounded-xl
    border
    border-black/[0.13]
    bg-white
    px-4
    text-sm
    text-black
    outline-none
    transition-all
    duration-200
    placeholder:text-black/25
    hover:border-black/20
    focus:border-black
    focus:bg-white
    focus:ring-4
    focus:ring-black/[0.045]

    [.ocean-mode_&]:border-white/10
    [.ocean-mode_&]:bg-[#041f26]/65
    [.ocean-mode_&]:text-white
    [.ocean-mode_&]:placeholder:text-white/25
    [.ocean-mode_&]:hover:border-cyan-300/25
    [.ocean-mode_&]:focus:border-cyan-300/55
    [.ocean-mode_&]:focus:bg-[#06242c]/80
    [.ocean-mode_&]:focus:ring-cyan-300/10
  `;

  const textareaClass = `
    w-full
    resize-y
    rounded-xl
    border
    border-black/[0.13]
    bg-white
    px-4
    py-4
    text-sm
    leading-6
    text-black
    outline-none
    transition-all
    duration-200
    placeholder:text-black/25
    hover:border-black/20
    focus:border-black
    focus:bg-white
    focus:ring-4
    focus:ring-black/[0.045]

    [.ocean-mode_&]:border-white/10
    [.ocean-mode_&]:bg-[#041f26]/65
    [.ocean-mode_&]:text-white
    [.ocean-mode_&]:placeholder:text-white/25
    [.ocean-mode_&]:hover:border-cyan-300/25
    [.ocean-mode_&]:focus:border-cyan-300/55
    [.ocean-mode_&]:focus:bg-[#06242c]/80
    [.ocean-mode_&]:focus:ring-cyan-300/10
  `;

  const sectionClass = `
    overflow-hidden
    rounded-[22px]
    border
    border-black/[0.07]
    bg-white
    shadow-[0_8px_30px_rgba(0,0,0,0.025)]

    [.ocean-mode_&]:border-white/[0.09]
    [.ocean-mode_&]:bg-[#082a32]/72
    [.ocean-mode_&]:shadow-[0_16px_45px_rgba(0,0,0,0.20)]
    [.ocean-mode_&]:backdrop-blur-md
  `;

  const sectionHeaderClass = `
    border-b
    border-black/[0.07]
    bg-transparent
    px-6
    py-6
    sm:px-8
    sm:py-7

    [.ocean-mode_&]:border-white/[0.08]
    [.ocean-mode_&]:bg-transparent
  `;

  return (
    <main
      className="
        min-h-screen
        bg-[#f5f5f2]
        text-[#111111]
        selection:bg-black
        selection:text-white

        [.ocean-mode_&]:bg-transparent
        [.ocean-mode_&]:text-white
        [.ocean-mode_&]:selection:bg-cyan-400
        [.ocean-mode_&]:selection:text-[#03232a]
      "
    >
      <div
        className="
          mx-auto
          w-full
          max-w-[1180px]
          px-5
          py-8
          sm:px-8
          sm:py-10
          lg:px-10
          lg:py-14

          bg-transparent
          !bg-transparent
          !bg-none
          !shadow-none
        "
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <header
          className="
            relative
            w-full
            overflow-visible
            border-b
            border-black/10
            bg-transparent
            pb-9

            !bg-transparent
            !bg-none
            !shadow-none
            !backdrop-blur-none

            before:!bg-transparent
            after:!bg-transparent
            before:!bg-none
            after:!bg-none
            before:!shadow-none
            after:!shadow-none

            [.ocean-mode_&]:border-white/10
            [.ocean-mode_&]:!bg-transparent
            [.ocean-mode_&]:!bg-none
            [.ocean-mode_&]:!shadow-none
            [.ocean-mode_&]:!backdrop-blur-none
          "
        >
          <div
            className="
              pointer-events-none
              absolute
              right-0
              top-0
              hidden
              h-28
              w-28
              rounded-full
              border
              border-black/[0.04]
              bg-transparent

              lg:block

              [.ocean-mode_&]:border-cyan-300/[0.08]
              [.ocean-mode_&]:bg-transparent
            "
          />

          <div className="relative bg-transparent [.ocean-mode_&]:bg-transparent">
            <Link
              href="/admin/products"
              className="
                group
                inline-flex
                items-center
                gap-2
                bg-transparent
                text-[13px]
                font-medium
                text-black/45
                transition-colors
                duration-200
                hover:text-black

                [.ocean-mode_&]:bg-transparent
                [.ocean-mode_&]:text-white/45
                [.ocean-mode_&]:hover:text-cyan-300
              "
            >
              <span
                className="
                  text-base
                  transition-transform
                  duration-200
                  group-hover:-translate-x-0.5
                "
              >
                ←
              </span>

              <span>Products</span>
            </Link>

            <div
              className="
                mt-10
                max-w-3xl
                bg-transparent

                [.ocean-mode_&]:bg-transparent
              "
            >
              <div
                className="
                  flex
                  items-center
                  gap-3
                  bg-transparent

                  [.ocean-mode_&]:bg-transparent
                "
              >
                <span
                  className="
                    h-px
                    w-7
                    bg-black/25

                    [.ocean-mode_&]:bg-cyan-300/45
                  "
                />

                <p
                  className="
                    bg-transparent
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.24em]
                    text-black/40

                    [.ocean-mode_&]:bg-transparent
                    [.ocean-mode_&]:text-cyan-300/65
                  "
                >
                  Catalog management
                </p>
              </div>

              <h1
                className="
                  mt-4
                  bg-transparent
                  bg-none
                  text-[clamp(2.5rem,6vw,4.75rem)]
                  font-semibold
                  leading-[0.94]
                  tracking-[-0.055em]
                  text-black

                  !bg-transparent
                  !bg-none
                  !shadow-none
                  !backdrop-blur-none

                  before:!bg-transparent
                  after:!bg-transparent
                  before:!bg-none
                  after:!bg-none

                  [.ocean-mode_&]:!bg-transparent
                  [.ocean-mode_&]:!bg-none
                  [.ocean-mode_&]:!shadow-none
                  [.ocean-mode_&]:!backdrop-blur-none
                  [.ocean-mode_&]:text-white
                "
              >
                Add product
              </h1>

              <p
                className="
                  mt-5
                  max-w-xl
                  bg-transparent
                  text-sm
                  leading-6
                  text-black/48

                  sm:text-[15px]

                  [.ocean-mode_&]:bg-transparent
                  [.ocean-mode_&]:text-white/55
                "
              >
                Build a complete product listing for the
                Coastal Kits catalog. Add the essentials
                first, then refine pricing, merchandising
                and search visibility.
              </p>
            </div>
          </div>
        </header>

        {/* =====================================================
            FORM
        ====================================================== */}

        <form
          action={createProduct}
          className="
            mt-9
            space-y-5
            bg-transparent

            sm:mt-10

            [.ocean-mode_&]:bg-transparent
          "
        >
          {/* ===================================================
              BASIC INFORMATION
          ==================================================== */}

          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35 [.ocean-mode_&]:text-cyan-300/55">
                    01
                  </p>

                  <h2 className="mt-2 text-xl font-semibold tracking-tight">
                    Basic information
                  </h2>

                  <p className="mt-1.5 max-w-lg text-sm leading-5 text-black/45 [.ocean-mode_&]:text-white/45">
                    Define the core information customers
                    will see when discovering this product.
                  </p>
                </div>

                <span className="hidden text-[11px] font-medium uppercase tracking-[0.16em] text-black/25 sm:block [.ocean-mode_&]:text-white/25">
                  Product identity
                </span>
              </div>
            </div>

            <div className="space-y-6 px-6 py-7 sm:px-8 sm:py-8">
              {/* Product name */}

              <div>
                <label
                  htmlFor="name"
                  className="mb-2.5 block text-[13px] font-semibold"
                >
                  Product name
                  <span className="ml-1 text-black/35 [.ocean-mode_&]:text-white/25">
                    *
                  </span>
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  placeholder="Example: Coastal Classic Jersey"
                  className={fieldClass}
                />
              </div>

              {/* Slug */}

              <div>
                <label
                  htmlFor="slug"
                  className="mb-2.5 block text-[13px] font-semibold"
                >
                  URL slug
                  <span className="ml-1 text-black/35 [.ocean-mode_&]:text-white/25">
                    *
                  </span>
                </label>

                <div
                  className="
                    relative
                    overflow-hidden
                    rounded-xl
                    border
                    border-black/[0.13]
                    bg-white
                    transition-all
                    duration-200
                    hover:border-black/20
                    focus-within:border-black
                    focus-within:ring-4
                    focus-within:ring-black/[0.045]

                    [.ocean-mode_&]:border-white/10
                    [.ocean-mode_&]:bg-[#041f26]/65
                    [.ocean-mode_&]:hover:border-cyan-300/25
                    [.ocean-mode_&]:focus-within:border-cyan-300/55
                    [.ocean-mode_&]:focus-within:ring-cyan-300/10
                  "
                >
                  <span
                    className="
                      pointer-events-none
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-sm
                      text-black/30

                      [.ocean-mode_&]:text-white/30
                    "
                  >
                    /
                  </span>

                  <input
                    id="slug"
                    name="slug"
                    type="text"
                    required
                    placeholder="coastal-classic-jersey"
                    className="
                      h-[52px]
                      w-full
                      bg-transparent
                      pl-8
                      pr-4
                      text-sm
                      text-black
                      outline-none
                      placeholder:text-black/25

                      [.ocean-mode_&]:text-white
                      [.ocean-mode_&]:placeholder:text-white/25
                    "
                  />
                </div>

                <p className="mt-2.5 text-xs leading-5 text-black/35 [.ocean-mode_&]:text-white/35">
                  Use lowercase letters, numbers and hyphens.
                  This becomes the public product URL.
                </p>
              </div>

              {/* Short description */}

              <div>
                <label
                  htmlFor="shortDescription"
                  className="mb-2.5 block text-[13px] font-semibold"
                >
                  Short description
                </label>

                <input
                  id="shortDescription"
                  name="shortDescription"
                  type="text"
                  placeholder="A concise description shown near the product price."
                  className={fieldClass}
                />
              </div>

              {/* Description */}

              <div>
                <label
                  htmlFor="description"
                  className="mb-2.5 block text-[13px] font-semibold"
                >
                  Description
                </label>

                <textarea
                  id="description"
                  name="description"
                  rows={7}
                  placeholder="Tell customers about the fit, fabric, design and details..."
                  className={textareaClass}
                />

                <p className="mt-2.5 text-xs text-black/30 [.ocean-mode_&]:text-white/30">
                  Keep the description useful, specific and
                  customer-focused.
                </p>
              </div>
            </div>
          </section>

          {/* ===================================================
              CATEGORY + PRICING
          ==================================================== */}

          <div className="grid gap-5 bg-transparent lg:grid-cols-[1.08fr_0.92fr] [.ocean-mode_&]:bg-transparent">
            {/* CATEGORY */}

            <section className={sectionClass}>
              <div className={sectionHeaderClass}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35 [.ocean-mode_&]:text-cyan-300/55">
                  02
                </p>

                <h2 className="mt-2 text-xl font-semibold tracking-tight">
                  Product category
                </h2>

                <p className="mt-1.5 text-sm leading-5 text-black/45 [.ocean-mode_&]:text-white/45">
                  Choose the collection this product belongs
                  to.
                </p>
              </div>

              <div className="px-6 py-7 sm:px-8 sm:py-8">
                <label
                  htmlFor="categoryId"
                  className="mb-2.5 block text-[13px] font-semibold"
                >
                  Category
                  <span className="ml-1 text-black/35 [.ocean-mode_&]:text-white/25">
                    *
                  </span>
                </label>

                <select
                  id="categoryId"
                  name="categoryId"
                  required
                  defaultValue=""
                  className={fieldClass}
                >
                  <option value="" disabled>
                    Select a category
                  </option>

                  {categoryList.map((category) => (
                    <option
                      key={category.id}
                      value={category.id}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                {categoryList.length === 0 && (
                  <div
                    className="
                      mt-4
                      rounded-xl
                      border
                      border-red-200/80
                      bg-red-50/70
                      p-4

                      [.ocean-mode_&]:border-red-400/20
                      [.ocean-mode_&]:bg-red-950/30
                    "
                  >
                    <p className="text-[13px] font-semibold text-red-800 [.ocean-mode_&]:text-red-300">
                      No active categories available
                    </p>

                    <p className="mt-1.5 text-xs leading-5 text-red-700/70 [.ocean-mode_&]:text-red-300/70">
                      Create a category before adding this
                      product to the catalog.
                    </p>
                  </div>
                )}

                <div className="mt-7 border-t border-black/[0.06] pt-5 [.ocean-mode_&]:border-white/[0.08]">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-black/30 [.ocean-mode_&]:text-cyan-300/50">
                    Why this matters
                  </p>

                  <p className="mt-2 text-xs leading-5 text-black/40 [.ocean-mode_&]:text-white/40">
                    Category placement helps organize your
                    catalog and determines where customers
                    discover this product.
                  </p>
                </div>
              </div>
            </section>

            {/* PRICING */}

            <section className={sectionClass}>
              <div className={sectionHeaderClass}>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35 [.ocean-mode_&]:text-cyan-300/55">
                  03
                </p>

                <h2 className="mt-2 text-xl font-semibold tracking-tight">
                  Pricing
                </h2>

                <p className="mt-1.5 text-sm leading-5 text-black/45 [.ocean-mode_&]:text-white/45">
                  Set the selling price and optional original
                  price.
                </p>
              </div>

              <div className="px-6 py-7 sm:px-8 sm:py-8">
                <div className="space-y-6">
                  {/* Base price */}

                  <div>
                    <label
                      htmlFor="basePrice"
                      className="mb-2.5 block text-[13px] font-semibold"
                    >
                      Base price
                      <span className="ml-1 text-black/35 [.ocean-mode_&]:text-white/25">
                        *
                      </span>
                    </label>

                    <div
                      className="
                        relative
                        overflow-hidden
                        rounded-xl
                        border
                        border-black/[0.13]
                        bg-white
                        transition-all
                        duration-200
                        hover:border-black/20
                        focus-within:border-black
                        focus-within:ring-4
                        focus-within:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/65
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus-within:border-cyan-300/55
                        [.ocean-mode_&]:focus-within:ring-cyan-300/10
                      "
                    >
                      <span
                        className="
                          pointer-events-none
                          absolute
                          left-4
                          top-1/2
                          -translate-y-1/2
                          text-sm
                          font-medium
                          text-black/35

                          [.ocean-mode_&]:text-white/35
                        "
                      >
                        ₹
                      </span>

                      <input
                        id="basePrice"
                        name="basePrice"
                        type="number"
                        min="0"
                        step="1"
                        required
                        placeholder="999"
                        className="
                          h-[52px]
                          w-full
                          bg-transparent
                          pl-9
                          pr-4
                          text-sm
                          font-medium
                          text-black
                          outline-none
                          placeholder:text-black/25

                          [.ocean-mode_&]:text-white
                          [.ocean-mode_&]:placeholder:text-white/25
                        "
                      />
                    </div>
                  </div>

                  {/* Compare price */}

                  <div>
                    <label
                      htmlFor="compareAtPrice"
                      className="mb-2.5 block text-[13px] font-semibold"
                    >
                      Compare-at price
                    </label>

                    <div
                      className="
                        relative
                        overflow-hidden
                        rounded-xl
                        border
                        border-black/[0.13]
                        bg-white
                        transition-all
                        duration-200
                        hover:border-black/20
                        focus-within:border-black
                        focus-within:ring-4
                        focus-within:ring-black/[0.045]

                        [.ocean-mode_&]:border-white/10
                        [.ocean-mode_&]:bg-[#041f26]/65
                        [.ocean-mode_&]:hover:border-cyan-300/25
                        [.ocean-mode_&]:focus-within:border-cyan-300/55
                        [.ocean-mode_&]:focus-within:ring-cyan-300/10
                      "
                    >
                      <span
                        className="
                          pointer-events-none
                          absolute
                          left-4
                          top-1/2
                          -translate-y-1/2
                          text-sm
                          font-medium
                          text-black/35

                          [.ocean-mode_&]:text-white/35
                        "
                      >
                        ₹
                      </span>

                      <input
                        id="compareAtPrice"
                        name="compareAtPrice"
                        type="number"
                        min="0"
                        step="1"
                        placeholder="1299"
                        className="
                          h-[52px]
                          w-full
                          bg-transparent
                          pl-9
                          pr-4
                          text-sm
                          text-black
                          outline-none
                          placeholder:text-black/25

                          [.ocean-mode_&]:text-white
                          [.ocean-mode_&]:placeholder:text-white/25
                        "
                      />
                    </div>
                  </div>
                </div>

                <div
                  className="
                    mt-7
                    rounded-xl
                    bg-[#f5f5f2]
                    p-4

                    [.ocean-mode_&]:border
                    [.ocean-mode_&]:border-cyan-300/10
                    [.ocean-mode_&]:bg-cyan-950/25
                  "
                >
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-black/30 [.ocean-mode_&]:text-cyan-300/55">
                    Pricing display
                  </p>

                  <p className="mt-2 text-xs leading-5 text-black/40 [.ocean-mode_&]:text-white/40">
                    Example: ₹999 selling price with a ₹1,299
                    compare-at price displays the original
                    price as crossed out.
                  </p>
                </div>
              </div>
            </section>
          </div>

          {/* ===================================================
              PRODUCT SETTINGS
          ==================================================== */}

          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35 [.ocean-mode_&]:text-cyan-300/55">
                04
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-tight">
                Product settings
              </h2>

              <p className="mt-1.5 max-w-lg text-sm leading-5 text-black/45 [.ocean-mode_&]:text-white/45">
                Configure how the product is classified and
                presented within the catalog.
              </p>
            </div>

            <div className="px-6 py-7 sm:px-8 sm:py-8">
              <div className="grid gap-6 sm:grid-cols-2">
                {/* Brand */}

                <div>
                  <label
                    htmlFor="brand"
                    className="mb-2.5 block text-[13px] font-semibold"
                  >
                    Brand
                  </label>

                  <input
                    id="brand"
                    name="brand"
                    type="text"
                    defaultValue="Coastal Kits"
                    className={fieldClass}
                  />
                </div>

                {/* Product type */}

                <div>
                  <label
                    htmlFor="productType"
                    className="mb-2.5 block text-[13px] font-semibold"
                  >
                    Product type
                  </label>

                  <input
                    id="productType"
                    name="productType"
                    type="text"
                    defaultValue="jersey"
                    placeholder="jersey, t-shirt, hoodie..."
                    className={fieldClass}
                  />
                </div>
              </div>

              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                {/* Status */}

                <div>
                  <label
                    htmlFor="status"
                    className="mb-2.5 block text-[13px] font-semibold"
                  >
                    Status
                  </label>

                  <select
                    id="status"
                    name="status"
                    defaultValue="draft"
                    className={fieldClass}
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

                  <p className="mt-2 text-xs leading-5 text-black/30 [.ocean-mode_&]:text-white/30">
                    Draft products remain unpublished until
                    you are ready.
                  </p>
                </div>

                {/* Featured */}

                <div className="flex items-start">
                  <label
                    className="
                      group
                      flex
                      w-full
                      cursor-pointer
                      items-start
                      gap-3.5
                      rounded-xl
                      border
                      border-black/[0.08]
                      bg-[#fafaf8]
                      p-4
                      transition-all
                      duration-200
                      hover:border-black/15
                      hover:bg-[#f7f7f4]

                      [.ocean-mode_&]:border-white/[0.08]
                      [.ocean-mode_&]:bg-[#041f26]/50
                      [.ocean-mode_&]:hover:border-cyan-300/20
                      [.ocean-mode_&]:hover:bg-[#062a32]/60
                    "
                  >
                    <input
                      type="checkbox"
                      name="isFeatured"
                      className="
                        mt-0.5
                        h-4
                        w-4
                        shrink-0
                        accent-black

                        [.ocean-mode_&]:accent-cyan-400
                      "
                    />

                    <span>
                      <span className="block text-[13px] font-semibold">
                        Feature this product
                      </span>

                      <span className="mt-1 block text-xs leading-5 text-black/40 [.ocean-mode_&]:text-white/40">
                        Mark this product as featured for
                        merchandising purposes.
                      </span>
                    </span>
                  </label>
                </div>
              </div>
            </div>
          </section>

          {/* ===================================================
              TAGS
          ==================================================== */}

          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35 [.ocean-mode_&]:text-cyan-300/55">
                05
              </p>

              <h2 className="mt-2 text-xl font-semibold tracking-tight">
                Tags
              </h2>

              <p className="mt-1.5 text-sm leading-5 text-black/45 [.ocean-mode_&]:text-white/45">
                Add simple keywords to help organize and
                identify the product.
              </p>
            </div>

            <div className="px-6 py-7 sm:px-8 sm:py-8">
              <label
                htmlFor="tags"
                className="mb-2.5 block text-[13px] font-semibold"
              >
                Product tags
              </label>

              <input
                id="tags"
                name="tags"
                type="text"
                placeholder="football, jersey, premium, new"
                className={fieldClass}
              />

              <p className="mt-2.5 text-xs leading-5 text-black/35 [.ocean-mode_&]:text-white/35">
                Separate multiple tags with commas.
              </p>
            </div>
          </section>

          {/* ===================================================
              SEO
          ==================================================== */}

          <section className={sectionClass}>
            <div className={sectionHeaderClass}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/35 [.ocean-mode_&]:text-cyan-300/55">
                    06
                  </p>

                  <h2 className="mt-2 text-xl font-semibold tracking-tight">
                    Search engine settings
                  </h2>

                  <p className="mt-1.5 max-w-lg text-sm leading-5 text-black/45 [.ocean-mode_&]:text-white/45">
                    Fine-tune how this product can appear in
                    search engines.
                  </p>
                </div>

                <span
                  className="
                    hidden
                    rounded-full
                    border
                    border-black/[0.08]
                    px-3
                    py-1.5
                    text-[10px]
                    font-semibold
                    uppercase
                    tracking-[0.14em]
                    text-black/30

                    sm:block

                    [.ocean-mode_&]:border-cyan-300/15
                    [.ocean-mode_&]:text-cyan-200/45
                  "
                >
                  Optional
                </span>
              </div>
            </div>

            <div className="space-y-6 px-6 py-7 sm:px-8 sm:py-8">
              {/* SEO title */}

              <div>
                <label
                  htmlFor="seoTitle"
                  className="mb-2.5 block text-[13px] font-semibold"
                >
                  SEO title
                </label>

                <input
                  id="seoTitle"
                  name="seoTitle"
                  type="text"
                  placeholder="Coastal Classic Jersey | Coastal Kits"
                  className={fieldClass}
                />
              </div>

              {/* SEO description */}

              <div>
                <label
                  htmlFor="seoDescription"
                  className="mb-2.5 block text-[13px] font-semibold"
                >
                  SEO description
                </label>

                <textarea
                  id="seoDescription"
                  name="seoDescription"
                  rows={4}
                  placeholder="Premium sports jerseys from Coastal Kits."
                  className={textareaClass}
                />

                <p className="mt-2.5 text-xs leading-5 text-black/35 [.ocean-mode_&]:text-white/35">
                  Keep this concise and descriptive so
                  customers understand the product before
                  opening the page.
                </p>
              </div>
            </div>
          </section>

          {/* ===================================================
              ACTIONS
          ==================================================== */}

          <div className="sticky bottom-4 z-20 bg-transparent pt-3 [.ocean-mode_&]:bg-transparent">
            <div
              className="
                flex
                flex-col
                gap-3
                rounded-[20px]
                border
                border-black/[0.08]
                bg-white/95
                p-3
                shadow-[0_14px_45px_rgba(0,0,0,0.10)]
                backdrop-blur-xl

                sm:flex-row
                sm:items-center
                sm:justify-between
                sm:p-3.5

                [.ocean-mode_&]:border-white/[0.10]
                [.ocean-mode_&]:bg-[#041f26]/88
                [.ocean-mode_&]:shadow-[0_18px_50px_rgba(0,0,0,0.30)]
              "
            >
              <div className="hidden pl-2 sm:block">
                <p className="text-xs font-semibold">
                  Ready to publish?
                </p>

                <p className="mt-0.5 text-[11px] text-black/35 [.ocean-mode_&]:text-white/35">
                  You can edit the product details later.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-2.5 sm:flex-row">
                <Link
                  href="/admin/products"
                  className="
                    flex
                    h-12
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-black/[0.12]
                    bg-white
                    px-6
                    text-sm
                    font-semibold
                    transition-all
                    duration-200
                    hover:border-black/25
                    hover:bg-black/[0.025]
                    focus:outline-none
                    focus:ring-4
                    focus:ring-black/[0.05]

                    sm:min-w-[120px]

                    [.ocean-mode_&]:border-white/15
                    [.ocean-mode_&]:bg-transparent
                    [.ocean-mode_&]:text-white/80
                    [.ocean-mode_&]:hover:border-cyan-300/40
                    [.ocean-mode_&]:hover:bg-cyan-300/5
                    [.ocean-mode_&]:focus:ring-cyan-300/10
                  "
                >
                  Cancel
                </Link>

                <button
                  type="submit"
                  disabled={categoryList.length === 0}
                  className="
                    group
                    flex
                    h-12
                    items-center
                    justify-center
                    gap-2
                    rounded-xl
                    bg-black
                    px-7
                    text-sm
                    font-semibold
                    text-white
                    shadow-[0_5px_18px_rgba(0,0,0,0.15)]
                    transition-all
                    duration-200
                    hover:-translate-y-0.5
                    hover:bg-black/90
                    hover:shadow-[0_8px_24px_rgba(0,0,0,0.18)]
                    focus:outline-none
                    focus:ring-4
                    focus:ring-black/10
                    active:translate-y-0
                    disabled:cursor-not-allowed
                    disabled:opacity-40
                    disabled:shadow-none
                    disabled:hover:translate-y-0

                    sm:min-w-[170px]

                    [.ocean-mode_&]:bg-cyan-400
                    [.ocean-mode_&]:text-[#03232a]
                    [.ocean-mode_&]:shadow-[0_8px_25px_rgba(34,211,238,0.18)]
                    [.ocean-mode_&]:hover:bg-cyan-300
                    [.ocean-mode_&]:hover:shadow-[0_12px_30px_rgba(34,211,238,0.25)]
                    [.ocean-mode_&]:focus:ring-cyan-300/20
                  "
                >
                  Create Product

                  <span
                    className="
                      text-base
                      transition-transform
                      duration-200
                      group-hover:translate-x-0.5
                      text-white/50

                      [.ocean-mode_&]:text-[#03232a]/50
                    "
                  >
                    →
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* ===================================================
              FOOTER NOTE
          ==================================================== */}

          <div className="bg-transparent pb-3 pt-5 text-center sm:pt-7 [.ocean-mode_&]:bg-transparent">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-black/25 [.ocean-mode_&]:text-cyan-300/35">
              Coastal Kits · Catalog
            </p>

            <p className="mt-2 text-[11px] text-black/25 [.ocean-mode_&]:text-white/25">
              Where every thread has a story.
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}