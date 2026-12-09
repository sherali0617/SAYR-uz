"use client";

import React from "react";
import { motion } from "framer-motion";
import { useAppState } from "@/context/AppStateContext";

export function AuroraBackdrop() {
  const { themeMode } = useAppState();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <motion.div
        animate={{
          x: [0, 40, -25, 0],
          y: [0, -30, 20, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute -top-40 -left-32 h-[520px] w-[520px] rounded-full blur-[130px] ${
          themeMode === "night" ? "bg-sky-500/18" : "bg-sky-400/22"
        }`}
      />
      <motion.div
        animate={{
          x: [0, -45, 25, 0],
          y: [0, 35, -20, 0],
          scale: [1, 1.1, 0.95, 1],
        }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute top-1/3 -right-32 h-[480px] w-[480px] rounded-full blur-[140px] ${
          themeMode === "night" ? "bg-amber-500/12" : "bg-amber-300/20"
        }`}
      />
      <motion.div
        animate={{ opacity: [0.25, 0.45, 0.25] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        className={`absolute bottom-0 left-1/3 h-[380px] w-[620px] rounded-full blur-[150px] ${
          themeMode === "night" ? "bg-cyan-500/10" : "bg-cyan-300/20"
        }`}
      />
    </div>
  );
}
