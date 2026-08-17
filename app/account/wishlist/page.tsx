import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function formatPrice(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

type WishlistProduct = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  pricePaise: number;
  comparePricePaise: number | null;
  hasDiscount: boolean;
  imageUrl: string | null;
  imageAlt: string;
};

export default async function WishlistPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/account/login");
  }

  const {
    data: wishlistItems,
    error,
  } = await supabase
    .from("wishlists")
    .select(`
      product_id,
      created_at,
      products (
        id,
        name,
        slug,
        short_description,
        base_price_paise,
        compare_at_price_paise,
        status,
        product_images (
          id,
          image_url,
          alt_text,
          sort_order
        )
      )
    `)
    .eq("user_id", user.id)
    .order("created_at", {
      ascending: false,
    });

  if (error) {
    console.error(
      "WISHLIST FETCH ERROR:",
      error,
    );
  }

  const products: WishlistProduct[] = (
    wishlistItems ?? []
  )
    .map(
      (
        item,
      ): WishlistProduct | null => {
        const product =
          Array.isArray(item.products)
            ? item.products[0]
            : item.products;

        if (
          !product ||
          product.status !== "active"
        ) {
          return null;
        }

        const images = [
          ...(product.product_images ?? []),
        ].sort(
          (a, b) =>
            a.sort_order -
            b.sort_order,
        );

        const primaryImage =
          images[0];

        const hasDiscount =
          product.compare_at_price_paise !==
            null &&
          product.compare_at_price_paise >
            product.base_price_paise;

        return {
          id: product.id,
          name: product.name,
          slug: product.slug,
          shortDescription:
            product.short_description,
          pricePaise:
            product.base_price_paise,
          comparePricePaise:
            product.compare_at_price_paise,
          hasDiscount,
          imageUrl:
            primaryImage?.image_url ??
            null,
          imageAlt:
            primaryImage?.alt_text ||
            product.name,
        };
      },
    )
    .filter(
      (
        product,
      ): product is WishlistProduct =>
        product !== null,
    );

  return (
    <main className="wishlist-page min-h-screen">

      {/* =====================================================
          OCEAN BACKGROUND ATMOSPHERE

          Hidden in regular mode.
          Activated only when .ocean-mode exists.
          ===================================================== */}

      <div
        aria-hidden="true"
        className="wishlist-ocean-atmosphere pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      >
        <div className="absolute -left-52 top-[22%] h-[560px] w-[560px] rounded-full border border-[#65d7e2]/[0.035]" />

        <div className="absolute -right-64 top-[12%] h-[680px] w-[680px] rounded-full border border-[#65d7e2]/[0.035]" />

        <div className="absolute right-[14%] top-[55%] h-[320px] w-[320px] rounded-full border border-[#65d7e2]/[0.025]" />
      </div>

      <div className="mx-auto w-full max-w-[1440px] px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-20 xl:px-16">

        {/* =================================================
            HEADER
            ================================================= */}

        <header className="wishlist-header border-b border-black/10 pb-8 sm:pb-10">

          <div className="flex items-end justify-between gap-6">

            <div className="min-w-0">

              <p className="wishlist-accent bg-transparent text-[10px] font-semibold uppercase tracking-[0.3em] text-black/35">
                My Account
              </p>

              {/* IMPORTANT:
                  Transparent at all times.
                  Prevents dark rectangle behind heading. */}

              <h1 className="wishlist-heading mt-4 bg-transparent !bg-transparent text-[2.7rem] font-semibold leading-[1] tracking-[-0.045em] sm:text-5xl">
                Wishlist
              </h1>

              <p className="wishlist-muted mt-4 max-w-lg bg-transparent text-sm leading-6 text-black/45 sm:text-[15px]">
                The jerseys you want to keep close.
              </p>

            </div>

            <Link
              href="/account"
              className="wishlist-account-link hidden bg-transparent text-[10px] font-semibold uppercase tracking-[0.2em] text-black/40 transition-colors hover:text-black sm:block"
            >
              ← Account
            </Link>

          </div>
        </header>

        {/* =================================================
            EMPTY WISHLIST
            ================================================= */}

        {products.length === 0 ? (

          <section className="wishlist-empty relative flex min-h-[420px] items-center justify-center py-16">

            {/* Ocean decorative rings */}

            <div
              aria-hidden="true"
              className="wishlist-empty-ring pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.035]"
            />

            <div
              aria-hidden="true"
              className="wishlist-empty-ring pointer-events-none absolute left-1/2 top-1/2 h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.04]"
            />

            <div className="relative z-10 w-full max-w-[440px] text-center">

              <div className="wishlist-empty-icon mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-black/10 bg-white text-2xl shadow-[0_12px_35px_rgba(0,0,0,0.04)]">
                ♡
              </div>

              <h2 className="wishlist-heading mt-7 bg-transparent !bg-transparent text-2xl font-semibold tracking-[-0.03em]">
                Your wishlist is empty.
              </h2>

              <p className="wishlist-muted mt-3 bg-transparent text-sm leading-6 text-black/45">
                Save jerseys you love and come back to
                them whenever you're ready.
              </p>

              <Link
                href="/shop"
                className="wishlist-primary-button mt-8 inline-flex h-12 items-center justify-center rounded-full bg-black px-7 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#222222] hover:shadow-[0_10px_25px_rgba(0,0,0,0.12)]"
              >
                Explore Shop
              </Link>

            </div>
          </section>

        ) : (

          /* =================================================
             PRODUCTS
             ================================================= */

          <section className="wishlist-products-section pt-8 sm:pt-10">

            <div className="mb-6 flex items-center justify-between gap-4">

              <p className="wishlist-faint bg-transparent text-[10px] font-semibold uppercase tracking-[0.22em] text-black/30">
                {products.length}{" "}
                {products.length === 1
                  ? "Saved Item"
                  : "Saved Items"}
              </p>

              <Link
                href="/shop"
                className="wishlist-shop-link bg-transparent text-right text-[10px] font-semibold uppercase tracking-[0.18em] text-black/35 transition-colors hover:text-black"
              >
                Continue Shopping →
              </Link>

            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4">

              {products.map(
                (product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.slug}`}
                    className="wishlist-product group"
                  >

                    {/* =======================================
                        PRODUCT IMAGE
                        ======================================= */}

                    <div className="wishlist-image relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[#f1f1ee]">

                      {product.imageUrl ? (

                        <img
                          src={product.imageUrl}
                          alt={product.imageAlt}
                          draggable={false}
                          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                        />

                      ) : (

                        <div className="wishlist-image-placeholder flex h-full items-center justify-center">

                          <span className="wishlist-image-placeholder-text bg-transparent text-[10px] font-semibold uppercase tracking-[0.25em] text-black/25">
                            Coastal Kits
                          </span>

                        </div>

                      )}

                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                      {/* Wishlist heart */}

                      <div className="wishlist-heart absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-lg text-red-500 shadow-[0_4px_16px_rgba(0,0,0,0.05)] backdrop-blur">
                        ♥
                      </div>

                    </div>

                    {/* =======================================
                        PRODUCT DETAILS
                        ======================================= */}

                    <div className="mt-4">

                      <h2 className="wishlist-product-name bg-transparent text-sm font-semibold tracking-tight sm:text-base">
                        {product.name}
                      </h2>

                      {product.shortDescription && (
                        <p className="wishlist-product-description mt-1.5 line-clamp-1 bg-transparent text-xs leading-5 text-black/40">
                          {
                            product.shortDescription
                          }
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center gap-2">

                        <span className="wishlist-price bg-transparent text-sm font-semibold">
                          {formatPrice(
                            product.pricePaise,
                          )}
                        </span>

                        {product.hasDiscount &&
                          product.comparePricePaise !==
                            null && (
                            <span className="wishlist-compare-price bg-transparent text-xs text-black/30 line-through">
                              {formatPrice(
                                product.comparePricePaise,
                              )}
                            </span>
                          )}

                      </div>

                    </div>

                  </Link>
                ),
              )}

            </div>
          </section>
        )}

        {/* =================================================
            FOOTER
            ================================================= */}

        <div className="wishlist-footer mt-16 flex flex-col gap-3 border-t border-black/10 pt-6 text-[10px] uppercase tracking-[0.2em] text-black/25 sm:flex-row sm:items-center sm:justify-between">

          <span className="bg-transparent">
            Coastal Kits
          </span>

          <span className="bg-transparent">
            Where every thread has a story.
          </span>

        </div>

      </div>

      {/* =====================================================
          MODE STYLES
          ===================================================== */}

      <style
        dangerouslySetInnerHTML={{
          __html: `

            /* =================================================
               REGULAR MODE
               ================================================= */

            .wishlist-page {
              background: #fafaf8;
              color: #111111;
            }

            .wishlist-ocean-atmosphere {
              display: none;
            }

            /*
             * CRITICAL FIX:
             *
             * Keep headings and their wrappers transparent.
             * This prevents the global dark-theme styles from
             * creating the unwanted dark-blue rectangle.
             */

            .wishlist-page .wishlist-header,
            .wishlist-page .wishlist-header > div,
            .wishlist-page .wishlist-header > div > div,
            .wishlist-page .wishlist-heading,
            .wishlist-page .wishlist-muted,
            .wishlist-page .wishlist-accent,
            .wishlist-page .wishlist-products-section,
            .wishlist-page .wishlist-empty,
            .wishlist-page .wishlist-footer,
            .wishlist-page h1,
            .wishlist-page h2,
            .wishlist-page h3,
            .wishlist-page p,
            .wishlist-page span {
              background-image: none !important;
            }

            .wishlist-page .wishlist-heading,
            .wishlist-page .wishlist-accent,
            .wishlist-page .wishlist-muted,
            .wishlist-page .wishlist-faint,
            .wishlist-page .wishlist-product-name,
            .wishlist-page .wishlist-product-description,
            .wishlist-page .wishlist-price,
            .wishlist-page .wishlist-compare-price,
            .wishlist-page .wishlist-footer span {
              background-color: transparent !important;
            }

            /*
             * Regular text
             */

            .wishlist-page .wishlist-heading {
              color: #111111;
            }

            .wishlist-page .wishlist-accent {
              color: rgba(0,0,0,0.35);
            }

            .wishlist-page .wishlist-muted {
              color: rgba(0,0,0,0.45);
            }

            .wishlist-page .wishlist-faint {
              color: rgba(0,0,0,0.30);
            }

            .wishlist-page .wishlist-account-link,
            .wishlist-page .wishlist-shop-link {
              color: rgba(0,0,0,0.40);
            }

            .wishlist-page .wishlist-account-link:hover,
            .wishlist-page .wishlist-shop-link:hover {
              color: #111111;
            }

            .wishlist-page .wishlist-product-description {
              color: rgba(0,0,0,0.40);
            }

            .wishlist-page .wishlist-compare-price {
              color: rgba(0,0,0,0.30);
            }

            /*
             * Regular image
             */

            .wishlist-page .wishlist-image {
              background: #f1f1ee;
            }

            .wishlist-page .wishlist-image-placeholder {
              background: #f1f1ee;
            }

            .wishlist-page .wishlist-image-placeholder-text {
              color: rgba(0,0,0,0.25);
            }

            /*
             * Regular empty state
             */

            .wishlist-page .wishlist-empty-icon {
              background: #ffffff;
              border-color: rgba(0,0,0,0.10);
              color: #111111;
            }

            /*
             * Regular button
             */

            .wishlist-page .wishlist-primary-button {
              background: #000000;
              color: #ffffff;
            }

            .wishlist-page .wishlist-primary-button:hover {
              background: #222222;
            }

            /*
             * =================================================
               OCEAN MODE
               =================================================
             *
             * Only active when the existing global .ocean-mode
             * class is present.
             */

            .ocean-mode .wishlist-page,
            .wishlist-page.ocean-mode {
              background:
                radial-gradient(
                  circle at 12% 18%,
                  rgba(52,164,176,0.035),
                  transparent 28%
                ),
                #041d25;
              color: #edfafd;
            }

            .ocean-mode .wishlist-ocean-atmosphere,
            .wishlist-page.ocean-mode .wishlist-ocean-atmosphere {
              display: block;
            }

            /*
             * =================================================
               OCEAN HEADER
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-header,
            .wishlist-page.ocean-mode .wishlist-header {
              border-color: rgba(103,213,223,0.10);
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-heading,
            .wishlist-page.ocean-mode .wishlist-heading {
              color: #edfafd;
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            .ocean-mode .wishlist-page .wishlist-accent,
            .wishlist-page.ocean-mode .wishlist-accent {
              color: rgba(103,201,212,0.50);
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-muted,
            .wishlist-page.ocean-mode .wishlist-muted {
              color: rgba(146,197,205,0.55);
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-faint,
            .wishlist-page.ocean-mode .wishlist-faint {
              color: rgba(121,183,192,0.38);
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-account-link,
            .wishlist-page.ocean-mode .wishlist-account-link {
              color: rgba(143,203,211,0.50);
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-account-link:hover,
            .wishlist-page.ocean-mode .wishlist-account-link:hover {
              color: #72dce6;
            }

            /*
             * =================================================
               OCEAN EMPTY STATE
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-empty-ring,
            .wishlist-page.ocean-mode .wishlist-empty-ring {
              border-color: rgba(103,213,223,0.035);
            }

            .ocean-mode .wishlist-page .wishlist-empty-icon,
            .wishlist-page.ocean-mode .wishlist-empty-icon {
              background: #062832;
              border-color: rgba(103,213,223,0.12);
              color: #70dce6;
              box-shadow:
                0 15px 40px
                rgba(0,0,0,0.16);
            }

            /*
             * =================================================
               OCEAN SHOP LINK
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-shop-link,
            .wishlist-page.ocean-mode .wishlist-shop-link {
              color: rgba(143,203,211,0.48);
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-shop-link:hover,
            .wishlist-page.ocean-mode .wishlist-shop-link:hover {
              color: #72dce6;
            }

            /*
             * =================================================
               OCEAN PRODUCT IMAGES
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-image,
            .wishlist-page.ocean-mode .wishlist-image {
              background: #0b3039;
              box-shadow:
                inset 0 0 0 1px
                rgba(103,213,223,0.045);
            }

            .ocean-mode .wishlist-page .wishlist-image-placeholder,
            .wishlist-page.ocean-mode .wishlist-image-placeholder {
              background:
                linear-gradient(
                  145deg,
                  #0b3039,
                  #062832
                );
            }

            .ocean-mode .wishlist-page .wishlist-image-placeholder-text,
            .wishlist-page.ocean-mode .wishlist-image-placeholder-text {
              color: rgba(117,205,215,0.28);
              background: transparent !important;
            }

            /*
             * =================================================
               OCEAN HEART
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-heart,
            .wishlist-page.ocean-mode .wishlist-heart {
              background: rgba(6,40,50,0.92);
              color: #70dce6;
              box-shadow:
                0 8px 25px
                rgba(0,0,0,0.18);
              border:
                1px solid
                rgba(103,213,223,0.10);
            }

            /*
             * =================================================
               OCEAN PRODUCT TEXT
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-product-name,
            .wishlist-page.ocean-mode .wishlist-product-name {
              color: #e9fafd;
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-product-description,
            .wishlist-page.ocean-mode .wishlist-product-description {
              color: rgba(143,195,203,0.52);
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-price,
            .wishlist-page.ocean-mode .wishlist-price {
              color: #e1f7fa;
              background: transparent !important;
            }

            .ocean-mode .wishlist-page .wishlist-compare-price,
            .wishlist-page.ocean-mode .wishlist-compare-price {
              color: rgba(121,183,192,0.38);
              background: transparent !important;
            }

            /*
             * =================================================
               OCEAN PRIMARY BUTTON
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-primary-button,
            .wishlist-page.ocean-mode .wishlist-primary-button {
              background: #62dce7;
              color: #03252d;
              box-shadow:
                0 10px 30px
                rgba(55,205,222,0.10);
            }

            .ocean-mode .wishlist-page .wishlist-primary-button:hover,
            .wishlist-page.ocean-mode .wishlist-primary-button:hover {
              background: #76e5ee;
              box-shadow:
                0 14px 35px
                rgba(55,205,222,0.18);
            }

            /*
             * =================================================
               OCEAN FOOTER
               ================================================= */

            .ocean-mode .wishlist-page .wishlist-footer,
            .wishlist-page.ocean-mode .wishlist-footer {
              border-color: rgba(103,213,223,0.10);
              color: rgba(94,156,165,0.30);
              background: transparent !important;
            }

            /*
             * =================================================
               GLOBAL HEADING SAFETY
               =================================================
             *
             * This is intentionally strong because your
             * website's Ocean Mode can have global heading
             * background rules.
             *
             * It ensures no detached dark-blue box appears
             * behind Wishlist / empty-state headings.
             */

            .ocean-mode .wishlist-page h1,
            .ocean-mode .wishlist-page h2,
            .ocean-mode .wishlist-page h3,
            .wishlist-page.ocean-mode h1,
            .wishlist-page.ocean-mode h2,
            .wishlist-page.ocean-mode h3 {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            /*
             * Also protect heading parents.
             */

            .ocean-mode .wishlist-page
              .wishlist-header > div,
            .ocean-mode .wishlist-page
              .wishlist-header > div > div,
            .wishlist-page.ocean-mode
              .wishlist-header > div,
            .wishlist-page.ocean-mode
              .wishlist-header > div > div {
              background: transparent !important;
              background-color: transparent !important;
              background-image: none !important;
            }

            /*
             * =================================================
               RESPONSIVE
               ================================================= */

            @media (max-width: 639px) {
              .ocean-mode .wishlist-page
                .wishlist-product-name,
              .wishlist-page.ocean-mode
                .wishlist-product-name {
                color: #e9fafd;
              }
            }

            /*
             * =================================================
               REDUCED MOTION
               ================================================= */

            @media (prefers-reduced-motion: reduce) {
              *,
              *::before,
              *::after {
                scroll-behavior: auto !important;
                transition-duration: 0.01ms !important;
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
              }
            }
          `,
        }}
      />

    </main>
  );
}