import { NextRequest, NextResponse } from "next/server";
import {
  INITIAL_DESTINATIONS,
  INITIAL_REELS,
  INITIAL_TOURS,
} from "@/data/mockData";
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
      return NextResponse.json(
        { error: "Empty query" },
        { status: 400 }
      );
    }

    // Score destinations based on user intent (winter, city, night, mountains, budget, heritage)
    const scoredDests = INITIAL_DESTINATIONS.map((d) => {
      let score = d.isWinterPick ? 1 : 0;
      const text = [
        d.name.uz,
        d.name.ru,
        d.name.en,
        d.region.uz,
        d.description.uz,
        d.description.ru,
        d.description.en,
        d.category,
      ]
        .join(" ")
        .toLowerCase();

      if (
        (q.includes("toshkent") ||
          q.includes("tashkent") ||
          q.includes("ташкент") ||
          q.includes("kech") ||
          q.includes("вечер") ||
          q.includes("evening") ||
          q.includes("shahar")) &&
        (d.regionKey === "tashkent_city" || d.isTashkentTop)
      ) {
        score += 5;
      }

      if (
        (q.includes("qor") ||
          q.includes("tog") ||
          q.includes("ski") ||
          q.includes("снег") ||
          q.includes("гор") ||
          q.includes("snow") ||
          q.includes("amirsoy") ||
          q.includes("амирсой")) &&
        (d.category === "resort" ||
          d.category === "mountain" ||
          d.winterTempC <= -1)
      ) {
        score += 6;
      }

      if (
        (q.includes("zomin") ||
          q.includes("заамин") ||
          q.includes("o'rmon") ||
          q.includes("forest") ||
          q.includes("tabiat")) &&
        d.slug.includes("zomin")
      ) {
        score += 7;
      }

      if (
        (q.includes("samarqand") ||
          q.includes("самарканд") ||
          q.includes("registon") ||
          q.includes("tarix")) &&
        d.slug.includes("registan")
      ) {
        score += 7;
      }

      if (text.includes(q)) score += 6;

      return { dest: d, score };
    })
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.dest);

    const matchedSlugs = new Set(scoredDests.map((d) => d.slug));

    const matchedReels = INITIAL_REELS.filter((r) =>
      matchedSlugs.has(r.destinationSlug)
    ).slice(0, 3);

    // Also match budget if user mentioned 400 / arzon / cheap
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

    // Sort promoted tours first
    matchedTours = [...matchedTours]
      .sort((a, b) => Number(b.isPromoted) - Number(a.isPromoted))
      .slice(0, 2);

    const topPlaceName = scoredDests[0]?.name[locale] || "Amirsoy";

    const reply =
      locale === "uz"
        ? `Hozirgi qishki ob-havo va kayfiyatingizga ko‘ra eng ma’qul tanlov — ${topPlaceName}. Quyida jonli kadrlar, Reels videolar va sizni olib boradigan tayyor guruh turlarini jamladim:`
        : locale === "ru"
        ? `Учитывая зимнюю погоду и ваш запрос, лучший выбор сейчас — ${topPlaceName}. Ниже подобрал свежие кадры, Reels и актуальные групповые туры:`
        : `Based on current winter conditions and your request, the top pick right now is ${topPlaceName}. Below are live visuals, Reels, and curated tours taking you there:`;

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
