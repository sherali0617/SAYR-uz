"use client";

import { useLanguage } from "@/context/LanguageContext";
import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, ExternalLink, MapPin, Navigation, X } from "lucide-react";
import { NavigationService } from "@/services/location/NavigationService";
import { LocationService } from "@/services/location/LocationService";

interface StartRouteButtonProps {
  lat: number;
  lng: number;
  placeName: string;
  address?: string;
  className?: string;
  label?: string;
}

export function StartRouteButton({
  lat,
  lng,
  placeName,
  address,
  className = "",
  label,
}: StartRouteButtonProps) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const check = LocationService.validateCoordinates(lat, lng);
  const options = check.valid
    ? NavigationService.getOptions(check.lat, check.lng, placeName)
    : [];

  if (!check.valid || options.length === 0) {
    return null;
  }

  const copyCoords = async () => {
    try {
      await navigator.clipboard.writeText(`${check.lat}, ${check.lng}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ||
          "inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1f5c47] px-5 py-3 text-xs sm:text-sm font-extrabold tracking-wide text-white shadow-md hover:bg-[#2b755b] transition"
        }
      >
        <Navigation className="h-4 w-4" />
        {label ?? t.map.start}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t.map.choose}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              className="hava-card w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--hava-ice)]">
                    <Navigation className="h-3.5 w-3.5" />
                    {t.map.choose}
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold truncate">
                    {placeName}
                  </h3>
                  {address && (
                    <p className="text-xs opacity-70 line-clamp-2 flex items-start gap-1">
                      <MapPin className="h-3.5 w-3.5 shrink-0 mt-0.5 text-[var(--hava-ice)]" />
                      <span>{address}</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={t.map.close}
                  className="rounded-full p-1.5 opacity-65 hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-2.5">
                {options.map((opt) => (
                  <a
                    key={opt.id}
                    href={opt.webUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => {
                      const isMobile = /Android|iPhone|iPad|iPod/i.test(
                        navigator.userAgent
                      );
                      if (isMobile && !opt.deepLinkUrl.startsWith("https://")) {
                        e.preventDefault();
                        NavigationService.open(opt);
                      }
                      setOpen(false);
                    }}
                    className="w-full flex items-center justify-between gap-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3.5 text-left hover:border-[var(--hava-ice)] transition"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-bold">{opt.label}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#0b1622] px-3 py-1.5 text-[11px] font-bold text-white shrink-0">
                      {t.map.open}
                      <ExternalLink className="h-3 w-3" />
                    </span>
                  </a>
                ))}
              </div>

              <div className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3.5 py-2.5 text-xs">
                <span className="font-mono opacity-80">
                  {check.lat.toFixed(5)}, {check.lng.toFixed(5)}
                </span>
                <button
                  type="button"
                  onClick={copyCoords}
                  className="inline-flex items-center gap-1 font-bold text-[var(--hava-ice)]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      {t.map.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.map.copy}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
