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
        className="flex h-8 w-8 xl:w-auto items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] xl:px-2.5 text-xs font-medium text-white transition hover:bg-white/15"
      >
        {musicPlaying ? (
          <Pause className="h-3.5 w-3.5 text-[#8ec9b2]" />
        ) : (
          <Music2 className="h-3.5 w-3.5 text-white/80" />
        )}
        <span className="hidden xl:flex items-end gap-0.5 h-3" aria-hidden="true">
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
                musicPlaying ? "bg-[#6fb399]" : "bg-white/45"
              }`}
            />
          ))}
        </span>
      </button>

      <button
        type="button"
        onClick={() => setOpenVol((v) => !v)}
        aria-label={t.controls.volume}
        className="hidden xl:flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/80 hover:bg-white/15 transition"
      >
        <Volume2 className="h-3.5 w-3.5" />
      </button>

      <AnimatePresence>
        {openVol && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            className="absolute right-0 top-11 z-50 w-52 space-y-2 rounded-2xl border border-white/15 bg-[#0b1622] p-3 text-white shadow-xl"
          >
            <div className="text-[11px] font-semibold text-[#8ec9b2] truncate">
              Dean Martin — Let It Snow!
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] opacity-75">{t.controls.volume}</span>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={musicVolume}
                onChange={(e) => setMusicVolume(Number(e.target.value))}
                className="flex-1 accent-[#6fb399] cursor-pointer"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
