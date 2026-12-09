"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  Film,
  Home,
  MapPin,
  Moon,
  PlusSquare,
  ShieldCheck,
  Snowflake,
  Sun,
  User,
} from "lucide-react";
import { motion } from "framer-motion";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { WinterSnowCanvas } from "@/components/animations/WinterSnowCanvas";
import { AuroraBackdrop } from "@/components/animations/AuroraBackdrop";
import { MusicCapsule } from "@/components/layout/MusicCapsule";
import { Locale } from "@/types/hava";
import { cn } from "@/lib/utils";

const LOCALES: { code: Locale; label: string }[] = [
  { code: "uz", label: "O‘Z" },
  { code: "ru", label: "РУ" },
  { code: "en", label: "EN" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const {
    role,
    currentUser,
    snowEnabled,
    setSnowEnabled,
    themeMode,
    setThemeMode,
  } = useAppState();

  const navItems = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/map", label: t.nav.map, icon: MapPin },
    { href: "/me", label: t.nav.profile, icon: User },
  ];

  const isReelsPage = pathname === "/reels";

  return (
    <div className="relative min-h-screen flex flex-col">
      <AuroraBackdrop />
      <WinterSnowCanvas />

      {/* Top Desktop & Tablet Frosted Navigation */}
      <header className="sticky top-0 z-40 px-3 pt-3 sm:px-6">
        <div className="frost-glass mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-full px-4 py-2.5 shadow-lg shadow-black/20">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-cyan-300 to-amber-300 text-slate-950 font-extrabold shadow-md shadow-sky-500/25 transition-transform group-hover:scale-105">
              H
            </span>
            <div className="leading-tight">
              <span className="font-display text-base font-extrabold tracking-wider">
                HAVA
              </span>
              <span className="hidden sm:block text-[10px] tracking-widest uppercase text-sky-300/80">
                Uzbekistan
              </span>
            </div>
          </Link>

          {/* Desktop Center Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                    active
                      ? "text-slate-950"
                      : "opacity-80 hover:opacity-100 hover:text-sky-300"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-sky-300 to-amber-200 shadow-sm"
                    />
                  )}
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Controls: 3 Languages, Snow, Theme, Music, Create, Auth/Admin */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* 3-Language Switcher */}
            <div className="frost-glass flex items-center rounded-full p-0.5 text-[11px] font-semibold">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLocale(loc.code)}
                  className={cn(
                    "relative rounded-full px-2 py-1 transition-colors",
                    locale === loc.code
                      ? "text-slate-950"
                      : "opacity-70 hover:opacity-100"
                  )}
                >
                  {locale === loc.code && (
                    <motion.span
                      layoutId="lang-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-full bg-sky-300"
                    />
                  )}
                  {loc.label}
                </button>
              ))}
            </div>

            {/* Snow Toggle */}
            <button
              type="button"
              onClick={() => setSnowEnabled(!snowEnabled)}
              title={snowEnabled ? t.controls.snowOn : t.controls.snowOff}
              className={cn(
                "frost-glass flex h-8 w-8 items-center justify-center rounded-full transition",
                snowEnabled ? "text-sky-300 border-sky-300/40" : "opacity-55"
              )}
            >
              <Snowflake
                className={cn("h-4 w-4", snowEnabled && "animate-spin")}
                style={{ animationDuration: "12s" }}
              />
            </button>

            {/* Night / Day Glacier Toggle */}
            <button
              type="button"
              onClick={() =>
                setThemeMode(themeMode === "night" ? "day" : "night")
              }
              title={
                themeMode === "night"
                  ? t.controls.themeDay
                  : t.controls.themeNight
              }
              className="frost-glass hidden sm:flex h-8 w-8 items-center justify-center rounded-full text-amber-300 transition hover:scale-105"
            >
              {themeMode === "night" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4 text-sky-600" />
              )}
            </button>

            <MusicCapsule />

            <Link
              href="/create"
              className="hidden lg:flex items-center gap-1.5 rounded-full bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-md shadow-amber-500/20 transition hover:bg-amber-300"
            >
              <PlusSquare className="h-3.5 w-3.5" />
              <span>{t.nav.create}</span>
            </Link>

            {role === "admin" && (
              <Link
                href="/admin"
                className="frost-glass hidden sm:flex items-center gap-1 rounded-full border-amber-400/40 px-2.5 py-1.5 text-xs font-semibold text-amber-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>{t.nav.admin}</span>
              </Link>
            )}

            <Link
              href={role === "guest" ? "/auth" : "/me"}
              className="frost-glass flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition hover:border-sky-300/50"
            >
              {currentUser ? (
                <>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 to-amber-400 text-[10px] font-bold text-slate-950">
                    {currentUser.avatarUrl}
                  </span>
                  <span className="hidden sm:inline max-w-[85px] truncate">
                    @{currentUser.username}
                  </span>
                </>
              ) : (
                <span>{t.nav.login}</span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={cn("flex-1", !isReelsPage && "pb-24 md:pb-12")}>
        {children}
      </main>

      {/* Footer (hidden on fullscreen Reels) */}
      {!isReelsPage && (
        <footer className="hidden md:block border-t border-white/10 py-8 px-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs opacity-70">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-sm">HAVA</span>
              <span>— {t.footer.note}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="rounded-full border border-sky-300/25 px-2.5 py-0.5 text-[11px]">
                {t.controls.demoBadge}
              </span>
              <span>{t.footer.phase}</span>
            </div>
          </div>
        </footer>
      )}

      {/* Instagram-inspired Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-3 inset-x-3 z-40">
        <div className="frost-glass mx-auto flex max-w-md items-center justify-around rounded-full px-2 py-2 shadow-2xl shadow-black/40">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center gap-0.5 rounded-full px-3 py-1.5 text-[10px] font-medium transition",
                  active ? "text-amber-300" : "opacity-70"
                )}
              >
                <Icon className={cn("h-5 w-5", active && "scale-110")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
