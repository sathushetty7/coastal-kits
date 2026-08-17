"use client";

import { useState } from "react";
import { updateOrderFulfillmentStatus } from "./actions";

type FulfillmentStatus =
  | "unfulfilled"
  | "processing"
  | "shipped"
  | "received"
  | "cancelled";

type FulfillmentControlsProps = {
  orderId: string;
  currentStatus: FulfillmentStatus;
};

export default function FulfillmentControls({
  orderId,
  currentStatus,
}: FulfillmentControlsProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStatusChange(
    newStatus: "shipped" | "received",
  ) {
    const message =
      newStatus === "shipped"
        ? "Mark this order as shipped?"
        : "Mark this order as received?";

    const confirmed = window.confirm(message);

    if (!confirmed) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await updateOrderFulfillmentStatus(
        orderId,
        newStatus,
      );

      if (!result.success) {
        setError(
          result.error || "Unable to update order status.",
        );

        return;
      }

      /*
       * The server action revalidates the page,
       * so the updated status will appear after
       * the server refreshes the page.
       */
    } catch (error) {
      console.error(
        "FULFILLMENT STATUS ERROR:",
        error,
      );

      setError(
        "Something went wrong while updating the order.",
      );
    } finally {
      setLoading(false);
    }
  }

  /*
   * Received orders are complete.
   * No further action is available.
   */
  if (currentStatus === "received") {
    return (
      <>
        <section className="fulfillment-control overflow-hidden rounded-[22px] border border-emerald-900/[0.08] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
          <div className="fulfillment-success border-l-[3px] border-emerald-500 bg-emerald-50/70 px-5 py-5 sm:px-6">
            <div className="flex items-start gap-3.5">
              <div className="fulfillment-success-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                ✓
              </div>

              <div>
                <p className="fulfillment-success-label text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700/65">
                  Fulfillment complete
                </p>

                <p className="fulfillment-success-title mt-1.5 text-sm font-semibold text-emerald-900">
                  Order received
                </p>

                <p className="fulfillment-success-text mt-1 text-xs leading-5 text-emerald-800/70">
                  This order has been marked as received. No further
                  fulfillment action is required.
                </p>
              </div>
            </div>
          </div>
        </section>

        <OceanFulfillmentStyles />
      </>
    );
  }

  /*
   * Cancelled orders cannot be fulfilled.
   */
  if (currentStatus === "cancelled") {
    return (
      <>
        <section className="fulfillment-control overflow-hidden rounded-[22px] border border-red-900/[0.08] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
          <div className="fulfillment-cancelled border-l-[3px] border-red-500 bg-red-50/70 px-5 py-5 sm:px-6">
            <div className="flex items-start gap-3.5">
              <div className="fulfillment-cancelled-icon flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-semibold text-red-700">
                ×
              </div>

              <div>
                <p className="fulfillment-cancelled-label text-[10px] font-semibold uppercase tracking-[0.2em] text-red-700/65">
                  Fulfillment closed
                </p>

                <p className="fulfillment-cancelled-title mt-1.5 text-sm font-semibold text-red-900">
                  Order cancelled
                </p>

                <p className="fulfillment-cancelled-text mt-1 text-xs leading-5 text-red-800/70">
                  No fulfillment actions are available for this order.
                </p>
              </div>
            </div>
          </div>
        </section>

        <OceanFulfillmentStyles />
      </>
    );
  }

  /*
   * Shipped → Received
   */
  if (currentStatus === "shipped") {
    return (
      <>
        <section className="fulfillment-control overflow-hidden rounded-[22px] border border-black/[0.07] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
          <div className="fulfillment-header border-b border-black/[0.07] px-5 py-5 sm:px-6 sm:py-6">
            <div className="flex items-start justify-between gap-5">
              <div>
                <p className="fulfillment-label text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                  Fulfillment
                </p>

                <h2 className="fulfillment-heading mt-2 text-lg font-semibold tracking-[-0.025em] sm:text-xl">
                  Order has been shipped
                </h2>

                <p className="fulfillment-description mt-2 max-w-xl text-sm leading-6 text-black/45">
                  Mark the order as received once it has been delivered to the
                  customer.
                </p>
              </div>

              <div className="fulfillment-status hidden shrink-0 items-center gap-2 rounded-full border border-black/[0.08] bg-black/[0.025] px-3 py-1.5 sm:flex">
                <span className="fulfillment-status-dot h-1.5 w-1.5 rounded-full bg-black/60" />

                <span className="fulfillment-status-text text-[10px] font-semibold uppercase tracking-[0.15em] text-black/50">
                  Shipped
                </span>
              </div>
            </div>
          </div>

          <div className="fulfillment-body p-5 sm:p-6">
            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-3 rounded-[14px] border border-red-900/[0.08] bg-red-50 px-4 py-3.5"
              >
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-[10px] font-bold text-red-700">
                  !
                </span>

                <p className="text-sm leading-5 text-red-700">
                  {error}
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() =>
                handleStatusChange("received")
              }
              disabled={loading}
              className="fulfillment-button group flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-sm font-semibold text-white shadow-[0_7px_20px_rgba(0,0,0,0.08)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-black/90 hover:shadow-[0_10px_25px_rgba(0,0,0,0.13)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-black/20 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <span
                    aria-hidden="true"
                    className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none"
                  />

                  Updating...
                </>
              ) : (
                <>
                  <span>Mark as Received</span>

                  <span
                    aria-hidden="true"
                    className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5"
                  >
                    →
                  </span>
                </>
              )}
            </button>
          </div>
        </section>

        <OceanFulfillmentStyles />
      </>
    );
  }

  /*
   * Unfulfilled / Processing → Shipped
   */
  return (
    <>
      <section className="fulfillment-control overflow-hidden rounded-[22px] border border-black/[0.07] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
        <div className="fulfillment-header border-b border-black/[0.07] px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="fulfillment-label text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                Fulfillment
              </p>

              <h2 className="fulfillment-heading mt-2 text-lg font-semibold tracking-[-0.025em] sm:text-xl">
                Ready to ship?
              </h2>

              <p className="fulfillment-description mt-2 max-w-xl text-sm leading-6 text-black/45">
                Once the order has been handed over for delivery, mark it as
                shipped.
              </p>
            </div>

            <div className="fulfillment-status hidden shrink-0 items-center gap-2 rounded-full border border-black/[0.08] bg-black/[0.025] px-3 py-1.5 sm:flex">
              <span className="fulfillment-status-dot h-1.5 w-1.5 rounded-full bg-black/35" />

              <span className="fulfillment-status-text text-[10px] font-semibold uppercase tracking-[0.15em] text-black/45">
                {currentStatus === "processing"
                  ? "Processing"
                  : "Unfulfilled"}
              </span>
            </div>
          </div>
        </div>

        <div className="fulfillment-body p-5 sm:p-6">
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-3 rounded-[14px] border border-red-900/[0.08] bg-red-50 px-4 py-3.5"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-red-100 text-[10px] font-bold text-red-700">
                !
              </span>

              <p className="text-sm leading-5 text-red-700">
                {error}
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={() =>
              handleStatusChange("shipped")
            }
            disabled={loading}
            className="fulfillment-button group flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-sm font-semibold text-white shadow-[0_7px_20px_rgba(0,0,0,0.08)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-black/90 hover:shadow-[0_10px_25px_rgba(0,0,0,0.13)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-black/20 disabled:shadow-none"
          >
            {loading ? (
              <>
                <span
                  aria-hidden="true"
                  className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none"
                />

                Updating...
              </>
            ) : (
              <>
                <span>Mark as Shipped</span>

                <span
                  aria-hidden="true"
                  className="ml-2 transition-transform duration-200 group-hover:translate-x-0.5"
                >
                  →
                </span>
              </>
            )}
          </button>
        </div>
      </section>

      <OceanFulfillmentStyles />
    </>
  );
}

/*
 * Ocean Mode styling is scoped entirely to the existing
 * global `.ocean-mode` class.
 *
 * Normal mode is untouched.
 */
function OceanFulfillmentStyles() {
  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
          /*
           * ============================================================
           * OCEAN MODE — FULFILLMENT CONTROLS
           * ============================================================
           */

          .ocean-mode .fulfillment-control {
            background:
              linear-gradient(
                180deg,
                rgba(9, 47, 58, 0.97) 0%,
                rgba(6, 34, 44, 0.99) 100%
              ) !important;

            border-color: rgba(83, 218, 235, 0.14) !important;

            box-shadow:
              0 18px 55px rgba(0, 0, 0, 0.28),
              inset 0 1px 0 rgba(110, 236, 249, 0.035) !important;
          }

          /*
           * Header backgrounds remain transparent.
           * This prevents unwanted dark rectangular blocks
           * behind headings.
           */

          .ocean-mode .fulfillment-header,
          .ocean-mode .fulfillment-header > *,
          .ocean-mode .fulfillment-heading,
          .ocean-mode .fulfillment-heading::before,
          .ocean-mode .fulfillment-heading::after {
            background: transparent !important;
            background-color: transparent !important;
            background-image: none !important;
            box-shadow: none !important;
          }

          .ocean-mode .fulfillment-header {
            border-color: rgba(103, 232, 249, 0.11) !important;
          }

          /*
           * Main text
           */

          .ocean-mode .fulfillment-label {
            color: rgba(103, 232, 249, 0.58) !important;
          }

          .ocean-mode .fulfillment-heading {
            color: #ecfeff !important;
          }

          .ocean-mode .fulfillment-description {
            color: rgba(202, 239, 244, 0.58) !important;
          }

          /*
           * Status pill
           */

          .ocean-mode .fulfillment-status {
            background: rgba(83, 218, 235, 0.045) !important;
            border-color: rgba(83, 218, 235, 0.14) !important;
          }

          .ocean-mode .fulfillment-status-dot {
            background: #4dd8e9 !important;
          }

          .ocean-mode .fulfillment-status-text {
            color: rgba(183, 237, 244, 0.62) !important;
          }

          /*
           * Main action button
           */

          .ocean-mode .fulfillment-button {
            background:
              linear-gradient(
                135deg,
                #69e2ed 0%,
                #36c5d8 48%,
                #1ba8c2 100%
              ) !important;

            color: #04212a !important;

            box-shadow:
              0 10px 30px rgba(0, 202, 225, 0.15),
              inset 0 1px 0 rgba(255, 255, 255, 0.28) !important;
          }

          .ocean-mode .fulfillment-button:hover {
            background:
              linear-gradient(
                135deg,
                #78e8f0 0%,
                #42cddd 48%,
                #20aec7 100%
              ) !important;

            box-shadow:
              0 14px 36px rgba(0, 202, 225, 0.24),
              inset 0 1px 0 rgba(255, 255, 255, 0.32) !important;
          }

          .ocean-mode .fulfillment-button:disabled {
            background: rgba(83, 218, 235, 0.18) !important;
            color: rgba(211, 248, 252, 0.45) !important;
            box-shadow: none !important;
          }

          /*
           * Error message stays recognizable,
           * but fits the Ocean Mode environment.
           */

          .ocean-mode .fulfillment-body [role="alert"] {
            background: rgba(127, 29, 29, 0.18) !important;
            border-color: rgba(248, 113, 113, 0.18) !important;
          }

          .ocean-mode .fulfillment-body [role="alert"] > span {
            background: rgba(248, 113, 113, 0.14) !important;
            color: #fca5a5 !important;
          }

          .ocean-mode .fulfillment-body [role="alert"] > p {
            color: #fca5a5 !important;
          }

          /*
           * Completed state
           */

          .ocean-mode .fulfillment-success {
            background: rgba(16, 185, 129, 0.075) !important;
            border-color: #2dd4bf !important;
          }

          .ocean-mode .fulfillment-success-icon {
            background: rgba(45, 212, 191, 0.12) !important;
            color: #5eead4 !important;
          }

          .ocean-mode .fulfillment-success-label {
            color: rgba(94, 234, 212, 0.72) !important;
          }

          .ocean-mode .fulfillment-success-title {
            color: #ccfbf1 !important;
          }

          .ocean-mode .fulfillment-success-text {
            color: rgba(153, 246, 228, 0.62) !important;
          }

          /*
           * Cancelled state
           */

          .ocean-mode .fulfillment-cancelled {
            background: rgba(127, 29, 29, 0.075) !important;
            border-color: #f87171 !important;
          }

          .ocean-mode .fulfillment-cancelled-icon {
            background: rgba(248, 113, 113, 0.12) !important;
            color: #fca5a5 !important;
          }

          .ocean-mode .fulfillment-cancelled-label {
            color: rgba(252, 165, 165, 0.72) !important;
          }

          .ocean-mode .fulfillment-cancelled-title {
            color: #fee2e2 !important;
          }

          .ocean-mode .fulfillment-cancelled-text {
            color: rgba(252, 165, 165, 0.62) !important;
          }

          /*
           * Make absolutely sure no generic heading rule
           * introduces a background in Ocean Mode.
           */

          .ocean-mode .fulfillment-control h1,
          .ocean-mode .fulfillment-control h2,
          .ocean-mode .fulfillment-control h3,
          .ocean-mode .fulfillment-control p {
            background-color: transparent;
          }

          @media (prefers-reduced-motion: reduce) {
            .ocean-mode .fulfillment-button,
            .ocean-mode .fulfillment-control {
              transition-duration: 0.01ms !important;
            }
          }
        `,
      }}
    />
  );
}