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
            ? "radial-gradient(circle at 12% 8%, rgba(107, 180, 218, 0.14), transparent 44%), radial-gradient(circle at 88% 28%, rgba(223, 177, 91, 0.08), transparent 42%)"
            : "radial-gradient(circle at 12% 8%, rgba(36, 106, 143, 0.10), transparent 45%), radial-gradient(circle at 88% 25%, rgba(184, 134, 45, 0.07), transparent 40%)",
      }}
    />
  );
}
