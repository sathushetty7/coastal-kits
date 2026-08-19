"use client";

import { useEffect, useState } from "react";

const OCEAN_MODE_KEY = "coastal-ocean-mode";
const OCEAN_MODE_EVENT = "ocean-mode-changed";

function CoastIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-[13px] w-[13px]"
    >
      <circle
        cx="12"
        cy="12"
        r="3.25"
        stroke="currentColor"
        strokeWidth="1.6"
      />

      <path
        d="M12 2.8V5M12 19V21.2M21.2 12H19M5 12H2.8M18.5 5.5L17 7M7 17L5.5 18.5M18.5 18.5L17 17M7 7L5.5 5.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

function OceanIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-[14px] w-[14px]"
    >
      <path
        d="M3 9.5C5.2 9.5 5.2 7.5 7.4 7.5C9.6 7.5 9.6 9.5 11.8 9.5C14 9.5 14 7.5 16.2 7.5C18.4 7.5 18.4 9.5 20.6 9.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      <path
        d="M3 14.5C5.2 14.5 5.2 12.5 7.4 12.5C9.6 12.5 9.6 14.5 11.8 14.5C14 14.5 14 12.5 16.2 12.5C18.4 12.5 18.4 14.5 20.6 14.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function getOceanMode(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  return (
    window.localStorage.getItem(OCEAN_MODE_KEY) ===
    "true"
  );
}

function applyOceanMode(enabled: boolean) {
  if (typeof document === "undefined") {
    return;
  }

  /*
   * IMPORTANT:
   * Change the document class immediately.
   * Do this before React state updates so the entire
   * page, including the navbar, can respond in the
   * same browser frame.
   */
  document.documentElement.classList.toggle(
    "ocean-mode",
    enabled,
  );

  window.localStorage.setItem(
    OCEAN_MODE_KEY,
    String(enabled),
  );

  /*
   * Tell every OceanModeToggle instance that the
   * global mode changed.
   */
  window.dispatchEvent(
    new CustomEvent(OCEAN_MODE_EVENT, {
      detail: {
        oceanMode: enabled,
      },
    }),
  );
}

export default function OceanModeToggle() {
  const [oceanMode, setOceanMode] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const savedMode = getOceanMode();

    /*
     * Apply the saved mode immediately when mounted.
     */
    applyOceanMode(savedMode);

    setOceanMode(savedMode);
    setMounted(true);

    const handleOceanModeChange = (
      event: Event,
    ) => {
      const customEvent =
        event as CustomEvent<{
          oceanMode?: boolean;
        }>;

      const nextMode =
        customEvent.detail?.oceanMode;

      if (
        typeof nextMode === "boolean"
      ) {
        setOceanMode(nextMode);
      } else {
        setOceanMode(getOceanMode());
      }
    };

    window.addEventListener(
      OCEAN_MODE_EVENT,
      handleOceanModeChange,
    );

    return () => {
      window.removeEventListener(
        OCEAN_MODE_EVENT,
        handleOceanModeChange,
      );
    };
  }, []);

  function toggleOceanMode() {
    const nextMode = !getOceanMode();

    /*
     * Apply the global class FIRST.
     * React state comes immediately after.
     */
    applyOceanMode(nextMode);

    setOceanMode(nextMode);
  }

  /*
   * Prevent hydration mismatch.
   */

  if (!mounted) {
    return (
      <div
        aria-hidden="true"
        className="
          flex
          h-11
          items-center
          gap-2.5
          rounded-full
          border
          border-black/[0.09]
          bg-[#fafaf8]
          px-3
          opacity-0
        "
      >
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em]">
          COAST
        </span>

        <span className="relative h-6 w-11 rounded-full border border-black/10 bg-white">
          <span className="absolute left-[3px] top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full bg-black" />
        </span>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleOceanMode}
      aria-label={
        oceanMode
          ? "Switch to Coast Mode"
          : "Switch to Ocean Mode"
      }
      aria-pressed={oceanMode}
      className={`
        group
        flex
        h-11
        items-center
        gap-2.5
        rounded-full
        border
        px-3
        transition-all
        duration-300
        focus:outline-none
        focus-visible:ring-2
        focus-visible:ring-black/25
        focus-visible:ring-offset-2

        ${
          oceanMode
            ? `
              border-[#0ea5b7]/30
              bg-[#e9fbfe]
              text-[#075985]
              hover:border-[#0ea5b7]/45
              hover:bg-[#dff8fc]
            `
            : `
              border-black/[0.09]
              bg-[#fafaf8]
              text-black
              hover:border-black/20
              hover:bg-white
              hover:shadow-[0_7px_20px_rgba(0,0,0,0.06)]
            `
        }
      `}
    >
      {!oceanMode && (
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-black/65">
          COAST
        </span>
      )}

      <span
        className={`
          relative
          h-6
          w-11
          shrink-0
          rounded-full
          border
          transition-all
          duration-300
          ${
            oceanMode
              ? "border-[#0ea5b7]/35 bg-[#bdeff5]"
              : "border-black/10 bg-white"
          }
        `}
      >
        <span
          className={`
            absolute
            left-[5px]
            top-1/2
            flex
            -translate-y-1/2
            items-center
            justify-center
            transition-all
            duration-300
            ${
              oceanMode
                ? "scale-75 opacity-25"
                : "scale-100 opacity-60"
            }
          `}
        >
          <CoastIcon />
        </span>

        <span
          className={`
            absolute
            right-[4px]
            top-1/2
            flex
            -translate-y-1/2
            items-center
            justify-center
            text-[#087f91]
            transition-all
            duration-300
            ${
              oceanMode
                ? "scale-100 opacity-100"
                : "scale-75 opacity-25"
            }
          `}
        >
          <OceanIcon />
        </span>

        <span
          className={`
            absolute
            top-1/2
            h-[18px]
            w-[18px]
            -translate-y-1/2
            rounded-full
            shadow-[0_2px_7px_rgba(0,0,0,0.18)]
            transition-all
            duration-300
            ease-[cubic-bezier(0.16,1,0.3,1)]
            ${
              oceanMode
                ? "left-[23px] bg-white"
                : "left-[3px] bg-black"
            }
          `}
        />
      </span>

      {oceanMode && (
        <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#075985]">
          OCEAN
        </span>
      )}
    </button>
  );
}