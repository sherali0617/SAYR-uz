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
  const [category, setCategory] = useState<CategorySlug>("mountain");
  const [winterTempC, setWinterTempC] = useState(-4);
  const [altitudeMeters, setAltitudeMeters] = useState(1950);
  const [descUz, setDescUz] = useState("");

  if (role !== "admin") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="frost-glass rounded-3xl p-8 text-center space-y-4 border-rose-400/25">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/15 text-rose-400">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="font-display text-2xl font-bold">
            {t.admin.deniedTitle}
          </h1>
          <p className="text-sm opacity-75">{t.admin.deniedDesc}</p>
          <Link
            href="/auth"
            className="inline-flex rounded-full bg-amber-400 px-6 py-2.5 text-xs font-bold text-slate-950"
          >
            {t.auth.demoAdminBtn}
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
      region: { uz: regionUz, ru: regionUz, en: regionUz },
      regionKey: "tashkent",
      category,
      description: { uz: descUz, ru: descUz, en: descUz },
      directions: {
        uz: "Markaziy yo‘l orqali qulay yetib borish mumkin.",
        ru: "Удобный подъезд по основной трассе.",
        en: "Accessible via the main regional highway.",
      },
      bestSeason: "winter",
      travelTips: {
        uz: "Qishda issiq kiyim va kamera olishni unutmang.",
        ru: "Не забудьте тёплую одежду и камеру зимой.",
        en: "Pack warm layers and a camera for clear winter views.",
      },
      coordinates: { lat: 41.3 + Math.random() * 0.4, lng: 69.2 + Math.random() * 0.8 },
      altitudeMeters,
      winterTempC,
      coverImage: "/images/zomin-winter.jpg",
      gallery: ["/images/zomin-winter.jpg"],
      isTrending: true,
      isWinterPick: true,
    });

    setNameUz("");
    setDescUz("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-8">
      <div className="flex items-center gap-3">
        <ShieldCheck className="h-8 w-8 text-amber-400" />
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
          {t.admin.title}
        </h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="frost-glass rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsDestinations}</div>
          <div className="font-display text-2xl font-extrabold mt-1">
            {destinations.length}
          </div>
        </div>
        <div className="frost-glass rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsReels}</div>
          <div className="font-display text-2xl font-extrabold mt-1">
            {reels.length}
          </div>
        </div>
        <div className="frost-glass rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsComments}</div>
          <div className="font-display text-2xl font-extrabold mt-1">
            {comments.length}
          </div>
        </div>
        <div className="frost-glass rounded-2xl p-4">
          <div className="text-xs opacity-70">{t.admin.statsReports}</div>
          <div className="font-display text-2xl font-extrabold mt-1 text-amber-400">
            {pendingReports.length}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Add Destination */}
        <form
          onSubmit={handleAddDest}
          className="frost-glass lg:col-span-6 rounded-3xl p-6 space-y-4"
        >
          <h2 className="font-display text-lg font-bold flex items-center gap-2">
            <Plus className="h-4 w-4 text-amber-400" />
            {t.admin.addDestination}
          </h2>
          <input
            type="text"
            required
            value={nameUz}
            onChange={(e) => setNameUz(e.target.value)}
            placeholder="Manzil nomi (masalan: Nanay qishlog‘i)"
            className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={regionUz}
              onChange={(e) => setRegionUz(e.target.value)}
              placeholder="Viloyat"
              className="rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as CategorySlug)}
              className="rounded-xl border border-white/15 bg-slate-900/75 text-white px-3 py-2.5 text-sm outline-none"
            >
              <option value="mountain">{t.categories.mountain}</option>
              <option value="historical">{t.categories.historical}</option>
              <option value="lake">{t.categories.lake}</option>
              <option value="nature">{t.categories.nature}</option>
              <option value="resort">{t.categories.resort}</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <label className="space-y-1">
              <span className="opacity-70">{t.destination.winterTemp} (°C)</span>
              <input
                type="number"
                value={winterTempC}
                onChange={(e) => setWinterTempC(Number(e.target.value))}
                className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="opacity-70">{t.destination.altitude} (m)</span>
              <input
                type="number"
                value={altitudeMeters}
                onChange={(e) => setAltitudeMeters(Number(e.target.value))}
                className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3 py-2 text-sm outline-none"
              />
            </label>
          </div>
          <textarea
            rows={3}
            required
            value={descUz}
            onChange={(e) => setDescUz(e.target.value)}
            placeholder="Manzil haqida qisqacha tavsif..."
            className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-amber-400 px-5 py-2.5 text-xs font-bold text-slate-950"
          >
            {t.admin.addDestination}
          </button>
        </form>

        {/* Daily Recommendation & List */}
        <div className="lg:col-span-6 space-y-6">
          <div className="frost-glass rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-sky-300" />
              {t.admin.dailyPickTitle}
            </h2>
            <select
              value={dailyPickId}
              onChange={(e) => setDailyPickId(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-900/75 text-white px-3.5 py-2.5 text-sm outline-none"
            >
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {pick(d.name)}
                </option>
              ))}
            </select>
          </div>

          <div className="frost-glass rounded-3xl p-6 space-y-3">
            <h2 className="font-display text-lg font-bold">
              {t.admin.statsDestinations}
            </h2>
            <div className="max-h-56 overflow-y-auto space-y-2 text-xs">
              {destinations.map((d) => (
                <div
                  key={d.id}
                  className="flex items-center justify-between rounded-xl bg-white/5 px-3 py-2"
                >
                  <span className="font-semibold">{pick(d.name)}</span>
                  <button
                    type="button"
                    onClick={() => deleteDestination(d.id)}
                    title={t.admin.delete}
                    className="text-rose-400 hover:text-rose-300"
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
      <div className="frost-glass rounded-3xl p-6 space-y-4">
        <h2 className="font-display text-lg font-bold">
          {t.admin.moderationTitle}
        </h2>
        <div className="space-y-3">
          {reports.map((rep) => (
            <div
              key={rep.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/5 p-4 text-xs"
            >
              <div className="space-y-1">
                <div className="font-bold">
                  [{rep.targetType}] {rep.reason} •{" "}
                  <span className="text-amber-300">{rep.status}</span>
                </div>
                <p className="opacity-75">{rep.targetPreview}</p>
              </div>
              {rep.status === "pending" && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, "resolved")}
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-3 py-1.5 font-bold text-slate-950"
                  >
                    <Check className="h-3.5 w-3.5" />
                    {t.admin.resolve}
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, "dismissed")}
                    className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 font-semibold"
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
