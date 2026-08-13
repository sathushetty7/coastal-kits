"use client";

import type { CartItem } from "@/lib/cart/types";

export type CheckoutDetails = {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
};

const STORAGE_KEY = "coastal-kits-checkout";
const BUY_NOW_KEY = "coastal-kits-buy-now";

export function getCheckoutDetails(): CheckoutDetails | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return null;
    }

    return JSON.parse(stored);
  } catch {
    return null;
  }
}

export function saveCheckoutDetails(
  details: CheckoutDetails,
) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(details),
  );
}

export function clearCheckoutDetails() {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.removeItem(STORAGE_KEY);
}

/*
 * ---------------------------------------------------------
 * BUY NOW
 * ---------------------------------------------------------
 *
 * Buy Now uses a temporary checkout item.
 *
 * This does NOT modify the normal shopping bag.
 * ---------------------------------------------------------
 */

export function setBuyNowItem(item: CartItem) {
  if (typeof window === "undefined") {
    return;
  }

  sessionStorage.setItem(
    BUY_NOW_KEY,
    JSON.stringify(item),
  );
}

export function getBuyNowItem(): CartItem | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored =
      sessionStorage.getItem(BUY_NOW_KEY);

    if (!stored) {
      return null;
    }

    const parsed: unknown =
      JSON.parse(stored);

    if (
      !parsed ||
      typeof parsed !== "object"
    ) {
      return null;
    }

    return parsed as CartItem;
  } catch {
    return null;
  }
}

export function clearBuyNowItem() {
  if (typeof window === "undefined") {
    return;
  }

  sessionStorage.removeItem(BUY_NOW_KEY);
}