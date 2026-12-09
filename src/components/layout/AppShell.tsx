"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  Compass,
  Film,
  Heart,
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
  UserPlus,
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
    notifications,
    unreadNotificationsCount,
    markAllNotificationsRead,
    markNotificationRead,
    acceptFollowRequest,
    declineFollowRequest,
    snowEnabled,
    setSnowEnabled,
    themeMode,
    setThemeMode,
    safetyAlert,
    clearSafetyAlert,
  } = useAppState();
  const [notifOpen, setNotifOpen] = useState(false);

  // Instagram-exact 5 mobile bottom tabs: 1-Home, 2-Qidiruv, 3-Joylash (+), 4-Reels, 5-Profil
  const mainTabs = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Search },
    { href: "/create", label: t.nav.create, icon: PlusSquare },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/me", label: t.nav.profile, icon: User },
  ];

  const desktopLinks = [
    { href: "/", label: t.nav.home },
    { href: "/explore", label: t.nav.explore },
    { href: "/reels", label: t.nav.reels },
    { href: "/tours", label: t.nav.tours },
    { href: "/chat", label: t.nav.chat, badgeDot: onlineCount > 0 },
    { href: "/map", label: t.nav.map },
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
            {desktopLinks.map((item) => {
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
          </nav>

          {/* Right Controls Cluster (Zero-overflow on 360px mobile + Instagram Heart & Messenger) */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Desktop/Tablet Theme Pill Switch */}
            <button
              type="button"
              onClick={() =>
                setThemeMode(themeMode === "night" ? "day" : "night")
              }
              aria-label="Theme toggle"
              className="hidden sm:flex relative h-7 w-[54px] items-center rounded-full bg-white/15 p-0.5 transition hover:bg-white/20"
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

            {/* Mobile Compact 32px Theme Icon */}
            <button
              type="button"
              onClick={() =>
                setThemeMode(themeMode === "night" ? "day" : "night")
              }
              aria-label="Theme toggle"
              className="sm:hidden flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white"
            >
              {themeMode === "night" ? (
                <Moon className="h-3.5 w-3.5 text-[#95cde9]" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-400" />
              )}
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
              className="sm:hidden flex h-8 items-center shrink-0 whitespace-nowrap rounded-full bg-[#246a8f] px-2 text-[10px] font-bold text-white"
            >
              {locale.toUpperCase()}
            </button>

            <MusicCapsule />

            {/* INSTAGRAM TOP-RIGHT HEART (Activity Notifications: Likes, Follows, Comments, Invites) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Bildirishnomalar"
                title="Bildirishnomalar"
                className={cn(
                  "relative flex h-8 w-8 items-center justify-center rounded-full border border-white/20 transition",
                  notifOpen
                    ? "bg-rose-500 text-white border-rose-400"
                    : "bg-white/10 text-white hover:bg-white/15"
                )}
              >
                <Heart
                  className={cn(
                    "h-4 w-4",
                    unreadNotificationsCount > 0 && !notifOpen && "text-rose-400"
                  )}
                />
                {unreadNotificationsCount > 0 && (
                  <span className="font-num absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white ring-2 ring-[#0c1b2a]">
                    {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div
                    onClick={() => setNotifOpen(false)}
                    className="fixed inset-0 z-40"
                    aria-hidden="true"
                  />
                  <div className="fixed sm:absolute right-2.5 sm:right-0 top-16 sm:top-11 z-50 w-[min(92vw,340px)] rounded-[24px] border border-[var(--hava-border)] bg-[var(--hava-surface)] text-[var(--hava-text)] shadow-2xl overflow-hidden">
                    <div className="flex items-center justify-between border-b border-[var(--hava-border)] px-4 py-3">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        <Heart className="h-3.5 w-3.5 text-rose-500 fill-rose-500" />
                        Bildirishnomalar
                      </span>
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] font-bold text-[var(--hava-ice)] hover:underline"
                        >
                          Hammasini o‘qildi
                        </button>
                      )}
                    </div>

                    <div className="max-h-72 overflow-y-auto divide-y divide-[var(--hava-border)]">
                      {notifications.length === 0 ? (
                        <div className="p-6 text-center text-xs opacity-60">
                          Hozircha yangi bildirishnoma yo‘q
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            className={cn(
                              "flex items-start gap-3 px-4 py-3 text-xs transition hover:bg-[var(--hava-bg)]",
                              !n.read && "bg-[var(--hava-ice-soft)]/45"
                            )}
                          >
                            <Link
                              href={n.href}
                              onClick={() => {
                                markNotificationRead(n.id);
                                setNotifOpen(false);
                              }}
                              className="relative shrink-0"
                            >
                              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#0c1b2a] text-[11px] font-bold text-white">
                                {n.actorAvatar}
                              </span>
                              <span
                                className={cn(
                                  "absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full text-white ring-2 ring-[var(--hava-surface)]",
                                  n.type === "like"
                                    ? "bg-rose-500"
                                    : n.type === "follow" ||
                                      n.type === "follow_request" ||
                                      n.type === "follow_accepted"
                                    ? "bg-[var(--hava-ice)]"
                                    : n.type === "invite"
                                    ? "bg-emerald-500"
                                    : n.type === "tour" || n.type === "booking"
                                    ? "bg-[#b8862d]"
                                    : "bg-sky-600"
                                )}
                              >
                                {n.type === "like" ? (
                                  <Heart className="h-2.5 w-2.5 fill-white" />
                                ) : n.type === "follow" ||
                                  n.type === "follow_request" ||
                                  n.type === "follow_accepted" ? (
                                  <UserPlus className="h-2.5 w-2.5" />
                                ) : n.type === "tour" || n.type === "booking" ? (
                                  <Compass className="h-2.5 w-2.5" />
                                ) : (
                                  <MessageCircle className="h-2.5 w-2.5" />
                                )}
                              </span>
                            </Link>

                            <div className="min-w-0 flex-1 space-y-2">
                              <Link
                                href={n.href}
                                onClick={() => {
                                  markNotificationRead(n.id);
                                  setNotifOpen(false);
                                }}
                                className="block leading-snug"
                              >
                                <span className="font-bold mr-1">
                                  @{n.actorUsername}
                                </span>
                                <span className="opacity-80">{n.text}</span>
                                <span className="font-num text-[10px] opacity-55 ml-1.5">
                                  {n.createdAt}
                                </span>
                              </Link>

                              {n.type === "follow_request" && (
                                <div className="flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() => acceptFollowRequest(n.actorUsername)}
                                    className="rounded-full bg-[#246a8f] px-3 py-1 text-[11px] font-bold text-white hover:opacity-90"
                                  >
                                    Qabul qilish
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => declineFollowRequest(n.actorUsername)}
                                    className="rounded-full border border-[var(--hava-border)] px-3 py-1 text-[11px] font-semibold opacity-75 hover:opacity-100"
                                  >
                                    Rad etish
                                  </button>
                                </div>
                              )}
                            </div>

                            {!n.read && (
                              <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--hava-ice)]" />
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Mobile Top-Right Messenger Button (Instagram DM placement + Online dot) */}
            <Link
              href="/chat"
              aria-label={t.nav.chat}
              title={t.nav.chat}
              className="md:hidden relative flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white"
            >
              <MessageCircle className="h-4 w-4" />
              {onlineCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0c1b2a]" />
              )}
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
                  <Icon className="h-[20px] w-[20px] opacity-60 transition-all group-hover:opacity-100 group-hover:scale-105" />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
