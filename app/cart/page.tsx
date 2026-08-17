"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  clearCart,
  getCart,
  getCartSubtotal,
  removeFromCart,
  updateCartQuantity,
} from "@/lib/cart/cart-store";
import type { Cart } from "@/lib/cart/types";

export default function CartPage() {
  const [cart, setCart] = useState<Cart>({
    items: [],
  });

  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setCart(getCart());
    setLoaded(true);
  }, []);

  function refreshCart() {
    setCart(getCart());
  }

  function changeQuantity(
    variantId: string,
    quantity: number,
  ) {
    updateCartQuantity(variantId, quantity);
    refreshCart();
  }

  function removeItem(variantId: string) {
    removeFromCart(variantId);
    refreshCart();
  }

  function emptyCart() {
    clearCart();
    refreshCart();
  }

  const subtotal = getCartSubtotal();

  const formatPrice = (paise: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(paise / 100);

  /*
   * =========================================================
   * LOADING
   * =========================================================
   */

  if (!loaded) {
    return (
      <main className="cart-page min-h-screen bg-white text-black transition-colors duration-300">
        <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 lg:px-10 lg:py-14">

          <div className="cart-loading-block h-5 w-24 animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />

          <div className="cart-loading-block mt-5 h-12 w-56 animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">

            <div className="space-y-7">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="cart-loading-row flex gap-5 border-b border-black/[0.08] pb-7"
                >
                  <div className="cart-loading-image h-36 w-28 shrink-0 animate-pulse rounded-[14px] bg-[#f2f2ef] motion-reduce:animate-none sm:h-40 sm:w-32" />

                  <div className="flex flex-1 flex-col gap-3">
                    <div className="cart-loading-block h-5 w-40 animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />

                    <div className="cart-loading-block h-4 w-24 animate-pulse rounded bg-black/[0.04] motion-reduce:animate-none" />
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-loading-summary h-[340px] animate-pulse rounded-[20px] bg-[#f5f5f2] motion-reduce:animate-none" />

          </div>
        </div>

        <OceanModeStyles />
      </main>
    );
  }

  /*
   * =========================================================
   * PAGE
   * =========================================================
   */

  return (
    <main className="cart-page min-h-screen bg-white text-black transition-colors duration-300">

      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16 xl:py-20">

        {/* =================================================
            PAGE HEADER
        ================================================= */}

        <header className="cart-header border-b border-black/[0.09] bg-transparent pb-7 transition-colors duration-300 sm:pb-8">

          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">

            <div>

              <div className="flex items-center gap-3">

                <span className="cart-header-line h-px w-7 bg-black/30" />

                <p className="cart-eyebrow text-[10px] font-semibold uppercase tracking-[0.28em] text-black/45">
                  Coastal Kits
                </p>

              </div>

              <h1 className="cart-title mt-4 bg-transparent text-[2.6rem] font-semibold leading-[0.95] tracking-[-0.045em] text-black sm:text-5xl lg:text-[3.6rem]">
                Your Bag
              </h1>

              {cart.items.length > 0 && (
                <p className="cart-header-description mt-3 text-sm text-black/45">
                  {cart.items.length}{" "}
                  {cart.items.length === 1 ? "item" : "items"} selected for
                  checkout.
                </p>
              )}

            </div>

            {cart.items.length > 0 && (
              <button
                type="button"
                onClick={emptyCart}
                className="cart-clear-button group self-start text-left text-xs font-medium uppercase tracking-[0.12em] text-black/45 transition-colors duration-200 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-4 sm:self-auto"
              >
                <span className="cart-clear-label border-b border-black/20 pb-1 transition-colors duration-200 group-hover:border-black">
                  Clear bag
                </span>
              </button>
            )}

          </div>

        </header>


        {/* =================================================
            EMPTY CART
        ================================================= */}

        {cart.items.length === 0 ? (

          <section className="cart-empty relative flex min-h-[58vh] items-center justify-center overflow-hidden py-20 text-center sm:min-h-[62vh]">

            <div
              aria-hidden="true"
              className="cart-empty-circle-one pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.035]"
            />

            <div
              aria-hidden="true"
              className="cart-empty-circle-two pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.035]"
            />

            <div className="relative max-w-md">

              <p className="cart-empty-eyebrow text-[10px] font-semibold uppercase tracking-[0.28em] text-black/35">
                Your bag is empty
              </p>

              <h2 className="cart-empty-title mt-5 text-3xl font-semibold tracking-[-0.035em] text-black sm:text-4xl">
                Nothing here yet.
              </h2>

              <p className="cart-empty-description mx-auto mt-4 max-w-sm text-sm leading-6 text-black/45 sm:text-[15px]">
                Explore the collection and find a piece worth adding to your
                story.
              </p>

              <a
                href="/"
                className="cart-primary-button group mt-9 inline-flex h-12 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_10px_30px_rgba(0,0,0,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                Continue Shopping

                <span
                  aria-hidden="true"
                  className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                >
                  →
                </span>
              </a>

            </div>
          </section>

        ) : (

          /*
           * =================================================
           * CART WITH ITEMS
           * =================================================
           */

          <div className="mt-8 grid gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start xl:gap-16">

            {/* =================================================
                CART ITEMS
            ================================================= */}

            <section aria-label="Cart items">

              <div className="mb-5 flex items-center justify-between">

                <p className="cart-section-eyebrow text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                  Selected pieces
                </p>

                <p className="cart-section-count text-xs text-black/35">
                  {cart.items.length}{" "}
                  {cart.items.length === 1 ? "piece" : "pieces"}
                </p>

              </div>

              <div className="cart-items-list divide-y divide-black/[0.08] border-t border-black/[0.08]">

                {cart.items.map((item) => {

                  const safePrice = Number(item.pricePaise);
                  const safeQuantity = Number(item.quantity);

                  const itemTotal =
                    Number.isFinite(safePrice) &&
                    Number.isFinite(safeQuantity)
                      ? safePrice * safeQuantity
                      : 0;

                  return (
                    <article
                      key={item.variantId}
                      className="cart-item group flex gap-4 py-6 first:pt-6 sm:gap-6 sm:py-7"
                    >

                      {/* Product image */}

                      <div className="cart-product-image relative h-[138px] w-[108px] shrink-0 overflow-hidden rounded-[14px] bg-[#f1f1ee] sm:h-[168px] sm:w-[134px]">

                        {item.imageUrl ? (

                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />

                        ) : (

                          <div className="flex h-full items-center justify-center px-4 text-center">

                            <span className="cart-image-placeholder text-[9px] font-medium uppercase tracking-[0.15em] text-black/25">
                              Coastal Kits
                            </span>

                          </div>

                        )}

                        <div
                          aria-hidden="true"
                          className="cart-image-ring pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/[0.04]"
                        />

                      </div>


                      {/* Product details */}

                      <div className="flex min-w-0 flex-1 flex-col">

                        <div className="flex items-start justify-between gap-4">

                          <div className="min-w-0">

                            {item.productSlug ? (

                              <Link
                                href={`/products/${item.productSlug}`}
                                className="cart-product-name inline-block max-w-full text-[15px] font-semibold leading-5 tracking-[-0.01em] transition-opacity duration-200 hover:opacity-55 focus:outline-none focus-visible:underline focus-visible:underline-offset-4 sm:text-base"
                              >
                                {item.productName}
                              </Link>

                            ) : (

                              <h2 className="cart-product-name text-[15px] font-semibold leading-5 tracking-[-0.01em] sm:text-base">
                                {item.productName}
                              </h2>

                            )}

                            <p className="cart-variant mt-1.5 text-xs leading-5 text-black/45 sm:text-sm">
                              {item.variantName ||
                                item.size ||
                                item.color ||
                                item.sku}
                            </p>

                            {item.color && (
                              <p className="cart-color mt-0.5 text-[11px] leading-5 text-black/35">
                                {item.color}
                              </p>
                            )}

                          </div>


                          <p className="cart-item-price shrink-0 text-sm font-semibold tracking-[-0.01em] sm:text-[15px]">
                            {formatPrice(itemTotal)}
                          </p>

                        </div>


                        {/* Quantity + remove */}

                        <div className="mt-auto flex items-end justify-between gap-4 pt-7">

                          <div className="cart-quantity-control inline-flex h-10 items-center rounded-full border border-black/[0.14] bg-white transition-colors duration-200 hover:border-black/30">

                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(
                                  item.variantId,
                                  item.quantity - 1,
                                )
                              }
                              className="cart-quantity-button flex h-10 w-10 items-center justify-center rounded-full text-[18px] leading-none text-black/60 transition-colors duration-150 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25 focus-visible:ring-inset"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>

                            <span className="cart-quantity-value min-w-5 text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(
                                  item.variantId,
                                  item.quantity + 1,
                                )
                              }
                              className="cart-quantity-button flex h-10 w-10 items-center justify-center rounded-full text-[18px] leading-none text-black/60 transition-colors duration-150 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25 focus-visible:ring-inset"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>

                          </div>


                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            className="cart-remove-button text-[10px] font-medium uppercase tracking-[0.12em] text-black/35 transition-colors duration-200 hover:text-black focus:outline-none focus-visible:underline focus-visible:underline-offset-4"
                          >
                            Remove
                          </button>

                        </div>

                      </div>

                    </article>
                  );
                })}

              </div>


              {/* Continue shopping */}

              <div className="cart-continue mt-7 border-t border-black/[0.08] pt-6">

                <a
                  href="/"
                  className="cart-continue-link group inline-flex items-center text-xs font-semibold uppercase tracking-[0.12em] text-black/55 transition-colors duration-200 hover:text-black"
                >

                  <span
                    aria-hidden="true"
                    className="mr-2 transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none"
                  >
                    ←
                  </span>

                  Continue Shopping

                </a>

              </div>

            </section>


            {/* =================================================
                ORDER SUMMARY
            ================================================= */}

            <aside className="lg:sticky lg:top-6">

              <div className="cart-summary rounded-[20px] bg-[#f4f4f1] p-6 transition-colors duration-300 sm:p-7 lg:p-8">

                <div className="flex items-start justify-between gap-5">

                  <div>

                    <p className="cart-summary-eyebrow text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                      Checkout
                    </p>

                    <h2 className="cart-summary-title mt-2 text-xl font-semibold tracking-[-0.025em] text-black">
                      Order summary
                    </h2>

                  </div>

                  <span className="cart-summary-count text-[10px] font-medium uppercase tracking-[0.14em] text-black/30">
                    {cart.items.length}{" "}
                    {cart.items.length === 1 ? "item" : "items"}
                  </span>

                </div>


                {/* Pricing */}

                <div className="mt-8 space-y-4 text-sm">

                  <div className="flex items-center justify-between gap-5">

                    <span className="cart-summary-label text-black/50">
                      Subtotal
                    </span>

                    <span className="cart-summary-value font-medium">
                      {formatPrice(subtotal)}
                    </span>

                  </div>


                  <div className="flex items-start justify-between gap-5">

                    <span className="cart-summary-label text-black/50">
                      Shipping
                    </span>

                    <span className="cart-summary-shipping max-w-[150px] text-right text-xs leading-5 text-black/40">
                      Calculated at checkout
                    </span>

                  </div>

                </div>


                {/* Total */}

                <div className="cart-summary-total mt-7 border-t border-black/[0.1] pt-6">

                  <div className="flex items-end justify-between gap-5">

                    <span className="cart-total-label text-sm font-semibold">
                      Total
                    </span>

                    <span className="cart-total-value text-xl font-semibold tracking-[-0.02em]">
                      {formatPrice(subtotal)}
                    </span>

                  </div>

                </div>


                {/* Checkout */}

                <Link
                  href="/checkout"
                  className="cart-checkout-button group mt-7 flex h-14 w-full items-center justify-center rounded-full bg-black text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_12px_30px_rgba(0,0,0,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >

                  <span>
                    Checkout
                  </span>

                  <span
                    aria-hidden="true"
                    className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  >
                    →
                  </span>

                </Link>


                <p className="cart-summary-note mt-4 text-center text-[11px] leading-5 text-black/40">
                  Taxes and final shipping charges are calculated during
                  checkout.
                </p>

              </div>


              {/* Brand reassurance */}

              <div className="cart-brand-note mt-6 hidden border-t border-black/[0.08] pt-6 sm:block">

                <p className="cart-brand-eyebrow text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                  Coastal Kits
                </p>

                <p className="cart-brand-description mt-2 max-w-[280px] text-xs leading-5 text-black/40">
                  Premium pieces, made for the stories you wear.
                </p>

              </div>

            </aside>

          </div>
        )}

      </div>

      <OceanModeStyles />

    </main>
  );
}


/*
 * ===========================================================
 * OCEAN MODE STYLES
 *
 * The existing Ocean Mode state is inherited from the
 * site's `.ocean-mode` ancestor.
 *
 * IMPORTANT:
 * No detached dark rectangle is placed behind the
 * page heading. The header remains transparent.
 * ===========================================================
 */

function OceanModeStyles() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          /*
           * =================================================
           * PAGE
           * =================================================
           */

          .ocean-mode .cart-page {
            background:
              linear-gradient(
                180deg,
                #031a21 0%,
                #06252d 48%,
                #031a21 100%
              ) !important;

            color: #effcff !important;
          }


          /*
           * =================================================
           * HEADER
           *
           * TRANSPARENT — no dark rectangle.
           * =================================================
           */

          .ocean-mode .cart-header {
            background: transparent !important;
            border-color: rgba(103, 232, 249, 0.10) !important;
            box-shadow: none !important;
          }

          .ocean-mode .cart-header-line {
            background: #22d3ee !important;
            box-shadow:
              0 0 12px rgba(34, 211, 238, 0.45);
          }

          .ocean-mode .cart-eyebrow {
            color: rgba(103, 232, 249, 0.58) !important;
          }

          .ocean-mode .cart-title {
            background: transparent !important;
            color: #effcff !important;
          }

          .ocean-mode .cart-header-description {
            color: rgba(220, 247, 250, 0.46) !important;
          }

          .ocean-mode .cart-clear-button {
            color: rgba(207, 250, 254, 0.55) !important;
          }

          .ocean-mode .cart-clear-button:hover {
            color: #a5f3fc !important;
          }

          .ocean-mode .cart-clear-label {
            border-color: rgba(103, 232, 249, 0.18) !important;
          }

          .ocean-mode .cart-clear-button:hover .cart-clear-label {
            border-color: rgba(103, 232, 249, 0.65) !important;
          }


          /*
           * =================================================
           * EMPTY CART
           * =================================================
           */

          .ocean-mode .cart-empty-circle-one,
          .ocean-mode .cart-empty-circle-two {
            border-color: rgba(103, 232, 249, 0.065) !important;
          }

          .ocean-mode .cart-empty-eyebrow {
            color: rgba(103, 232, 249, 0.52) !important;
          }

          .ocean-mode .cart-empty-title {
            color: #effcff !important;
          }

          .ocean-mode .cart-empty-description {
            color: rgba(220, 247, 250, 0.44) !important;
          }


          /*
           * =================================================
           * PRIMARY BUTTON
           * =================================================
           */

          .ocean-mode .cart-primary-button,
          .ocean-mode .cart-checkout-button {
            background:
              linear-gradient(
                135deg,
                #087083,
                #075968
              ) !important;

            color: #ecfeff !important;

            box-shadow:
              0 10px 30px rgba(0, 0, 0, 0.22),
              0 0 22px rgba(34, 211, 238, 0.06) !important;
          }

          .ocean-mode .cart-primary-button:hover,
          .ocean-mode .cart-checkout-button:hover {
            background:
              linear-gradient(
                135deg,
                #0a8195,
                #086778
              ) !important;

            box-shadow:
              0 14px 34px rgba(0, 0, 0, 0.28),
              0 0 28px rgba(34, 211, 238, 0.12) !important;
          }


          /*
           * =================================================
           * CART SECTION
           * =================================================
           */

          .ocean-mode .cart-section-eyebrow {
            color: rgba(103, 232, 249, 0.48) !important;
          }

          .ocean-mode .cart-section-count {
            color: rgba(207, 250, 254, 0.30) !important;
          }

          .ocean-mode .cart-items-list {
            border-color: rgba(103, 232, 249, 0.10) !important;
            --tw-divide-opacity: 1;
          }

          .ocean-mode .cart-items-list > :not([hidden]) ~ :not([hidden]) {
            border-color: rgba(103, 232, 249, 0.085) !important;
          }


          /*
           * =================================================
           * PRODUCT IMAGE
           * =================================================
           */

          .ocean-mode .cart-product-image {
            background:
              linear-gradient(
                145deg,
                #0a343e,
                #06252d
              ) !important;
          }

          .ocean-mode .cart-image-placeholder {
            color: rgba(103, 232, 249, 0.35) !important;
          }

          .ocean-mode .cart-image-ring {
            --tw-ring-color: rgba(103, 232, 249, 0.10) !important;
          }


          /*
           * =================================================
           * PRODUCT TEXT
           * =================================================
           */

          .ocean-mode .cart-product-name {
            color: #effcff !important;
          }

          .ocean-mode .cart-product-name:hover {
            color: #a5f3fc !important;
          }

          .ocean-mode .cart-variant {
            color: rgba(220, 247, 250, 0.46) !important;
          }

          .ocean-mode .cart-color {
            color: rgba(103, 232, 249, 0.35) !important;
          }

          .ocean-mode .cart-item-price {
            color: #effcff !important;
          }


          /*
           * =================================================
           * QUANTITY CONTROL
           * =================================================
           */

          .ocean-mode .cart-quantity-control {
            background:
              rgba(7, 42, 50, 0.90) !important;

            border-color:
              rgba(103, 232, 249, 0.14) !important;

            box-shadow:
              0 4px 16px rgba(0, 0, 0, 0.10);
          }

          .ocean-mode .cart-quantity-control:hover {
            border-color:
              rgba(103, 232, 249, 0.28) !important;
          }

          .ocean-mode .cart-quantity-button {
            color: rgba(207, 250, 254, 0.58) !important;
          }

          .ocean-mode .cart-quantity-button:hover {
            color: #a5f3fc !important;
          }

          .ocean-mode .cart-quantity-value {
            color: #effcff !important;
          }

          .ocean-mode .cart-remove-button {
            color: rgba(207, 250, 254, 0.35) !important;
          }

          .ocean-mode .cart-remove-button:hover {
            color: #a5f3fc !important;
          }


          /*
           * =================================================
           * CONTINUE SHOPPING
           * =================================================
           */

          .ocean-mode .cart-continue {
            border-color:
              rgba(103, 232, 249, 0.085) !important;
          }

          .ocean-mode .cart-continue-link {
            color: rgba(207, 250, 254, 0.50) !important;
          }

          .ocean-mode .cart-continue-link:hover {
            color: #a5f3fc !important;
          }


          /*
           * =================================================
           * ORDER SUMMARY
           * =================================================
           */

          .ocean-mode .cart-summary {
            background:
              linear-gradient(
                145deg,
                rgba(7, 45, 54, 0.98),
                rgba(4, 32, 40, 0.98)
              ) !important;

            border:
              1px solid rgba(103, 232, 249, 0.10);

            box-shadow:
              0 20px 55px rgba(0, 0, 0, 0.18);
          }

          .ocean-mode .cart-summary-eyebrow {
            color: rgba(103, 232, 249, 0.52) !important;
          }

          .ocean-mode .cart-summary-title {
            color: #effcff !important;
          }

          .ocean-mode .cart-summary-count {
            color: rgba(103, 232, 249, 0.38) !important;
          }

          .ocean-mode .cart-summary-label {
            color: rgba(220, 247, 250, 0.48) !important;
          }

          .ocean-mode .cart-summary-value {
            color: #effcff !important;
          }

          .ocean-mode .cart-summary-shipping {
            color: rgba(220, 247, 250, 0.34) !important;
          }

          .ocean-mode .cart-summary-total {
            border-color:
              rgba(103, 232, 249, 0.12) !important;
          }

          .ocean-mode .cart-total-label {
            color: #effcff !important;
          }

          .ocean-mode .cart-total-value {
            color: #a5f3fc !important;
          }

          .ocean-mode .cart-summary-note {
            color: rgba(220, 247, 250, 0.32) !important;
          }


          /*
           * =================================================
           * BRAND NOTE
           * =================================================
           */

          .ocean-mode .cart-brand-note {
            border-color:
              rgba(103, 232, 249, 0.08) !important;
          }

          .ocean-mode .cart-brand-eyebrow {
            color: rgba(103, 232, 249, 0.38) !important;
          }

          .ocean-mode .cart-brand-description {
            color: rgba(220, 247, 250, 0.32) !important;
          }


          /*
           * =================================================
           * LOADING STATE
           * =================================================
           */

          .ocean-mode .cart-loading-block {
            background:
              rgba(103, 232, 249, 0.07) !important;
          }

          .ocean-mode .cart-loading-row {
            border-color:
              rgba(103, 232, 249, 0.08) !important;
          }

          .ocean-mode .cart-loading-image {
            background:
              linear-gradient(
                145deg,
                #0a343e,
                #06252d
              ) !important;
          }

          .ocean-mode .cart-loading-summary {
            background:
              linear-gradient(
                145deg,
                #082f39,
                #05252d
              ) !important;
          }


          /*
           * =================================================
           * MOBILE
           * =================================================
           */

          @media (max-width: 1023px) {
            .ocean-mode .cart-summary {
              box-shadow:
                0 18px 45px rgba(0, 0, 0, 0.16);
            }
          }


          /*
           * =================================================
           * REDUCED MOTION
           * =================================================
           */

          @media (prefers-reduced-motion: reduce) {
            .ocean-mode .cart-page *,
            .ocean-mode .cart-page *::before,
            .ocean-mode .cart-page *::after {
              transition-duration: 0.01ms !important;
              animation-duration: 0.01ms !important;
              animation-iteration-count: 1 !important;
            }
          }
        `,
      }}
    />
  );
}