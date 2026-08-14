"use client";

import { useEffect } from "react";

export default function VisitorTracker() {
  useEffect(() => {
    fetch("/api/visitor", {
      method: "POST",
    }).catch(() => {
      // Ignore visitor tracking failures.
    });
  }, []);

  return null;
}