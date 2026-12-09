"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  Film,
  Home,
  MessageCircle,
  Moon,
  Search,
  ShieldCheck,
  Snowflake,
  Sun,
  User,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { WinterSnowCanvas } from "@/components/animations/WinterSnowCanvas";
import { AuroraBackdrop } from "@/components/animations/AuroraBackdrop";
import { MusicCapsule } from "@/components/layout/MusicCapsule";
import { Locale } from "@/types/hava";
import { cn } from "@/lib/utils";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "uz", label: "UZ" },
  { code: "ru", label: "RU" },
  { code: "en", label: "EN" },
];

type Season = "spring" | "summer" | "autumn" | "winter";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const {
    supabaseConnected,
    role,
    currentUser,
    snowEnabled,
    setSnowEnabled,
    themeMode,
    setThemeMode,
  } = useAppState();

  const [season, setSeason] = useState<Season>("winter");
  const [seasonReady, setSeasonReady] = useState(false);

  useEffect(() => {
    let savedSeason: Season = "winter";
    try {
      const stored = localStorage.getItem("hava_season");
      if (
        stored === "spring" ||
        stored === "summer" ||
        stored === "autumn" ||
        stored === "winter"
      ) {
        savedSeason = stored;
      }
    } catch {
      // Keep the winter default when browser storage is unavailable.
    }
    setSeason(savedSeason);
    setSnowEnabled(savedSeason === "winter");
    document.documentElement.dataset.season = savedSeason;
    setSeasonReady(true);
  }, [setSnowEnabled]);

  useEffect(() => {
    if (!seasonReady) return;
    document.documentElement.dataset.season = season;
    try {
      localStorage.setItem("hava_season", season);
    } catch {
      // The selected season still works for the current session.
    }
  }, [season, seasonReady]);

  const seasonLabels =
    locale === "ru"
      ? { spring: "Весна", summer: "Лето", autumn: "Осень", winter: "Зима" }
      : locale === "en"
      ? { spring: "Spring", summer: "Summer", autumn: "Autumn", winter: "Winter" }
      : { spring: "Bahor", summer: "Yoz", autumn: "Kuz", winter: "Qish" };

  const handleSeasonChange = (value: string) => {
    const nextSeason = value as Season;
    setSeason(nextSeason);
    setSnowEnabled(nextSeason === "winter");
  };

  // Exact 5 main mobile tabs: 1-Home, 2-Qidiruv, 3-Reels, 4-Sayohatlar, 5-Profil
  const mainTabs = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Search },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/tours", label: t.nav.tours, icon: Compass },
    { href: "/me", label: t.nav.profile, icon: User },
  ];

  const activeTabIdx = Math.max(
    0,
    mainTabs.findIndex((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    )
  );

  const cycleLocale = () => {
    const idx = LOCALES.findIndex((l) => l.code === locale);
    setLocale(LOCALES[(idx + 1) % LOCALES.length].code);
  };

  const isReelsPage = pathname === "/reels";

  return (
    <div className="relative min-h-screen flex flex-col">
      <AuroraBackdrop />
      <WinterSnowCanvas />

      {/* FLOATING PILL TOP HEADER */}
      <header className="sticky top-0 z-40 px-2.5 pt-3 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full bg-[#0e1e2e]/95 px-3.5 py-2 sm:px-5 sm:py-2.5 text-white shadow-xl shadow-slate-950/15 backdrop-blur-xl border border-white/10">
          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-md shadow-sky-500/30 transition-transform group-hover:scale-105">
              <Snowflake className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">
              HA<span className="text-sky-400">VA</span>
            </span>
          </Link>

          {/* Center Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-5 text-sm font-medium">
            {mainTabs.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "transition-colors",
                    active
                      ? "text-sky-400 font-semibold"
                      : "text-white/80 hover:text-white"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/chat"
              className={cn(
                "transition-colors",
                pathname.startsWith("/chat")
                  ? "text-sky-400 font-semibold"
                  : "text-white/75 hover:text-white"
              )}
            >
              {t.nav.chat}
            </Link>
            <Link
              href="/map"
              className={cn(
                "transition-colors",
                pathname.startsWith("/map")
                  ? "text-sky-400 font-semibold"
                  : "text-white/75 hover:text-white"
              )}
            >
              {t.nav.map}
            </Link>
          </nav>

          {/* Right Controls Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Minimal four-season background selector */}
            <label className="sr-only" htmlFor="hava-season-select">
              Faslni tanlang
            </label>
            <select
              id="hava-season-select"
              aria-label="Faslni tanlang"
              title="Faslni tanlang"
              value={season}
              onChange={(event) => handleSeasonChange(event.target.value)}
              className="h-8 w-[78px] sm:w-[108px] rounded-full border border-white/15 bg-white/10 px-2 text-[11px] font-semibold text-white outline-none transition hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-sky-300"
            >
              <option className="text-slate-900" value="spring">🌸 {seasonLabels.spring}</option>
              <option className="text-slate-900" value="summer">☀️ {seasonLabels.summer}</option>
              <option className="text-slate-900" value="autumn">🍂 {seasonLabels.autumn}</option>
              <option className="text-slate-900" value="winter">❄️ {seasonLabels.winter}</option>
            </select>

            {/* Theme Pill Switch */}
            <button
              type="button"
              onClick={() =>
                setThemeMode(themeMode === "night" ? "day" : "night")
              }
              aria-label="Theme toggle"
              className="relative flex h-7 w-[54px] items-center rounded-full bg-white/15 p-0.5 transition hover:bg-white/20"
            >
              <span
                className={cn(
                  "flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-900 shadow transition-transform duration-300",
                  themeMode === "night" ? "translate-x-[26px]" : "translate-x-0"
                )}
              >
                {themeMode === "night" ? (
                  <Moon className="h-3.5 w-3.5 text-sky-600" />
                ) : (
                  <Sun className="h-3.5 w-3.5 text-amber-500" />
                )}
              </span>
            </button>

            {/* Desktop Segmented Language Pill */}
            <div className="hidden sm:flex items-center rounded-full bg-white/10 p-0.5 text-[11px] font-bold">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLocale(loc.code)}
                  className={cn(
                    "rounded-full px-2.5 py-1 transition",
                    locale === loc.code
                      ? "bg-sky-500 text-white shadow"
                      : "text-white/75 hover:text-white"
                  )}
                >
                  {loc.label}
                </button>
              ))}
            </div>

            {/* Mobile Compact Cycling Language Pill */}
            <button
              type="button"
              onClick={cycleLocale}
              className="sm:hidden shrink-0 whitespace-nowrap rounded-full bg-sky-500 px-2.5 py-1 text-[11px] font-bold text-white"
            >
              {locale.toUpperCase()} ⇄
            </button>

            <MusicCapsule />

            {/* Mobile Quick Chat Button */}
            <Link
              href="/chat"
              aria-label={t.nav.chat}
              className="lg:hidden flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sky-300"
            >
              <MessageCircle className="h-4 w-4" />
            </Link>

            {role === "admin" && (
              <Link
                href="/admin"
                className="hidden md:inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1.5 text-xs font-semibold text-amber-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}

            {/* Desktop Kirish / Profile Pill */}
            <Link
              href={role === "guest" ? "/auth" : "/me"}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition"
            >
              <User className="h-3.5 w-3.5 text-sky-300" />
              <span>
                {currentUser ? `@${currentUser.username}` : t.nav.login}
              </span>
            </Link>

            {/* Desktop Primary White CTA Pill */}
            <Link
              href="/create"
              className="hidden md:inline-flex items-center gap-2 rounded-full bg-white pl-4 pr-1 py-1 text-xs font-bold text-slate-950 shadow hover:bg-sky-50 transition"
            >
              <span>{t.nav.create}</span>
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0e1e2e] text-white">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={cn("flex-1", !isReelsPage && "pb-28 md:pb-12")}>
        {children}
      </main>

      {/* Editorial Footer (Desktop) */}
      {!isReelsPage && (
        <footer className="hidden md:block bg-[#0e1e2e] text-white mt-10">
          <div className="mx-auto max-w-7xl px-6 py-10 grid gap-8 md:grid-cols-12 items-center border-b border-white/10">
            <div className="md:col-span-5 space-y-2">
              <div className="flex items-center gap-2 font-display text-xl font-extrabold">
                <Snowflake className="h-5 w-5 text-sky-400" />
                <span>
                  HA<span className="text-sky-400">VA</span>
                </span>
                <span className="ml-2 rounded-full border border-white/15 px-2.5 py-0.5 text-[10px] font-medium text-sky-300">
                  {supabaseConnected
                    ? t.controls.liveDbBadge
                    : t.controls.demoBadge}
                </span>
              </div>
              <p className="text-xs text-white/65 max-w-sm">{t.footer.note}</p>
            </div>
            <div className="md:col-span-7 flex flex-wrap justify-end gap-6 text-xs text-white/75">
              {mainTabs.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-sky-400 transition"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/chat" className="hover:text-sky-400">
                {t.nav.chat}
              </Link>
              <Link href="/map" className="hover:text-sky-400">
                {t.nav.map}
              </Link>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between text-[11px] text-white/50">
            <span>© 2026 HAVA Uzbekistan</span>
            <span>{t.footer.phase}</span>
          </div>
        </footer>
      )}

      {/* MOBILE CURVED-NOTCH FLOATING 5-TAB BOTTOM NAVIGATION (Home, Qidiruv, Reels, Sayohatlar, Profil) */}
      <nav className="md:hidden fixed bottom-2.5 inset-x-3 z-40 mx-auto max-w-md h-[68px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex overflow-hidden rounded-[26px] drop-shadow-[0_10px_28px_rgba(10,25,45,0.22)]"
        >
          <div
            className="h-full transition-all duration-300 ease-out"
            style={{
              width: `calc(${activeTabIdx * 20 + 10}% - 40px)`,
              backgroundColor: "var(--hava-surface)",
            }}
          />
          <svg
            viewBox="0 0 80 68"
            className="h-full w-[80px] shrink-0"
            preserveAspectRatio="none"
          >
            <path
              d="M0,0 L10,0 C19,0 21,33 40,33 C59,33 61,0 70,0 L80,0 L80,68 L0,68 Z"
              fill="var(--hava-surface)"
            />
          </svg>
          <div
            className="h-full flex-1"
            style={{ backgroundColor: "var(--hava-surface)" }}
          />
        </div>

        {/* Floating Active Gradient Orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-sky-600 text-white shadow-lg shadow-sky-500/40 transition-all duration-300 ease-out"
          style={{
            left: `calc(${activeTabIdx * 20 + 10}% - 24px)`,
          }}
        >
          {React.createElement(mainTabs[activeTabIdx].icon, {
            className: "h-5 w-5",
          })}
        </div>

        {/* 5 Equal Interactive Tab Hit Areas */}
        <div className="relative z-10 grid h-full grid-cols-5 items-end pb-2">
          {mainTabs.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeTabIdx;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center justify-end gap-1 h-full"
              >
                {!active && (
                  <Icon className="h-5 w-5 opacity-60 transition-opacity" />
                )}
                <span
                  className={cn(
                    "text-[10px] font-semibold transition-colors truncate max-w-full px-0.5",
                    active ? "text-sky-600 dark:text-sky-400" : "opacity-65"
                  )}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
