"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type DeleteProductButtonProps = {
  productId: string;
  productName: string;
};

export default function DeleteProductButton({
  productId,
  productName,
}: DeleteProductButtonProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${productName}"?\n\nThis will permanently remove the product from your website.`,
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);

      const response = await fetch(
        "/api/admin/products/delete",
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            productId,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.error ||
            "Failed to delete product.",
        );
      }

      router.refresh();
    } catch (error) {
      console.error(
        "DELETE PRODUCT ERROR:",
        error,
      );

      window.alert(
        error instanceof Error
          ? error.message
          : "Failed to delete product.",
      );
    } finally {
      setDeleting(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      aria-label={`Delete ${productName}`}
      className="
        inline-flex
        items-center
        justify-center
        rounded-full
        border
        border-red-500/15
        bg-transparent
        px-3
        py-1.5
        text-[12px]
        font-semibold
        text-red-600
        transition-all
        duration-200
        hover:border-red-500/25
        hover:bg-red-500/[0.06]
        hover:text-red-700
        focus:outline-none
        focus:ring-4
        focus:ring-red-500/10
        active:scale-[0.97]
        disabled:cursor-not-allowed
        disabled:opacity-40

        [.ocean-mode_&]:border-red-400/20
        [.ocean-mode_&]:text-red-300
        [.ocean-mode_&]:hover:border-red-400/35
        [.ocean-mode_&]:hover:bg-red-400/[0.08]
        [.ocean-mode_&]:hover:text-red-200
        [.ocean-mode_&]:focus:ring-red-400/10
      "
    >
      {deleting ? "Deleting..." : "Delete"}
    </button>
  );
}