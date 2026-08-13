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

  if (!loaded) {
    return (
      <main className="min-h-screen bg-white">
        <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 lg:px-10 lg:py-14">
          <div className="h-5 w-24 animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />

          <div className="mt-5 h-12 w-56 animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />

          <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-7">
              {[1, 2].map((item) => (
                <div
                  key={item}
                  className="flex gap-5 border-b border-black/[0.08] pb-7"
                >
                  <div className="h-36 w-28 shrink-0 animate-pulse rounded-[14px] bg-[#f2f2ef] motion-reduce:animate-none sm:h-40 sm:w-32" />

                  <div className="flex flex-1 flex-col gap-3">
                    <div className="h-5 w-40 animate-pulse rounded bg-black/[0.06] motion-reduce:animate-none" />
                    <div className="h-4 w-24 animate-pulse rounded bg-black/[0.04] motion-reduce:animate-none" />
                  </div>
                </div>
              ))}
            </div>

            <div className="h-[340px] animate-pulse rounded-[20px] bg-[#f5f5f2] motion-reduce:animate-none" />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white text-black">
      <div className="mx-auto max-w-[1280px] px-5 py-8 sm:px-8 sm:py-12 lg:px-10 lg:py-16 xl:py-20">
        {/* Page header */}
        <header className="border-b border-black/[0.09] pb-7 sm:pb-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-black/30" />

                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/45">
                  Coastal Kits
                </p>
              </div>

              <h1 className="mt-4 text-[2.6rem] font-semibold leading-[0.95] tracking-[-0.045em] sm:text-5xl lg:text-[3.6rem]">
                Your Bag
              </h1>

              {cart.items.length > 0 && (
                <p className="mt-3 text-sm text-black/45">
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
                className="group self-start text-left text-xs font-medium uppercase tracking-[0.12em] text-black/45 transition-colors duration-200 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/30 focus-visible:ring-offset-4 sm:self-auto"
              >
                <span className="border-b border-black/20 pb-1 transition-colors duration-200 group-hover:border-black">
                  Clear bag
                </span>
              </button>
            )}
          </div>
        </header>

        {/* Empty cart */}
        {cart.items.length === 0 ? (
          <section className="relative flex min-h-[58vh] items-center justify-center overflow-hidden py-20 text-center sm:min-h-[62vh]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.035]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[180px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-black/[0.035]"
            />

            <div className="relative max-w-md">
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-black/35">
                Your bag is empty
              </p>

              <h2 className="mt-5 text-3xl font-semibold tracking-[-0.035em] sm:text-4xl">
                Nothing here yet.
              </h2>

              <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-black/45 sm:text-[15px]">
                Explore the collection and find a piece worth adding to your
                story.
              </p>

              <a
                href="/"
                className="group mt-9 inline-flex h-12 items-center justify-center rounded-full bg-black px-7 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_10px_30px_rgba(0,0,0,0.14)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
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
          <div className="mt-8 grid gap-12 lg:mt-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start xl:gap-16">
            {/* Cart items */}
            <section aria-label="Cart items">
              <div className="mb-5 flex items-center justify-between">
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                  Selected pieces
                </p>

                <p className="text-xs text-black/35">
                  {cart.items.length}{" "}
                  {cart.items.length === 1 ? "piece" : "pieces"}
                </p>
              </div>

              <div className="divide-y divide-black/[0.08] border-t border-black/[0.08]">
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
                      className="group flex gap-4 py-6 first:pt-6 sm:gap-6 sm:py-7"
                    >
                      {/* Product image */}
                      <div className="relative h-[138px] w-[108px] shrink-0 overflow-hidden rounded-[14px] bg-[#f1f1ee] sm:h-[168px] sm:w-[134px]">
                        {item.imageUrl ? (
                          <img
                            src={item.imageUrl}
                            alt={item.productName}
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center px-4 text-center">
                            <span className="text-[9px] font-medium uppercase tracking-[0.15em] text-black/25">
                              Coastal Kits
                            </span>
                          </div>
                        )}

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-black/[0.04]"
                        />
                      </div>

                      {/* Product details */}
                      <div className="flex min-w-0 flex-1 flex-col">
                        <div className="flex items-start justify-between gap-4">
                          <div className="min-w-0">
                            {item.productSlug ? (
                              <Link
                                href={`/products/${item.productSlug}`}
                                className="inline-block max-w-full text-[15px] font-semibold leading-5 tracking-[-0.01em] transition-opacity duration-200 hover:opacity-55 focus:outline-none focus-visible:underline focus-visible:underline-offset-4 sm:text-base"
                              >
                                {item.productName}
                              </Link>
                            ) : (
                              <h2 className="text-[15px] font-semibold leading-5 tracking-[-0.01em] sm:text-base">
                                {item.productName}
                              </h2>
                            )}

                            <p className="mt-1.5 text-xs leading-5 text-black/45 sm:text-sm">
                              {item.variantName ||
                                item.size ||
                                item.color ||
                                item.sku}
                            </p>

                            {item.color && (
                              <p className="mt-0.5 text-[11px] leading-5 text-black/35">
                                {item.color}
                              </p>
                            )}
                          </div>

                          <p className="shrink-0 text-sm font-semibold tracking-[-0.01em] sm:text-[15px]">
                            {formatPrice(itemTotal)}
                          </p>
                        </div>

                        {/* Quantity + remove */}
                        <div className="mt-auto flex items-end justify-between gap-4 pt-7">
                          <div className="inline-flex h-10 items-center rounded-full border border-black/[0.14] bg-white transition-colors duration-200 hover:border-black/30">
                            <button
                              type="button"
                              onClick={() =>
                                changeQuantity(
                                  item.variantId,
                                  item.quantity - 1,
                                )
                              }
                              className="flex h-10 w-10 items-center justify-center rounded-full text-[18px] leading-none text-black/60 transition-colors duration-150 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25 focus-visible:ring-inset"
                              aria-label="Decrease quantity"
                            >
                              −
                            </button>

                            <span className="min-w-5 text-center text-xs font-semibold tabular-nums">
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
                              className="flex h-10 w-10 items-center justify-center rounded-full text-[18px] leading-none text-black/60 transition-colors duration-150 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black/25 focus-visible:ring-inset"
                              aria-label="Increase quantity"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.variantId)}
                            className="text-[10px] font-medium uppercase tracking-[0.12em] text-black/35 transition-colors duration-200 hover:text-black focus:outline-none focus-visible:underline focus-visible:underline-offset-4"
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
              <div className="mt-7 border-t border-black/[0.08] pt-6">
                <a
                  href="/"
                  className="group inline-flex items-center text-xs font-semibold uppercase tracking-[0.12em] text-black/55 transition-colors duration-200 hover:text-black"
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

            {/* Order summary */}
            <aside className="lg:sticky lg:top-6">
              <div className="rounded-[20px] bg-[#f4f4f1] p-6 sm:p-7 lg:p-8">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                      Checkout
                    </p>

                    <h2 className="mt-2 text-xl font-semibold tracking-[-0.025em]">
                      Order summary
                    </h2>
                  </div>

                  <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-black/30">
                    {cart.items.length}{" "}
                    {cart.items.length === 1 ? "item" : "items"}
                  </span>
                </div>

                {/* Pricing */}
                <div className="mt-8 space-y-4 text-sm">
                  <div className="flex items-center justify-between gap-5">
                    <span className="text-black/50">Subtotal</span>

                    <span className="font-medium">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-5">
                    <span className="text-black/50">Shipping</span>

                    <span className="max-w-[150px] text-right text-xs leading-5 text-black/40">
                      Calculated at checkout
                    </span>
                  </div>
                </div>

                {/* Total */}
                <div className="mt-7 border-t border-black/[0.1] pt-6">
                  <div className="flex items-end justify-between gap-5">
                    <span className="text-sm font-semibold">Total</span>

                    <span className="text-xl font-semibold tracking-[-0.02em]">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                </div>

                {/* Checkout */}
                <Link
                  href="/checkout"
                  className="group mt-7 flex h-14 w-full items-center justify-center rounded-full bg-black text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-black/90 hover:shadow-[0_12px_30px_rgba(0,0,0,0.16)] focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                >
                  <span>Checkout</span>

                  <span
                    aria-hidden="true"
                    className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none"
                  >
                    →
                  </span>
                </Link>

                <p className="mt-4 text-center text-[11px] leading-5 text-black/40">
                  Taxes and final shipping charges are calculated during
                  checkout.
                </p>
              </div>

              {/* Brand reassurance */}
              <div className="mt-6 hidden border-t border-black/[0.08] pt-6 sm:block">
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-black/30">
                  Coastal Kits
                </p>

                <p className="mt-2 max-w-[280px] text-xs leading-5 text-black/40">
                  Premium pieces, made for the stories you wear.
                </p>
              </div>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}