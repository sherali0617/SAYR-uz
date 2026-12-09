"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Film,
  Home,
  MapPin,
  MessageCircle,
  Moon,
  PlusSquare,
  Search,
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

  // Exact 4 main navigation tabs requested (1-Home, 2-Qidiruv, 3-Suhbatlar, 4-Profil)
  const mainTabs = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Search },
    { href: "/chat", label: t.nav.chat, icon: MessageCircle },
    { href: "/me", label: t.nav.profile, icon: User },
  ];

  const isReelsPage = pathname === "/reels";

  return (
    <div className="relative min-h-screen flex flex-col md:flex-row">
      <AuroraBackdrop />
      <WinterSnowCanvas />

      {/* Desktop Instagram-Style Left Sidebar */}
      <aside className="hidden md:flex md:w-20 lg:w-64 shrink-0 flex-col justify-between border-r border-white/10 bg-slate-950/35 backdrop-blur-xl sticky top-0 h-screen p-3 lg:p-5 z-40">
        <div className="space-y-7">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 px-2 pt-1 group">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-cyan-300 to-amber-300 text-slate-950 font-extrabold text-lg shadow-lg shadow-sky-500/20 group-hover:scale-105 transition">
              H
            </span>
            <div className="hidden lg:block leading-tight">
              <span className="font-display text-lg font-extrabold tracking-wider">
                HAVA
              </span>
              <span className="block text-[10px] uppercase tracking-widest text-sky-300/80">
                Uzbekistan
              </span>
            </div>
          </Link>

          {/* 4 Primary Nav Tabs */}
          <nav className="space-y-1.5">
            {mainTabs.map((item) => {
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
                    "relative flex items-center gap-3.5 rounded-2xl px-3.5 py-3 text-sm font-semibold transition",
                    active
                      ? "bg-white/10 text-white shadow-sm"
                      : "opacity-75 hover:opacity-100 hover:bg-white/5"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-6 w-6 shrink-0",
                      active && "text-amber-300 scale-105"
                    )}
                  />
                  <span className="hidden lg:inline">{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="sidebar-active-dot"
                      className="ml-auto hidden lg:block h-2 w-2 rounded-full bg-amber-400"
                    />
                  )}
                </Link>
              );
            })}

            <div className="my-3 border-t border-white/10" />

            {/* Secondary quick tools */}
            <Link
              href="/reels"
              className={cn(
                "flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition",
                pathname.startsWith("/reels")
                  ? "bg-white/10 text-sky-300"
                  : "opacity-70 hover:opacity-100 hover:bg-white/5"
              )}
            >
              <Film className="h-5 w-5 shrink-0" />
              <span className="hidden lg:inline">{t.nav.reels}</span>
            </Link>

            <Link
              href="/map"
              className={cn(
                "flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-sm font-medium transition",
                pathname.startsWith("/map")
                  ? "bg-white/10 text-sky-300"
                  : "opacity-70 hover:opacity-100 hover:bg-white/5"
              )}
            >
              <MapPin className="h-5 w-5 shrink-0" />
              <span className="hidden lg:inline">{t.nav.map}</span>
            </Link>

            <Link
              href="/create"
              className="flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-amber-300 hover:bg-amber-400/10 transition"
            >
              <PlusSquare className="h-5 w-5 shrink-0" />
              <span className="hidden lg:inline">{t.nav.create}</span>
            </Link>

            {role === "admin" && (
              <Link
                href="/admin"
                className="flex items-center gap-3.5 rounded-2xl px-3.5 py-2.5 text-sm font-semibold text-amber-400 hover:bg-amber-400/10 transition"
              >
                <ShieldCheck className="h-5 w-5 shrink-0" />
                <span className="hidden lg:inline">{t.nav.admin}</span>
              </Link>
            )}
          </nav>
        </div>

        {/* Bottom Sidebar Controls */}
        <div className="space-y-3 border-t border-white/10 pt-4">
          <div className="hidden lg:flex items-center justify-between gap-2">
            <div className="frost-glass flex items-center rounded-full p-0.5 text-[11px] font-bold">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLocale(loc.code)}
                  className={cn(
                    "rounded-full px-2 py-1 transition",
                    locale === loc.code
                      ? "bg-sky-300 text-slate-950"
                      : "opacity-70 hover:opacity-100"
                  )}
                >
                  {loc.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSnowEnabled(!snowEnabled)}
                title={snowEnabled ? t.controls.snowOn : t.controls.snowOff}
                className={cn(
                  "frost-glass flex h-8 w-8 items-center justify-center rounded-full",
                  snowEnabled ? "text-sky-300" : "opacity-50"
                )}
              >
                <Snowflake className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setThemeMode(themeMode === "night" ? "day" : "night")
                }
                className="frost-glass flex h-8 w-8 items-center justify-center rounded-full text-amber-300"
              >
                {themeMode === "night" ? (
                  <Sun className="h-4 w-4" />
                ) : (
                  <Moon className="h-4 w-4 text-sky-600" />
                )}
              </button>
            </div>
          </div>

          <div className="hidden lg:flex items-center justify-between gap-2">
            <MusicCapsule />
            <Link
              href={role === "guest" ? "/auth" : "/me"}
              className="frost-glass rounded-full px-3 py-1.5 text-xs font-semibold truncate max-w-[115px]"
            >
              {currentUser ? `@${currentUser.username}` : t.nav.login}
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Top Instagram-Style Header */}
      <header className="md:hidden sticky top-0 z-40 border-b border-white/10 bg-slate-950/65 backdrop-blur-xl px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-amber-300 text-slate-950 font-extrabold text-sm">
              H
            </span>
            <span className="font-display text-base font-extrabold tracking-wide">
              HAVA
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <div className="frost-glass flex items-center rounded-full p-0.5 text-[10px] font-bold">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLocale(loc.code)}
                  className={cn(
                    "rounded-full px-1.5 py-0.5 transition",
                    locale === loc.code
                      ? "bg-sky-300 text-slate-950"
                      : "opacity-70"
                  )}
                >
                  {loc.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSnowEnabled(!snowEnabled)}
              aria-label="Snow"
              className={cn(
                "frost-glass flex h-8 w-8 items-center justify-center rounded-full",
                snowEnabled ? "text-sky-300" : "opacity-50"
              )}
            >
              <Snowflake className="h-4 w-4" />
            </button>

            <MusicCapsule />

            <Link
              href="/create"
              aria-label={t.nav.create}
              className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400 text-slate-950"
            >
              <PlusSquare className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main
        className={cn(
          "flex-1 min-w-0",
          !isReelsPage && "pb-24 md:pb-10"
        )}
      >
        {children}
      </main>

      {/* Mobile Instagram-Style 4-Tab Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-white/10 bg-slate-950/85 backdrop-blur-2xl px-2 py-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto grid max-w-md grid-cols-4 gap-1">
          {mainTabs.map((item) => {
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
                  "flex flex-col items-center justify-center gap-0.5 rounded-2xl py-1.5 text-[11px] font-semibold transition",
                  active ? "text-amber-300" : "opacity-65 hover:opacity-100"
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform",
                    active && "scale-110"
                  )}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
