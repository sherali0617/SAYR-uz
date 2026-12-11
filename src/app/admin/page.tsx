"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { CategorySlug } from "@/types/hava";

export default function AdminDashboardPage() {
  const { t, pick } = useLanguage();
  const {
    authLoading,
    role,
    destinations,
    reels,
    comments,
    reports,
    dailyPickId,
    setDailyPickId,
    addDestination,
    deleteDestination,
    resolveReport,
  } = useAppState();

  const [nameUz, setNameUz] = useState("");
  const [regionUz, setRegionUz] = useState("Toshkent viloyati");
  const [category, setCategory] = useState<CategorySlug>("nature");
  const [altitudeMeters, setAltitudeMeters] = useState(1950);
  const [descUz, setDescUz] = useState("");

  if (authLoading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="hava-card rounded-3xl p-8 text-center space-y-3 animate-pulse">
          <div className="mx-auto h-10 w-10 rounded-full bg-[var(--hava-ice-soft)]" />
          <div className="mx-auto h-4 w-44 rounded-full bg-[var(--hava-border)]" />
        </div>
      </div>
    );
  }

  if (role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="hava-card rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-500">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold">
            {t.admin.deniedTitle}
          </h1>
          <p className="text-sm opacity-75">{t.admin.deniedDesc}</p>
          <Link
            href="/"
            className="inline-flex rounded-full bg-[#0b1622] px-6 py-2.5 text-xs font-bold text-white"
          >
            {t.nav.home}
          </Link>
        </div>
      </div>
    );
  }

  const pendingReports = reports.filter((r) => r.status === "pending");

  const handleAddDest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameUz.trim() || !descUz.trim()) return;
    const slug = `${nameUz
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString().slice(-4)}`;

    addDestination({
      slug,
      name: { uz: nameUz, ru: nameUz, en: nameUz },
      city: { uz: regionUz, ru: regionUz, en: regionUz },
      region: { uz: regionUz, ru: regionUz, en: regionUz },
      country: { uz: "O‘zbekiston", ru: "Узбекистан", en: "Uzbekistan" },
      regionKey: "tashkent",
      category,
      description: { uz: descUz, ru: descUz, en: descUz },
      address: { uz: regionUz, ru: regionUz, en: regionUz },
      directions: {
        uz: "Markaziy yo‘l orqali qulay yetib borish mumkin.",
        ru: "Удобный подъезд по основной трассе.",
        en: "Accessible via the main regional highway.",
      },
      bestSeason: "spring",
      travelTips: {
        uz: "Mavsumga mos kiyim va kamera olishni unutmang.",
        ru: "Возьмите подходящую по сезону одежду и камеру.",
        en: "Pack seasonal gear and a camera.",
      },
      priceTier: "unverified",
      tags: [category, regionUz.toLowerCase()],
      coordinates: {
        lat: 41.3,
        lng: 69.2,
      },
      altitudeMeters,
      coverImage: "/images/zomin-winter.jpg",
      gallery: ["/images/zomin-winter.jpg"],
      lastUpdated: new Date().toISOString().slice(0, 10),
      isTrending: true,
    });

    setNameUz("");
    setDescUz("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-8 w-8 text-[var(--hava-ice)]" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
          {t.admin.title}
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="hava-card rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsDestinations}</div>
          <div className="font-num text-2xl font-extrabold mt-1">
            {destinations.length}
          </div>
        </div>
        <div className="hava-card rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsReels}</div>
          <div className="font-num text-2xl font-extrabold mt-1">
            {reels.length}
          </div>
        </div>
        <div className="hava-card rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsComments}</div>
          <div className="font-num text-2xl font-extrabold mt-1">
            {comments.length}
          </div>
        </div>
        <div className="hava-card rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsReports}</div>
          <div className="font-num text-2xl font-extrabold mt-1 text-[var(--hava-ice)]">
            {pendingReports.length}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleAddDest}
          className="hava-card lg:col-span-6 rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Plus className="h-4 w-4 text-[var(--hava-ice)]" />
            {t.admin.addDestination}
          </h2>
          <input
            type="text"
            required
            value={nameUz}
            onChange={(e) => setNameUz(e.target.value)}
            placeholder="Manzil nomi (masalan: Nanay qishlog‘i)"
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={regionUz}
              onChange={(e) => setRegionUz(e.target.value)}
              placeholder="Viloyat"
              className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategorySlug)}
              className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-sm outline-none"
            >
              <option value="nature">{t.categories.nature}</option>
              <option value="parks">{t.categories.parks}</option>
              <option value="hotels">{t.categories.hotels}</option>
              <option value="dining">{t.categories.dining}</option>
              <option value="entertainment">{t.categories.entertainment}</option>
              <option value="historical">{t.categories.historical}</option>
              <option value="local">{t.categories.local}</option>
              <option value="international">{t.categories.international}</option>
            </select>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="opacity-70">{t.destination.altitude} (m)</span>
            <input
              type="number"
              value={altitudeMeters}
              onChange={(e) => setAltitudeMeters(Number(e.target.value))}
              className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-sm outline-none"
            />
          </label>
          <textarea
            rows={3}
            required
            value={descUz}
            onChange={(e) => setDescUz(e.target.value)}
            placeholder="Manzil haqida qisqacha tavsif..."
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-[#1f5c47] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2b755b] transition"
          >
            {t.admin.addDestination}
          </button>
        </form>

        <div className="lg:col-span-6 space-y-6">
          <div className="hava-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[var(--hava-ice)]" />
              {t.admin.dailyPickTitle}
            </h2>
            <select
              value={dailyPickId}
              onChange={(e) => setDailyPickId(e.target.value)}
              className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {pick(d.name)}
                </option>
              ))}
            </select>
          </div>

          <div className="hava-card rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold">
              {t.admin.statsDestinations}
            </h2>
            <div className="max-h-56 overflow-y-auto space-y-2 text-xs">
              {destinations.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2"
                >
                  <span className="font-semibold">{pick(d.name)}</span>
                  <button
                    type="button"
                    onClick={() => deleteDestination(d.id)}
                    title={t.admin.delete}
                    className="text-rose-500 hover:opacity-80"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Moderation Queue */}
      <div className="hava-card rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">
          {t.admin.moderationTitle}
        </h2>
        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-4 text-xs"
            >
              <div className="space-y-1">
                <div className="font-bold">
                  [{rep.targetType}] {rep.reason} •{" "}
                  <span className="text-[var(--hava-ice)]">{rep.status}</span>
                </div>
                <p className="opacity-75">{rep.targetPreview}</p>
              </div>
              {rep.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, "resolved")}
                    className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-3 py-1.5 font-bold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {t.admin.resolve}
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, "dismissed")}
                    className="inline-flex items-center gap-1 rounded-full border border-[var(--hava-border)] px-3 py-1.5 font-semibold"
                  >
                    <X className="h-3.5 w-3.5" />
                    {t.admin.dismiss}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
