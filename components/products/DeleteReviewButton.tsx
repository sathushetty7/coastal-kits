"use client";

import { useState } from "react";

type DeleteReviewButtonProps = {
  reviewId: string;
  action: (reviewId: string) => Promise<void>;
};

export default function DeleteReviewButton({
  reviewId,
  action,
}: DeleteReviewButtonProps) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?",
    );

    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);

      await action(reviewId);
    } catch (error) {
      console.error(
        "Failed to delete review:",
        error,
      );

      setDeleting(false);

      window.alert(
        "Unable to delete this review.",
      );
    }
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={deleting}
      className="
        text-xs
        font-semibold
        underline
        underline-offset-4
        text-red-600
        transition-opacity
        duration-300
        hover:opacity-60
        disabled:cursor-not-allowed
        disabled:opacity-40

        html.ocean-mode
      "
    >
      {deleting
        ? "Deleting..."
        : "Delete"}
    </button>
  );
}