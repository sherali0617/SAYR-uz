import { NextRequest, NextResponse } from "next/server";
import {
  INITIAL_DESTINATIONS,
  INITIAL_REELS,
  INITIAL_TOURS,
} from "@/data/mockData";
import { searchDestinations } from "@/lib/search";
import { moderateText } from "@/lib/security";
import { Locale } from "@/types/hava";

interface ConciergeRequest {
  query: string;
  locale?: Locale;
}

const ipRateMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = ipRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRateMap.set(ip, { count: 1, resetAt: now + 60_000 });
    return false;
  }
  entry.count += 1;
  return entry.count > 30;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many requests. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = (await req.json()) as ConciergeRequest;
    const rawInput =
      typeof body?.query === "string" ? body.query.trim().slice(0, 300) : "";
    const mod = moderateText(rawInput, { maxLength: 300 });
    if (!mod.ok) {
      return NextResponse.json(
        { error: mod.messageUz || "Invalid query" },
        { status: 400 }
      );
    }
    const rawQuery = mod.sanitized;
    const locale: Locale =
      body?.locale === "uz" || body?.locale === "ru" || body?.locale === "en"
        ? body.locale
        : "uz";
    const q = rawQuery.toLowerCase();

    if (!rawQuery) {
      return NextResponse.json({ error: "Empty query" }, { status: 400 });
    }

    const searchMatches = searchDestinations(INITIAL_DESTINATIONS, [], {
      query: rawQuery,
      category: "all",
      region: "all",
      priceTier: "all",
      maxDistanceKm: null,
      minRating: 0,
      sortBy: "relevance",
      userCoords: null,
      locale,
    })
      .slice(0, 3)
      .map((item) => item.destination);

    const scoredDests =
      searchMatches.length > 0
        ? searchMatches
        : INITIAL_DESTINATIONS.slice(0, 3);

    const matchedSlugs = new Set(scoredDests.map((d) => d.slug));

    const matchedReels = INITIAL_REELS.filter((r) =>
      matchedSlugs.has(r.destinationSlug)
    ).slice(0, 3);

    const wantsBudget =
      q.includes("400") ||
      q.includes("arzon") ||
      q.includes("дешев") ||
      q.includes("budget");

    let matchedTours = INITIAL_TOURS.filter((t) => {
      if (wantsBudget && t.priceUzs > 400000) return false;
      return matchedSlugs.has(t.destinationSlug) || t.isPromoted;
    });

    if (matchedTours.length === 0) {
      matchedTours = INITIAL_TOURS.slice(0, 2);
    }

    matchedTours = [...matchedTours]
      .sort((a, b) => Number(b.isPromoted) - Number(a.isPromoted))
      .slice(0, 2);

    const topPlaceName = scoredDests[0]?.name[locale] || "Tashkent City";

    const reply =
      locale === "uz"
        ? `So‘rovingizga mos eng yaxshi manzil — ${topPlaceName}. Quyida tasdiqlangan manzillar, videolar va mos turlar:`
        : locale === "ru"
        ? `По вашему запросу лучший вариант — ${topPlaceName}. Ниже проверенные локации, видео и подходящие туры:`
        : `Best match for your request: ${topPlaceName}. Below are verified locations, videos, and relevant tours:`;

    return NextResponse.json({
      reply,
      destinationSlugs: scoredDests.map((d) => d.slug),
      reelIds: matchedReels.map((r) => r.id),
      tourIds: matchedTours.map((t) => t.id),
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to process request" },
      { status: 500 }
    );
  }
}
