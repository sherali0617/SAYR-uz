"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Loader2,
  MapPin,
  Play,
  Send,
  Snowflake,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";

interface AiResponseState {
  reply: string;
  destinationSlugs: string[];
  reelIds: string[];
  tourIds: string[];
}

export function HavaAiConcierge() {
  const { locale, pick } = useLanguage();
  const { destinations, reels, tours } = useAppState();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiResponseState | null>(null);

  const quickPrompts =
    locale === "uz"
      ? [
          "Bugun qorli joyga qayerga borsam?",
          "Toshkentda kechqurun qayerga boray?",
          "400 minggacha qishki tur bormi?",
        ]
      : locale === "ru"
      ? [
          "Куда поехать в снег сегодня?",
          "Куда сходить вечером в Ташкенте?",
          "Туры до 400 тыс. сум?",
        ]
      : [
          "Where to see snow today?",
          "Best evening spots in Tashkent?",
          "Group tours under 400K UZS?",
        ];

  const askAi = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;
    setQuery(clean);
    setLoading(true);
    try {
      const res = await fetch("/api/ai-concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: clean, locale }),
      });
      if (res.ok) {
        const data = (await res.json()) as AiResponseState;
        setResult(data);
      }
    } finally {
      setLoading(false);
    }
  };

  const matchedDests = result
    ? destinations.filter((d) => result.destinationSlugs.includes(d.slug))
    : [];
  const matchedReels = result
    ? reels.filter((r) => result.reelIds.includes(r.id))
    : [];
  const matchedTours = result
    ? tours.filter((t) => result.tourIds.includes(t.id))
    : [];

  return (
    <>
      {/* Minimalist Quiet-Luxury AI Trigger Card */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hava-card w-full rounded-[24px] p-4 sm:px-6 flex items-center justify-between gap-4 text-left group hover:border-sky-400/50"
      >
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0e1e2e] text-sky-400 shadow-md">
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <div className="text-sm sm:text-base font-bold">
              {locale === "uz"
                ? "SAYR AI: Bugun qayerga borsam?"
                : locale === "ru"
                ? "SAYR AI: Куда поехать сегодня?"
                : "SAYR AI: Where should I go today?"}
            </div>
            <div className="text-xs opacity-65">
              {locale === "uz"
                ? "Jonli rasm, video va sizni olib boradigan turlarni tavsiya qiladi"
                : locale === "ru"
                ? "Подберёт фото, видео и туры прямо к нужному месту"
                : "Curates live visuals, Reels, and tours straight to your spot"}
            </div>
          </div>
        </div>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sky-600 dark:text-sky-300 group-hover:scale-105 transition">
          <ArrowUpRight className="h-4 w-4" />
        </span>
      </button>

      {/* Quiet Luxury AI Concierge Modal */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="hava-card w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 space-y-5"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0e1e2e] text-sky-400">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="text-base font-bold">SAYR AI Concierge</h2>
                    <p className="text-[11px] opacity-65">
                      {locale === "uz"
                        ? "Shaxsiy sayohat maslahatchingiz"
                        : locale === "ru"
                        ? "Ваш персональный гид"
                        : "Personal travel curator"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-full p-2 hover:bg-sky-500/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Prompts */}
              <div className="flex flex-wrap gap-2">
                {quickPrompts.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => askAi(p)}
                    className="rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-1.5 text-xs font-medium hover:border-sky-400 transition"
                  >
                    {p}
                  </button>
                ))}
              </div>

              {/* Input Form */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askAi(query);
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    locale === "uz"
                      ? "Savolingizni yozing (masalan: Ertalab Amirsoyga borsam bo‘ladimi?)"
                      : locale === "ru"
                      ? "Спросите например: Куда поехать завтра на снег?"
                      : "Ask anything (e.g. Best snowy place tomorrow?)"
                  }
                  className="flex-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2.5 text-xs sm:text-sm outline-none focus:border-sky-500"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0e1e2e] text-white"
                >
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                </button>
              </form>

              {/* AI Result */}
              {result && (
                <div className="space-y-5 border-t border-[var(--hava-border)] pt-4">
                  <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                    {result.reply}
                  </p>

                  {/* Recommended Places + Live Photos */}
                  {matchedDests.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {matchedDests.map((d) => (
                        <Link
                          key={d.id}
                          href={`/destinations/${d.slug}`}
                          onClick={() => setOpen(false)}
                          className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-[var(--hava-border)]"
                        >
                          <img
                            src={d.coverImage}
                            alt={pick(d.name)}
                            className="h-full w-full object-cover group-hover:scale-105 transition"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-transparent" />
                          <span className="font-num absolute top-2 right-2 rounded-full bg-slate-950/75 px-2 py-0.5 text-[10px] font-bold text-white">
                            <Snowflake className="inline h-2.5 w-2.5 mr-0.5 text-sky-300" />
                            {d.winterTempC}°C
                          </span>
                          <div className="absolute bottom-2.5 inset-x-2.5 text-white">
                            <div className="text-[10px] text-sky-300 flex items-center gap-0.5">
                              <MapPin className="h-2.5 w-2.5" />
                              {pick(d.region)}
                            </div>
                            <div className="text-xs font-bold leading-tight">
                              {pick(d.name)}
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  )}

                  {/* Related Reels Videos */}
                  {matchedReels.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider opacity-65">
                        Reels
                      </div>
                      <div className="flex gap-2.5 overflow-x-auto pb-1">
                        {matchedReels.map((r) => (
                          <Link
                            key={r.id}
                            href={`/reels?start=${r.id}`}
                            onClick={() => setOpen(false)}
                            className="relative aspect-[9/16] w-24 shrink-0 overflow-hidden rounded-2xl"
                          >
                            <img
                              src={r.thumbnailUrl}
                              alt=""
                              className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-slate-950/35 flex items-center justify-center">
                              <Play className="h-5 w-5 text-white fill-white" />
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Matching Tours Taking You There */}
                  {matchedTours.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-amber-500">
                        {locale === "uz"
                          ? "Shu yerga olib boradigan turlar"
                          : locale === "ru"
                          ? "Туры в эти места"
                          : "Tours going there"}
                      </div>
                      <div className="space-y-2">
                        {matchedTours.map((tour) => (
                          <Link
                            key={tour.id}
                            href="/tours"
                            onClick={() => setOpen(false)}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3 hover:border-amber-400 transition"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                {tour.isPromoted && (
                                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-extrabold text-slate-950">
                                    TOP
                                  </span>
                                )}
                                <span className="text-xs font-bold truncate">
                                  {pick(tour.title)}
                                </span>
                              </div>
                              <div className="text-[11px] opacity-65">
                                {tour.departureDate} • {tour.seatsLeft} joy qoldi
                              </div>
                            </div>
                            <span className="font-num shrink-0 rounded-full bg-[#0e1e2e] px-3 py-1.5 text-xs font-bold text-white">
                              {tour.priceUzs.toLocaleString("ru-RU")} so‘m
                            </span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
