import { Destination, PostItem, ReelItem, TourItem } from "@/types/hava";

export interface UserAffinitySignals {
  savedDestinationIds: string[];
  visitedDestinationIds: string[];
  likedPostIds: string[];
  likedReelIds: string[];
  destinations: Destination[];
}

/**
 * Instagram-inspired ranking engine for HAVA feed:
 * Combines engagement velocity, recency decay, and user interest affinity.
 */
export function rankPostsForUser(
  posts: PostItem[],
  signals: UserAffinitySignals
): PostItem[] {
  const preferredSlugs = new Set<string>();
  const preferredCategories = new Set<string>();

  for (const d of signals.destinations) {
    if (
      signals.savedDestinationIds.includes(d.id) ||
      signals.visitedDestinationIds.includes(d.id)
    ) {
      preferredSlugs.add(d.slug);
      preferredCategories.add(d.category);
    }
  }

  const now = Date.now();

  return [...posts].sort((a, b) => {
    const scoreItem = (p: PostItem) => {
      const hoursOld = Math.max(
        0.5,
        (now - (p.createdAtMs ?? now - 3 * 3600 * 1000)) / 3600000
      );
      const engagement = p.likesCount * 1.5 + (p.commentsCount ?? 2) * 3;
      const recencyFactor = 1 / Math.pow(hoursOld + 2, 0.65);

      const dest = signals.destinations.find((d) => d.slug === p.destinationSlug);
      let affinityBoost = 1;
      if (preferredSlugs.has(p.destinationSlug)) affinityBoost += 0.35;
      if (dest && preferredCategories.has(dest.category)) affinityBoost += 0.2;
      if (signals.likedPostIds.includes(p.id)) affinityBoost += 0.08;

      return engagement * recencyFactor * affinityBoost;
    };

    return scoreItem(b) - scoreItem(a);
  });
}

/**
 * Ranks 9:16 Reels by viral engagement, comment activity, and destination affinity.
 */
export function rankReelsForUser(
  reels: ReelItem[],
  signals: UserAffinitySignals
): ReelItem[] {
  const preferredSlugs = new Set(
    signals.destinations
      .filter((d) => signals.savedDestinationIds.includes(d.id))
      .map((d) => d.slug)
  );
  const now = Date.now();

  return [...reels].sort((a, b) => {
    const scoreReel = (r: ReelItem) => {
      const hoursOld = Math.max(
        0.5,
        (now - (r.createdAtMs ?? now - 4 * 3600 * 1000)) / 3600000
      );
      const viral = r.likesCount * 1.3 + r.commentsCount * 4;
      const freshness = 1 / Math.pow(hoursOld + 2, 0.55);
      const affinity = preferredSlugs.has(r.destinationSlug) ? 1.3 : 1.0;
      return viral * freshness * affinity;
    };
    return scoreReel(b) - scoreReel(a);
  });
}

/**
 * Ranks group tours: Promoted ("Reklama") tours appear at the top slots,
 * followed by high-demand active tours sorted by remaining seats & freshness.
 */
export function rankTours(tours: TourItem[]): TourItem[] {
  return [...tours].sort((a, b) => {
    if (a.isPromoted !== b.isPromoted) return a.isPromoted ? -1 : 1;
    return (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0);
  });
}
