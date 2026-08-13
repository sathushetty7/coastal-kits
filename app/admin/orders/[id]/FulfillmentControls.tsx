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
  const [error, setError] = useState<string | null>(
    null,
  );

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
      const result =
        await updateOrderFulfillmentStatus(
          orderId,
          newStatus,
        );

      if (!result.success) {
        setError(
          result.error ||
            "Unable to update order status.",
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
      <section className="overflow-hidden rounded-[22px] border border-emerald-900/[0.08] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
        <div className="border-l-[3px] border-emerald-500 bg-emerald-50/70 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
              ✓
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-emerald-700/65">
                Fulfillment complete
              </p>

              <p className="mt-1.5 text-sm font-semibold text-emerald-900">
                Order received
              </p>

              <p className="mt-1 text-xs leading-5 text-emerald-800/70">
                This order has been marked as received. No further
                fulfillment action is required.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /*
   * Cancelled orders cannot be fulfilled.
   */
  if (currentStatus === "cancelled") {
    return (
      <section className="overflow-hidden rounded-[22px] border border-red-900/[0.08] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
        <div className="border-l-[3px] border-red-500 bg-red-50/70 px-5 py-5 sm:px-6">
          <div className="flex items-start gap-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-100 text-sm font-semibold text-red-700">
              ×
            </div>

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-red-700/65">
                Fulfillment closed
              </p>

              <p className="mt-1.5 text-sm font-semibold text-red-900">
                Order cancelled
              </p>

              <p className="mt-1 text-xs leading-5 text-red-800/70">
                No fulfillment actions are available for this order.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  /*
   * Shipped → Received
   */
  if (currentStatus === "shipped") {
    return (
      <section className="overflow-hidden rounded-[22px] border border-black/[0.07] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
        <div className="border-b border-black/[0.07] px-5 py-5 sm:px-6 sm:py-6">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
                Fulfillment
              </p>

              <h2 className="mt-2 text-lg font-semibold tracking-[-0.025em] sm:text-xl">
                Order has been shipped
              </h2>

              <p className="mt-2 max-w-xl text-sm leading-6 text-black/45">
                Mark the order as received once it has been delivered to the
                customer.
              </p>
            </div>

            <div className="hidden shrink-0 items-center gap-2 rounded-full border border-black/[0.08] bg-black/[0.025] px-3 py-1.5 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-black/60" />
              <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-black/50">
                Shipped
              </span>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-6">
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
            className="group flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-sm font-semibold text-white shadow-[0_7px_20px_rgba(0,0,0,0.08)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-black/90 hover:shadow-[0_10px_25px_rgba(0,0,0,0.13)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-black/20 disabled:shadow-none"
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
    );
  }

  /*
   * Unfulfilled / Processing → Shipped
   */
  return (
    <section className="overflow-hidden rounded-[22px] border border-black/[0.07] bg-white shadow-[0_10px_35px_rgba(0,0,0,0.035)]">
      <div className="border-b border-black/[0.07] px-5 py-5 sm:px-6 sm:py-6">
        <div className="flex items-start justify-between gap-5">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-black/35">
              Fulfillment
            </p>

            <h2 className="mt-2 text-lg font-semibold tracking-[-0.025em] sm:text-xl">
              Ready to ship?
            </h2>

            <p className="mt-2 max-w-xl text-sm leading-6 text-black/45">
              Once the order has been handed over for delivery, mark it as
              shipped.
            </p>
          </div>

          <div className="hidden shrink-0 items-center gap-2 rounded-full border border-black/[0.08] bg-black/[0.025] px-3 py-1.5 sm:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-black/35" />

            <span className="text-[10px] font-semibold uppercase tracking-[0.15em] text-black/45">
              {currentStatus === "processing"
                ? "Processing"
                : "Unfulfilled"}
            </span>
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-6">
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
          className="group flex h-12 w-full items-center justify-center rounded-full bg-black px-6 text-sm font-semibold text-white shadow-[0_7px_20px_rgba(0,0,0,0.08)] transition-[transform,background-color,box-shadow] duration-200 hover:bg-black/90 hover:shadow-[0_10px_25px_rgba(0,0,0,0.13)] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-black/20 disabled:shadow-none"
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
  );
}