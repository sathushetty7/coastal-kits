import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { createClient } from "@/lib/supabase/server";

type SearchPageProps = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({
  searchParams,
}: SearchPageProps) {
  const params = await searchParams;
  const queryText = (params.q ?? "").trim();

  const supabase = await createClient();

  let products: any[] = [];

  if (queryText) {
    const search = `%${queryText}%`;

    const { data, error } = await supabase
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
      .or(
        `name.ilike.${search},short_description.ilike.${search}`,
      );

    if (error) {
      console.error("SEARCH ERROR:", error);
    }

    products = data ?? [];

    /*
     * ============================================================
     * RELEVANCE SORTING
     * ============================================================
     */

    const normalizedQuery =
      queryText.toLowerCase();

    products.sort((a, b) => {
      const nameA =
        String(a.name ?? "").toLowerCase();

      const nameB =
        String(b.name ?? "").toLowerCase();

      const descriptionA =
        String(
          a.short_description ?? "",
        ).toLowerCase();

      const descriptionB =
        String(
          b.short_description ?? "",
        ).toLowerCase();

      const score = (
        name: string,
        description: string,
        featured: boolean,
      ) => {
        let points = 0;

        /*
         * Exact product name
         */
        if (
          name === normalizedQuery
        ) {
          points += 1000;
        }

        /*
         * Product name starts with query
         */
        if (
          name.startsWith(
            normalizedQuery,
          )
        ) {
          points += 500;
        }

        /*
         * Query appears in product name
         */
        if (
          name.includes(
            normalizedQuery,
          )
        ) {
          points += 300;
        }

        /*
         * Exact word match
         */
        const words =
          name.split(/\s+/);

        if (
          words.includes(
            normalizedQuery,
          )
        ) {
          points += 400;
        }

        /*
         * Description match
         */
        if (
          description.includes(
            normalizedQuery,
          )
        ) {
          points += 100;
        }

        /*
         * Featured products
         */
        if (featured) {
          points += 10;
        }

        return points;
      };

      const scoreA = score(
        nameA,
        descriptionA,
        Boolean(a.is_featured),
      );

      const scoreB = score(
        nameB,
        descriptionB,
        Boolean(b.is_featured),
      );

      if (
        scoreA !== scoreB
      ) {
        return scoreB - scoreA;
      }

      /*
       * Newest first if relevance is equal.
       */
      return (
        new Date(
          b.created_at,
        ).getTime() -
        new Date(
          a.created_at,
        ).getTime()
      );
    });
  }

  const resultCountLabel =
    products.length === 1
      ? "product"
      : "products";

  return (
    <main className="min-h-screen bg-white text-black selection:bg-black selection:text-white">
      <div
        className="mx-auto max-w-[1440px]"
        style={{
          backgroundColor:
            "transparent",
        }}
      >
        {/* =====================================================
            SEARCH HEADER

            IMPORTANT:
            This is a DIV instead of a SECTION.

            This prevents Ocean Mode global section styling
            from creating an unwanted rectangular block around
            the search heading.
        ====================================================== */}

        <div className="border-b border-black/[0.08]">
          <div className="px-5 pb-14 pt-14 sm:px-8 sm:pb-16 sm:pt-16 lg:px-12 lg:pb-24 lg:pt-24">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="h-px w-8 bg-black/25 sm:w-10"
              />

              <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/45 sm:text-[10px] sm:tracking-[0.3em]">
                Coastal Kits Search
              </p>
            </div>

            <div className="mt-7 grid gap-8 lg:mt-9 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-end lg:gap-16">
              <div>
                <h1 className="max-w-5xl text-[clamp(3.25rem,8vw,7.5rem)] font-semibold leading-[0.88] tracking-[-0.065em]">
                  {queryText ? (
                    <>
                      Results for
                      <br />

                      <span className="break-words text-black/75">
                        “{queryText}”
                      </span>
                    </>
                  ) : (
                    <>
                      Find your
                      <br />
                      jersey.
                    </>
                  )}
                </h1>
              </div>

              <p className="max-w-xs text-sm leading-6 text-black/45 lg:pb-2 lg:text-right">
                Explore premium jerseys and apparel
                from the Coastal Kits collection.
              </p>
            </div>
          </div>
        </div>

        {/* =====================================================
            RESULTS AREA

            DIV instead of SECTION so Ocean Mode does not
            accidentally create a detached background panel.
        ====================================================== */}

        <div>
          <div className="px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20">
            {!queryText ? (
              /* =================================================
                 EMPTY SEARCH STATE
                 ================================================= */

              <div className="relative overflow-hidden border border-black/[0.08] bg-[#f6f6f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full border border-black/[0.04] sm:h-72 sm:w-72"
                />

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-24 -left-16 h-44 w-44 rounded-full border border-black/[0.04]"
                />

                <div className="relative max-w-2xl">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]">
                    Search Coastal Kits
                  </p>

                  <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl lg:text-5xl">
                    Start with what you’re
                    <br className="hidden sm:block" />
                    looking for.
                  </h2>

                  <p className="mt-5 max-w-lg text-sm leading-7 text-black/50 sm:text-base">
                    Use the search bar in the navigation
                    to discover jerseys, teams and
                    collections.
                  </p>

                  <Link
                    href="/shop"
                    className="group mt-8 inline-flex items-center gap-4 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                  >
                    <span>
                      Browse all products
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
            ) : (
              <>
                {/* =================================================
                    RESULTS HEADING
                ================================================= */}

                <div className="mb-8 flex flex-col gap-4 border-b border-black/[0.08] pb-6 sm:mb-10 sm:flex-row sm:items-end sm:justify-between sm:gap-6 sm:pb-7">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]">
                      Search results
                    </p>

                    <h2 className="mt-2.5 text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                      {products.length}{" "}
                      {resultCountLabel}
                    </h2>
                  </div>

                  <p className="text-xs font-medium tracking-wide text-black/35">
                    Best matches first
                  </p>
                </div>

                {/* =================================================
                    PRODUCTS
                ================================================= */}

                {products.length > 0 ? (
                  <div className="grid gap-x-5 gap-y-12 sm:grid-cols-2 sm:gap-y-14 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-16">
                    {products.map(
                      (product) => (
                        <ProductCard
                          key={product.id}
                          product={product}
                        />
                      ),
                    )}
                  </div>
                ) : (
                  /* ===============================================
                     NO RESULTS
                  =============================================== */

                  <div className="relative overflow-hidden border border-black/[0.08] bg-[#f6f6f3] px-6 py-20 sm:px-10 sm:py-24 lg:px-16 lg:py-28">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute right-[-70px] top-[-70px] h-52 w-52 rounded-full border border-black/[0.04]"
                    />

                    <div className="relative max-w-2xl">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-black/40 sm:text-[10px] sm:tracking-[0.3em]">
                        No results
                      </p>

                      <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                        Nothing matched your search.
                      </h2>

                      <p className="mt-5 max-w-lg text-sm leading-7 text-black/50 sm:text-base">
                        We couldn’t find any products
                        matching “{queryText}”. Try another
                        search or explore the full collection.
                      </p>

                      <Link
                        href="/shop"
                        className="group mt-8 inline-flex items-center gap-4 rounded-full bg-black px-6 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/85 focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2"
                      >
                        <span>
                          Browse all products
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
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}