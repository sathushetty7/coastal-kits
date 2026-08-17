import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function WishlistRankingPage() {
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

  const { data: wishlistRows, error } = await supabase
    .from("wishlists")
    .select(`
      product_id,
      products (
        id,
        name,
        slug,
        status,
        base_price_paise,
        product_images (
          image_url,
          sort_order
        )
      )
    `);

  if (error) {
    console.error("WISHLIST RANKING ERROR:", error);
  }

  const rankingMap = new Map<
    string,
    {
      id: string;
      name: string;
      slug: string;
      status: string;
      base_price_paise: number;
      imageUrl: string | null;
      wishlistCount: number;
    }
  >();

  for (const row of wishlistRows ?? []) {
    const product = Array.isArray(row.products)
      ? row.products[0]
      : row.products;

    if (!product) continue;

    const images = [
      ...(product.product_images ?? []),
    ].sort(
      (a, b) => a.sort_order - b.sort_order,
    );

    const existing = rankingMap.get(product.id);

    if (existing) {
      existing.wishlistCount += 1;
    } else {
      rankingMap.set(product.id, {
        id: product.id,
        name: product.name,
        slug: product.slug,
        status: product.status,
        base_price_paise: product.base_price_paise,
        imageUrl: images[0]?.image_url ?? null,
        wishlistCount: 1,
      });
    }
  }

  const rankings = Array.from(
    rankingMap.values(),
  ).sort((a, b) => {
    if (b.wishlistCount !== a.wishlistCount) {
      return b.wishlistCount - a.wishlistCount;
    }

    return a.name.localeCompare(b.name);
  });

  const formatPrice = (paise: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);

  const totalWishlistSaves = rankings.reduce(
    (total, product) =>
      total + product.wishlistCount,
    0,
  );

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#06151c] text-white selection:bg-cyan-300 selection:text-[#06151c]">

      <div className="mx-auto w-full max-w-[1480px] px-5 py-8 sm:px-7 sm:py-10 lg:px-10 lg:py-14 xl:px-12">

        {/* =====================================================
            HEADER
        ====================================================== */}

        <header className="border-b border-cyan-100/[0.08] pb-8 sm:pb-10">

          <a
            href="/admin/products"
            className="group inline-flex items-center gap-2 text-[13px] font-medium text-cyan-50/45 transition-colors duration-200 hover:text-cyan-50"
          >
            <span
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:-translate-x-0.5"
            >
              ←
            </span>

            Products
          </a>

          <div className="mt-9 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">

            <div className="min-w-0">

              <div className="flex items-center gap-3">

                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-cyan-100/40">
                  Coastal Kits · Analytics
                </p>

              </div>

              {/* IMPORTANT:
                  No background, no rounded box, no backdrop,
                  and no decorative container behind this heading.
              */}

              <h1 className="mt-4 text-[2.75rem] font-semibold leading-[0.98] tracking-[-0.045em] text-white sm:text-5xl lg:text-[3.75rem]">
                Wishlist Ranking
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-cyan-50/45 sm:text-[15px]">
                See which products customers are saving
                the most.
              </p>

            </div>

            <div className="flex w-fit items-center gap-5 border-l border-cyan-100/[0.08] pl-5">

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-100/35">
                  Products
                </p>

                <p className="mt-1 text-lg font-semibold tracking-tight text-white">
                  {rankings.length}
                </p>
              </div>

              <div className="h-8 w-px bg-cyan-100/[0.08]" />

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-cyan-100/35">
                  Saves
                </p>

                <p className="mt-1 text-lg font-semibold tracking-tight text-white">
                  {totalWishlistSaves}
                </p>
              </div>

            </div>

          </div>

        </header>


        {/* =====================================================
            EMPTY STATE
        ====================================================== */}

        {rankings.length === 0 ? (

          <section className="mt-10 rounded-[22px] border border-cyan-100/[0.08] bg-[#0a2029] px-6 py-24 text-center shadow-[0_18px_60px_rgba(0,0,0,0.18)]">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-cyan-100/[0.10] bg-cyan-100/[0.025] text-2xl text-cyan-100/60">
              ♡
            </div>

            <h2 className="mt-6 text-2xl font-semibold tracking-[-0.03em] text-white">
              No wishlist data yet.
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-cyan-50/40">
              Once customers start saving products,
              their wishlist activity will appear here.
            </p>

          </section>

        ) : (

          /* =====================================================
             RANKING
          ====================================================== */

          <section className="mt-8 overflow-hidden rounded-[22px] border border-cyan-100/[0.08] bg-[#0a2029] shadow-[0_18px_60px_rgba(0,0,0,0.18)]">

            <div className="border-b border-cyan-100/[0.07] bg-[#0c252f] px-6 py-4 sm:px-7">

              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-100/35">
                Most wishlisted products
              </p>

            </div>

            <div className="divide-y divide-cyan-100/[0.06]">

              {rankings.map(
                (product, index) => (

                  <a
                    key={product.id}
                    href={`/admin/products/${product.id}`}
                    className="group flex items-center gap-4 px-5 py-5 transition-colors duration-200 hover:bg-cyan-100/[0.025] sm:gap-6 sm:px-7"
                  >

                    {/* Rank */}

                    <div className="flex w-10 shrink-0 justify-center">

                      {index < 3 ? (

                        <span className="text-lg font-semibold tracking-tight text-cyan-50">
                          {index + 1}
                        </span>

                      ) : (

                        <span className="text-sm font-medium text-cyan-100/25">
                          {index + 1}
                        </span>

                      )}

                    </div>


                    {/* Image */}

                    <div className="h-[76px] w-[62px] shrink-0 overflow-hidden rounded-[10px] bg-[#071a22] ring-1 ring-inset ring-cyan-100/[0.06]">

                      {product.imageUrl ? (

                        <img
                          src={product.imageUrl}
                          alt={product.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                        />

                      ) : (

                        <div className="flex h-full items-center justify-center">

                          <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-cyan-100/20">
                            CK
                          </span>

                        </div>

                      )}

                    </div>


                    {/* Product */}

                    <div className="min-w-0 flex-1">

                      <h2 className="truncate text-[14px] font-semibold tracking-[-0.01em] text-white sm:text-[15px]">
                        {product.name}
                      </h2>

                      <p className="mt-1 truncate text-[11px] text-cyan-50/30">
                        /{product.slug}
                      </p>

                      <p className="mt-2 text-[12px] text-cyan-50/40">
                        {formatPrice(
                          product.base_price_paise,
                        )}
                      </p>

                    </div>


                    {/* Wishlist count */}

                    <div className="shrink-0 text-right">

                      <p className="text-xl font-semibold tracking-tight text-white">
                        {product.wishlistCount}
                      </p>

                      <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-cyan-100/25">
                        {product.wishlistCount === 1
                          ? "Save"
                          : "Saves"}
                      </p>

                    </div>


                    {/* Arrow */}

                    <span
                      aria-hidden="true"
                      className="hidden text-cyan-100/20 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-cyan-200/60 sm:block"
                    >
                      →
                    </span>

                  </a>

                ),
              )}

            </div>

          </section>

        )}


        {/* =====================================================
            FOOTER
        ====================================================== */}

        <div className="flex flex-col gap-2 border-t border-cyan-100/[0.07] pb-4 pt-8 sm:flex-row sm:items-center sm:justify-between sm:pt-10">

          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-cyan-100/25">
            Coastal Kits · Wishlist Analytics
          </p>

          <p className="text-xs text-cyan-50/25">
            Ranking updates automatically from wishlist saves.
          </p>

        </div>

      </div>

    </main>
  );
}