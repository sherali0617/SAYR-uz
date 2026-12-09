"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Compass,
  Film,
  Heart,
  MapPin,
  Mountain,
  Play,
  Snowflake,
  Sparkles,
  Star,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { FrostCard } from "@/components/animations/FrostCard";
import { CategorySlug } from "@/types/hava";
import { cn, formatNumber } from "@/lib/utils";

const CATEGORY_TABS: ("all" | CategorySlug)[] = [
  "all",
  "mountain",
  "historical",
  "lake",
  "nature",
  "resort",
];

export default function HomePage() {
  const { t, pick } = useLanguage();
  const { destinations, dailyPickId, reels } = useAppState();
  const [activeCategory, setActiveCategory] = useState<"all" | CategorySlug>("all");

  const dailyPick =
    destinations.find((d) => d.id === dailyPickId) ?? destinations[0];

  const winterPicks = destinations.filter((d) => d.isWinterPick);
  const trending = destinations.filter((d) => d.isTrending);
  const filtered =
    activeCategory === "all"
      ? destinations
      : destinations.filter((d) => d.category === activeCategory);

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. CINEMATIC WINTER HERO */}
      <section className="relative mx-auto max-w-7xl px-3 pt-4 sm:px-6">
        <div className="relative min-h-[540px] sm:min-h-[620px] overflow-hidden rounded-[2rem] border border-sky-200/15 shadow-2xl">
          {/* Slow Ken Burns Winter Photo */}
          <motion.img
            src="/images/amirsoy-winter.jpg"
            alt="Uzbekistan Winter Mountains"
            initial={{ scale: 1.12 }}
            animate={{ scale: 1.02 }}
            transition={{ duration: 14, repeat: Infinity, repeatType: "reverse", ease: "easeInOut" }}
            className="absolute inset-0 h-full w-full object-cover"
          />

          {/* Cinematic Gradient Vignette */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-[#070B14]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#070B14]/85 via-[#070B14]/30 to-transparent" />

          {/* Floating Frost Telemetry Pill */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
            className="absolute top-5 right-5 hidden sm:flex items-center gap-3 rounded-full bg-slate-950/60 px-4 py-2 text-xs text-sky-100 backdrop-blur-md border border-sky-300/20"
          >
            <Snowflake className="h-4 w-4 text-sky-300" />
            <span>Amirsoy • 2,290m</span>
            <span className="text-amber-300 font-semibold">-6°C</span>
          </motion.div>

          {/* Hero Copy */}
          <div className="relative z-10 flex min-h-[540px] sm:min-h-[620px] flex-col justify-end p-6 sm:p-12 lg:p-16 max-w-3xl text-white">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-sky-400/15 px-3.5 py-1.5 text-[11px] font-semibold tracking-widest uppercase text-sky-200 backdrop-blur-md border border-sky-300/25"
            >
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              {t.home.heroEyebrow}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08]"
            >
              {t.home.heroTitle}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-4 text-sm sm:text-lg text-slate-200/90 max-w-xl leading-relaxed"
            >
              {t.home.heroSubtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.3 }}
              className="mt-7 flex flex-wrap items-center gap-3"
            >
              <Link
                href={`/destinations/${dailyPick.slug}`}
                className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-amber-300 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/25 transition hover:scale-[1.02]"
              >
                <span>{t.home.heroPrimaryCta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>

              <Link
                href="/map"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-md border border-white/20 transition hover:bg-white/20"
              >
                <MapPin className="h-4 w-4 text-sky-300" />
                <span>{t.home.heroSecondaryCta}</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. TODAY'S TOP RECOMMENDATION */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <FrostCard className="overflow-hidden p-4 sm:p-6">
          <div className="grid gap-6 md:grid-cols-12 items-center">
            <div className="relative h-64 md:h-80 md:col-span-7 overflow-hidden rounded-2xl">
              <img
                src={dailyPick.coverImage}
                alt={pick(dailyPick.name)}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 shadow">
                <Sparkles className="h-3.5 w-3.5" />
                {t.home.todayBadge}
              </div>
            </div>

            <div className="md:col-span-5 space-y-4">
              <div className="flex items-center gap-2 text-xs text-sky-300 font-semibold uppercase tracking-wider">
                <MapPin className="h-3.5 w-3.5 text-amber-400" />
                {pick(dailyPick.region)}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                {pick(dailyPick.name)}
              </h2>
              <p className="text-sm opacity-80 leading-relaxed">
                {pick(dailyPick.description)}
              </p>

              <div className="flex flex-wrap gap-2 pt-1 text-xs">
                <span className="frost-glass rounded-full px-3 py-1.5 flex items-center gap-1.5">
                  <Snowflake className="h-3.5 w-3.5 text-sky-300" />
                  {dailyPick.winterTempC}°C
                </span>
                <span className="frost-glass rounded-full px-3 py-1.5 flex items-center gap-1.5">
                  <Mountain className="h-3.5 w-3.5 text-sky-300" />
                  {dailyPick.altitudeMeters}m
                </span>
                <span className="frost-glass rounded-full px-3 py-1.5 flex items-center gap-1 text-amber-400 font-semibold">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {dailyPick.rating.toFixed(1)}
                </span>
              </div>

              <div className="pt-2">
                <Link
                  href={`/destinations/${dailyPick.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-sky-300 px-5 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-sky-200"
                >
                  {t.home.exploreBtn}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </FrostCard>
      </section>

      {/* 3. CATEGORIES WITH ICE-SKATE SLIDING PILLS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
              {t.home.categoriesTitle}
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-amber-300"
          >
            {t.home.viewAll}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORY_TABS.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors",
                  active
                    ? "text-slate-950"
                    : "frost-glass opacity-80 hover:opacity-100"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="home-category-pill"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-sky-300 to-amber-200"
                  />
                )}
                {t.categories[cat]}
              </button>
            );
          })}
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest, idx) => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              delay={idx * 0.05}
            />
          ))}
        </div>
      </section>

      {/* 4. WINTER SEASONAL PICKS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-sky-300">
            ❄️ {t.seasons.winter}
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold mt-1">
            {t.home.seasonalTitle}
          </h2>
          <p className="text-sm opacity-75 mt-1">{t.home.seasonalSubtitle}</p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {winterPicks.slice(0, 4).map((dest, idx) => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              delay={idx * 0.06}
              featured
            />
          ))}
        </div>
      </section>

      {/* 5. FRESH REELS VERTICAL STRIP */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold flex items-center gap-2">
              <Film className="h-6 w-6 text-amber-400" />
              {t.home.reelsTitle}
            </h2>
            <p className="text-sm opacity-75 mt-1">{t.home.reelsSubtitle}</p>
          </div>
          <Link
            href="/reels"
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300 hover:text-amber-300"
          >
            {t.home.viewAll}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {reels.slice(0, 4).map((reel, idx) => (
            <motion.div
              key={reel.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.06 }}
            >
              <Link
                href={`/reels?start=${reel.id}`}
                className="group relative block aspect-[9/16] overflow-hidden rounded-3xl border border-sky-200/15 shadow-lg"
              >
                <img
                  src={reel.thumbnailUrl}
                  alt={pick(reel.destinationName)}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${reel.accentGradient}`}
                />
                <div className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/60 text-white backdrop-blur-md">
                  <Play className="h-4 w-4 fill-white" />
                </div>
                <div className="absolute bottom-3 inset-x-3 text-white space-y-1">
                  <span className="text-[11px] font-medium text-sky-200">
                    @{reel.authorUsername}
                  </span>
                  <h3 className="font-display text-sm font-bold leading-tight">
                    {pick(reel.destinationName)}
                  </h3>
                  <div className="flex items-center gap-1 text-[11px] text-amber-300">
                    <Heart className="h-3 w-3 fill-amber-400 text-amber-400" />
                    {formatNumber(reel.likesCount)}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 6. TRENDING & INTERACTIVE MAP TEASER */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-8">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
            {t.home.trendingTitle}
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {trending.slice(0, 3).map((dest, idx) => (
            <DestinationCard key={dest.id} destination={dest} delay={idx * 0.06} />
          ))}
        </div>

        <FrostCard className="p-6 sm:p-10">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-amber-400">
                <Compass className="h-4 w-4" />
                UZBEKISTAN • {destinations.length} {t.map.spotsShown}
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-extrabold">
                {t.home.mapTeaserTitle}
              </h3>
              <p className="text-sm opacity-75">{t.home.mapTeaserDesc}</p>
            </div>
            <Link
              href="/map"
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-sky-300 to-amber-300 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-lg transition hover:scale-105"
            >
              <MapPin className="h-4 w-4" />
              {t.home.heroSecondaryCta}
            </Link>
          </div>
        </FrostCard>
      </section>
    </div>
  );
}
