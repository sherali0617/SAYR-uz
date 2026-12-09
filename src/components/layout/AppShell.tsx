"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  Film,
  Home,
  MessageCircle,
  Moon,
  PlusSquare,
  Search,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sun,
  User,
  X,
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

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const {
    role,
    currentUser,
    onlineCount,
    snowEnabled,
    setSnowEnabled,
    themeMode,
    setThemeMode,
    safetyAlert,
    clearSafetyAlert,
  } = useAppState();

  // Exact 5 main mobile tabs: 1-Home, 2-Qidiruv, 3-Reels, 4-Suhbatlar (Do'stlar/Onlayn), 5-Profil
  const mainTabs = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Search },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/chat", label: t.nav.chat, icon: MessageCircle, badgeDot: onlineCount > 0 },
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
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full bg-[#0c1b2a]/98 md:backdrop-blur-md px-3.5 py-2 sm:px-5 sm:py-2.5 text-white shadow-lg border border-white/10">
          {/* Left: Brand Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-[#5ca4c9] to-[#246a8f] text-white shadow-sm transition-transform group-hover:scale-105">
              <Snowflake className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">
              SA<span className="text-[#7ec4e8]">YR</span>
            </span>
          </Link>

          {/* Center Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-3 lg:gap-5 text-xs lg:text-sm font-medium">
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
                    "inline-flex items-center gap-1.5 transition-colors whitespace-nowrap",
                    active
                      ? "text-[#7ec4e8] font-semibold"
                      : "text-white/80 hover:text-white"
                  )}
                >
                  <span>{item.label}</span>
                  {item.badgeDot && (
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  )}
                </Link>
              );
            })}
            <Link
              href="/tours"
              className={cn(
                "transition-colors whitespace-nowrap",
                pathname.startsWith("/tours")
                  ? "text-[#7ec4e8] font-semibold"
                  : "text-white/80 hover:text-white"
              )}
            >
              {t.nav.tours}
            </Link>
            <Link
              href="/map"
              className={cn(
                "hidden xl:inline transition-colors whitespace-nowrap",
                pathname.startsWith("/map")
                  ? "text-[#7ec4e8] font-semibold"
                  : "text-white/75 hover:text-white"
              )}
            >
              {t.nav.map}
            </Link>
          </nav>

          {/* Right Controls Cluster */}
          <div className="flex items-center gap-1.5 sm:gap-2">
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

            {/* 6-sided Snow Toggle */}
            <button
              type="button"
              onClick={() => setSnowEnabled(!snowEnabled)}
              title={snowEnabled ? t.controls.snowOn : t.controls.snowOff}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition",
                snowEnabled
                  ? "bg-sky-400/20 text-sky-300"
                  : "bg-white/5 text-white/50"
              )}
            >
              <Snowflake className="h-4 w-4" />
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

            {/* Mobile Quick Tours Button */}
            <Link
              href="/tours"
              aria-label={t.nav.tours}
              className="md:hidden flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[#95cde9]"
            >
              <Compass className="h-4 w-4" />
            </Link>

            {/* Mobile Quick Upload (+ / Instagram Create) */}
            <Link
              href="/create"
              aria-label={t.nav.create}
              className="md:hidden flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"
            >
              <PlusSquare className="h-4 w-4" />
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

      {/* Global Content Safety & Cybersecurity Alert Toast */}
      {safetyAlert && (
        <div className="fixed top-20 inset-x-4 z-50 mx-auto max-w-md rounded-2xl border border-rose-400/35 bg-[#0c1b2a]/95 px-4 py-3 text-xs text-white shadow-2xl backdrop-blur-xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
            <span>{safetyAlert}</span>
          </div>
          <button
            type="button"
            onClick={clearSafetyAlert}
            aria-label="Close alert"
            className="rounded-full p-1 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Main Content */}
      <main className={cn("flex-1", !isReelsPage && "pb-24 md:pb-12")}>
        {children}
      </main>

      {/* Editorial Footer (Desktop — Minimalist & Clean) */}
      {!isReelsPage && (
        <footer className="hidden md:block bg-[#0c1b2a] text-white mt-10">
          <div className="mx-auto max-w-7xl px-6 py-8 flex flex-wrap items-center justify-between gap-6 border-b border-white/10">
            <div className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight">
              <Snowflake className="h-4 w-4 text-[#7ec4e8]" />
              <span>
                SA<span className="text-[#7ec4e8]">YR</span>
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs text-white/75">
              {mainTabs.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-[#7ec4e8] transition"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/tours" className="hover:text-[#7ec4e8]">
                {t.nav.tours}
              </Link>
              <Link href="/map" className="hover:text-[#7ec4e8]">
                {t.nav.map}
              </Link>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between text-[11px] text-white/45">
            <span>© 2026 SAYR Uzbekistan</span>
            <span>Qishki sayohat platformasi</span>
          </div>
        </footer>
      )}

      {/* MOBILE MINIMAL ICON-FIRST BOTTOM BAR (Universal icons, zero label clutter) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 inset-x-4 z-40 mx-auto max-w-sm h-[60px]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex overflow-hidden rounded-[26px] drop-shadow-[0_12px_28px_rgba(7,18,30,0.20)]"
        >
          <div
            className="h-full transition-all duration-300 ease-out"
            style={{
              width: `calc(${activeTabIdx * 20 + 10}% - 38px)`,
              backgroundColor: "var(--hava-surface)",
            }}
          />
          <svg
            viewBox="0 0 76 60"
            className="h-full w-[76px] shrink-0"
            preserveAspectRatio="none"
          >
            <path
              d="M0,0 L10,0 C18,0 20,28 38,28 C56,28 58,0 66,0 L76,0 L76,60 L0,60 Z"
              fill="var(--hava-surface)"
            />
          </svg>
          <div
            className="h-full flex-1"
            style={{ backgroundColor: "var(--hava-surface)" }}
          />
        </div>

        {/* Floating Active Winter Orb */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-4 flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#5ca4c9] to-[#246a8f] text-white shadow-lg shadow-[#246a8f]/35 transition-all duration-300 ease-out"
          style={{
            left: `calc(${activeTabIdx * 20 + 10}% - 22px)`,
          }}
        >
          {React.createElement(mainTabs[activeTabIdx].icon, {
            className: "h-[19px] w-[19px]",
          })}
        </div>

        {/* 5 Clean Icon-Only Tabs */}
        <div className="relative z-10 grid h-full grid-cols-5 items-center">
          {mainTabs.map((item, idx) => {
            const Icon = item.icon;
            const active = idx === activeTabIdx;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-label={item.label}
                title={item.label}
                className="relative flex flex-col items-center justify-center h-full group"
              >
                {active ? (
                  <span className="mt-6 h-1.5 w-1.5 rounded-full bg-[var(--hava-ice)]" />
                ) : (
                  <span className="relative">
                    <Icon className="h-[20px] w-[20px] opacity-60 transition-all group-hover:opacity-100 group-hover:scale-105" />
                    {item.badgeDot && (
                      <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-[var(--hava-surface)]" />
                    )}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
