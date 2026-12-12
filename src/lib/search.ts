import type {
  CategorySlug,
  CommentItem,
  Destination,
  Locale,
  PriceTier,
} from "@/types/hava";

export interface GeoCoords {
  lat: number;
  lng: number;
}

export interface SearchFilters {
  query: string;
  category: "all" | CategorySlug;
  region: string;
  priceTier: "all" | PriceTier;
  maxDistanceKm: number | null;
  minRating: number;
  sortBy: "relevance" | "nearest" | "rating" | "price_asc";
  userCoords: GeoCoords | null;
  locale: Locale;
}

export interface SearchResultItem {
  destination: Destination;
  distanceKm: number | null;
  realRating: number | null;
  reviewsCount: number;
  matchScore: number;
}

const DEG_TO_RAD = Math.PI / 180;

/**
 * Great-circle Haversine distance in kilometers.
 */
export function haversineKm(a: GeoCoords, b: GeoCoords): number {
  const dLat = (b.lat - a.lat) * DEG_TO_RAD;
  const dLng = (b.lng - a.lng) * DEG_TO_RAD;
  const lat1 = a.lat * DEG_TO_RAD;
  const lat2 = b.lat * DEG_TO_RAD;
  const h =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export interface ParsedIntent {
  inferredCategories: CategorySlug[];
  inferredPriceTier?: PriceTier;
  inferredRegions: string[];
  wantsNearby: boolean;
  keywords: string[];
}

const STOP_WORDS = new Set([
  "va",
  "ham",
  "bilan",
  "uchun",
  "joy",
  "joylar",
  "manzil",
  "manzillar",
  "qayer",
  "qayerga",
  "qayerda",
  "bor",
  "bormi",
  "eng",
  "yaxshi",
  "zo'r",
  "zor",
  "the",
  "and",
  "for",
  "with",
  "near",
  "me",
  "in",
  "в",
  "и",
  "для",
  "где",
  "рядом",
]);

/**
 * Parses natural-language queries across UZ / RU / EN into structured search intents.
 */
export function parseSearchIntent(rawQuery: string): ParsedIntent {
  const q = rawQuery.trim().toLowerCase();
  const inferredCategories = new Set<CategorySlug>();
  const inferredRegions = new Set<string>();
  let inferredPriceTier: PriceTier | undefined;
  let wantsNearby = false;

  if (!q) {
    return {
      inferredCategories: [],
      inferredRegions: [],
      wantsNearby: false,
      keywords: [],
    };
  }

  // Category intents
  if (
    /(tabiat|tog|qor|ko'l|kol|sharshara|o'rmon|ormon|nature|mountain|lake|waterfall|природ|гор|озер|водопад|снег)/i.test(
      q
    )
  ) {
    inferredCategories.add("nature");
  }
  if (/(park|bog|sayr|dam olish|skver|garden|recreation|парк|сад|отдых)/i.test(q)) {
    inferredCategories.add("parks");
  }
  if (
    /(mehmonxona|hotel|kurort|resort|chalet|yotoq|spa|отель|гостиниц|курорт)/i.test(
      q
    )
  ) {
    inferredCategories.add("hotels");
  }
  if (
    /(restoran|kafe|osh|ovqat|taom|choy|kofe|food|cafe|restaurant|dining|ресторан|кафе|плов|еда)/i.test(
      q
    )
  ) {
    inferredCategories.add("dining");
  }
  if (
    /(oila|bola|farzand|ko'ngil|attraksion|entertainment|family|kids|развлеч|семь|дет)/i.test(
      q
    )
  ) {
    inferredCategories.add("entertainment");
  }
  if (
    /(tarix|qadim|madrasa|qal'a|qala|muzey|historical|heritage|monument|истор|древн|крепост|музей)/i.test(
      q
    )
  ) {
    inferredCategories.add("historical");
  }
  if (
    /(mahalliy|bozor|hunarmand|qog'oz|kulol|local|craft|bazaar|местн|базар|ремесл)/i.test(
      q
    )
  ) {
    inferredCategories.add("local");
  }
  if (
    /(xalqaro|xorij|chet el|dubay|dubai|istanbul|turkiya|turkey|olmaota|almaty|qozog'iston|international|abroad|международ|зарубеж|стамбул|дубай|алматы)/i.test(
      q
    )
  ) {
    inferredCategories.add("international");
  }

  // Price intent
  if (/(bepul|tekin|free|бесплат)/i.test(q)) {
    inferredPriceTier = "free";
  } else if (/(arzon|byudjet|budget|cheap|недорог|дешев)/i.test(q)) {
    inferredPriceTier = "budget";
  }

  // Nearby intent
  if (/(yaqin|atrof|nearby|closest|рядом|близ)/i.test(q)) {
    wantsNearby = true;
  }

  // Region/City intents
  if (/(toshkent|tashkent|ташкент)/i.test(q)) {
    inferredRegions.add("tashkent_city");
    inferredRegions.add("tashkent");
  }
  if (/(samarqand|samarkand|самарканд|registon)/i.test(q)) {
    inferredRegions.add("samarkand");
  }
  if (/(buxoro|bukhara|бухар)/i.test(q)) {
    inferredRegions.add("bukhara");
  }
  if (/(xiva|khiva|xorazm|хива|хорезм)/i.test(q)) {
    inferredRegions.add("khorezm");
  }
  if (/(jizzax|zomin|aydark|jizzakh|джизак|заамин)/i.test(q)) {
    inferredRegions.add("jizzakh");
  }

  const rawTokens = q
    .split(/[\s,.;!?]+/)
    .map((w) => w.replace(/^['"`]|['"`]$/g, ""))
    .filter((w) => w.length >= 2 && !STOP_WORDS.has(w));

  const keywords = Array.from(
    new Set(
      rawTokens.flatMap((w) => {
        const stemmed =
          w.length > 5 ? w.replace(/(dagi|ning|dan|ga|ka|da|ni)$/, "") : w;
        return stemmed && stemmed !== w ? [w, stemmed] : [w];
      })
    )
  );

  return {
    inferredCategories: Array.from(inferredCategories),
    inferredPriceTier,
    inferredRegions: Array.from(inferredRegions),
    wantsNearby,
    keywords,
  };
}

/**
 * Computes real verified user rating solely from persisted user reviews.
 */
export function computeDestinationRating(
  destinationId: string,
  comments: CommentItem[],
  destinationSlug?: string
): { realRating: number | null; reviewsCount: number } {
  const destReviews = comments.filter(
    (c) =>
      c.targetType === "destination" &&
      (c.targetId === destinationId ||
        (destinationSlug && c.targetId === destinationSlug))
  );
  const rated = destReviews.filter(
    (c) => typeof c.rating === "number" && c.rating >= 1 && c.rating <= 5
  );
  const avg =
    rated.length > 0
      ? Number(
          (
            rated.reduce((sum, r) => sum + (r.rating ?? 0), 0) / rated.length
          ).toFixed(1)
        )
      : null;

  return {
    realRating: avg,
    reviewsCount: destReviews.length,
  };
}

const PRICE_STOP_WORDS = new Set([
  "bepul",
  "tekin",
  "free",
  "arzon",
  "byudjet",
  "budget",
  "cheap",
  "недорог",
  "дешев",
  "бесплат",
  "бесплатно",
]);

function matchesTerm(text: string, term: string): boolean {
  if (!term) return false;
  const words = text.split(/[\s,.;:!?()'"‘’“”«»/\\-]+/);
  for (const w of words) {
    if (!w) continue;
    if (w === term || w.startsWith(term)) return true;
  }
  return term.length >= 5 && text.includes(term);
}

export function searchDestinations(
  destinations: Destination[],
  comments: CommentItem[],
  filters: SearchFilters
): SearchResultItem[] {
  const rawQ = filters.query.trim().toLowerCase();
  const intent = parseSearchIntent(rawQ);
  const effectiveMaxDist = filters.maxDistanceKm;

  const items: SearchResultItem[] = [];

  for (const dest of destinations) {
    const distanceKm = filters.userCoords
      ? haversineKm(filters.userCoords, dest.coordinates)
      : null;

    const { realRating, reviewsCount } = computeDestinationRating(
      dest.id,
      comments,
      dest.slug
    );

    if (filters.category !== "all" && dest.category !== filters.category) {
      continue;
    }

    if (filters.region !== "all") {
      if (filters.region === "international") {
        if (!dest.isInternational) continue;
      } else if (dest.regionKey !== filters.region) {
        continue;
      }
    }

    if (filters.priceTier !== "all" && dest.priceTier !== filters.priceTier) {
      continue;
    }

    if (
      effectiveMaxDist !== null &&
      distanceKm !== null &&
      distanceKm > effectiveMaxDist
    ) {
      continue;
    }

    if (
      filters.minRating > 0 &&
      (realRating === null || realRating < filters.minRating)
    ) {
      continue;
    }

    let matchScore = 0;
    if (!rawQ) {
      matchScore = 10;
    } else {
      const nameStr = `${dest.name.uz} ${dest.name.ru} ${dest.name.en}`.toLowerCase();
      const locStr = `${dest.city.uz} ${dest.city.ru} ${dest.city.en} ${dest.region.uz} ${dest.region.ru} ${dest.region.en} ${dest.country.uz} ${dest.country.en} ${dest.address[filters.locale]}`.toLowerCase();
      const bodyStr = `${dest.description[filters.locale]} ${dest.tags.join(" ")}`.toLowerCase();

      if (matchesTerm(nameStr, rawQ)) matchScore += 100;
      if (matchesTerm(locStr, rawQ)) matchScore += 65;
      if (matchesTerm(bodyStr, rawQ)) matchScore += 35;

      const contentKeywords = intent.keywords.filter((kw) => !PRICE_STOP_WORDS.has(kw));
      for (const kw of contentKeywords) {
        if (matchesTerm(nameStr, kw)) matchScore += 45;
        else if (matchesTerm(locStr, kw)) matchScore += 30;
        else if (matchesTerm(bodyStr, kw)) matchScore += 18;
      }

      if (intent.inferredCategories.includes(dest.category)) {
        matchScore += 32;
      }
      if (intent.inferredRegions.includes(dest.regionKey)) {
        matchScore += 25;
      }
      // Price intent narrows or boosts matching places, but doesn't pull in unrelated
      // categories when the user also asked for a specific category or keyword.
      const hasTopicIntent =
        intent.inferredCategories.length > 0 ||
        intent.inferredRegions.length > 0 ||
        contentKeywords.length > 0;
      if (
        intent.inferredPriceTier &&
        dest.priceTier === intent.inferredPriceTier &&
        (!hasTopicIntent || matchScore > 0)
      ) {
        matchScore += 24;
      }
      if (intent.wantsNearby && distanceKm !== null && (!hasTopicIntent || matchScore > 0)) {
        matchScore += Math.max(0, 40 - distanceKm / 10);
      }

      if (matchScore === 0) continue;
    }

    items.push({
      destination: dest,
      distanceKm,
      realRating,
      reviewsCount,
      matchScore,
    });
  }

  return items.sort((a, b) => {
    if (filters.sortBy === "nearest") {
      if (a.distanceKm !== null && b.distanceKm !== null) {
        return a.distanceKm - b.distanceKm;
      }
    }
    if (filters.sortBy === "rating") {
      return (b.realRating ?? 0) - (a.realRating ?? 0);
    }
    if (filters.sortBy === "price_asc") {
      const rankTier = (t: PriceTier) =>
        t === "free" ? 0 : t === "budget" ? 1 : t === "mid" ? 2 : t === "premium" ? 3 : 4;
      const diff = rankTier(a.destination.priceTier) - rankTier(b.destination.priceTier);
      if (diff !== 0) return diff;
    }
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    if (a.distanceKm !== null && b.distanceKm !== null) {
      return a.distanceKm - b.distanceKm;
    }
    return 0;
  });
}

export function getNearbyDestinations(
  target: Destination,
  all: Destination[],
  limit = 4
): { destination: Destination; distanceKm: number }[] {
  return all
    .filter((d) => d.id !== target.id)
    .map((d) => ({
      destination: d,
      distanceKm: haversineKm(target.coordinates, d.coordinates),
    }))
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, limit);
}
