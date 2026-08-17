"use client";

import { useTransition } from "react";

type DeleteImageButtonProps = {
  action: () => Promise<void>;
};

export default function DeleteImageButton({
  action,
}: DeleteImageButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product image?",
    );

    if (!confirmed) {
      return;
    }

    startTransition(async () => {
      await action();
    });
  }

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      aria-busy={isPending}
      aria-label={
        isPending
          ? "Deleting product image"
          : "Delete product image"
      }
      className="
        group
        inline-flex
        h-9
        items-center
        gap-2
        rounded-full
        border
        border-red-500/15
        bg-red-50/70
        px-3.5
        text-[11px]
        font-semibold
        tracking-[-0.005em]
        text-red-600
        transition-all
        duration-200
        hover:border-red-500/25
        hover:bg-red-50
        hover:text-red-700
        hover:shadow-[0_4px_14px_rgba(220,38,38,0.08)]
        active:scale-[0.97]
        focus:outline-none
        focus:ring-4
        focus:ring-red-500/10
        disabled:cursor-not-allowed
        disabled:border-black/[0.08]
        disabled:bg-black/[0.025]
        disabled:text-black/35
        disabled:shadow-none
        disabled:active:scale-100

        [.ocean-mode_&]:border-red-400/20
        [.ocean-mode_&]:bg-red-950/25
        [.ocean-mode_&]:text-red-300
        [.ocean-mode_&]:hover:border-red-400/35
        [.ocean-mode_&]:hover:bg-red-950/40
        [.ocean-mode_&]:hover:text-red-200
        [.ocean-mode_&]:hover:shadow-[0_4px_18px_rgba(248,113,113,0.10)]
        [.ocean-mode_&]:focus:ring-red-400/10
        [.ocean-mode_&]:disabled:border-white/[0.08]
        [.ocean-mode_&]:disabled:bg-white/[0.025]
        [.ocean-mode_&]:disabled:text-white/30
      "
    >
      {isPending ? (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="
              h-3.5
              w-3.5
              animate-spin
              motion-reduce:animate-none
            "
          >
            <circle
              cx="12"
              cy="12"
              r="8.5"
              className="opacity-25"
              stroke="currentColor"
              strokeWidth="2"
            />

            <path
              d="M20.5 12a8.5 8.5 0 0 0-8.5-8.5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>

          <span>Deleting…</span>
        </>
      ) : (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            className="
              h-3.5
              w-3.5
              transition-transform
              duration-200
              group-hover:scale-95
            "
          >
            <path
              d="M5 7h14"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />

            <path
              d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />

            <path
              d="M7.5 7l.65 11.1A2 2 0 0 0 10.15 20h3.7a2 2 0 0 0 2-1.9L16.5 7"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            <path
              d="M10.5 10.5v5.5M13.5 10.5v5.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          <span>Delete</span>
        </>
      )}
    </button>
  );
}