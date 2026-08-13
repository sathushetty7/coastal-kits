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

  const selectedCategory =
    params.category || "All";

  const selectedSort =
    params.sort || "newest";

  const supabase = await createClient();

  /*
   * =========================================================
   * CATEGORY ID
   * =========================================================
   *
   * products.category_id references categories.id.
   *
   * Therefore we first find the category ID using
   * the category name selected in the URL.
   */

  let selectedCategoryId: string | null =
    null;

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

    selectedCategoryId =
      category?.id ?? null;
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
    /*
     * If the category does not exist, return no products
     * instead of accidentally showing every product.
     */

    if (!selectedCategoryId) {
      return (
        <main className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
          <div className="mx-auto flex min-h-[70vh] max-w-[1440px] items-center px-5 py-16 sm:px-8 lg:px-12">
            <div className="relative w-full overflow-hidden border border-black/[0.08] bg-[#f6f6f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-black/[0.045]"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 -left-20 h-52 w-52 rounded-full border border-black/[0.04]"
              />

              <div className="relative max-w-2xl">
                <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]">
                  Collection
                </p>

                <h1 className="mt-5 text-4xl font-semibold tracking-[-0.045em] sm:text-5xl lg:text-6xl">
                  Category not found.
                </h1>

                <p className="mt-5 max-w-lg text-sm leading-7 text-black/50 sm:text-base">
                  We couldn’t find the{" "}
                  <span className="font-medium text-black/70">
                    {selectedCategory}
                  </span>{" "}
                  category. Explore the full Coastal
                  Kits collection instead.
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
      );
    }

    /*
     * This is the actual filtering:
     *
     * products.category_id = selected category ID
     */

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
    query = query.order(
      "base_price_paise",
      {
        ascending: true,
      },
    );
  } else if (
    selectedSort === "price-high"
  ) {
    query = query.order(
      "base_price_paise",
      {
        ascending: false,
      },
    );
  } else {
    query = query.order(
      "created_at",
      {
        ascending: false,
      },
    );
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

  const productList =
    products ?? [];

  /*
   * =========================================================
   * PAGE
   * =========================================================
   */

  return (
    <main className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
      {/* =====================================================
          HEADER
      ====================================================== */}
      <section className="border-b border-black/[0.08]">
        <div className="mx-auto max-w-[1440px] px-5 pb-14 pt-14 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12 lg:pb-24 lg:pt-24">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-px w-8 bg-black/25 sm:w-10"
            />

            <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/45 sm:text-[10px] sm:tracking-[0.3em]">
              Coastal Kits Collection
            </p>
          </div>

          <div className="mt-7 grid gap-8 lg:mt-9 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-end lg:gap-16">
            <div>
              <h1 className="max-w-5xl text-[clamp(3.5rem,8vw,7.5rem)] font-semibold leading-[0.88] tracking-[-0.065em]">
                Shop the
                <br />
                collection.
              </h1>
            </div>

            <p className="max-w-sm text-sm leading-7 text-black/45 lg:pb-2 lg:text-right lg:text-base">
              Jerseys and sportswear made for every
              game, every team, and every story.
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================
          FILTERS
      ====================================================== */}
      <section className="sticky top-0 z-20 border-b border-black/[0.08] bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
          <div className="flex flex-col gap-4 py-4 sm:py-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8">
            {/* =================================================
                CATEGORIES
            ================================================== */}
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
                      category !== "All"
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

            {/* =================================================
                SORT
            ================================================== */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <span className="mr-1 hidden text-[9px] font-semibold uppercase tracking-[0.24em] text-black/35 sm:block">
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
      <section>
        <div className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
          <div className="mb-8 flex items-end justify-between gap-6 border-b border-black/[0.08] pb-6 sm:mb-10 sm:pb-7">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]">
                {selectedCategory ===
                "All"
                  ? "All products"
                  : selectedCategory}
              </p>

              <h2 className="mt-2 text-2xl font-semibold tracking-[-0.035em] sm:text-3xl">
                The collection
              </h2>
            </div>

            <p className="shrink-0 text-xs font-medium text-black/35">
              {productList.length}{" "}
              {productList.length ===
              1
                ? "product"
                : "products"}
            </p>
          </div>

          {/* =================================================
              PRODUCTS
          ================================================== */}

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
            <div className="relative overflow-hidden border border-black/[0.08] bg-[#f6f6f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-black/[0.04]"
              />

              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -left-16 h-44 w-44 rounded-full border border-black/[0.04]"
              />

              <div className="relative max-w-2xl">
                <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]">
                  {selectedCategory ===
                  "All"
                    ? "Collection"
                    : selectedCategory}
                </p>

                <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl lg:text-5xl">
                  The collection is
                  <br className="hidden sm:block" />
                  currently empty.
                </h2>

                <p className="mt-5 max-w-lg text-sm leading-7 text-black/50 sm:text-base">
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
          )}
        </div>
      </section>
    </main>
  );
}