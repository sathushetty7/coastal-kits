"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type ProductImage = {
  id: string;
  image_url: string;
  alt_text: string | null;
  sort_order: number;
};

type ProductVariant = {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  variant_name: string | null;
  price_paise: number | null;
  stock_quantity: number;
  is_active: boolean;
};

type Product = {
  id: string;
  name: string;
  slug: string;
  short_description: string | null;
  base_price_paise: number;
  compare_at_price_paise: number | null;
  is_featured: boolean;
  product_images: ProductImage[];
  product_variants: ProductVariant[];
};

function formatPrice(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

export default function ProductCard({
  product,
}: {
  product: Product;
}) {
  const [isWishlisted, setIsWishlisted] =
    useState(false);

  const [heartAnimating, setHeartAnimating] =
    useState(false);

  const [wishlistLoading, setWishlistLoading] =
    useState(false);

  /*
   * =========================================================
   * LOAD WISHLIST STATUS
   * =========================================================
   */

  useEffect(() => {
    let cancelled = false;

    async function loadWishlistStatus() {
      try {
        const response = await fetch(
          `/api/wishlist?productId=${encodeURIComponent(
            product.id,
          )}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          },
        );

        if (!response.ok) {
          return;
        }

        const data = await response.json();

        if (!cancelled) {
          setIsWishlisted(
            data?.wishlisted === true,
          );
        }
      } catch (error) {
        console.error(
          "WISHLIST STATUS ERROR:",
          error,
        );
      }
    }

    loadWishlistStatus();

    return () => {
      cancelled = true;
    };
  }, [product.id]);

  /*
   * =========================================================
   * PRODUCT DATA
   * =========================================================
   */

  const images = [
    ...product.product_images,
  ].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  const primaryImage = images[0];

  const price =
    product.product_variants.find(
      (variant) =>
        variant.is_active &&
        variant.price_paise !== null,
    )?.price_paise ??
    product.base_price_paise;

  const hasDiscount =
    product.compare_at_price_paise !== null &&
    product.compare_at_price_paise > price;

  const allVariantsInactive =
    product.product_variants.length > 0 &&
    product.product_variants.every(
      (variant) => !variant.is_active,
    );

  const allVariantsOutOfStock =
    product.product_variants.length > 0 &&
    product.product_variants.every(
      (variant) =>
        !variant.is_active ||
        variant.stock_quantity <= 0,
    );

  const soldOut =
    allVariantsInactive ||
    allVariantsOutOfStock;

  /*
   * =========================================================
   * WISHLIST CLICK
   * =========================================================
   */

  async function handleWishlistClick(
    event: React.MouseEvent<HTMLButtonElement>,
  ) {
    event.preventDefault();
    event.stopPropagation();

    if (wishlistLoading) {
      return;
    }

    const previousState = isWishlisted;

    setHeartAnimating(true);

    window.setTimeout(() => {
      setHeartAnimating(false);
    }, 450);

    setWishlistLoading(true);

    /*
     * Optimistic UI
     */

    setIsWishlisted(!previousState);

    try {
      const response = previousState
        ? await fetch("/api/wishlist", {
            method: "DELETE",
            headers: {
              "Content-Type":
                "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              productId: product.id,
            }),
          })
        : await fetch("/api/wishlist", {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              productId: product.id,
            }),
          });

      const data = await response.json();

      if (response.status === 401) {
        setIsWishlisted(previousState);

        alert(
          "Please log in to use your wishlist.",
        );

        return;
      }

      if (!response.ok) {
        console.error(
          "WISHLIST API ERROR:",
          data,
        );

        setIsWishlisted(previousState);

        alert(
          data?.error ||
            "Unable to update your wishlist.",
        );

        return;
      }

      setIsWishlisted(
        data?.wishlisted === true,
      );
    } catch (error) {
      console.error(
        "WISHLIST REQUEST ERROR:",
        error,
      );

      setIsWishlisted(previousState);

      alert(
        "Unable to update your wishlist. Please try again.",
      );
    } finally {
      setWishlistLoading(false);
    }
  }

  return (
    <article
      className="
        group
        relative
        transform-gpu
      "
    >
      {/* =====================================================
          PRODUCT IMAGE
      ====================================================== */}

      <Link
        href={`/products/${product.slug}`}
        className="block"
      >
        <div
          className="
            relative
            aspect-[4/5]
            overflow-hidden
            rounded-[18px]
            bg-[#f3f3f0]
            transform-gpu
          "
        >
          {primaryImage ? (
            <img
              src={primaryImage.image_url}
              alt={
                primaryImage.alt_text ||
                product.name
              }
              draggable={false}
              className="
                h-full
                w-full
                object-cover
                transform-gpu
                will-change-transform
                transition-transform
                duration-[1800ms]
                ease-[cubic-bezier(0.16,1,0.3,1)]
                group-hover:scale-[1.012]
              "
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span
                className="
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.25em]
                  text-black/25
                "
              >
                Coastal Kits
              </span>
            </div>
          )}

          {/* =================================================
              BOTTOM IMAGE GRADIENT
          ================================================== */}

          <div
            aria-hidden="true"
            className="
              pointer-events-none
              absolute
              inset-x-0
              bottom-0
              h-24
              bg-gradient-to-t
              from-black/10
              to-transparent
              opacity-0
              transition-opacity
              duration-[900ms]
              ease-[cubic-bezier(0.16,1,0.3,1)]
              group-hover:opacity-100
            "
          />

          {/* =================================================
              STATUS
          ================================================== */}

          {soldOut && (
            <div
              className="
                absolute
                left-4
                top-4
                rounded-full
                bg-white/90
                px-3
                py-1.5
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.12em]
                text-black
                backdrop-blur
              "
            >
              Sold out
            </div>
          )}

          {!soldOut &&
            product.is_featured && (
              <div
                className="
                  absolute
                  left-4
                  top-4
                  rounded-full
                  bg-black
                  px-3
                  py-1.5
                  text-[10px]
                  font-semibold
                  uppercase
                  tracking-[0.12em]
                  text-white
                "
              >
                Featured
              </div>
            )}

          {/* =================================================
              WISHLIST
          ================================================== */}

          <button
            type="button"
            aria-label={
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            disabled={wishlistLoading}
            onClick={handleWishlistClick}
            className={`
              absolute
              right-4
              top-4
              z-20
              flex
              h-9
              w-9
              items-center
              justify-center
              rounded-full
              backdrop-blur-md
              transform-gpu
              transition-transform
              duration-[500ms]
              ease-[cubic-bezier(0.16,1,0.3,1)]
              hover:scale-110
              disabled:cursor-default
              disabled:opacity-70
              ${
                isWishlisted
                  ? "text-red-500"
                  : "text-black"
              }
            `}
          >
            <span
              className={`
                inline-block
                text-[20px]
                leading-none
                transition-transform
                duration-[450ms]
                ease-out
                ${
                  heartAnimating
                    ? "scale-[1.35]"
                    : "scale-100"
                }
              `}
            >
              {isWishlisted
                ? "♥"
                : "♡"}
            </span>
          </button>
        </div>
      </Link>

      {/* =====================================================
          PRODUCT INFORMATION
      ====================================================== */}

      <div className="mt-4">
        <Link
          href={`/products/${product.slug}`}
          className="block min-w-0"
        >
          <h3
            className="
              text-[14px]
              font-medium
              uppercase
              leading-[1.3]
              tracking-[0.025em]
              text-black
              transition-opacity
              duration-300
              ease-out
              hover:opacity-55
              sm:text-[15px]
            "
            style={{
              fontFamily:
                '"Avenir Next", "Futura", "Century Gothic", "Trebuchet MS", sans-serif',
            }}
          >
            {product.name}
          </h3>
        </Link>

        {/* =================================================
            DESCRIPTION
        ================================================== */}

        {product.short_description && (
          <p
            className="
              mt-1.5
              line-clamp-1
              text-xs
              leading-5
              text-black/40
            "
          >
            {product.short_description}
          </p>
        )}

        {/* =================================================
            PRICE
        ================================================== */}

        <div className="mt-2.5 flex items-baseline gap-2">
          <span
            className="
              text-[17px]
              font-semibold
              leading-none
              tracking-[-0.025em]
              text-black
            "
            style={{
              fontFamily:
                '"Baskerville", "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif',
            }}
          >
            {formatPrice(price)}
          </span>

          {hasDiscount && (
            <span
              className="
                text-[12px]
                leading-none
                text-black/30
                line-through
              "
              style={{
                fontFamily:
                  '"Baskerville", "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif',
              }}
            >
              {formatPrice(
                product.compare_at_price_paise!,
              )}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}