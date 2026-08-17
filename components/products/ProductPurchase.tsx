"use client";

import {
  useEffect,
  useState,
} from "react";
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

  /*
   * =========================================================
   * OCEAN MODE
   * =========================================================
   */

  const [oceanMode, setOceanMode] = useState(false);

  useEffect(() => {
    const updateOceanMode = () => {
      setOceanMode(
        document.documentElement.classList.contains(
          "ocean-mode",
        ),
      );
    };

    updateOceanMode();

    const observer = new MutationObserver(
      updateOceanMode,
    );

    observer.observe(
      document.documentElement,
      {
        attributes: true,
        attributeFilter: ["class"],
      },
    );

    return () => {
      observer.disconnect();
    };
  }, []);

  /*
   * =========================================================
   * VARIANTS
   * =========================================================
   */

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

  /*
   * =========================================================
   * VARIANT SELECTION
   * =========================================================
   */

  function selectVariant(
    variantId: string,
  ) {
    setSelectedVariantId(variantId);
    setQuantity(1);
  }

  /*
   * =========================================================
   * QUANTITY
   * =========================================================
   */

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

  /*
   * =========================================================
   * BUY NOW
   * =========================================================
   */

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

  /*
   * =========================================================
   * STYLE HELPERS
   * =========================================================
   */

  const headingClass = oceanMode
    ? "text-[#eefcff]"
    : "text-black";

  const mutedClass = oceanMode
    ? "text-[#a8d9e1]/60"
    : "text-black/40";

  const secondaryClass = oceanMode
    ? "text-[#c4edf3]/80"
    : "text-black/65";

  const variantBaseClass = oceanMode
    ? "border-[#7ee7f4]/20 bg-[#062b36]/80 text-[#d9f7fb] shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_6px_18px_rgba(0,0,0,0.18)]"
    : "border-black/12 bg-white text-black hover:border-black hover:bg-black/[0.02]";

  const quantityClass = oceanMode
    ? "border-[#7ee7f4]/20 bg-[#062b36]/80 text-[#eafcff] shadow-[inset_0_1px_0_rgba(255,255,255,0.04),0_8px_22px_rgba(0,0,0,0.18)]"
    : "border-black/12 bg-white text-black";

  const quantityButtonClass = oceanMode
    ? "text-[#c8f0f5] hover:bg-[#7ee7f4]/10 hover:text-white"
    : "text-black hover:bg-black/5";

  const summaryClass = oceanMode
    ? "border-[#7ee7f4]/15"
    : "border-black/8";

  /*
   * =========================================================
   * RENDER
   * =========================================================
   */

  return (
    <div
      className={`
        mt-10
        transition-colors
        duration-500
        ${
          oceanMode
            ? "text-[#e9fbff]"
            : "text-black"
        }
      `}
    >
      {/* =====================================================
          VARIANT SELECTION
      ====================================================== */}

      {activeVariants.length > 0 && (
        <section>
          <div className="flex items-end justify-between">
            <div>
              <p
                className={`
                  bg-transparent
                  text-sm
                  font-semibold
                  ${headingClass}
                `}
              >
                Select size
              </p>

              {selectedVariant && (
                <p
                  className={`
                    mt-1
                    text-xs
                    ${mutedClass}
                  `}
                >
                  Selected:{" "}
                  <span
                    className={secondaryClass}
                  >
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
              className={`
                text-xs
                font-medium
                underline
                underline-offset-4
                transition-opacity
                hover:opacity-50
                ${
                  oceanMode
                    ? "text-[#bfeaf0]"
                    : "text-black"
                }
              `}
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
                    className={`
                      relative
                      min-h-[52px]
                      rounded-xl
                      border
                      px-4
                      py-3
                      text-sm
                      font-medium
                      transition-all
                      duration-300

                      ${
                        !available
                          ? oceanMode
                            ? "cursor-not-allowed border-[#7ee7f4]/7 bg-[#031b22]/50 text-[#9fcbd2]/25"
                            : "cursor-not-allowed border-black/5 bg-black/[0.025] text-black/25"
                          : selected
                            ? oceanMode
                              ? "border-[#19dff7] bg-[#08b9d4] text-[#021d24] shadow-[0_8px_24px_rgba(0,0,0,0.28),0_0_24px_rgba(25,223,247,0.32)]"
                              : "border-black bg-black text-white shadow-sm"
                            : variantBaseClass
                      }

                      ${
                        available &&
                        !selected
                          ? oceanMode
                            ? "hover:border-[#7ee7f4]/50 hover:bg-[#083b48]"
                            : ""
                          : ""
                      }
                    `}
                  >
                    {label}

                    {!available && (
                      <span
                        className={`
                          mt-0.5
                          block
                          text-[10px]
                          font-normal
                          uppercase
                          tracking-wide
                          ${
                            oceanMode
                              ? "text-[#9fcbd2]/25"
                              : "text-black/25"
                          }
                        `}
                      >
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

      {/* =====================================================
          STOCK STATUS
      ====================================================== */}

      {selectedVariant && (
        <div className="mt-5 flex items-center gap-2">
          <span
            className={`
              h-2
              w-2
              rounded-full
              ${
                oceanMode
                  ? "bg-[#7ee7f4] shadow-[0_0_10px_rgba(126,231,244,0.45)]"
                  : availableStock <= 5
                    ? "bg-black"
                    : "bg-black/40"
              }
            `}
          />

          <p
            className={`
              text-xs
              ${mutedClass}
            `}
          >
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

      {/* =====================================================
          QUANTITY
      ====================================================== */}

      <section className="mt-7">
        <p
          className={`
            bg-transparent
            text-sm
            font-semibold
            ${headingClass}
          `}
        >
          Quantity
        </p>

        <div
          className={`
            mt-3
            flex
            w-[140px]
            items-center
            justify-between
            rounded-full
            border
            px-4
            py-2
            ${quantityClass}
          `}
        >
          <button
            type="button"
            onClick={decreaseQuantity}
            disabled={quantity <= 1}
            aria-label="Decrease quantity"
            className={`
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-full
              text-lg
              transition-colors
              disabled:cursor-not-allowed
              disabled:opacity-25
              ${quantityButtonClass}
            `}
          >
            −
          </button>

          <span
            className={`
              min-w-[24px]
              text-center
              text-sm
              font-semibold
              ${headingClass}
            `}
          >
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
            className={`
              flex
              h-8
              w-8
              items-center
              justify-center
              rounded-full
              text-lg
              transition-colors
              disabled:cursor-not-allowed
              disabled:opacity-25
              ${quantityButtonClass}
            `}
          >
            +
          </button>
        </div>
      </section>

      {/* =====================================================
          PURCHASE SUMMARY
      ====================================================== */}

      {selectedVariant &&
        availableStock > 0 && (
          <div
            className={`
              mt-7
              flex
              items-center
              justify-between
              border-y
              py-4
              ${summaryClass}
            `}
          >
            <span
              className={`
                text-sm
                ${mutedClass}
              `}
            >
              {quantity} ×{" "}
              {formatPrice(pricePaise)}
            </span>

            <span
              className={`
                bg-transparent
                text-sm
                font-semibold
                ${headingClass}
              `}
            >
              {formatPrice(totalPrice)}
            </span>
          </div>
        )}

      {/* =====================================================
          ADD TO CART
      ====================================================== */}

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
            className={`
              h-14
              w-full
              cursor-not-allowed
              rounded-full
              px-6
              text-sm
              font-semibold
              ${
                oceanMode
                  ? "border border-[#7ee7f4]/7 bg-[#05252e]/50 text-[#a8d9e1]/25"
                  : "bg-black/10 text-black/30"
              }
            `}
          >
            {selectedVariant
              ? "Sold out"
              : activeVariants.length > 0
                ? "Select a size"
                : "Unavailable"}
          </button>
        )}
      </div>

      {/* =====================================================
          BUY NOW
      ====================================================== */}

      <button
        type="button"
        onClick={handleBuyNow}
        disabled={
          !selectedVariant ||
          availableStock <= 0 ||
          buyingNow
        }
        className={`
          mt-3
          h-14
          w-full
          rounded-full
          border
          px-6
          text-sm
          font-semibold
          transition-all
          duration-300

          ${
            oceanMode
              ? `
                border-[#7ee7f4]/40
                bg-transparent
                text-[#dff9fc]
                hover:border-[#7ee7f4]
                hover:bg-[#7ee7f4]
                hover:text-[#03242d]
                hover:shadow-[0_10px_28px_rgba(0,0,0,0.28),0_0_24px_rgba(126,231,244,0.12)]
              `
              : `
                border-black
                bg-white
                text-black
                hover:bg-black
                hover:text-white
              `
          }

          disabled:cursor-not-allowed
          disabled:border-black/10
          disabled:text-black/25
          disabled:hover:bg-transparent
          disabled:hover:text-black/25
        `}
      >
        {buyingNow
          ? "Taking you to checkout..."
          : "Buy it now"}
      </button>

      {/* =====================================================
          REASSURANCE
      ====================================================== */}

      <p
        className={`
          mt-4
          text-center
          text-xs
          leading-5
          ${mutedClass}
        `}
      >
        Secure checkout · Carefully packed · Customer support
      </p>
    </div>
  );
}