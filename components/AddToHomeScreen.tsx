"use client";

import { useEffect, useState } from "react";

export default function AddToHomeScreen() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<any>(null);

  const [visible, setVisible] =
    useState(false);

  useEffect(() => {
    const dismissed =
      localStorage.getItem(
        "coastal-kits-add-home-dismissed",
      );

    if (dismissed === "true") {
      return;
    }

    const isStandalone =
      window.matchMedia(
        "(display-mode: standalone)",
      ).matches ||
      (window.navigator as any).standalone === true;

    if (isStandalone) {
      return;
    }

    setVisible(true);

    const handleBeforeInstallPrompt = (
      event: Event,
    ) => {
      event.preventDefault();

      setDeferredPrompt(event);
    };

    window.addEventListener(
      "beforeinstallprompt",
      handleBeforeInstallPrompt,
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

 async function handleAddToHomeScreen() {
  if (!deferredPrompt) {
    return;
  }

  deferredPrompt.prompt();

  await deferredPrompt.userChoice;

  setDeferredPrompt(null);
  setVisible(false);
}

  function dismiss() {
    localStorage.setItem(
      "coastal-kits-add-home-dismissed",
      "true",
    );

    setVisible(false);
  }

  if (!visible) {
    return null;
  }

  return (
    <div className="fixed inset-x-0 bottom-4 z-[9999] flex justify-center px-4">
      <div className="flex w-full max-w-sm items-center gap-3 rounded-2xl border border-cyan-400/15 bg-[#062832]/95 px-4 py-3 text-white shadow-[0_12px_40px_rgba(0,0,0,0.35)] backdrop-blur-xl">

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-400/10">
          <span className="text-lg">
            🌊
          </span>
        </div>

        <button
          type="button"
          onClick={handleAddToHomeScreen}
          className="min-w-0 flex-1 text-left"
        >
          <p className="text-xs font-semibold text-cyan-100">
            Add Coastal Kits to Home Screen
          </p>

          <p className="mt-0.5 text-[10px] text-cyan-100/45">
            Quick access to your favourite kits.
          </p>
        </button>

        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-cyan-100/40 transition-colors hover:bg-white/10 hover:text-white"
        >
          ×
        </button>

      </div>
    </div>
  );
}