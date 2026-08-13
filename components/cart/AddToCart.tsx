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

    if (!Number.isFinite(safeQuantity) || safeQuantity <= 0) {
      console.error("Invalid AddToCart quantity:", quantity);

      return;
    }

    if (!Number.isFinite(safePricePaise) || safePricePaise < 0) {
      console.error("Invalid AddToCart price:", pricePaise);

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
    <button
      type="button"
      onClick={handleAdd}
      disabled={disabled}
      aria-live="polite"
      className={[
        "group relative isolate flex h-14 w-full items-center justify-center overflow-hidden",
        "rounded-full border px-6",
        "text-[13px] font-semibold uppercase tracking-[0.12em]",
        "transition-[transform,background-color,border-color,box-shadow,opacity]",
        "duration-300 ease-out",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-2",
        "active:scale-[0.985]",
        "disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none",
        added
          ? "border-black bg-[#171717] text-white shadow-[0_10px_30px_rgba(0,0,0,0.16)]"
          : "border-black bg-black text-white shadow-[0_8px_24px_rgba(0,0,0,0.12)] hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(0,0,0,0.18)]",
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className="absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/10 opacity-0 transition-all duration-700 ease-out group-hover:left-[120%] group-hover:opacity-100"
      />

      <span
        className={[
          "relative flex items-center justify-center gap-2.5",
          "transition-transform duration-300 ease-out",
          added ? "scale-[1.01]" : "group-hover:scale-[1.015]",
        ].join(" ")}
      >
        {added ? (
          <>
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-full border border-white/30 bg-white/10"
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
              Added {quantity} {quantity === 1 ? "item" : "items"} to Bag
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

      <style jsx>{`
        @media (prefers-reduced-motion: reduce) {
          button,
          button *,
          button::before,
          button::after {
            transition: none !important;
            animation: none !important;
          }
        }
      `}</style>
    </button>
  );
}