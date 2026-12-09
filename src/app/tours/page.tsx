"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Calendar,
  CheckCircle2,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  Plus,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { cn } from "@/lib/utils";

function ToursContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialPlace = searchParams.get("place") || "";

  const { t, pick } = useLanguage();
  const {
    role,
    currentUser,
    tours,
    destinations,
    bookedTourIds,
    followingUsernames,
    pendingFollowingUsernames,
    bookTour,
    addTour,
    togglePromoteTour,
    toggleFollowUser,
  } = useAppState();

  const [filter, setFilter] = useState<"all" | "promoted" | "budget">("all");
  const [placeFilter, setPlaceFilter] = useState(initialPlace);
  const [showCreate, setShowCreate] = useState(false);
  const [bookingToast, setBookingToast] = useState("");

  // Form state for posting a new group tour
  const [destSlug, setDestSlug] = useState(destinations[0]?.slug || "");
  const [title, setTitle] = useState("");
  const [priceUzs, setPriceUzs] = useState(400000);
  const [departureDate, setDepartureDate] = useState("Yakshanba, 07:30");
  const [phone, setPhone] = useState("+998 90 ");
  const [includes, setIncludes] = useState("Transport, Gid, Issiq choy");
  const [seatsTotal, setSeatsTotal] = useState(18);
  const [isPromoted, setIsPromoted] = useState(true);

  const visibleTours = useMemo(() => {
    return tours.filter((tour) => {
      if (placeFilter && tour.destinationSlug !== placeFilter) return false;
      if (filter === "promoted") return tour.isPromoted;
      if (filter === "budget") return tour.priceUzs <= 400000;
      return true;
    });
  }, [tours, filter, placeFilter]);

  const handleBook = (tourId: string) => {
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    bookTour(tourId);
    setBookingToast(t.tours.bookingSuccess);
    setTimeout(() => setBookingToast(""), 3500);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    await addTour({
      destinationSlug: destSlug,
      title,
      description: `${title} — ${includes}`,
      priceUzs: Number(priceUzs) || 400000,
      departureDate,
      organizerPhone: phone,
      includes,
      seatsTotal: Number(seatsTotal) || 18,
      isPromoted,
    });
    setTitle("");
    setShowCreate(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-5 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0e1e2e] px-3 py-1 text-[11px] font-bold text-white">
            <Megaphone className="h-3.5 w-3.5 text-amber-400" />
            {t.tours.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {t.tours.title}
          </h1>
          <p className="text-xs sm:text-sm opacity-75 max-w-xl">
            {t.tours.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/chat"
            className="hava-card inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
          >
            <MessageCircle className="h-4 w-4 text-sky-500" />
            {t.tours.openChats}
          </Link>
          <button
            type="button"
            onClick={() => {
              if (role === "guest") router.push("/auth");
              else setShowCreate(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0e1e2e] px-5 py-2.5 text-xs font-bold text-white shadow-lg hover:bg-slate-800 transition"
          >
            <Plus className="h-4 w-4 text-amber-400" />
            {t.tours.createBtn}
          </button>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "all", label: t.tours.filterAll },
          { key: "promoted", label: `⭐ ${t.tours.filterPromoted}` },
          { key: "budget", label: `💸 ${t.tours.filterUnder400}` },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key as "all" | "promoted" | "budget")}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-bold transition border",
              filter === f.key
                ? "bg-[#0e1e2e] text-white border-[#0e1e2e]"
                : "hava-card opacity-80 hover:opacity-100"
            )}
          >
            {f.label}
          </button>
        ))}
        {placeFilter && (
          <button
            type="button"
            onClick={() => setPlaceFilter("")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hava-ice-soft)] px-3.5 py-2 text-xs font-bold text-[var(--hava-ice)]"
          >
            <span>Manzil bo‘yicha</span>
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {bookingToast && (
        <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/35 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300">
          ✓ {bookingToast}
        </div>
      )}

      {/* Tours Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visibleTours.map((tour) => {
          const isBooked = bookedTourIds.includes(tour.id);
          return (
            <article
              key={tour.id}
              className={cn(
                "hava-card rounded-[26px] p-4 flex flex-col justify-between gap-4",
                tour.isPromoted && "ring-2 ring-amber-400/70"
              )}
            >
              <div className="space-y-3">
                {/* Cover Image */}
                <div className="relative aspect-[16/10] overflow-hidden rounded-[18px]">
                  <img
                    src={tour.coverImage}
                    alt={pick(tour.title)}
                    className="h-full w-full object-cover"
                  />

                  {tour.isPromoted && (
                    <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-amber-400 px-3 py-1 text-[10px] font-extrabold text-slate-950 shadow">
                      <Sparkles className="h-3 w-3" />
                      {tour.promotedLabel || t.tours.promotedTag}
                    </span>
                  )}

                  <span className="font-num absolute bottom-2.5 right-2.5 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-bold text-white backdrop-blur-md">
                    {tour.priceUzs.toLocaleString("ru-RU")} so‘m
                  </span>
                </div>

                {/* Meta Pills */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2.5 py-0.5 font-semibold text-sky-700 dark:text-sky-300">
                    <Calendar className="h-3 w-3" />
                    {tour.departureDate}
                  </span>
                  <span className="font-num inline-flex items-center gap-1 rounded-full border border-[var(--hava-border)] px-2.5 py-0.5 font-semibold">
                    <Users className="h-3 w-3 text-amber-500" />
                    {tour.seatsLeft}/{tour.seatsTotal} {t.tours.seatsLeft}
                  </span>
                </div>

                {/* Organizer & Destination Meta */}
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <Link
                    href={`/chat?to=${encodeURIComponent(tour.organizerUsername)}`}
                    className="font-bold text-[var(--hava-ice)] hover:underline truncate"
                  >
                    @{tour.organizerUsername}
                  </Link>
                  {currentUser?.username !== tour.organizerUsername && (
                    <button
                      type="button"
                      onClick={() => {
                        if (role === "guest") {
                          router.push("/auth");
                          return;
                        }
                        toggleFollowUser(tour.organizerUsername);
                      }}
                      className={cn(
                        "rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition",
                        followingUsernames.includes(tour.organizerUsername) ||
                          pendingFollowingUsernames.includes(
                            tour.organizerUsername
                          )
                          ? "border-[var(--hava-border)] opacity-75"
                          : "bg-[#0c1b2a] text-white border-[#0c1b2a]"
                      )}
                    >
                      {followingUsernames.includes(tour.organizerUsername)
                        ? "Obuna ✓"
                        : pendingFollowingUsernames.includes(
                            tour.organizerUsername
                          )
                        ? "So‘rov ✓"
                        : "+ Obuna"}
                    </button>
                  )}
                </div>

                {/* Title & Description */}
                <div className="space-y-1">
                  <h2 className="text-base font-bold leading-snug">
                    {pick(tour.title)}
                  </h2>
                  <p className="text-xs opacity-75 line-clamp-2">
                    {pick(tour.description)}
                  </p>
                </div>

                <div className="rounded-2xl bg-[var(--hava-bg)] p-2.5 text-[11px] space-y-1">
                  <div className="font-semibold opacity-80">
                    ✓ {t.tours.includes}: {pick(tour.includes)}
                  </div>
                  <Link
                    href={`/destinations/${tour.destinationSlug}`}
                    className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 font-bold hover:underline"
                  >
                    <MapPin className="h-3 w-3" />
                    {tour.departureCity} → {t.home.exploreBtn}
                  </Link>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 border-t border-[var(--hava-border)] pt-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleBook(tour.id)}
                    className={cn(
                      "flex-1 inline-flex items-center justify-center gap-1.5 rounded-full py-2.5 px-4 text-xs font-bold transition",
                      isBooked
                        ? "bg-emerald-500 text-white"
                        : "bg-[#0e1e2e] text-white hover:bg-slate-800"
                    )}
                  >
                    {isBooked && <CheckCircle2 className="h-4 w-4" />}
                    {isBooked ? t.tours.booked : t.tours.bookSeat}
                  </button>

                  <a
                    href={`tel:${tour.organizerPhone.replace(/[^\d+]/g, "")}`}
                    title={t.tours.callOrg}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25"
                  >
                    <Phone className="h-4 w-4" />
                  </a>

                  <Link
                    href={`/chat?to=${encodeURIComponent(tour.organizerUsername)}`}
                    title="Tashkilotchiga yozish"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--hava-border)] hover:bg-sky-500/10"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </Link>
                </div>

                {role === "admin" && (
                  <button
                    type="button"
                    onClick={() => togglePromoteTour(tour.id)}
                    className="w-full rounded-full border border-amber-400/50 py-1.5 text-[11px] font-bold text-amber-600 dark:text-amber-300 hover:bg-amber-400/10"
                  >
                    {tour.isPromoted ? "★ TOP Reklamadan olish" : "★ Reklamaga chiqarish"}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Create Tour / Ad Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreate(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 p-0 sm:p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={handleCreateSubmit}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 50, opacity: 0 }}
              className="hava-card w-full max-w-lg rounded-t-[28px] sm:rounded-[28px] p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{t.tours.createBtn}</h2>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-full p-1.5 hover:bg-sky-500/10"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t.tours.tourTitlePh}
                className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
              />

              <div className="grid grid-cols-2 gap-3">
                <select
                  value={destSlug}
                  onChange={(e) => setDestSlug(e.target.value)}
                  className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-xs outline-none"
                >
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>
                      {pick(d.name)}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  required
                  value={priceUzs}
                  onChange={(e) => setPriceUzs(Number(e.target.value))}
                  placeholder={t.tours.pricePh}
                  className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-sm outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={departureDate}
                  onChange={(e) => setDepartureDate(e.target.value)}
                  placeholder={t.tours.datePh}
                  className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-xs outline-none"
                />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.tours.phonePh}
                  className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={includes}
                  onChange={(e) => setIncludes(e.target.value)}
                  placeholder={t.tours.includesPh}
                  className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-xs outline-none"
                />
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={seatsTotal}
                  onChange={(e) => setSeatsTotal(Number(e.target.value))}
                  className="rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-2.5 text-xs outline-none"
                />
              </div>

              <label className="flex items-center gap-2.5 rounded-2xl bg-amber-400/15 border border-amber-400/35 px-4 py-3 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPromoted}
                  onChange={(e) => setIsPromoted(e.target.checked)}
                  className="accent-amber-500 h-4 w-4"
                />
                <Sparkles className="h-4 w-4 text-amber-500" />
                <span>{t.tours.promoteToggle}</span>
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-[#0e1e2e] py-3 text-sm font-bold text-white"
              >
                {t.tours.publishTour}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ToursPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-xs opacity-65">Yuklanmoqda...</div>}
    >
      <ToursContent />
    </Suspense>
  );
}
