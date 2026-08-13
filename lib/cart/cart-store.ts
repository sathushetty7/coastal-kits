"use client";

import type { Cart, CartItem } from "./types";

const STORAGE_KEY = "coastal-kits-cart";

function isValidCartItem(item: unknown): item is CartItem {
  if (!item || typeof item !== "object") {
    return false;
  }

  const value = item as Record<string, unknown>;

  return (
    typeof value.variantId === "string" &&
    value.variantId.length > 0 &&
    typeof value.productId === "string" &&
    value.productId.length > 0 &&
    typeof value.productName === "string" &&
    value.productName.length > 0 &&
    typeof value.sku === "string" &&
    value.sku.length > 0 &&
    typeof value.pricePaise === "number" &&
    Number.isFinite(value.pricePaise) &&
    value.pricePaise >= 0 &&
    typeof value.quantity === "number" &&
    Number.isFinite(value.quantity) &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
}

function getStoredCart(): Cart {
  if (typeof window === "undefined") {
    return {
      items: [],
    };
  }

  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) {
      return {
        items: [],
      };
    }

    const parsed: unknown = JSON.parse(stored);

    if (
      !parsed ||
      typeof parsed !== "object" ||
      !Array.isArray(
        (parsed as { items?: unknown }).items,
      )
    ) {
      localStorage.removeItem(STORAGE_KEY);

      return {
        items: [],
      };
    }

    const rawItems = (
      parsed as {
        items: unknown[];
      }
    ).items;

    const validItems = rawItems.filter(
      isValidCartItem,
    );

    /*
     * Clean any broken items created by older
     * versions of the cart.
     */
    if (validItems.length !== rawItems.length) {
      const cleanedCart: Cart = {
        items: validItems,
      };

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(cleanedCart),
      );

      return cleanedCart;
    }

    return {
      items: validItems,
    };
  } catch (error) {
    console.error(
      "Unable to read cart:",
      error,
    );

    localStorage.removeItem(STORAGE_KEY);

    return {
      items: [],
    };
  }
}

function saveCart(cart: Cart) {
  if (typeof window === "undefined") {
    return;
  }

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(cart),
  );

  window.dispatchEvent(
    new Event("coastal-cart-updated"),
  );
}

export function getCart(): Cart {
  return getStoredCart();
}

export function addToCart(item: CartItem) {
  const cart = getStoredCart();

  /*
   * Protect the cart from invalid data.
   */
  if (
    !Number.isFinite(item.pricePaise) ||
    item.pricePaise < 0
  ) {
    console.error(
      "Invalid cart price:",
      item.pricePaise,
    );

    return cart;
  }

  if (
    !Number.isFinite(item.quantity) ||
    !Number.isInteger(item.quantity) ||
    item.quantity <= 0
  ) {
    console.error(
      "Invalid cart quantity:",
      item.quantity,
    );

    return cart;
  }

  const existingItem = cart.items.find(
    (cartItem) =>
      cartItem.variantId === item.variantId,
  );

  if (existingItem) {
    const newQuantity =
      existingItem.quantity + item.quantity;

    if (
      !Number.isFinite(newQuantity) ||
      newQuantity <= 0
    ) {
      console.error(
        "Invalid resulting cart quantity:",
        newQuantity,
      );

      return cart;
    }

    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({
      ...item,
      pricePaise: Number(item.pricePaise),
      quantity: Number(item.quantity),
    });
  }

  saveCart(cart);

  return cart;
}

export function updateCartQuantity(
  variantId: string,
  quantity: number,
) {
  const cart = getStoredCart();

  const item = cart.items.find(
    (cartItem) =>
      cartItem.variantId === variantId,
  );

  if (!item) {
    return cart;
  }

  if (
    !Number.isFinite(quantity) ||
    !Number.isInteger(quantity) ||
    quantity <= 0
  ) {
    cart.items = cart.items.filter(
      (cartItem) =>
        cartItem.variantId !== variantId,
    );
  } else {
    item.quantity = quantity;
  }

  saveCart(cart);

  return cart;
}

export function removeFromCart(
  variantId: string,
) {
  const cart = getStoredCart();

  cart.items = cart.items.filter(
    (cartItem) =>
      cartItem.variantId !== variantId,
  );

  saveCart(cart);

  return cart;
}

export function clearCart() {
  const cart: Cart = {
    items: [],
  };

  saveCart(cart);

  return cart;
}

export function getCartItemCount() {
  const cart = getStoredCart();

  return cart.items.reduce(
    (total, item) =>
      total + item.quantity,
    0,
  );
}

export function getCartSubtotal() {
  const cart = getStoredCart();

  return cart.items.reduce(
    (total, item) =>
      total +
      item.pricePaise * item.quantity,
    0,
  );
}