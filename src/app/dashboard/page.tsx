"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Building2,
  Calendar,
  Compass,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Sparkles,
  Trash2,
  TrendingUp,
  Unlock,
  Users,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";

export default function BusinessDashboardPage() {
  const router = useRouter();
  const { t, pick } = useLanguage();
  const {
    authLoading,
    role,
    currentUser,
    tours,
    tourBookings,
    destinations,
    addTour,
    toggleTourStatus,
    deleteTour,
    updateProfile,
  } = useAppState();

  const [showCreate, setShowCreate] = useState(false);
  const [destSlug, setDestSlug] = useState(destinations[0]?.slug || "");
  const [title, setTitle] = useState("");
  const [priceUzs, setPriceUzs] = useState(400000);
  const [departureDate, setDepartureDate] = useState("Yakshanba, 07:30");
  const [phone, setPhone] = useState("+998 90 ");
  const [includes, setIncludes] = useState("Transport, Gid, Issiq choy");
  const [seatsTotal, setSeatsTotal] = useState(18);
  const [isPromoted, setIsPromoted] = useState(false);

  if (authLoading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="hava-card rounded-3xl p-8 text-center space-y-3 animate-pulse">
          <div className="mx-auto h-10 w-10 rounded-full bg-[var(--hava-ice-soft)]" />
          <div className="mx-auto h-4 w-48 rounded-full bg-[var(--hava-border)]" />
          <div className="mx-auto h-3 w-60 rounded-full bg-[var(--hava-border)]/70" />
        </div>
      </div>
    );
  }

  if (role === "guest" || !currentUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-14">
        <div className="hava-card rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#0b1622] text-[#6fb399]">
            <Briefcase className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold">Biznes Boshqaruv Paneli</h1>
          <p className="text-xs sm:text-sm opacity-70">
            Turlarni boshqarish, o‘rinlarni kuzatish va sayohatchilar bilan
            ishlash uchun tizimga kiring.
          </p>
          <Link
            href="/auth"
            className="inline-flex rounded-full bg-[#0b1622] px-6 py-3 text-xs font-bold text-white"
          >
            {t.profile.goLogin}
          </Link>
        </div>
      </div>
    );
  }

  const isOrganizer = currentUser.accountType === "organizer";

  if (!isOrganizer) {
    return (
      <div className="mx-auto max-w-lg px-4 py-14">
        <div className="hava-card rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-extrabold">
            Biznes (Tourchi) rejimiga o‘ting
          </h1>
          <p className="text-xs sm:text-sm opacity-70 leading-relaxed">
            Hozir profilingiz Sayohatchi rejimida. Tur e’lon qilish va Biznes
            Boshqaruv Panelidan foydalanish uchun profilingizni Biznes rejimiga
            o‘tkazing.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={async () => {
                await updateProfile(
                  currentUser.fullName,
                  pick(currentUser.bio),
                  currentUser.homeCity,
                  currentUser.travelNote,
                  "organizer"
                );
              }}
              className="rounded-full bg-[#1f5c47] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#2b755b] transition"
            >
              Biznes rejimini yoqish
            </button>
            <Link
              href="/tours"
              className="rounded-full border border-[var(--hava-border)] px-5 py-2.5 text-xs font-bold"
            >
              Turlarni ko‘rish
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const myTours = tours.filter(
    (tr) =>
      tr.organizerId === currentUser.id ||
      tr.organizerUsername.toLowerCase() === currentUser.username.toLowerCase()
  );

  const totalSeats = myTours.reduce((sum, tr) => sum + tr.seatsTotal, 0);
  const seatsLeft = myTours.reduce((sum, tr) => sum + tr.seatsLeft, 0);
  const bookedSeats = Math.max(0, totalSeats - seatsLeft);
  const promotedCount = myTours.filter((tr) => tr.isPromoted).length;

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
    <div className="mx-auto max-w-6xl px-3 py-6 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-3 py-1 text-[11px] font-bold text-white">
            <Briefcase className="h-3.5 w-3.5" />
            Biznes Kabinet
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {currentUser.fullName}
          </h1>
          <p className="text-xs sm:text-sm opacity-70">
            Turlar, bo‘sh joylar va mijozlar bilan muloqot boshqaruvi
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href={`/business/${encodeURIComponent(currentUser.username)}`}
            className="hava-card inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
          >
            <Building2 className="h-4 w-4 text-[var(--hava-ice)]" />
            Biznes profil
          </Link>
          <Link
            href="/chat"
            className="hava-card inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold"
          >
            <MessageCircle className="h-4 w-4 text-[var(--hava-ice)]" />
            {t.nav.chat}
          </Link>
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1622] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition"
          >
            <Plus className="h-4 w-4 text-[#8ec9b2]" />
            Yangi tur qo‘shish
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="hava-card rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs opacity-65">
            <span>Faol turlar</span>
            <Compass className="h-4 w-4 text-[var(--hava-ice)]" />
          </div>
          <div className="font-num text-2xl font-extrabold">
            {myTours.length}
          </div>
        </div>
        <div className="hava-card rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs opacity-65">
            <span>Band qilingan o‘rinlar</span>
            <TrendingUp className="h-4 w-4 text-[var(--hava-ice)]" />
          </div>
          <div className="font-num text-2xl font-extrabold text-[var(--hava-ice)]">
            {bookedSeats}
          </div>
        </div>
        <div className="hava-card rounded-2xl p-5 space-y-1">
          <div className="flex items-center justify-between text-xs opacity-65">
            <span>Qolgan bo‘sh joylar</span>
            <Users className="h-4 w-4 text-[var(--hava-ice)]" />
          </div>
          <div className="font-num text-2xl font-extrabold">{seatsLeft}</div>
        </div>
        <div className="hava-navy-panel rounded-2xl p-5 space-y-1 border border-white/10">
          <div className="flex items-center justify-between text-xs text-white/70">
            <span>TOP reklamalar</span>
            <Sparkles className="h-4 w-4 text-[#8ec9b2]" />
          </div>
          <div className="font-num text-2xl font-extrabold text-[#8ec9b2]">
            {promotedCount}
          </div>
        </div>
      </div>

      {/* Tours Management List */}
      <div className="hava-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">Mening turlarim</h2>
          <Link
            href="/tours"
            className="text-xs font-semibold text-[var(--hava-ice)] hover:underline"
          >
            Bozorda ko‘rish →
          </Link>
        </div>

        {myTours.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--hava-border)] p-10 text-center space-y-3">
            <p className="text-sm font-semibold">
              Hali sizning nomingizda tur e’loni yo‘q
            </p>
            <p className="text-xs opacity-65">
              Birinchi guruh sayohatingizni joylang va sayohatchilarni yig‘ing.
            </p>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#1f5c47] px-5 py-2.5 text-xs font-bold text-white"
            >
              <Plus className="h-4 w-4" />
              Tur e’loni berish
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {myTours.map((tr) => {
              const booked = Math.max(0, tr.seatsTotal - tr.seatsLeft);
              const pct =
                tr.seatsTotal > 0
                  ? Math.round((booked / tr.seatsTotal) * 100)
                  : 0;
              const bookingsForTour = tourBookings.filter(
                (b) => b.tourId === tr.id
              );
              const isClosed = tr.status === "closed";
              return (
                <div
                  key={tr.id}
                  className="rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-4 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={tr.coverImage}
                        alt={pick(tr.title)}
                        className="h-16 w-20 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold truncate">
                            {pick(tr.title)}
                          </span>
                          {tr.isPromoted && (
                            <span className="rounded-full bg-[#1f5c47] px-2 py-0.5 text-[10px] font-bold text-white shrink-0">
                              TOP
                            </span>
                          )}
                          {isClosed && (
                            <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-bold text-rose-500 shrink-0">
                              Yopiq
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[11px] opacity-70">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {tr.departureDate}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {tr.destinationSlug}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:min-w-[300px] justify-end">
                      <div className="flex-1 min-w-[120px] space-y-1">
                        <div className="flex justify-between text-[11px] font-num">
                          <span>
                            Band: {booked}/{tr.seatsTotal}
                          </span>
                          <span className="font-bold text-[var(--hava-ice)]">
                            {pct}%
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--hava-border)]">
                          <div
                            className="h-full rounded-full bg-[#1f5c47]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => void toggleTourStatus(tr.id)}
                        title={isClosed ? "Turni ochish" : "Turni yopish"}
                        className="shrink-0 inline-flex items-center gap-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--hava-ice)]"
                      >
                        {isClosed ? (
                          <>
                            <Unlock className="h-3.5 w-3.5 text-[#1f5c47]" />
                            Ochish
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5 opacity-70" />
                            Yopish
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          router.push(
                            `/destinations/${encodeURIComponent(
                              tr.destinationSlug
                            )}`
                          )
                        }
                        className="shrink-0 rounded-full border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3 py-1.5 text-xs font-semibold hover:border-[var(--hava-ice)]"
                      >
                        Manzil
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteTour(tr.id)}
                        title="Turni o‘chirish"
                        className="shrink-0 rounded-full border border-rose-500/25 p-1.5 text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Booked Travelers List */}
                  <div className="border-t border-[var(--hava-border)] pt-2.5">
                    <div className="text-[11px] font-bold opacity-75 mb-2">
                      Bron qilgan mijozlar ({bookingsForTour.length})
                    </div>
                    {bookingsForTour.length === 0 ? (
                      <p className="text-[11px] opacity-55">
                        Hali sayohatchilar bron qilmagan.
                      </p>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {bookingsForTour.map((bk) => (
                          <div
                            key={bk.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-[var(--hava-border)] bg-[var(--hava-surface)] px-3 py-2 text-xs min-w-0"
                          >
                            <div className="min-w-0">
                              <div className="font-bold truncate">
                                {bk.fullName}{" "}
                                <span className="font-normal opacity-65">
                                  @{bk.username}
                                </span>
                              </div>
                              <div className="text-[10px] opacity-70">
                                {bk.seats} ta joy • {bk.createdAt}
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              {bk.phone && bk.phone.startsWith("+") && (
                                <a
                                  href={`tel:${bk.phone.replace(/[^\d+]/g, "")}`}
                                  className="inline-flex items-center gap-1 rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-1 text-[10px] font-bold text-[var(--hava-ice)]"
                                >
                                  <Phone className="h-3 w-3" />
                                  {bk.phone}
                                </a>
                              )}
                              <Link
                                href={`/chat?to=${encodeURIComponent(bk.username)}`}
                                className="rounded-full border border-[var(--hava-border)] px-2.5 py-1 text-[10px] font-bold hover:border-[var(--hava-ice)]"
                              >
                                Chat
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Create Tour Modal */}
      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCreate(false)}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 p-0 sm:p-4 backdrop-blur-sm"
          >
            <motion.form
              role="dialog"
              aria-modal="true"
              onSubmit={handleCreateSubmit}
              onClick={(e) => e.stopPropagation()}
              initial={{ y: 36, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 36, opacity: 0 }}
              className="hava-card w-full max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold">{t.tours.createBtn}</h2>
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-full p-1.5 hover:bg-[var(--hava-bg)]"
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

              <label className="flex items-center gap-2.5 rounded-2xl bg-[var(--hava-ice-soft)] border border-[var(--hava-ice)]/30 px-4 py-3 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPromoted}
                  onChange={(e) => setIsPromoted(e.target.checked)}
                  className="accent-[#1f5c47] h-4 w-4"
                />
                <Sparkles className="h-4 w-4 text-[var(--hava-ice)]" />
                <span>{t.tours.promoteToggle}</span>
              </label>

              <button
                type="submit"
                className="w-full rounded-full bg-[#0b1622] py-3 text-sm font-bold text-white"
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
