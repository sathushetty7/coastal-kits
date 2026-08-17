import Link from "next/link";
import ProductCard from "@/components/products/ProductCard";
import { getFeaturedProducts } from "@/lib/products/queries";

export default async function FeaturedProducts() {
  const products = await getFeaturedProducts();

  return (
    <section
      id="featured"
      className="
        featured-products
        relative
        overflow-hidden
        border-t
        border-black/[0.08]
        bg-white
        text-black
      "
    >
      {/* Background glow */}
      <div
        aria-hidden="true"
        className="
          featured-products-glow
          pointer-events-none
          absolute
          -right-32
          top-20
          h-72
          w-72
          rounded-full
          bg-[#dceeff]/30
          blur-3xl
        "
      />

      <div
        className="
          relative
          mx-auto
          max-w-[1440px]
          px-5
          py-20
          sm:px-8
          sm:py-24
          lg:px-12
          lg:py-28
          xl:px-16
        "
      >
        {/* =====================================================
            HEADER
        ====================================================== */}

        <div
          className="
            featured-products-header
            flex
            flex-col
            justify-between
            gap-10
            border-b
            border-black/[0.08]
            pb-10
            sm:flex-row
            sm:items-end
            lg:pb-12
          "
        >
          <div className="max-w-3xl">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="
                  featured-products-line
                  h-px
                  w-9
                  bg-black/30
                "
              />

              <p
                className="
                  featured-products-muted
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.28em]
                "
              >
                Featured Collection
              </p>
            </div>

            <h2
              className="
                featured-products-heading
                mt-5
                max-w-3xl
                text-[2.2rem]
                font-semibold
                leading-[0.98]
                tracking-[-0.055em]
                sm:text-5xl
                lg:text-[4rem]
              "
            >
              The latest from

              <span
                className="
                  featured-products-heading-muted
                  block
                  text-black/55
                "
              >
                Coastal Kits.
              </span>
            </h2>

            <p
              className="
                featured-products-description
                mt-6
                max-w-xl
                text-sm
                leading-7
                sm:text-[15px]
              "
            >
              Jerseys and sportswear selected for the latest
              Coastal Kits collection — made for the game,
              the culture, and everything in between.
            </p>
          </div>

          {/* View all */}
          <Link
            href="/shop"
            className="
              featured-products-view-all
              group
              relative
              flex
              w-fit
              shrink-0
              items-center
              gap-3
              pb-1
              text-[11px]
              font-semibold
              uppercase
              tracking-[0.18em]
              transition-opacity
              duration-300
              hover:opacity-60
              focus:outline-none
              focus-visible:rounded-sm
              focus-visible:ring-2
              focus-visible:ring-black/30
              focus-visible:ring-offset-4
            "
          >
            <span>View all products</span>

            <span
              aria-hidden="true"
              className="
                text-base
                leading-none
                transition-transform
                duration-300
                ease-out
                group-hover:translate-x-1
              "
            >
              →
            </span>

            <span
              aria-hidden="true"
              className="
                featured-products-link-line
                absolute
                bottom-0
                left-0
                h-px
                w-full
                origin-left
                bg-black
                transition-transform
                duration-300
                ease-out
                group-hover:scale-x-0
              "
            />
          </Link>
        </div>

        {/* =====================================================
            PRODUCTS
        ====================================================== */}

        {products.length > 0 ? (
          <div
            className="
              mt-10
              grid
              grid-cols-2
              gap-x-3
              gap-y-10
              sm:mt-12
              sm:gap-x-5
              sm:gap-y-14
              lg:grid-cols-4
              lg:gap-x-6
              lg:gap-y-16
            "
          >
            {products.map((product) => (
              <div
                key={product.id}
                className="
                  transition-transform
                  duration-500
                  ease-out
                  hover:-translate-y-1
                "
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        ) : (
          /* ===================================================
             EMPTY COLLECTION
          ==================================================== */

          <div
            className="
              featured-products-empty
              relative
              mt-10
              overflow-hidden
              border
              border-black/[0.08]
              bg-[#f6f6f3]
              px-6
              py-20
              sm:mt-12
              sm:px-10
              sm:py-24
            "
          >
            <div
              aria-hidden="true"
              className="
                featured-products-empty-line
                absolute
                left-1/2
                top-0
                h-px
                w-24
                -translate-x-1/2
                bg-black/20
              "
            />

            <div className="relative mx-auto max-w-md text-center">
              <p
                className="
                  featured-products-muted
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.28em]
                "
              >
                Collection Update
              </p>

              <p
                className="
                  featured-products-heading
                  mt-5
                  text-xl
                  font-semibold
                  tracking-[-0.025em]
                  sm:text-2xl
                "
              >
                Something new is on the way.
              </p>

              <p
                className="
                  featured-products-description
                  mx-auto
                  mt-3
                  max-w-sm
                  text-sm
                  leading-6
                "
              >
                New jerseys and sportswear will appear here as
                they are added to the collection.
              </p>

              <Link
                href="/shop"
                className="
                  featured-products-empty-button
                  group
                  mt-8
                  inline-flex
                  h-12
                  items-center
                  gap-3
                  rounded-full
                  bg-black
                  px-6
                  text-[11px]
                  font-semibold
                  uppercase
                  tracking-[0.16em]
                  text-white
                  shadow-[0_8px_24px_rgba(0,0,0,0.12)]
                  transition-all
                  duration-300
                  hover:-translate-y-0.5
                  hover:shadow-[0_12px_30px_rgba(0,0,0,0.18)]
                  focus:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-black/30
                  focus-visible:ring-offset-4
                "
              >
                <span>Explore Collection</span>

                <span
                  aria-hidden="true"
                  className="
                    text-base
                    leading-none
                    transition-transform
                    duration-300
                    group-hover:translate-x-1
                  "
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}