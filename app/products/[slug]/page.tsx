import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import ProductPurchase from "@/components/products/ProductPurchase";
import ProductGallery from "@/components/products/ProductGallery";
import ProductReviews from "@/components/products/ProductReviews";

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function ProductPage({
  params,
}: ProductPageProps) {
  const { slug } = await params;

  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .select(
      `
      id,
      name,
      slug,
      short_description,
      description,
      brand,
      product_type,
      base_price_paise,
      compare_at_price_paise,
      status,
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
        reserved_quantity,
        is_active
      )
    `,
    )
    .eq("slug", slug)
    .eq("status", "active")
    .single();

  if (error || !product) {
    notFound();
  }

  const images = [...(product.product_images ?? [])].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  const variants = (product.product_variants ?? []).filter(
    (variant) => variant.is_active,
  );

  const startingPrice =
    variants.find(
      (variant) => variant.price_paise !== null,
    )?.price_paise ?? product.base_price_paise;

  const comparePrice = product.compare_at_price_paise;

  const hasDiscount =
    comparePrice !== null &&
    comparePrice > startingPrice;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((comparePrice - startingPrice) /
          comparePrice) *
          100,
      )
    : 0;

  const formatPrice = (paise: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);

  return (
    <main
      data-ocean-product-page
      className="min-h-screen bg-[#fafaf8] text-black"
    >
      <div className="mx-auto max-w-[1480px] px-4 pb-16 pt-5 sm:px-6 sm:pb-20 sm:pt-7 lg:px-10 lg:pb-28 lg:pt-8">

        {/* =====================================================
            BREADCRUMB
            ===================================================== */}

        <nav
          aria-label="Breadcrumb"
          className="mb-7 flex items-center gap-2 overflow-hidden text-[11px] font-medium uppercase tracking-[0.12em] text-black/35 sm:mb-10"
        >
          <Link
            href="/"
            className="shrink-0 transition-colors duration-200 hover:text-black"
          >
            Home
          </Link>

          <span className="text-black/20">
            /
          </span>

          <Link
            href="/shop"
            className="shrink-0 transition-colors duration-200 hover:text-black"
          >
            Shop
          </Link>

          <span className="text-black/20">
            /
          </span>

          <span className="truncate text-black/55">
            {product.name}
          </span>
        </nav>

        {/* =====================================================
            MAIN PRODUCT EXPERIENCE
            ===================================================== */}

        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1.22fr)_minmax(380px,0.78fr)] lg:gap-16 xl:gap-20">

          {/* ===================================================
              PRODUCT GALLERY
              =================================================== */}

          <div className="min-w-0">
            <ProductGallery
              images={images}
              productName={product.name}
            />
          </div>

          {/* ===================================================
              PRODUCT INFORMATION
              =================================================== */}

          <div className="min-w-0 lg:sticky lg:top-24 lg:self-start">

            {/* =================================================
                PRODUCT HEADING

                IMPORTANT:
                This is deliberately a DIV instead of HEADER.

                This prevents Ocean Mode's global header styling
                from creating a rectangular background behind
                the product title.

                Light Mode colors remain exactly as before.
                ================================================= */}

            <div className="border-b border-black/10 bg-transparent pb-7 sm:pb-8">

              <div className="flex items-center justify-between gap-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-black/40 sm:text-[11px]">
                  {product.brand || "Coastal Kits"}
                </p>

                {hasDiscount && (
                  <span className="shrink-0 text-[10px] font-semibold uppercase tracking-[0.18em] text-black/45">
                    Limited offer
                  </span>
                )}
              </div>

              <h1 className="mt-4 max-w-2xl text-[2.35rem] font-semibold leading-[0.98] tracking-[-0.045em]">
                {product.name}
              </h1>

              {product.short_description && (
                <p className="mt-5 max-w-xl text-sm leading-6 text-black/55 sm:text-[15px] sm:leading-7">
                  {product.short_description}
                </p>
              )}

              {/* PRICE */}

              <div className="mt-7 flex flex-wrap items-end gap-x-3 gap-y-2">
                <span className="text-[1.65rem] font-semibold tracking-[-0.025em] sm:text-3xl">
                  {formatPrice(startingPrice)}
                </span>

                {hasDiscount && (
                  <>
                    <span className="mb-0.5 text-sm text-black/35 line-through sm:text-base">
                      {formatPrice(comparePrice)}
                    </span>

                    <span className="mb-0.5 rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
                      {discountPercentage}% off
                    </span>
                  </>
                )}
              </div>

              {hasDiscount && (
                <p className="mt-3 text-xs text-black/40">
                  Save{" "}
                  <span className="font-medium text-black/65">
                    {formatPrice(
                      comparePrice - startingPrice,
                    )}
                  </span>{" "}
                  on this piece.
                </p>
              )}
            </div>

            {/* =================================================
                PURCHASE CONTROLS
                ================================================= */}

            <div className="pt-1">
              <ProductPurchase
                productId={product.id}
                productSlug={product.slug}
                productName={product.name}
                variants={variants}
                basePricePaise={product.base_price_paise}
                imageUrl={images[0]?.image_url ?? null}
              />
            </div>

            {/* =================================================
                BRAND / SERVICE INFORMATION
                ================================================= */}

            <div className="mt-9 border-y border-black/10">
              <div className="grid divide-y divide-black/10">

                <div className="py-6">
                  <div className="flex gap-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/10 text-[10px] font-semibold">
                      01
                    </span>

                    <div>
                      <p className="text-sm font-semibold tracking-[-0.01em]">
                        Quality you can wear
                      </p>

                      <p className="mt-1.5 max-w-md text-sm leading-6 text-black/50">
                        Carefully selected sportswear made
                        for people who carry the spirit of the
                        game with them.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="py-6">
                  <div className="flex gap-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/10 text-[10px] font-semibold">
                      02
                    </span>

                    <div>
                      <p className="text-sm font-semibold tracking-[-0.01em]">
                        Thoughtful delivery
                      </p>

                      <p className="mt-1.5 max-w-md text-sm leading-6 text-black/50">
                        Your order will be carefully packed and
                        prepared for delivery.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="py-6">
                  <div className="flex gap-4">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-black/10 text-[10px] font-semibold">
                      03
                    </span>

                    <div>
                      <p className="text-sm font-semibold tracking-[-0.01em]">
                        Easy support
                      </p>

                      <p className="mt-1.5 max-w-md text-sm leading-6 text-black/50">
                        Need help with your order or sizing? Our
                        team is here to help.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            {/* =================================================
                DESCRIPTION
                ================================================= */}

            {product.description && (
              <section className="mt-10">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-black/50">
                    Description
                  </h2>

                  <span className="h-px flex-1 bg-black/10" />
                </div>

                <p className="mt-5 whitespace-pre-line text-sm leading-7 text-black/55 sm:text-[15px]">
                  {product.description}
                </p>
              </section>
            )}

            {/* =================================================
                PRODUCT DETAILS
                ================================================= */}

            <section className="mt-10 border-t border-black/10 pt-8">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-black/50">
                  Product details
                </h2>

                <span className="text-[10px] uppercase tracking-[0.16em] text-black/25">
                  Coastal Kits
                </span>
              </div>

              <dl className="mt-6 divide-y divide-black/[0.07] text-sm">

                <div className="flex items-center justify-between gap-8 py-4 first:pt-0">
                  <dt className="text-black/40">
                    Product type
                  </dt>

                  <dd className="text-right capitalize">
                    {product.product_type}
                  </dd>
                </div>

                {product.brand && (
                  <div className="flex items-center justify-between gap-8 py-4">
                    <dt className="text-black/40">
                      Brand
                    </dt>

                    <dd className="text-right">
                      {product.brand}
                    </dd>
                  </div>
                )}

                <div className="flex items-center justify-between gap-8 py-4 last:pb-0">
                  <dt className="text-black/40">
                    Collection
                  </dt>

                  <dd className="text-right">
                    Coastal Kits
                  </dd>
                </div>

              </dl>
            </section>

            {/* =================================================
                SMALL BRAND REASSURANCE
                ================================================= */}

            <div className="mt-10 border-t border-black/10 pt-7">
              <p className="text-xs font-medium uppercase tracking-[0.18em] text-black/30">
                Coastal Kits
              </p>

              <p className="mt-2 max-w-md text-sm leading-6 text-black/45">
                Premium kits for the moments, teams and
                stories that stay with you.
              </p>
            </div>

          </div>
        </div>

        {/* =====================================================
            REVIEWS
            ===================================================== */}

        <div className="mt-20 border-t border-black/10 pt-1 sm:mt-24 lg:mt-28">
          <ProductReviews
            productId={product.id}
            productSlug={product.slug}
          />
        </div>

        {/* =====================================================
            BRAND STATEMENT
            ===================================================== */}

        <section className="relative mt-20 overflow-hidden border-y border-black/10 py-16 sm:mt-24 sm:py-20 lg:mt-28 lg:py-28">

          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/10 to-transparent" />

          <div className="mx-auto max-w-4xl px-4 text-center">

            <p className="text-[10px] font-semibold uppercase tracking-[0.35em] text-black/35 sm:text-xs">
              Coastal Kits
            </p>

            <h2 className="mx-auto mt-5 max-w-3xl text-3xl font-semibold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-6xl">
              Where every thread
              <br className="hidden sm:block" />
              has a story.
            </h2>

            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-black/50 sm:text-base">
              Built for the game, the memories and everything
              that makes a jersey more than just something you
              wear.
            </p>

            <div className="mx-auto mt-9 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-black/15" />
              <span className="h-1.5 w-1.5 rounded-full bg-black/30" />
              <span className="h-px w-10 bg-black/15" />
            </div>

          </div>
        </section>

      </div>

      {/* =====================================================
          OCEAN MODE
          ===================================================== */}

      <style>{`

        /*
         * =====================================================
         * PAGE BACKGROUND
         * =====================================================
         *
         * Coast Mode remains completely unchanged.
         *
         * Ocean Mode only changes colors/backgrounds.
         */

        html.ocean-mode
          [data-ocean-product-page] {
          background:
            linear-gradient(
              135deg,
              #061f28 0%,
              #062a35 50%,
              #041b23 100%
            ) !important;

          color: #e9fafd !important;
        }


        /*
         * =====================================================
         * BREADCRUMB
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page] nav {
          color:
            rgba(170, 220, 229, 0.48) !important;
        }

        html.ocean-mode
          [data-ocean-product-page] nav a {
          color:
            rgba(170, 220, 229, 0.58) !important;
        }

        html.ocean-mode
          [data-ocean-product-page] nav a:hover {
          color:
            #effcff !important;
        }

        html.ocean-mode
          [data-ocean-product-page] nav span {
          color:
            rgba(170, 220, 229, 0.35) !important;
        }


        /*
         * =====================================================
         * PRODUCT HEADING
         *
         * IMPORTANT:
         * NO NEW BOX.
         * NO NEW PADDING.
         * NO NEW BORDER RADIUS.
         * NO FORMAT CHANGE.
         *
         * The exact Coast Mode heading layout remains.
         */

        html.ocean-mode
          [data-ocean-product-page]
          .lg\\:sticky {
          color:
            #e9fafd !important;
        }


        /*
         * =====================================================
         * BRAND
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/40 {
          color:
            rgba(175, 220, 228, 0.52) !important;
        }


        /*
         * =====================================================
         * PRODUCT TITLE
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          h1 {
          color:
            #effcff !important;
        }


        /*
         * =====================================================
         * SECONDARY TEXT
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/55 {
          color:
            rgba(194, 226, 233, 0.62) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/50 {
          color:
            rgba(188, 222, 230, 0.58) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/45 {
          color:
            rgba(177, 215, 224, 0.52) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/40 {
          color:
            rgba(170, 211, 220, 0.50) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/35 {
          color:
            rgba(155, 202, 214, 0.44) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/30 {
          color:
            rgba(145, 197, 210, 0.40) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .text-black\\/25 {
          color:
            rgba(135, 192, 206, 0.35) !important;
        }


        /*
         * =====================================================
         * DIVIDERS
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          .border-black\\/10 {
          border-color:
            rgba(111, 222, 241, 0.12) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .border-black\\/\\[0\\.07\\] {
          border-color:
            rgba(111, 222, 241, 0.09) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .divide-black\\/10
          > * + * {
          border-color:
            rgba(111, 222, 241, 0.10) !important;
        }


        /*
         * =====================================================
         * SERVICE NUMBER CIRCLES
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          .border-black\\/10 {
          color:
            rgba(210, 239, 244, 0.72);
        }


        /*
         * =====================================================
         * DISCOUNT BADGE
         *
         * Keep exact shape/size.
         * Only recolor it.
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          .bg-black {
          background:
            #e9fbff !important;

          color:
            #062a35 !important;
        }


        /*
         * =====================================================
         * HORIZONTAL LINE
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          .bg-black\\/10 {
          background-color:
            rgba(111, 222, 241, 0.12) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .bg-black\\/15 {
          background-color:
            rgba(111, 222, 241, 0.16) !important;
        }

        html.ocean-mode
          [data-ocean-product-page]
          .bg-black\\/30 {
          background-color:
            rgba(135, 211, 224, 0.45) !important;
        }


        /*
         * =====================================================
         * BRAND STATEMENT
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page]
          section {
          border-color:
            rgba(111, 222, 241, 0.10);
        }


        /*
         * =====================================================
         * PRODUCT PAGE TRANSITION
         * =====================================================
         */

        html.ocean-mode
          [data-ocean-product-page] {
          transition:
            background-color 500ms ease,
            color 500ms ease;
        }

      `}</style>
    </main>
  );
}