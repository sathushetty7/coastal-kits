import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { createClient } from "@/lib/supabase/server";

type ShopPageProps = {
  searchParams: Promise<{
    category?: string;
    sort?: string;
  }>;
};

const categories = [
  "All",
  "Football",
  "Cricket",
  "Basketball",
  "Kabaddi",
  "More Sports",
];

export default async function ShopPage({
  searchParams,
}: ShopPageProps) {
  const params = await searchParams;

  const selectedCategory = params.category || "All";
  const selectedSort = params.sort || "newest";

  const supabase = await createClient();

  /*
   * =========================================================
   * CATEGORY ID
   * =========================================================
   */

  let selectedCategoryId: string | null = null;

  if (selectedCategory !== "All") {
    const {
      data: category,
      error: categoryError,
    } = await supabase
      .from("categories")
      .select("id")
      .eq("name", selectedCategory)
      .maybeSingle();

    if (categoryError) {
      console.error(
        "Error loading category:",
        categoryError,
      );
    }

    selectedCategoryId = category?.id ?? null;
  }

  /*
   * =========================================================
   * PRODUCTS QUERY
   * =========================================================
   */

  let query = supabase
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
        created_at,
        category_id,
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
    .eq("status", "active");

  /*
   * =========================================================
   * CATEGORY FILTER
   * =========================================================
   */

  if (selectedCategory !== "All") {
    if (!selectedCategoryId) {
      return (
        <>
          <main
            data-ocean-shop-page
            className="min-h-screen bg-white text-black selection:bg-black selection:text-white"
          >
            <div className="mx-auto flex min-h-[70vh] max-w-[1440px] items-center px-5 py-16 sm:px-8 lg:px-12">
              <div
                data-ocean-shop-empty
                className="relative w-full overflow-hidden border border-black/[0.08] bg-[#f6f6f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-black/[0.045]"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-28 -left-20 h-52 w-52 rounded-full border border-black/[0.04]"
                />

                <div className="relative max-w-2xl">
                  <p
                    data-ocean-shop-muted
                    className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]"
                  >
                    Collection
                  </p>

                  <h1
                    data-ocean-shop-heading
                    className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl"
                  >
                    Category not found.
                  </h1>

                  <p
                    data-ocean-shop-copy
                    className="mt-5 max-w-lg text-sm leading-7 text-black/50 sm:text-base"
                  >
                    We couldn’t find the{" "}
                    <span
                      data-ocean-shop-copy-strong
                      className="font-medium text-black/70"
                    >
                      {selectedCategory}
                    </span>{" "}
                    category. Explore the full Coastal Kits
                    collection instead.
                  </p>

                  <Link
                    href="/shop"
                    className="group mt-8 inline-flex items-center gap-4 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  >
                    <span>View all products</span>

                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </div>
            </div>
          </main>

          <style>{`
            html.ocean-mode [data-ocean-shop-page] {
              background: #041d25 !important;
              color: #edfafd !important;
            }

            html.ocean-mode [data-ocean-shop-empty] {
              background:
                radial-gradient(
                  circle at 78% 30%,
                  rgba(45, 191, 211, 0.13),
                  transparent 38%
                ),
                #062832 !important;
              border-color: rgba(105, 208, 224, 0.13) !important;
            }

            html.ocean-mode [data-ocean-shop-heading] {
              color: #effcff !important;
            }

            html.ocean-mode [data-ocean-shop-muted] {
              color: rgba(120, 202, 216, 0.55) !important;
            }

            html.ocean-mode [data-ocean-shop-copy] {
              color: rgba(203, 232, 237, 0.62) !important;
            }

            html.ocean-mode [data-ocean-shop-copy-strong] {
              color: rgba(232, 249, 252, 0.85) !important;
            }
          `}</style>
        </>
      );
    }

    query = query.eq(
      "category_id",
      selectedCategoryId,
    );
  }

  /*
   * =========================================================
   * SORTING
   * =========================================================
   */

  if (selectedSort === "price-low") {
    query = query.order("base_price_paise", {
      ascending: true,
    });
  } else if (selectedSort === "price-high") {
    query = query.order("base_price_paise", {
      ascending: false,
    });
  } else {
    query = query.order("created_at", {
      ascending: false,
    });
  }

  /*
   * =========================================================
   * FETCH PRODUCTS
   * =========================================================
   */

  const {
    data: products,
    error,
  } = await query;

  if (error) {
    console.error(
      "Error loading shop products:",
      error,
    );
  }

  const productList = products ?? [];

  /*
   * =========================================================
   * PAGE
   * =========================================================
   */

  return (
    <>
      <main
        data-ocean-shop-page
        className="min-h-screen bg-white text-black selection:bg-black selection:text-white"
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <section
          data-ocean-shop-hero
          className="border-b border-black/[0.08]"
        >
          <div className="mx-auto max-w-[1440px] px-5 pb-14 pt-14 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12 lg:pb-24 lg:pt-24">
            <div className="flex items-center gap-3">
              <span
                data-ocean-shop-accent
                aria-hidden="true"
                className="h-px w-8 bg-black/25 sm:w-10"
              />

              <p
                data-ocean-shop-muted
                className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/45 sm:text-[10px] sm:tracking-[0.3em]"
              >
                Coastal Kits Collection
              </p>
            </div>

            <div className="mt-7 grid gap-8 lg:mt-9 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end lg:gap-16">
              <div>
                <h1
                  data-ocean-shop-heading
                  className="max-w-5xl text-[clamp(3.5rem,8vw,7.5rem)] font-semibold leading-[0.88] tracking-[-0.065em]"
                >
                  Shop the
                  <br />
                  collection.
                </h1>
              </div>

              <p
                data-ocean-shop-copy
                className="max-w-sm text-sm leading-7 text-black/45 lg:pb-2 lg:text-right lg:text-base"
              >
                Jerseys and sportswear made for every
                game, every team, and every story.
              </p>
            </div>
          </div>
        </section>

        {/* =====================================================
            FILTERS
        ====================================================== */}

        <section
          data-ocean-shop-filters
          className="sticky top-0 z-20 border-b border-black/[0.08] bg-white/95 backdrop-blur-md"
        >
          <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
            <div className="flex flex-col gap-4 py-4 sm:py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              {/* Categories */}

              <nav
                aria-label="Product categories"
                className="min-w-0"
              >
                <div className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {categories.map(
                    (category) => {
                      const active =
                        selectedCategory ===
                        category;

                      let href = "/shop";

                      if (
                        category !==
                        "All"
                      ) {
                        href =
                          selectedSort ===
                          "newest"
                            ? `/shop?category=${encodeURIComponent(
                                category,
                              )}`
                            : `/shop?category=${encodeURIComponent(
                                category,
                              )}&sort=${encodeURIComponent(
                                selectedSort,
                              )}`;
                      } else if (
                        selectedSort !==
                        "newest"
                      ) {
                        href = `/shop?sort=${encodeURIComponent(
                          selectedSort,
                        )}`;
                      }

                      return (
                        <Link
                          key={category}
                          href={href}
                          aria-current={
                            active
                              ? "page"
                              : undefined
                          }
                          data-ocean-shop-category
                          className={`whitespace-nowrap rounded-full px-4 py-2.5 text-[11px] font-semibold tracking-[-0.01em] transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                            active
                              ? "bg-black text-white shadow-sm"
                              : "border border-black/[0.09] text-black/55 hover:border-black/25 hover:bg-black/[0.025] hover:text-black"
                          }`}
                        >
                          {category}
                        </Link>
                      );
                    },
                  )}
                </div>
              </nav>

              {/* Sort */}

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <span
                  data-ocean-shop-muted
                  className="mr-1 hidden text-[9px] font-semibold uppercase tracking-[0.24em] text-black/35 sm:block"
                >
                  Sort
                </span>

                <Link
                  href={
                    selectedCategory ===
                    "All"
                      ? "/shop?sort=price-low"
                      : `/shop?category=${encodeURIComponent(
                          selectedCategory,
                        )}&sort=price-low`
                  }
                  aria-current={
                    selectedSort ===
                    "price-low"
                      ? "page"
                      : undefined
                  }
                  data-ocean-shop-sort
                  className={`rounded-full border px-4 py-2.5 text-[11px] font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                    selectedSort ===
                    "price-low"
                      ? "border-black bg-black text-white"
                      : "border-black/[0.09] text-black/60 hover:border-black/25 hover:text-black"
                  }`}
                >
                  Price ↑
                </Link>

                <Link
                  href={
                    selectedCategory ===
                    "All"
                      ? "/shop?sort=price-high"
                      : `/shop?category=${encodeURIComponent(
                          selectedCategory,
                        )}&sort=price-high`
                  }
                  aria-current={
                    selectedSort ===
                    "price-high"
                      ? "page"
                      : undefined
                  }
                  data-ocean-shop-sort
                  className={`rounded-full border px-4 py-2.5 text-[11px] font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2 ${
                    selectedSort ===
                    "price-high"
                      ? "border-black bg-black text-white"
                      : "border-black/[0.09] text-black/60 hover:border-black/25 hover:text-black"
                  }`}
                >
                  Price ↓
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================
            PRODUCT COLLECTION
        ====================================================== */}

        <section
          data-ocean-shop-products-section
          className="relative overflow-hidden"
        >
          {/* Ocean atmospheric glow */}

          <div
            data-ocean-shop-product-glow
            aria-hidden="true"
            className="pointer-events-none absolute -right-48 top-20 h-[600px] w-[600px] rounded-full bg-[#65d9ff]/[0.08] blur-[130px]"
          />

          <div className="relative mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
            <div
              data-ocean-shop-collection-header
              className="mb-8 flex items-end justify-between gap-6 border-b border-black/[0.08] pb-6 sm:mb-10 sm:pb-7"
            >
              <div>
                <p
                  data-ocean-shop-muted
                  className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]"
                >
                  {selectedCategory ===
                  "All"
                    ? "All products"
                    : selectedCategory}
                </p>

                <h2
                  data-ocean-shop-section-heading
                  className="mt-2 text-2xl font-semibold tracking-[-0.035em]"
                >
                  The collection
                </h2>
              </div>

              <p
                data-ocean-shop-count
                className="shrink-0 text-xs font-medium text-black/35"
              >
                {productList.length}{" "}
                {productList.length ===
                1
                  ? "product"
                  : "products"}
              </p>
            </div>

            {/* Products */}

            {productList.length >
            0 ? (
              <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 sm:gap-x-5 sm:gap-y-14 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-16">
                {productList.map(
                  (product) => (
                    <ProductCard
                      key={
                        product.id
                      }
                      product={
                        product
                      }
                    />
                  ),
                )}
              </div>
            ) : (
              <div
                data-ocean-shop-empty
                className="relative overflow-hidden border border-black/[0.08] bg-[#f6f6f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-black/[0.04]"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-16 h-44 w-44 rounded-full border border-black/[0.04]"
                />

                <div className="relative max-w-2xl">
                  <p
                    data-ocean-shop-muted
                    className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]"
                  >
                    {selectedCategory ===
                    "All"
                      ? "Collection"
                      : selectedCategory}
                  </p>

                  <h2
                    data-ocean-shop-heading
                    className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl lg:text-5xl"
                  >
                    The collection is
                    <br className="hidden sm:block" />
                    currently empty.
                  </h2>

                  <p
                    data-ocean-shop-copy
                    className="mt-5 max-w-lg text-sm leading-7 text-black/50 sm:text-base"
                  >
                    There are currently no
                    products available in{" "}
                    {selectedCategory ===
                    "All"
                      ? "the collection"
                      : `the ${selectedCategory} category`}
                    .
                  </p>

                  <Link
                    href="/shop"
                    className="group mt-8 inline-flex items-center gap-4 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  >
                    <span>
                      View all products
                    </span>

                    <span
                      aria-hidden="true"
                      className="transition-transform duration-200 group-hover:translate-x-0.5"
                    >
                      →
                    </span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* =========================================================
          OCEAN MODE
      ========================================================= */}

      <style>{`
        /* =====================================================
           MAIN SHOP PAGE
        ===================================================== */

        html.ocean-mode [data-ocean-shop-page] {
          background: #041d25 !important;
          color: #edfafd !important;
        }


        /* =====================================================
           SHOP HERO
        ===================================================== */

        html.ocean-mode [data-ocean-shop-hero] {
          background:
            radial-gradient(
              circle at 78% 45%,
              rgba(39, 170, 191, 0.10),
              transparent 32%
            ),
            linear-gradient(
              135deg,
              #06232c 0%,
              #062b35 55%,
              #041c24 100%
            ) !important;

          border-color: rgba(106, 208, 224, 0.12) !important;
        }


        html.ocean-mode [data-ocean-shop-heading] {
          color: #effcff !important;
        }


        html.ocean-mode [data-ocean-shop-muted] {
          color: rgba(123, 204, 218, 0.58) !important;
        }


        html.ocean-mode [data-ocean-shop-copy] {
          color: rgba(201, 231, 236, 0.62) !important;
        }


        html.ocean-mode [data-ocean-shop-accent] {
          background: #5bd8e8 !important;
        }


        /* =====================================================
           FILTER BAR
        ===================================================== */

        html.ocean-mode [data-ocean-shop-filters] {
          background: rgba(4, 28, 36, 0.94) !important;
          border-color: rgba(103, 207, 222, 0.13) !important;
        }


        /* Category buttons */

        html.ocean-mode [data-ocean-shop-category] {
          border-color: rgba(112, 208, 222, 0.14) !important;
          color: rgba(176, 221, 228, 0.60) !important;
          background: rgba(255, 255, 255, 0.015) !important;
        }


        html.ocean-mode [data-ocean-shop-category]:hover {
          border-color: rgba(105, 216, 231, 0.36) !important;
          background: rgba(72, 203, 222, 0.07) !important;
          color: #e8fbff !important;
        }


        /*
         * Active category.
         * Cyan instead of the black Light Mode pill.
         */

        html.ocean-mode [data-ocean-shop-category].bg-black {
          background: #55d8e7 !important;
          color: #032029 !important;
          border-color: #55d8e7 !important;
          box-shadow:
            0 0 24px rgba(75, 213, 231, 0.14) !important;
        }


        /* Sort */

        html.ocean-mode [data-ocean-shop-sort] {
          border-color: rgba(112, 208, 222, 0.14) !important;
          color: rgba(176, 221, 228, 0.62) !important;
          background: rgba(255, 255, 255, 0.015) !important;
        }


        html.ocean-mode [data-ocean-shop-sort]:hover {
          border-color: rgba(105, 216, 231, 0.36) !important;
          color: #e8fbff !important;
          background: rgba(72, 203, 222, 0.07) !important;
        }


        html.ocean-mode [data-ocean-shop-sort].bg-black {
          background: #55d8e7 !important;
          color: #032029 !important;
          border-color: #55d8e7 !important;
        }


        /* =====================================================
           PRODUCT SECTION
        ===================================================== */

        html.ocean-mode [data-ocean-shop-products-section] {
          background:
            radial-gradient(
              circle at 82% 10%,
              rgba(43, 182, 204, 0.08),
              transparent 30%
            ),
            #041d25 !important;
        }


        html.ocean-mode [data-ocean-shop-product-glow] {
          background: #39d4eb !important;
          opacity: 0.06 !important;
        }


        html.ocean-mode [data-ocean-shop-collection-header] {
          border-color: rgba(107, 207, 221, 0.13) !important;
        }


        html.ocean-mode [data-ocean-shop-section-heading] {
          color: #eaf9fc !important;
        }


        html.ocean-mode [data-ocean-shop-count] {
          color: rgba(138, 204, 214, 0.42) !important;
        }


        /* =====================================================
           EMPTY STATE
        ===================================================== */

        html.ocean-mode [data-ocean-shop-empty] {
          background:
            radial-gradient(
              circle at 78% 30%,
              rgba(43, 188, 208, 0.13),
              transparent 38%
            ),
            #062832 !important;

          border-color: rgba(105, 208, 224, 0.13) !important;
        }


        /* =====================================================
           PRODUCT CARD OVERRIDES
           ProductCard itself is shared with Light Mode.
           These selectors make its text readable in Ocean.
        ===================================================== */

        html.ocean-mode [data-ocean-shop-products-section] h3 {
          color: #eaf9fc !important;
        }


        html.ocean-mode [data-ocean-shop-products-section] p {
          color: rgba(178, 219, 226, 0.55);
        }


        html.ocean-mode [data-ocean-shop-products-section] span {
          color: inherit;
        }


        /*
         * Price
         */

        html.ocean-mode [data-ocean-shop-products-section]
          .text-black {
          color: #eaf9fc !important;
        }


        /*
         * Product image backgrounds
         */

        html.ocean-mode [data-ocean-shop-products-section]
          .bg-\\[\\#f3f3f0\\] {
          background: #0b313a !important;
        }


        /*
         * Featured badge stays strong.
         */

        html.ocean-mode [data-ocean-shop-products-section]
          .bg-black {
          background: #071d24 !important;
          color: #effcff !important;
        }


        /*
         * Wishlist button:
         * no more bright white dot in Ocean Mode.
         */

        html.ocean-mode [data-ocean-shop-products-section]
          button {
          background: rgba(5, 31, 39, 0.82) !important;
          color: rgba(210, 243, 248, 0.72) !important;
          border: 1px solid rgba(105, 211, 226, 0.18) !important;
          box-shadow:
            0 8px 24px rgba(0, 0, 0, 0.18) !important;
        }


        html.ocean-mode [data-ocean-shop-products-section]
          button:hover {
          background: rgba(9, 47, 57, 0.95) !important;
          border-color: rgba(105, 211, 226, 0.35) !important;
        }


        /*
         * Wishlisted heart remains red.
         */

        html.ocean-mode [data-ocean-shop-products-section]
          button.text-red-500 {
          color: #ff6474 !important;
        }


        /*
         * Product description
         */

        html.ocean-mode [data-ocean-shop-products-section]
          .text-black\\/40 {
          color: rgba(174, 216, 224, 0.48) !important;
        }


        /*
         * Old price
         */

        html.ocean-mode [data-ocean-shop-products-section]
          .text-black\\/30 {
          color: rgba(157, 202, 211, 0.34) !important;
        }


        /* =====================================================
           EMPTY STATE TEXT
        ===================================================== */

        html.ocean-mode [data-ocean-shop-empty]
          [data-ocean-shop-heading] {
          color: #effcff !important;
        }


        html.ocean-mode [data-ocean-shop-empty]
          [data-ocean-shop-copy] {
          color: rgba(196, 229, 235, 0.60) !important;
        }


        /* =====================================================
           SMOOTH MODE TRANSITION
        ===================================================== */

        html.ocean-mode [data-ocean-shop-page],
        html.ocean-mode [data-ocean-shop-hero],
        html.ocean-mode [data-ocean-shop-filters],
        html.ocean-mode [data-ocean-shop-products-section] {
          transition:
            background-color 450ms ease,
            border-color 450ms ease,
            color 450ms ease;
        }
      `}</style>
    </>
  );
}