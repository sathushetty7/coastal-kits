"use client";

import { useTransition } from "react";

type MoveImageButtonProps = {
  action: () => Promise<void>;
  direction: "left" | "right";
  disabled?: boolean;
};

export default function MoveImageButton({
  action,
  direction,
  disabled = false,
}: MoveImageButtonProps) {
  const [isPending, startTransition] = useTransition();

  function handleMove() {
    startTransition(async () => {
      await action();
    });
  }

  const isLeft = direction === "left";
  const actionLabel = isLeft ? "Move image left" : "Move image right";

  return (
    <button
      type="button"
      onClick={handleMove}
      disabled={disabled || isPending}
      aria-label={isPending ? `Moving image ${direction}` : actionLabel}
      aria-busy={isPending}
      className="
        group
        inline-flex
        h-9
        w-9
        items-center
        justify-center
        rounded-full
        border
        border-black/[0.09]
        bg-white
        text-black/50
        shadow-[0_2px_8px_rgba(0,0,0,0.035)]
        transition-all
        duration-200
        hover:border-black/20
        hover:bg-black/[0.025]
        hover:text-black
        hover:shadow-[0_4px_12px_rgba(0,0,0,0.07)]
        active:scale-[0.94]
        focus:outline-none
        focus:ring-4
        focus:ring-black/[0.06]
        disabled:cursor-not-allowed
        disabled:border-black/[0.06]
        disabled:bg-black/[0.02]
        disabled:text-black/20
        disabled:shadow-none
        disabled:active:scale-100

        [.ocean-mode_&]:border-white/[0.10]
        [.ocean-mode_&]:bg-[#082a32]/70
        [.ocean-mode_&]:text-white/55
        [.ocean-mode_&]:shadow-[0_2px_10px_rgba(0,0,0,0.18)]
        [.ocean-mode_&]:hover:border-cyan-300/30
        [.ocean-mode_&]:hover:bg-cyan-300/[0.08]
        [.ocean-mode_&]:hover:text-cyan-200
        [.ocean-mode_&]:hover:shadow-[0_4px_14px_rgba(34,211,238,0.10)]
        [.ocean-mode_&]:focus:ring-cyan-300/10
        [.ocean-mode_&]:disabled:border-white/[0.06]
        [.ocean-mode_&]:disabled:bg-white/[0.025]
        [.ocean-mode_&]:disabled:text-white/20
        [.ocean-mode_&]:disabled:shadow-none
      "
      title={actionLabel}
    >
      {isPending ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
        >
          <circle
            cx="12"
            cy="12"
            r="8.5"
            className="opacity-20"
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
      ) : (
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          className={`h-4 w-4 transition-transform duration-200 ${
            isLeft
              ? "group-hover:-translate-x-0.5"
              : "group-hover:translate-x-0.5"
          }`}
        >
          {isLeft ? (
            <>
              <path
                d="M19 12H5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />

              <path
                d="M10 7l-5 5 5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          ) : (
            <>
              <path
                d="M5 12h14"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
              />

              <path
                d="M14 7l5 5-5 5"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
        </svg>
      )}
    </button>
  );
}