"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  FolderPlus,
  Globe,
  Lightbulb,
  LocateFixed,
  MapPin,
  Mountain,
  Phone,
  Play,
  Send,
  Share2,
  Star,
  Tag,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState, useDestinationLookup } from "@/context/AppStateContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import { StartRouteButton } from "@/components/map/StartRouteModal";
import { GeolocationService } from "@/services/location/GeolocationService";
import { LocationService } from "@/services/location/LocationService";
import { computeDestinationRating, getNearbyDestinations } from "@/lib/search";
import { cn } from "@/lib/utils";

const MiniMap = dynamic(
  () => import("@/components/map/UzbekistanLeafletMap"),
  { ssr: false }
);

export default function DestinationDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const { t, locale, pick } = useLanguage();
  const {
    destinations,
    reels,
    posts,
    tours,
    comments,
    savedDestinationIds,
    visitedDestinationIds,
    toggleSaveDestination,
    toggleVisitedDestination,
    collections,
    toggleDestinationInCollection,
    addComment,
    role,
  } = useAppState();

  const { destination, status } = useDestinationLookup(slug);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [selectedStars, setSelectedStars] = useState<number>(5);
  const [showCollections, setShowCollections] = useState(false);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(() => GeolocationService.getCachedPosition());
  const [geoMessage, setGeoMessage] = useState("");

  if (!destination) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">{status === "ready" ? t.map.missing : t.map[status]}</h1>
        <Link
          href="/explore"
          className="inline-block rounded-full bg-[#0b1622] px-5 py-2 text-xs font-bold text-white"
        >
          {t.destination.back}
        </Link>
      </div>
    );
  }

  const isSaved = savedDestinationIds.includes(destination.id);
  const isVisited = visitedDestinationIds.includes(destination.id);
  const relatedReels = reels.filter(
    (r) => r.destinationSlug === destination.slug
  );
  const relatedPosts = posts.filter(
    (p) => p.destinationSlug === destination.slug
  );
  const relatedTours = tours.filter(
    (tr) => tr.destinationSlug === destination.slug
  );
  const placeReviews = comments.filter(
    (c) =>
      c.targetType === "destination" &&
      (c.targetId === destination.id || c.targetId === destination.slug)
  );
  const { realRating, reviewsCount } = computeDestinationRating(
    destination.id,
    comments,
    destination.slug
  );
  const nearbyPlaces = getNearbyDestinations(destination, destinations, 3);

  const gallery =
    destination.gallery.length > 0
      ? destination.gallery
      : [destination.coverImage];

  const { lat, lng } = destination.coordinates;
  const distanceKm = userCoords
    ? LocationService.calculateDistanceKm(userCoords, { lat, lng })
    : null;

  const handleLocateMe = async () => {
    setGeoMessage("GPS aniqlanmoqda...");
    const res = await GeolocationService.getCurrentPosition({
      forceRefresh: true,
      locale,
    });
    if (!res.ok) {
      setGeoMessage(res.message);
      return;
    }
    setUserCoords({ lat: res.coords.lat, lng: res.coords.lng });
    setGeoMessage(
      res.lowAccuracyWarning
        ? "Masofa taxminiy hisoblandi (GPS aniqligi past)."
        : ""
    );
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    if (addComment("destination", destination.id, commentText, selectedStars)) {
      setCommentText("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-8">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="hava-card inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold hover:border-[var(--hava-ice)]/45"
        >
          <ArrowLeft className="h-4 w-4" />
          {t.destination.back}
        </button>

        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={() => {
              if (role === "guest") router.push("/auth");
              else toggleSaveDestination(destination.id);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition border",
              isSaved
                ? "bg-[#1f5c47] text-white border-[#1f5c47]"
                : "hava-card hover:border-[var(--hava-ice)]/45"
            )}
          >
            <Bookmark className={cn("h-4 w-4", isSaved && "fill-current")} />
            {isSaved ? t.destination.saved : t.destination.save}
          </button>

          <button
            type="button"
            onClick={() => {
              if (role === "guest") router.push("/auth");
              else toggleVisitedDestination(destination.id);
            }}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition border",
              isVisited
                ? "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] border-[var(--hava-ice)]/40"
                : "hava-card hover:border-[var(--hava-ice)]/45"
            )}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isVisited
              ? t.destination.visitedMark
              : t.destination.visitedUnmark}
          </button>

          {role !== "guest" && (
            <button
              type="button"
              onClick={() => setShowCollections((s) => !s)}
              className="hava-card inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold"
            >
              <FolderPlus className="h-4 w-4 text-[var(--hava-ice)]" />
            </button>
          )}

          <button
            type="button"
            onClick={handleShare}
            className="hava-card inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold"
          >
            {copied ? (
              <Check className="h-4 w-4 text-[var(--hava-ice)]" />
            ) : (
              <Share2 className="h-4 w-4 text-[var(--hava-ice)]" />
            )}
            {copied ? t.destination.copied : t.destination.share}
          </button>

          {showCollections && (
            <div className="hava-card absolute right-0 top-12 z-30 w-60 rounded-2xl p-3 space-y-2 shadow-2xl">
              <p className="text-xs font-bold text-[var(--hava-ice)]">
                {t.destination.addToCollection}
              </p>
              {collections.map((col) => {
                const active = col.destinationIds.includes(destination.id);
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() =>
                      toggleDestinationInCollection(col.id, destination.id)
                    }
                    className="w-full flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs hover:bg-[var(--hava-bg)]"
                  >
                    <span>{col.title}</span>
                    {active && (
                      <Check className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Photos & Hero Gallery */}
      <div className="space-y-3">
        <div className="relative h-[320px] sm:h-[460px] overflow-hidden rounded-3xl border border-[var(--hava-border)] bg-slate-900 shadow-lg">
          <img loading="lazy"
            src={gallery[activePhotoIdx]}
            alt={pick(destination.name)}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071019]/90 via-[#071019]/25 to-transparent" />
          <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#8ec9b2]">
              <span className="rounded-full bg-[#1f5c47] px-2.5 py-0.5 text-[11px] font-bold text-white">
                {t.categories[destination.category]}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold">
                <MapPin className="h-3.5 w-3.5" />
                {pick(destination.city)}, {pick(destination.country)}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <Star className="h-3.5 w-3.5 fill-[#c2a061] text-[#c2a061]" />
                {realRating !== null
                  ? `${realRating.toFixed(1)} (${reviewsCount})`
                  : "Hali baholanmagan"}
              </span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
              {pick(destination.name)}
            </h1>
          </div>
        </div>

        {gallery.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {gallery.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActivePhotoIdx(i)}
                className={cn(
                  "h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition",
                  i === activePhotoIdx
                    ? "border-[var(--hava-ice)] scale-105"
                    : "border-transparent opacity-60 hover:opacity-100"
                )}
              >
                <img src={img} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Details Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 min-w-0 space-y-5">
          {/* Verified Key Facts */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="hava-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] opacity-65">
                <Clock className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                <span>Ish vaqti</span>
              </div>
              <div className="text-xs sm:text-sm font-bold">
                {destination.openingHours
                  ? pick(destination.openingHours)
                  : "Tasdiqlanmagan"}
              </div>
            </div>

            <div className="hava-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] opacity-65">
                <Tag className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                <span>Tasdiqlangan narx</span>
              </div>
              <div className="text-xs sm:text-sm font-bold">
                {destination.verifiedPrice
                  ? pick(destination.verifiedPrice.label)
                  : "Narx tasdiqlanmagan"}
              </div>
            </div>

            <div className="hava-card rounded-2xl p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] opacity-65">
                <Mountain className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                <span>{t.destination.altitude} & {t.destination.bestSeason}</span>
              </div>
              <div className="font-num text-xs sm:text-sm font-bold">
                {destination.altitudeMeters}m • {t.seasons[destination.bestSeason]}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="hava-card rounded-2xl p-6 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--hava-ice)]">
                {t.destination.descriptionTitle}
              </h2>
              <span className="inline-flex items-center gap-1 text-[11px] opacity-60 font-num">
                <Calendar className="h-3 w-3" />
                Yangilangan: {destination.lastUpdated}
              </span>
            </div>
            <p className="text-sm sm:text-base leading-relaxed opacity-90">
              {pick(destination.description)}
            </p>
          </div>

          {/* Address, Directions & Contact */}
          <div className="hava-card rounded-2xl p-6 space-y-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-lg font-bold flex items-center gap-2 text-[var(--hava-ice)]">
                <MapPin className="h-4 w-4" />
                Manzil va Yo‘riqnoma
              </h2>
              <StartRouteButton {...destination.coordinates} placeName={pick(destination.name)} address={pick(destination.address)} label={pick(destination.address) || t.map.location} className="flex items-center gap-1 text-left text-xs font-semibold text-[var(--hava-ice)] hover:underline" />
              <p className="text-xs sm:text-sm opacity-75 leading-relaxed">
                {pick(destination.directions)}
              </p>
            </div>

            {/* Contact Details (when verified) */}
            {(destination.contact?.phone || destination.contact?.website) && (
              <div className="flex flex-wrap gap-2.5 border-t border-[var(--hava-border)] pt-3">
                {destination.contact.phone && (
                  <a
                    href={`tel:${destination.contact.phone.replace(/[^\d+]/g, "")}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hava-ice-soft)] px-4 py-2 text-xs font-bold text-[var(--hava-ice)]"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    {destination.contact.phone}
                  </a>
                )}
                {destination.contact.website && (
                  <a
                    href={destination.contact.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hava-border)] px-4 py-2 text-xs font-bold hover:border-[var(--hava-ice)]"
                  >
                    <Globe className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                    Rasmiy sayt
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}
          </div>

          {/* Travel Tips */}
          <div className="hava-card rounded-2xl p-6 space-y-2">
            <h2 className="font-display text-lg font-bold flex items-center gap-2 text-[var(--hava-ice)]">
              <Lightbulb className="h-4 w-4" />
              {t.destination.tips}
            </h2>
            <p className="text-sm opacity-80 leading-relaxed">
              {pick(destination.travelTips)}
            </p>
          </div>

          {/* Related Tours */}
          {relatedTours.length > 0 && (
            <div className="hava-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold flex items-center gap-2">
                  <Compass className="h-4 w-4 text-[var(--hava-ice)]" />
                  {t.nav.tours}
                </h2>
                <Link
                  href={`/tours?place=${encodeURIComponent(destination.slug)}`}
                  className="text-xs font-bold text-[var(--hava-ice)] hover:underline"
                >
                  {t.home.viewAll} →
                </Link>
              </div>
              <div className="space-y-2.5">
                {relatedTours.map((tr) => (
                  <Link
                    key={tr.id}
                    href={`/tours?place=${encodeURIComponent(
                      destination.slug
                    )}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3 hover:border-[var(--hava-ice)]/50 transition"
                  >
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold truncate">
                        {pick(tr.title)}
                      </div>
                      <div className="text-[11px] opacity-65">
                        {tr.departureDate} • {tr.seatsLeft} {t.tours.seatsLeft}
                      </div>
                    </div>
                    <span className="font-num shrink-0 rounded-full bg-[#0b1622] px-3 py-1 text-xs font-bold text-white">
                      {tr.priceUzs.toLocaleString("ru-RU")} so‘m
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Coordinates, External Navigation, Nearby, Videos */}
        <div className="lg:col-span-5 min-w-0 space-y-5">
          {LocationService.validateCoordinates(lat, lng).valid ? (
          <div className="hava-card rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-[var(--hava-ice)]">
                  {t.destination.coordinates}
                </span>
                {distanceKm !== null && (
                  <span className="font-num rounded-full bg-[var(--hava-ice-soft)] px-2.5 py-0.5 font-bold text-[var(--hava-ice)]">
                    {LocationService.formatDistance(distanceKm, locale)}
                  </span>
                )}
              </div>
              <span className="font-mono opacity-75">
                {lat.toFixed(4)}, {lng.toFixed(4)}
              </span>
            </div>

            <MiniMap
              destinations={[destination]}
              selectedId={destination.id}
              onSelect={() => {}}
              userCoords={userCoords}
              initialCenter={{ lat, lng }}
              initialZoom={13}
              heightClass="h-60"
            />

            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleLocateMe}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-1.5 text-[11px] font-bold hover:border-[var(--hava-ice)] transition"
                >
                  <LocateFixed className="h-3.5 w-3.5 text-[var(--hava-ice)]" />
                  {distanceKm !== null ? "Masofani yangilash" : "Mendan masofa"}
                </button>
                {geoMessage && (
                  <span className="text-[11px] opacity-70 truncate">
                    {geoMessage}
                  </span>
                )}
              </div>

              <Link href={`/map?place=${encodeURIComponent(destination.slug)}`} className="block py-2 text-center text-xs font-bold text-[var(--hava-ice)]">
                {t.map.preview}
              </Link>
              <StartRouteButton
                lat={lat}
                lng={lng}
                placeName={pick(destination.name)}
                address={pick(destination.address)}
              />
            </div>
          </div>

          ) : <p role="status">{t.map.invalid}</p>}
          {/* Nearby Places */}
          {nearbyPlaces.length > 0 && (
            <div className="hava-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-base font-bold">
                Yaqin atrofdagi manzillar
              </h3>
              <div className="space-y-2">
                {nearbyPlaces.map(({ destination: nb, distanceKm }) => (
                  <Link
                    key={nb.id}
                    href={`/destinations/${nb.slug}`}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-2.5 hover:border-[var(--hava-ice)]/50 transition"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img loading="lazy"
                        src={nb.coverImage}
                        alt=""
                        className="h-10 w-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold truncate">
                          {pick(nb.name)}
                        </div>
                        <div className="text-[10px] opacity-65 truncate">
                          {t.categories[nb.category]}
                        </div>
                      </div>
                    </div>
                    <span className="font-num text-[11px] font-bold text-[var(--hava-ice)] shrink-0">
                      {distanceKm < 1
                        ? `${Math.round(distanceKm * 1000)} m`
                        : `${distanceKm.toFixed(1)} km`}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Related Videos */}
          {relatedReels.length > 0 && (
            <div className="hava-card rounded-2xl p-5 space-y-3">
              <h3 className="font-display text-base font-bold">
                {t.destination.relatedReels}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {relatedReels.map((r) => (
                  <Link
                    key={r.id}
                    href={`/reels?start=${r.id}`}
                    className="relative aspect-[9/16] overflow-hidden rounded-xl group bg-slate-900"
                  >
                    <img loading="lazy"
                      src={r.thumbnailUrl}
                      alt=""
                      className="h-full w-full object-cover group-hover:scale-105 transition"
                    />
                    <div className="absolute inset-0 bg-[#071019]/35 flex items-center justify-center">
                      <Play className="h-7 w-7 text-white fill-white" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Social Posts */}
      {relatedPosts.length > 0 && (
        <section className="hava-card rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold">
            Sayohatchilar postlari ({relatedPosts.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {relatedPosts.map((p) => (
              <div
                key={p.id}
                className="rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                  <img loading="lazy"
                    src={p.imageUrl}
                    alt={pick(p.caption)}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-3 space-y-1.5 text-xs">
                  <div className="flex items-center gap-2">
                    <UserAvatar
                      avatar={p.authorAvatar}
                      name={p.authorName}
                      sizeClass="h-6 w-6"
                      textClass="text-[9px]"
                    />
                    <span className="font-bold">@{p.authorUsername}</span>
                  </div>
                  <p className="opacity-80 line-clamp-2">{pick(p.caption)}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Real User Reviews */}
      <section className="hava-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl font-bold">
            Sharhlar va Baholar ({reviewsCount})
          </h2>
          {realRating !== null && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--hava-ice-soft)] px-3 py-1 text-xs font-bold text-[var(--hava-ice)] font-num">
              <Star className="h-3.5 w-3.5 fill-[#8c6d3b] text-[#8c6d3b]" />
              {realRating.toFixed(1)} / 5.0
            </span>
          )}
        </div>

        <form onSubmit={handleCommentSubmit} className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs">
            <span className="opacity-70 mr-1">Bahoingiz:</span>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setSelectedStars(star)}
                aria-label={`${star} yulduz`}
                className="p-0.5 transition hover:scale-110"
              >
                <Star
                  className={cn(
                    "h-5 w-5",
                    star <= selectedStars
                      ? "fill-[#8c6d3b] text-[#8c6d3b]"
                      : "opacity-30"
                  )}
                />
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={
                role === "guest"
                  ? t.destination.loginToComment
                  : t.destination.commentPlaceholder
              }
              className="flex-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2.5 text-sm outline-none focus:border-[var(--hava-ice)]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0b1622] px-5 py-2.5 text-xs font-bold text-white hover:opacity-90 transition"
            >
              <Send className="h-3.5 w-3.5" />
              {t.destination.sendComment}
            </button>
          </div>
        </form>

        {placeReviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--hava-border)] p-6 text-center text-xs opacity-65">
            Hali tasdiqlangan foydalanuvchi sharhlari yo‘q. Birinchi bo‘lib
            taassurotingizni yozing!
          </div>
        ) : (
          <div className="space-y-3">
            {placeReviews.map((c) => (
              <div
                key={c.id}
                className="flex items-start gap-3 rounded-2xl border border-[var(--hava-border)] bg-[var(--hava-bg)] p-3.5"
              >
                <UserAvatar
                  avatar={c.authorAvatar}
                  name={c.authorName}
                  sizeClass="h-8 w-8"
                />
                <div className="space-y-1 text-xs sm:text-sm flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold">{c.authorName}</span>
                    <span className="opacity-55 text-xs">
                      @{c.authorUsername}
                    </span>
                    {typeof c.rating === "number" && (
                      <span className="inline-flex items-center gap-0.5 font-num text-xs font-bold text-[#8c6d3b]">
                        <Star className="h-3 w-3 fill-[#8c6d3b]" />
                        {c.rating}.0
                      </span>
                    )}
                    <span className="opacity-45 text-xs">• {c.createdAt}</span>
                  </div>
                  <p className="opacity-85">{c.body}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
