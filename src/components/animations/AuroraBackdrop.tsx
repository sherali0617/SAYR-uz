"use client";

import React from "react";
import { useAppState } from "@/context/AppStateContext";

export function AuroraBackdrop() {
  const { themeMode } = useAppState();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{
        background:
          themeMode === "night"
            ? "radial-gradient(circle at 12% 8%, rgba(111, 179, 153, 0.08), transparent 46%), radial-gradient(circle at 88% 24%, rgba(19, 44, 68, 0.28), transparent 48%)"
            : "radial-gradient(circle at 12% 8%, rgba(31, 92, 71, 0.05), transparent 46%), radial-gradient(circle at 88% 24%, rgba(11, 22, 34, 0.04), transparent 45%)",
      }}
    />
  );
}
