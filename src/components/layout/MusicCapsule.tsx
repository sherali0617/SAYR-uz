"use client";

import React, { useState } from "react";
import { Music2, Pause, Volume2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppState } from "@/context/AppStateContext";
import { useLanguage } from "@/context/LanguageContext";

export function MusicCapsule() {
  const { musicPlaying, toggleMusic, musicVolume, setMusicVolume } =
    useAppState();
  const { t } = useLanguage();
  const [openVol, setOpenVol] = useState(false);

  return (
    <div className="relative flex items-center gap-1">
      <button
        type="button"
        onClick={toggleMusic}
        title={musicPlaying ? t.controls.musicPause : t.controls.musicPlay}
        className="frost-glass flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition hover:border-sky-300/40"
      >
        {musicPlaying ? (
          <Pause className="h-3.5 w-3.5 text-amber-400" />
        ) : (
          <Music2 className="h-3.5 w-3.5 text-sky-300" />
        )}
        <span className="hidden xl:inline">
          {musicPlaying ? t.controls.musicPause : t.controls.musicPlay}
        </span>
        <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
          {[0.5, 1, 0.7].map((h, idx) => (
            <motion.span
              key={idx}
              animate={
                musicPlaying
                  ? { height: ["25%", `${h * 100}%`, "35%"] }
                  : { height: "25%" }
              }
              transition={{
                duration: 0.7 + idx * 0.2,
                repeat: musicPlaying ? Infinity : 0,
                ease: "easeInOut",
              }}
              className={`w-0.5 rounded-full ${
                musicPlaying ? "bg-amber-400" : "bg-slate-400/60"
              }`}
            />
          ))}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setOpenVol((v) => !v)}
        aria-label={t.controls.volume}
        className="frost-glass hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-sky-300 hover:border-sky-300/40"
      >
        <Volume2 className="h-3.5 w-3.5" />
      </button>

      <AnimatePresence>
        {openVol && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="frost-glass absolute right-0 top-11 z-50 flex items-center gap-2 rounded-2xl px-3 py-2 shadow-xl"
          >
            <span className="text-[11px] opacity-75">{t.controls.volume}</span>
            <input
              type="range"
              min={0.05}
              max={1}
              step={0.05}
              value={musicVolume}
              onChange={(e) => setMusicVolume(Number(e.target.value))}
              className="w-20 accent-amber-400 cursor-pointer"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
