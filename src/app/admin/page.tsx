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
import { REGIONS_LIST } from "@/data/mockData";
import { uploadMediaToSupabase } from "@/lib/supabase/storage";
import { CategorySlug, PriceTier } from "@/types/hava";

export default function AdminDashboardPage() {
  const { t, locale, pick } = useLanguage();
  const {
    authLoading,
    role,
    currentUser,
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
  const [regionKey, setRegionKey] = useState(REGIONS_LIST[0]?.key || "tashkent");
  const [cityUz, setCityUz] = useState("Toshkent");
  const [addressUz, setAddressUz] = useState("");
  const [category, setCategory] = useState<CategorySlug>("nature");
  const [priceTier, setPriceTier] = useState<PriceTier>("unverified");
  const [altitudeMeters, setAltitudeMeters] = useState(500);
  const [lat, setLat] = useState(41.3111);
  const [lng, setLng] = useState(69.2797);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [descUz, setDescUz] = useState("");
  const [savingDest, setSavingDest] = useState(false);
  const [destStatus, setDestStatus] = useState("");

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

  const handleAddDest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameUz.trim() || !descUz.trim() || savingDest) return;
    setSavingDest(true);
    setDestStatus("");

    const selectedRegion =
      REGIONS_LIST.find((r) => r.key === regionKey) ?? REGIONS_LIST[0];
    const cleanCity = cityUz.trim() || selectedRegion.uz;
    const slug = `${nameUz
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")}-${Date.now().toString().slice(-4)}`;

    let coverUrl = "/images/zomin-winter.jpg";
    if (coverFile && currentUser) {
      const { url, error } = await uploadMediaToSupabase(
        coverFile,
        currentUser.id,
        "posts"
      );
      if (error || !url) {
        setDestStatus(error || "Rasmni yuklab bo‘lmadi.");
        setSavingDest(false);
        return;
      }
      coverUrl = url;
    }

    const res = await addDestination({
      slug,
      name: { uz: nameUz.trim(), ru: nameUz.trim(), en: nameUz.trim() },
      city: { uz: cleanCity, ru: cleanCity, en: cleanCity },
      region: {
        uz: selectedRegion.uz,
        ru: selectedRegion.ru,
        en: selectedRegion.en,
      },
      country:
        regionKey === "international"
          ? { uz: "Xalqaro", ru: "Международный", en: "International" }
          : { uz: "O‘zbekiston", ru: "Узбекистан", en: "Uzbekistan" },
      regionKey,
      category,
      isInternational: regionKey === "international" || category === "international",
      description: { uz: descUz.trim(), ru: descUz.trim(), en: descUz.trim() },
      address: {
        uz: addressUz.trim() || cleanCity,
        ru: addressUz.trim() || cleanCity,
        en: addressUz.trim() || cleanCity,
      },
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
      priceTier,
      tags: [category, cleanCity.toLowerCase(), selectedRegion.key],
      coordinates: {
        lat: Number(lat) || 41.3111,
        lng: Number(lng) || 69.2797,
      },
      altitudeMeters: Number(altitudeMeters) || 500,
      coverImage: coverUrl,
      gallery: [coverUrl],
      lastUpdated: new Date().toISOString().slice(0, 10),
      isTrending: true,
    });

    setSavingDest(false);
    if (!res.ok) {
      setDestStatus(res.error || "Xatolik yuz berdi.");
      return;
    }

    setNameUz("");
    setAddressUz("");
    setDescUz("");
    setCoverFile(null);
    setDestStatus("Manzil bazaga saqlandi ✓");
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
            <select
              value={regionKey}
              onChange={(e) => setRegionKey(e.target.value)}
              className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
            >
              {REGIONS_LIST.map((r) => (
                <option key={r.key} value={r.key}>
                  {r[locale]}
                </option>
              ))}
            </select>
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
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={cityUz}
              onChange={(e) => setCityUz(e.target.value)}
              placeholder="Shahar / tuman"
              className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
            />
            <select
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value as PriceTier)}
              className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-sm outline-none"
            >
              <option value="free">Bepul</option>
              <option value="budget">Byudjet</option>
              <option value="mid">O‘rtacha</option>
              <option value="premium">Premium</option>
              <option value="unverified">Narx tasdiqlanmagan</option>
            </select>
          </div>
          <input
            type="text"
            value={addressUz}
            onChange={(e) => setAddressUz(e.target.value)}
            placeholder="Aniq manzil (ko‘cha, tuman)"
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          />
          <div className="grid grid-cols-3 gap-2">
            <label className="block space-y-1 text-xs">
              <span className="opacity-70">{t.destination.altitude} (m)</span>
              <input
                type="number"
                value={altitudeMeters}
                onChange={(e) => setAltitudeMeters(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="opacity-70">Latitude</span>
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-sm outline-none"
              />
            </label>
            <label className="block space-y-1 text-xs">
              <span className="opacity-70">Longitude</span>
              <input
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-sm outline-none"
              />
            </label>
          </div>
          <label className="block space-y-1 text-xs">
            <span className="opacity-70">Muqova rasmi (ixtiyoriy)</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
              className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2 text-xs"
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
          {destStatus && (
            <p className="text-xs font-semibold text-[var(--hava-ice)]">
              {destStatus}
            </p>
          )}
          <button
            type="submit"
            disabled={savingDest}
            className="rounded-full bg-[#1f5c47] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#2b755b] transition disabled:opacity-60"
          >
            {savingDest ? "Saqlanmoqda..." : t.admin.addDestination}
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
