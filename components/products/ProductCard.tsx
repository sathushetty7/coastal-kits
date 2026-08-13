"use client";

import Link from "next/link";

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
  const images = [...product.product_images].sort(
    (a, b) => a.sort_order - b.sort_order,
  );

  const primaryImage = images[0];

  const price =
    product.product_variants.find(
      (variant) =>
        variant.is_active &&
        variant.price_paise !== null,
    )?.price_paise ?? product.base_price_paise;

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
    allVariantsInactive || allVariantsOutOfStock;

  return (
    <article className="group relative">

      {/* Product image */}

      <Link
        href={`/products/${product.slug}`}
        className="block"
      >
        <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] bg-[#f3f3f0]">

          {primaryImage ? (
            <img
              src={primaryImage.image_url}
              alt={
                primaryImage.alt_text ||
                product.name
              }
              draggable={false}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
            />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="text-[10px] font-semibold uppercase tracking-[0.25em] text-black/25">
                Coastal Kits
              </span>
            </div>
          )}


          {/* Bottom image gradient */}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/10 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          />


          {/* Status */}

          {soldOut && (
            <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-black backdrop-blur">
              Sold out
            </div>
          )}

          {!soldOut && product.is_featured && (
            <div className="absolute left-4 top-4 rounded-full bg-black px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white">
              Featured
            </div>
          )}


          {/* Wishlist */}

          <button
            type="button"
            aria-label={`Add ${product.name} to wishlist`}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
            }}
            className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-base text-black backdrop-blur transition-all duration-300 hover:scale-105 hover:bg-white"
          >
            ♡
          </button>

        </div>
      </Link>


      {/* Product information */}

      <div className="mt-4">

        <div className="flex items-start justify-between gap-4">

          <Link
            href={`/products/${product.slug}`}
            className="min-w-0"
          >
            <h3 className="text-sm font-semibold tracking-tight transition-opacity duration-200 hover:opacity-55 sm:text-base">
              {product.name}
            </h3>
          </Link>

        </div>


        {product.short_description && (
          <p className="mt-1.5 line-clamp-1 text-xs leading-5 text-black/40">
            {product.short_description}
          </p>
        )}


        {/* Price */}

        <div className="mt-2.5 flex items-center gap-2">

          <span className="text-sm font-semibold">
            {formatPrice(price)}
          </span>

          {hasDiscount && (
            <span className="text-xs text-black/30 line-through">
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