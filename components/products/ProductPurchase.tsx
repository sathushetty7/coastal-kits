"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import AddToCart from "@/components/cart/AddToCart";
import { setBuyNowItem } from "@/lib/checkout/checkout-store";

type ProductVariant = {
  id: string;
  sku: string;
  size: string | null;
  color: string | null;
  variant_name: string | null;
  price_paise: number | null;
  stock_quantity: number;
  reserved_quantity: number;
  is_active: boolean;
};

type ProductPurchaseProps = {
  productId: string;
  productSlug: string;
  productName: string;
  variants: ProductVariant[];
  basePricePaise: number;
  imageUrl: string | null;
};

function formatPrice(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(paise / 100);
}

export default function ProductPurchase({
  productId,
  productSlug,
  productName,
  variants,
  basePricePaise,
  imageUrl,
}: ProductPurchaseProps) {
  const router = useRouter();

  const activeVariants = variants.filter(
    (variant) => variant.is_active,
  );

  const [selectedVariantId, setSelectedVariantId] =
    useState<string | null>(
      activeVariants.find(
        (variant) =>
          variant.stock_quantity -
            variant.reserved_quantity >
          0,
      )?.id ?? null,
    );

  const [quantity, setQuantity] = useState(1);
  const [buyingNow, setBuyingNow] = useState(false);

  const selectedVariant =
    activeVariants.find(
      (variant) =>
        variant.id === selectedVariantId,
    ) ?? null;

  const pricePaise =
    selectedVariant?.price_paise ??
    basePricePaise;

  const availableStock = selectedVariant
    ? Math.max(
        0,
        selectedVariant.stock_quantity -
          selectedVariant.reserved_quantity,
      )
    : 0;

  const totalPrice =
    pricePaise * quantity;

  function selectVariant(
    variantId: string,
  ) {
    setSelectedVariantId(variantId);
    setQuantity(1);
  }

  function decreaseQuantity() {
    setQuantity((current) =>
      Math.max(1, current - 1),
    );
  }

  function increaseQuantity() {
    setQuantity((current) =>
      Math.min(
        availableStock,
        current + 1,
      ),
    );
  }

  function handleBuyNow() {
  if (
    !selectedVariant ||
    availableStock <= 0 ||
    buyingNow
  ) {
    return;
  }

  const safeQuantity = Number(quantity);
  const safePricePaise = Number(pricePaise);

  if (
    !Number.isFinite(safeQuantity) ||
    safeQuantity <= 0
  ) {
    console.error(
      "Invalid Buy Now quantity:",
      quantity,
    );

    return;
  }

  if (
    !Number.isFinite(safePricePaise) ||
    safePricePaise < 0
  ) {
    console.error(
      "Invalid Buy Now price:",
      pricePaise,
    );

    return;
  }

  setBuyingNow(true);

  /*
   * Store ONLY this product as the temporary
   * Buy Now checkout item.
   *
   * This does NOT modify the normal cart.
   */
  setBuyNowItem({
    variantId: selectedVariant.id,
    productId,
    productSlug,
    productName,
    variantName:
      selectedVariant.variant_name,
    sku: selectedVariant.sku,
    size: selectedVariant.size,
    color: selectedVariant.color,
    pricePaise: safePricePaise,
    quantity: safeQuantity,
    imageUrl,
  });

  router.push("/checkout");
}

  return (
    <div className="mt-10">

      {/* Variant selection */}

      {activeVariants.length > 0 && (
        <section>
          <div className="flex items-end justify-between">
            <div>
              <p className="text-sm font-semibold">
                Select size
              </p>

              {selectedVariant && (
                <p className="mt-1 text-xs text-black/40">
                  Selected:{" "}
                  <span className="text-black/65">
                    {selectedVariant.variant_name ||
                      selectedVariant.size ||
                      selectedVariant.color ||
                      selectedVariant.sku}
                  </span>
                </p>
              )}
            </div>

            <button
              type="button"
              className="text-xs font-medium underline underline-offset-4 transition-opacity hover:opacity-50"
            >
              Size guide
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {activeVariants.map(
              (variant) => {
                const available =
                  variant.stock_quantity -
                    variant.reserved_quantity >
                  0;

                const selected =
                  variant.id ===
                  selectedVariantId;

                const label =
                  variant.variant_name ||
                  variant.size ||
                  variant.color ||
                  variant.sku;

                return (
                  <button
                    key={variant.id}
                    type="button"
                    disabled={!available}
                    onClick={() =>
                      selectVariant(
                        variant.id,
                      )
                    }
                    className={`relative min-h-[52px] rounded-xl border px-4 py-3 text-sm font-medium transition-all ${
                      !available
                        ? "cursor-not-allowed border-black/5 bg-black/[0.025] text-black/25"
                        : selected
                          ? "border-black bg-black text-white shadow-sm"
                          : "border-black/12 bg-white hover:border-black hover:bg-black/[0.02]"
                    }`}
                  >
                    {label}

                    {!available && (
                      <span className="mt-0.5 block text-[10px] font-normal uppercase tracking-wide text-black/25">
                        Sold out
                      </span>
                    )}
                  </button>
                );
              },
            )}
          </div>
        </section>
      )}

      {/* Stock status */}

      {selectedVariant && (
        <div className="mt-5 flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${
              availableStock <= 5
                ? "bg-black"
                : "bg-black/40"
            }`}
          />

          <p className="text-xs text-black/50">
            {availableStock <= 5
              ? `Only ${availableStock} ${
                  availableStock === 1
                    ? "piece"
                    : "pieces"
                } left`
              : "In stock and ready to ship"}
          </p>
        </div>
      )}

      {/* Quantity */}

      <section className="mt-7">
        <p className="text-sm font-semibold">
          Quantity
        </p>

        <div className="mt-3 flex w-[140px] items-center justify-between rounded-full border border-black/12 bg-white px-4 py-2">
          <button
            type="button"
            onClick={decreaseQuantity}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-25"
          >
            −
          </button>

          <span className="min-w-[24px] text-center text-sm font-semibold">
            {quantity}
          </span>

          <button
            type="button"
            onClick={increaseQuantity}
            disabled={
              !selectedVariant ||
              availableStock <= quantity
            }
            aria-label="Increase quantity"
            className="flex h-8 w-8 items-center justify-center rounded-full text-lg transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-25"
          >
            +
          </button>
        </div>
      </section>

      {/* Purchase summary */}

      {selectedVariant &&
        availableStock > 0 && (
          <div className="mt-7 flex items-center justify-between border-y border-black/8 py-4">
            <span className="text-sm text-black/45">
              {quantity} ×{" "}
              {formatPrice(pricePaise)}
            </span>

            <span className="text-sm font-semibold">
              {formatPrice(totalPrice)}
            </span>
          </div>
        )}

      {/* Add to cart */}

      <div className="mt-6">
        {selectedVariant &&
        availableStock > 0 ? (
          <AddToCart
            variantId={selectedVariant.id}
            productId={productId}
            productSlug={productSlug}
            productName={productName}
            variantName={
              selectedVariant.variant_name
            }
            sku={selectedVariant.sku}
            size={selectedVariant.size}
            color={selectedVariant.color}
            pricePaise={pricePaise}
            quantity={quantity}
            imageUrl={imageUrl}
            disabled={false}
          />
        ) : (
          <button
            type="button"
            disabled
            className="h-14 w-full cursor-not-allowed rounded-full bg-black/10 px-6 text-sm font-semibold text-black/30"
          >
            {selectedVariant
              ? "Sold out"
              : activeVariants.length > 0
                ? "Select a size"
                : "Unavailable"}
          </button>
        )}
      </div>

      {/* Buy now */}

      <button
        type="button"
        onClick={handleBuyNow}
        disabled={
          !selectedVariant ||
          availableStock <= 0 ||
          buyingNow
        }
        className="mt-3 h-14 w-full rounded-full border border-black px-6 text-sm font-semibold transition-all hover:bg-black hover:text-white disabled:cursor-not-allowed disabled:border-black/10 disabled:text-black/25 disabled:hover:bg-white disabled:hover:text-black/25"
      >
        {buyingNow
          ? "Taking you to checkout..."
          : "Buy it now"}
      </button>

      {/* Reassurance */}

      <p className="mt-4 text-center text-xs leading-5 text-black/35">
        Secure checkout · Carefully packed · Customer support
      </p>
    </div>
  );
}