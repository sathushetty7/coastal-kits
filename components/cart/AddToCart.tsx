"use client";

import { useState } from "react";
import { addToCart } from "@/lib/cart/cart-store";

type AddToCartProps = {
  variantId: string;
  productId: string;
  productSlug: string;
  productName: string;
  variantName: string | null;
  sku: string;
  size: string | null;
  color: string | null;
  pricePaise: number;
  quantity?: number;
  imageUrl: string | null;
  disabled?: boolean;
};

export default function AddToCart({
  variantId,
  productId,
  productSlug,
  productName,
  variantName,
  sku,
  size,
  color,
  pricePaise,
  quantity = 1,
  imageUrl,
  disabled = false,
}: AddToCartProps) {
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (disabled) {
      return;
    }

    const safeQuantity = Number(quantity);
    const safePricePaise = Number(pricePaise);

    if (
      !Number.isFinite(safeQuantity) ||
      safeQuantity <= 0
    ) {
      console.error(
        "Invalid AddToCart quantity:",
        quantity,
      );

      return;
    }

    if (
      !Number.isFinite(safePricePaise) ||
      safePricePaise < 0
    ) {
      console.error(
        "Invalid AddToCart price:",
        pricePaise,
      );

      return;
    }

    addToCart({
      variantId,
      productId,
      productSlug,
      productName,
      variantName,
      sku,
      size,
      color,
      pricePaise: safePricePaise,
      quantity: safeQuantity,
      imageUrl,
    });

    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 1800);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleAdd}
        disabled={disabled}
        aria-live="polite"
        className={`coastal-add-to-cart group relative isolate flex h-14 w-full items-center justify-center overflow-hidden rounded-full border px-6 text-[13px] font-semibold uppercase tracking-[0.12em] transition-[transform,background-color,border-color,box-shadow,opacity] duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2 active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none ${
          added
            ? "coastal-add-to-cart-added"
            : ""
        }`}
      >
        {/* Animated shine */}
        <span
          aria-hidden="true"
          className="coastal-add-to-cart-shine absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 opacity-0 transition-all duration-700 ease-out group-hover:left-[120%] group-hover:opacity-100"
        />

        {/* Content */}
        <span
          className={`relative flex items-center justify-center gap-2.5 transition-transform duration-300 ease-out ${
            added
              ? "scale-[1.01]"
              : "group-hover:scale-[1.015]"
          }`}
        >
          {added ? (
            <>
              <span
                aria-hidden="true"
                className="coastal-add-to-cart-check flex h-5 w-5 items-center justify-center rounded-full border"
              >
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  className="h-3 w-3"
                >
                  <path
                    d="M3.25 8.25 6.4 11.4 12.75 5"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>

              <span>
                Added {quantity}{" "}
                {quantity === 1
                  ? "item"
                  : "items"}{" "}
                to Bag
              </span>
            </>
          ) : (
            <>
              <span>Add to Bag</span>

              <svg
                aria-hidden="true"
                viewBox="0 0 18 18"
                fill="none"
                className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
              >
                <path
                  d="M3.5 9h10.25M9.75 4.75 14 9l-4.25 4.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </>
          )}
        </span>
      </button>

      <style jsx>{`
        /*
         * =========================================================
         * DEFAULT / LIGHT MODE
         * =========================================================
         *
         * Nothing ocean-specific is applied here.
         *
         * This keeps the normal Light Mode button exactly in the
         * premium black-and-white Coastal Kits style.
         */

        .coastal-add-to-cart {
          background: #000000;
          border-color: #000000;
          color: #ffffff;
          box-shadow:
            0 8px 24px rgba(0, 0, 0, 0.12);
        }

        .coastal-add-to-cart:hover {
          background: #171717;
          box-shadow:
            0 14px 34px rgba(0, 0, 0, 0.18);
        }

        .coastal-add-to-cart:focus-visible {
          outline: none;
        }

        .coastal-add-to-cart-shine {
          background: rgba(255, 255, 255, 0.1);
        }

        .coastal-add-to-cart-check {
          border-color: rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.1);
        }

        /*
         * =========================================================
         * OCEAN MODE
         * =========================================================
         *
         * Supports the common Ocean Mode selectors used by the
         * Coastal Kits theme:
         *
         * html.ocean-mode
         * body.ocean-mode
         * [data-theme="ocean"]
         * [data-mode="ocean"]
         *
         * Therefore this component does not require Light Mode to
         * be permanently converted into Ocean Mode.
         */

        :global(html.ocean-mode)
          .coastal-add-to-cart,
        :global(body.ocean-mode)
          .coastal-add-to-cart,
        :global(html[data-theme="ocean"])
          .coastal-add-to-cart,
        :global(body[data-theme="ocean"])
          .coastal-add-to-cart,
        :global(html[data-mode="ocean"])
          .coastal-add-to-cart,
        :global(body[data-mode="ocean"])
          .coastal-add-to-cart {
          background:
            linear-gradient(
              135deg,
              #06323c 0%,
              #062b35 48%,
              #041f28 100%
            );

          border-color:
            rgba(69, 224, 239, 0.42);

          color: #f3fdff;

          box-shadow:
            0 10px 30px
              rgba(0, 0, 0, 0.28),
            0 0 0 1px
              rgba(67, 218, 233, 0.04);
        }

        :global(html.ocean-mode)
          .coastal-add-to-cart:hover,
        :global(body.ocean-mode)
          .coastal-add-to-cart:hover,
        :global(html[data-theme="ocean"])
          .coastal-add-to-cart:hover,
        :global(body[data-theme="ocean"])
          .coastal-add-to-cart:hover,
        :global(html[data-mode="ocean"])
          .coastal-add-to-cart:hover,
        :global(body[data-mode="ocean"])
          .coastal-add-to-cart:hover {
          background:
            linear-gradient(
              135deg,
              #07414d 0%,
              #063640 48%,
              #052730 100%
            );

          border-color:
            rgba(83, 231, 242, 0.72);

          box-shadow:
            0 14px 36px
              rgba(0, 0, 0, 0.32),
            0 0 24px
              rgba(54, 214, 230, 0.08);
        }

        :global(html.ocean-mode)
          .coastal-add-to-cart-shine,
        :global(body.ocean-mode)
          .coastal-add-to-cart-shine,
        :global(html[data-theme="ocean"])
          .coastal-add-to-cart-shine,
        :global(body[data-theme="ocean"])
          .coastal-add-to-cart-shine,
        :global(html[data-mode="ocean"])
          .coastal-add-to-cart-shine,
        :global(body[data-mode="ocean"])
          .coastal-add-to-cart-shine {
          background:
            linear-gradient(
              90deg,
              transparent,
              rgba(102, 239, 248, 0.22),
              transparent
            );
        }

        :global(html.ocean-mode)
          .coastal-add-to-cart-check,
        :global(body.ocean-mode)
          .coastal-add-to-cart-check,
        :global(html[data-theme="ocean"])
          .coastal-add-to-cart-check,
        :global(body[data-theme="ocean"])
          .coastal-add-to-cart-check,
        :global(html[data-mode="ocean"])
          .coastal-add-to-cart-check,
        :global(body[data-mode="ocean"])
          .coastal-add-to-cart-check {
          border-color:
            rgba(93, 232, 241, 0.55);

          background:
            rgba(67, 216, 230, 0.14);

          color: #8cf4fa;
        }

        /*
         * Added state in Ocean Mode.
         */

        :global(html.ocean-mode)
          .coastal-add-to-cart-added,
        :global(body.ocean-mode)
          .coastal-add-to-cart-added,
        :global(html[data-theme="ocean"])
          .coastal-add-to-cart-added,
        :global(body[data-theme="ocean"])
          .coastal-add-to-cart-added,
        :global(html[data-mode="ocean"])
          .coastal-add-to-cart-added,
        :global(body[data-mode="ocean"])
          .coastal-add-to-cart-added {
          background:
            linear-gradient(
              135deg,
              #0a5966 0%,
              #07434e 50%,
              #052d36 100%
            );

          border-color:
            rgba(102, 238, 246, 0.72);

          color: #f4feff;

          box-shadow:
            0 12px 32px
              rgba(0, 0, 0, 0.3),
            0 0 28px
              rgba(59, 221, 235, 0.1);
        }

        /*
         * =========================================================
         * REDUCED MOTION
         * =========================================================
         */

        @media (prefers-reduced-motion: reduce) {
          .coastal-add-to-cart,
          .coastal-add-to-cart *,
          .coastal-add-to-cart::before,
          .coastal-add-to-cart::after {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </>
  );
}