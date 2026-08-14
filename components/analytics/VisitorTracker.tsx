"use client";

import { useEffect } from "react";

export default function VisitorTracker() {
  useEffect(() => {
    let cancelled = false;

    async function trackVisitor() {
      try {
        const response = await fetch("/api/visitor", {
          method: "POST",
          credentials: "include",
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!response.ok && !cancelled) {
          console.error(
            "Visitor tracking failed:",
            response.status,
            await response.text(),
          );
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Visitor tracking request failed:", error);
        }
      }
    }

    trackVisitor();

    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}