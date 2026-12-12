"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  Compass,
  Film,
  Heart, Bell, MountainSnow,
  Home,
  Map as MapIcon,
  MessageCircle,
  Moon,
  Plus,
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
import { UserAvatar } from "@/components/ui/UserAvatar";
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

  // Main Navigation: Home, Search, Map, Videos, Profile
  const mainNav = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Search },
    { href: "/map", label: t.nav.map, icon: MapIcon },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/me", label: t.nav.profile, icon: User },
  ];

  const isNavActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  const cycleLocale = () => {
    const idx = LOCALES.findIndex((l) => l.code === locale);
    setLocale(LOCALES[(idx + 1) % LOCALES.length].code);
  };

  const scenic = ["/", "/explore", "/create", "/chat"].includes(pathname);
  const mobileNav = [
    { href: "/", label: "Home", icon: Home },
    { href: "/explore", label: locale === "uz" ? "Kashf" : t.nav.explore, icon: Compass },
    { href: "/create", label: locale === "uz" ? "Yaratish" : t.nav.create, icon: Plus },
    { href: "/reels", label: "Reels", icon: Film },
    { href: "/chat", label: locale === "ru" ? "Чат" : "Chat", icon: MessageCircle },
  ];

  const isReelsPage = pathname === "/reels";
  const isOrganizer = currentUser?.accountType === "organizer";

  return (
    <div data-scenic={scenic} className="sayr-shell relative min-h-screen flex flex-col overflow-x-clip">
      {scenic ? <div className="sayr-landscape" aria-hidden /> : <AuroraBackdrop />}
      {!scenic && <WinterSnowCanvas />}

      {/* EDITORIAL TOP HEADER */}
      <header className="sticky top-0 z-40 border-b border-[var(--hava-border)] bg-[#0b1622] text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-2 shrink-0 group">
            <div className="sayr-brand md:hidden flex items-center gap-2">
              <MountainSnow size={36} strokeWidth={2.6} className="text-[var(--hava-ice)]"/>
              <div><strong className="block text-xl font-extrabold tracking-tight">Sayr.uz</strong>
              <span className="block text-[9px] font-medium">{locale === "uz" ? "Kashf et. Dam ol. Bahramand bo‘l." : locale === "ru" ? "Открывай. Отдыхай. Наслаждайся." : "Explore. Relax. Enjoy."}</span></div>
            </div>
            <span className="hidden md:flex h-8 w-8 items-center justify-center rounded-lg bg-[#1f5c47] text-white transition-transform group-hover:scale-105">
              <Compass className="h-4 w-4" />
            </span>
            <span className="hidden md:block font-display text-base lg:text-lg font-extrabold tracking-tight">
              SAYR<span className="text-[#6fb399] hidden lg:inline">.UZ</span>
            </span>
          </Link>

          {/* Center Main Navigation: Home, Search, Map, Videos, Profile */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-0.5 lg:gap-1 rounded-full border border-white/10 bg-white/[0.04] p-1 text-[11px] lg:text-[13px] font-medium"
          >
            {mainNav.map((item) => {
              const active = isNavActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "rounded-full px-2 lg:px-3.5 py-1.5 transition whitespace-nowrap",
                    active
                      ? "bg-white text-[#0b1622] font-semibold shadow-sm"
                      : "text-white/75 hover:text-white hover:bg-white/[0.06]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Utility & Action Cluster */}
          <div className="flex items-center gap-1 lg:gap-2 shrink-0">
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() =>
                setThemeMode(themeMode === "night" ? "day" : "night")
              }
              aria-label="Theme toggle"
              title={
                themeMode === "night" ? t.controls.themeDay : t.controls.themeNight
              }
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white/85 hover:bg-white/15 transition"
            >
              {themeMode === "night" ? (
                <Sun className="h-3.5 w-3.5 text-[#8ec9b2]" />
              ) : (
                <Moon className="h-3.5 w-3.5 text-white/85" />
              )}
            </button>

            {/* Subtle Snow Toggle */}
            <button
              type="button"
              hidden={scenic}
              onClick={() => setSnowEnabled(!snowEnabled)}
              title={snowEnabled ? t.controls.snowOn : t.controls.snowOff}
              aria-label={snowEnabled ? t.controls.snowOn : t.controls.snowOff}
              className={cn(
                "hidden xl:flex h-8 w-8 items-center justify-center rounded-full border transition",
                snowEnabled
                  ? "border-[#6fb399]/50 bg-[#1f5c47]/40 text-[#8ec9b2]"
                  : "border-white/15 bg-white/[0.06] text-white/50 hover:text-white"
              )}
            >
              <Snowflake className="h-3.5 w-3.5" />
            </button>

            {/* Language Selector */}
            <div className="hidden xl:flex items-center rounded-full border border-white/15 bg-white/[0.06] p-0.5 text-[11px] font-semibold">
              {LOCALES.map((loc) => (
                <button
                  key={loc.code}
                  type="button"
                  onClick={() => setLocale(loc.code)}
                  className={cn(
                    "rounded-full px-2 py-0.5 transition",
                    locale === loc.code
                      ? "bg-[#1f5c47] text-white"
                      : "text-white/70 hover:text-white"
                  )}
                >
                  {loc.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={cycleLocale}
              className="xl:hidden flex h-8 items-center shrink-0 rounded-full border border-white/15 bg-white/[0.06] px-2 text-[10px] font-bold text-white"
            >
              {locale.toUpperCase()}
            </button>

            <div className="hidden md:block">
              <MusicCapsule />
            </div>

            {/* Activity Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                aria-label="Bildirishnomalar"
                title="Bildirishnomalar"
                className={cn(
                  "relative flex h-8 w-8 items-center justify-center rounded-full border transition",
                  notifOpen
                    ? "bg-[#1f5c47] border-[#6fb399] text-white"
                    : "border-white/15 bg-white/[0.06] text-white hover:bg-white/15"
                )}
              >
                <Bell
                  className={cn(
                    "h-3.5 w-3.5",
                    unreadNotificationsCount > 0 && !notifOpen && "text-[#8ec9b2]"
                  )}
                />
                {unreadNotificationsCount > 0 && (
                  <span className="font-num absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#1f5c47] px-1 text-[9px] font-bold text-white ring-2 ring-[#0b1622]">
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
                  <div className="fixed sm:absolute right-2.5 sm:right-0 top-14 sm:top-11 z-50 w-[min(92vw,340px)] rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-surface)] text-[var(--hava-text)] shadow-2xl overflow-hidden">
                    <div className="flex items-center justify-between border-b border-[var(--hava-border)] px-4 py-3">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        <Heart className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                        Bildirishnomalar
                      </span>
                      {unreadNotificationsCount > 0 && (
                        <button
                          type="button"
                          onClick={markAllNotificationsRead}
                          className="text-[11px] font-semibold text-[var(--hava-ice)] hover:underline"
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
                              !n.read && "bg-[var(--hava-ice-soft)]/50"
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
                              <UserAvatar
                                avatar={n.actorAvatar}
                                name={n.actorUsername}
                                sizeClass="h-9 w-9"
                                textClass="text-[11px]"
                              />
                              <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#1f5c47] text-white ring-2 ring-[var(--hava-surface)]">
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
                                    onClick={() =>
                                      acceptFollowRequest(n.actorUsername)
                                    }
                                    className="rounded-full bg-[#1f5c47] px-3 py-1 text-[11px] font-bold text-white hover:opacity-90"
                                  >
                                    Qabul qilish
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      declineFollowRequest(n.actorUsername)
                                    }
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

            {/* Messages Shortcut */}
            <Link
              href="/chat"
              aria-label={t.nav.chat}
              title={t.nav.chat}
              className={cn(
                "relative flex h-8 w-8 items-center justify-center rounded-full border transition",
                pathname.startsWith("/chat")
                  ? "bg-white text-[#0b1622] border-white"
                  : "border-white/15 bg-white/[0.06] text-white hover:bg-white/15"
              )}
            >
              <MessageCircle className="h-3.5 w-3.5" />
              {onlineCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-[#4ea885] ring-2 ring-[#0b1622]" />
              )}
            </Link>

            {/* Organizer Business Dashboard Shortcut */}
            {isOrganizer && (
              <Link
                href="/dashboard"
                title={t.nav.dashboard}
                className={cn(
                  "hidden md:inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition",
                  pathname.startsWith("/dashboard")
                    ? "bg-[#1f5c47] border-[#6fb399] text-white"
                    : "border-white/15 bg-white/[0.06] text-[#8ec9b2] hover:bg-white/15"
                )}
              >
                <Briefcase className="h-3.5 w-3.5" />
                <span className="hidden lg:inline">{t.nav.dashboard}</span>
              </Link>
            )}

            {role === "admin" && (
              <Link
                href="/admin"
                className="hidden md:inline-flex items-center gap-1 rounded-full border border-[#c2a061]/40 bg-[#c2a061]/15 px-3 py-1 text-xs font-semibold text-[#e2c68f]"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}

            {/* Create Post/Video */}
            <Link
              href="/create"
              aria-label={t.nav.create}
              title={t.nav.create}
              className="flex h-8 xl:h-auto items-center justify-center gap-1.5 rounded-full bg-[#1f5c47] w-8 xl:w-auto xl:px-3.5 xl:py-1.5 text-xs font-semibold text-white hover:bg-[#276d55] transition shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden xl:inline">{t.nav.create}</span>
            </Link>

            {/* Auth / Account */}
            {role === "guest" ? (
              <Link
                href="/auth" aria-label={t.nav.login}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-2.5 lg:px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/10 transition shrink-0"
              >
                <User className="md:hidden" size={20}/><span className="hidden md:inline">{t.nav.login}</span>
              </Link>
            ) : (
              <Link
                href="/me" aria-label={t.nav.profile}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] pl-1 pr-2.5 lg:pr-3 py-1 text-xs font-semibold text-white hover:bg-white/15 transition shrink-0"
              >
                <UserAvatar
                  avatar={currentUser?.avatarUrl}
                  name={currentUser?.fullName}
                  sizeClass="h-6 w-6"
                  textClass="text-[10px]"
                />
                <span className="hidden lg:block max-w-[90px] truncate">@{currentUser?.username}</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Safety Alert Toast */}
      {safetyAlert && (
        <div className="fixed top-16 inset-x-4 z-50 mx-auto max-w-md rounded-2xl border border-rose-500/35 bg-[#0b1622] px-4 py-3 text-xs text-white shadow-2xl flex items-center justify-between gap-3">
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
      <main className={cn("flex-1 w-full min-w-0", !isReelsPage && "pb-28 md:pb-12")}>
        {children}
      </main>

      {/* Editorial Footer (Desktop) */}
      {!isReelsPage && (
        <footer className="hidden md:block bg-[#0b1622] text-white mt-12 border-t border-white/10">
          <div className="mx-auto max-w-7xl px-6 py-9 flex flex-wrap items-center justify-between gap-6 border-b border-white/10">
            <div className="space-y-1">
              <div className="flex items-center gap-2 font-display text-lg font-extrabold tracking-tight">
                <Compass className="h-4 w-4 text-[#6fb399]" />
                <span>
                  SAYR<span className="text-[#6fb399]">.UZ</span>
                </span>
              </div>
              <p className="text-xs text-white/55">{t.footer.note}</p>
            </div>
            <div className="flex flex-wrap items-center gap-6 text-xs text-white/75">
              {mainNav.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="hover:text-[#8ec9b2] transition"
                >
                  {item.label}
                </Link>
              ))}
              <Link href="/tours" className="hover:text-[#8ec9b2]">
                {t.nav.tours}
              </Link>
              <Link href="/chat" className="hover:text-[#8ec9b2]">
                {t.nav.chat}
              </Link>
              <Link href="/dashboard" className="hover:text-[#8ec9b2]">
                {t.nav.dashboard}
              </Link>
            </div>
          </div>
          <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between text-[11px] text-white/45">
            <span>© 2026 SAYR Uzbekistan</span>
            <span>{t.footer.phase}</span>
          </div>
        </footer>
      )}

      {/* MOBILE BOTTOM NAVIGATION: Home, Search, Map, Videos, Profile */}
      <nav
        aria-label="Mobile navigation"
        className="sayr-dock md:hidden fixed z-40"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
          {mobileNav.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 text-[10px] font-semibold transition",
                  active
                    ? "text-[var(--hava-ice)]"
                    : "opacity-60 hover:opacity-100"
                )}
              >
                <span
                  className={cn(
                    "flex h-7 w-10 items-center justify-center rounded-full transition",
                    active && "bg-[var(--hava-ice-soft)]"
                  )}
                >
                  <Icon className="size-[22px]" />
                </span>
                <span className="truncate max-w-[68px]">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
