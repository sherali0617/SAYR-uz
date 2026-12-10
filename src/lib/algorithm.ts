import {
  Destination,
  FriendContact,
  PostItem,
  ReelItem,
  TourItem,
} from "@/types/hava";

export interface UserAffinitySignals {
  savedDestinationIds: string[];
  visitedDestinationIds: string[];
  likedPostIds: string[];
  likedReelIds: string[];
  followingUsernames?: string[];
  followerUsernames?: string[];
  chattedUsernames?: string[];
  likedAuthorUsernames?: string[];
  commentedAuthorUsernames?: string[];
  destinations: Destination[];
}

/**
 * Instagram-inspired deep ranking engine for SAYR feed:
 * Combines weighted engagement velocity (Saves > Comments > Likes), time decay,
 * two-way relationship signals (Mutual Follows, Accepted Follows, DMs, Comments, Prior Likes),
 * destination/category interest, and author-fatigue diversity damping.
 */
export function rankPostsForUser(
  posts: PostItem[],
  signals: UserAffinitySignals
): PostItem[] {
  const preferredSlugs = new Set<string>();
  const preferredCategories = new Set<string>();
  const followed = new Set(signals.followingUsernames ?? []);
  const followers = new Set(signals.followerUsernames ?? []);
  const chatted = new Set(signals.chattedUsernames ?? []);
  const likedAuthors = new Set(signals.likedAuthorUsernames ?? []);
  const commentedAuthors = new Set(signals.commentedAuthorUsernames ?? []);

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
  const isSeedPost = (id: string) => /^post-\d$/.test(id);

  const rawScored = posts.map((p) => {
    const hoursOld = Math.max(
      0.5,
      (now - (p.createdAtMs ?? now - 3 * 3600 * 1000)) / 3600000
    );
    const dest = signals.destinations.find((d) => d.slug === p.destinationSlug);
    const isSavedPlace = preferredSlugs.has(p.destinationSlug);
    const isRealPost = !isSeedPost(p.id);
    const engagement =
      (isRealPost ? 60 : 0) +
      p.likesCount * 1.5 +
      (p.commentsCount ?? 2) * 4.5 +
      (isSavedPlace ? 18 : 0);
    const recencyFactor = 1 / Math.pow(hoursOld + 2, 0.65);

    let affinityBoost = 1;
    const isFollowed = followed.has(p.authorUsername);
    const isMutual = isFollowed && followers.has(p.authorUsername);
    if (isMutual) affinityBoost += 0.9;
    else if (isFollowed) affinityBoost += 0.55;

    if (chatted.has(p.authorUsername)) affinityBoost += 0.45;
    if (commentedAuthors.has(p.authorUsername)) affinityBoost += 0.3;
    if (likedAuthors.has(p.authorUsername)) affinityBoost += 0.25;
    if (isSavedPlace) affinityBoost += 0.35;
    if (dest && preferredCategories.has(dest.category)) affinityBoost += 0.2;
    if (signals.likedPostIds.includes(p.id)) affinityBoost *= 0.88;

    return {
      post: p,
      isRealPost,
      baseScore: engagement * recencyFactor * affinityBoost,
    };
  });

  // Author diversity pass (real user posts rank ahead of static demo seed items)
  rawScored.sort((a, b) => {
    if (a.isRealPost !== b.isRealPost) return a.isRealPost ? -1 : 1;
    return b.baseScore - a.baseScore;
  });
  const authorCounts = new Map<string, number>();
  return rawScored
    .map((item) => {
      const seen = authorCounts.get(item.post.authorUsername) ?? 0;
      authorCounts.set(item.post.authorUsername, seen + 1);
      return {
        post: item.post,
        isRealPost: item.isRealPost,
        finalScore: item.baseScore / (1 + 0.35 * seen),
      };
    })
    .sort((a, b) => {
      if (a.isRealPost !== b.isRealPost) return a.isRealPost ? -1 : 1;
      return b.finalScore - a.finalScore;
    })
    .map((x) => x.post);
}

/**
 * Ranks Reels by viral completion/engagement velocity, comment weight,
 * mutual relationship signals, and destination affinity.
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
  const followed = new Set(signals.followingUsernames ?? []);
  const followers = new Set(signals.followerUsernames ?? []);
  const chatted = new Set(signals.chattedUsernames ?? []);
  const likedAuthors = new Set(signals.likedAuthorUsernames ?? []);
  const now = Date.now();
  const isSeedReel = (id: string) => /^reel-\d$/.test(id);

  return [...reels].sort((a, b) => {
    const realA = !isSeedReel(a.id);
    const realB = !isSeedReel(b.id);
    if (realA !== realB) return realA ? -1 : 1;

    const scoreReel = (r: ReelItem) => {
      const hoursOld = Math.max(
        0.5,
        (now - (r.createdAtMs ?? now - 4 * 3600 * 1000)) / 3600000
      );
      const viral = 50 + r.likesCount * 1.3 + r.commentsCount * 4.5;
      const freshness = 1 / Math.pow(hoursOld + 2, 0.55);
      let affinity = preferredSlugs.has(r.destinationSlug) ? 1.35 : 1.0;
      const isFollowed = followed.has(r.authorUsername);
      if (isFollowed && followers.has(r.authorUsername)) affinity += 0.75;
      else if (isFollowed) affinity += 0.45;
      if (chatted.has(r.authorUsername)) affinity += 0.35;
      if (likedAuthors.has(r.authorUsername)) affinity += 0.2;
      return viral * freshness * affinity;
    };
    return scoreReel(b) - scoreReel(a);
  });
}

/**
 * Instagram + Telegram unified friend ranking:
 * Incoming follow requests float first, followed by mutual friends, online status,
 * active DM threads, shared city, and prefix username matches.
 */
export function rankFriendsForUser(
  friends: FriendContact[],
  options: {
    query?: string;
    followingUsernames: string[];
    incomingRequestUsernames?: string[];
    homeCity?: string;
    activeThreadRoomIds?: Set<string>;
  }
): FriendContact[] {
  const q = (options.query || "").trim().toLowerCase().replace(/^@/, "");
  const followed = new Set(options.followingUsernames);
  const incoming = new Set(options.incomingRequestUsernames ?? []);
  const cityLower = (options.homeCity || "").trim().toLowerCase();

  const filtered = q
    ? friends.filter(
        (f) =>
          f.fullName.toLowerCase().includes(q) ||
          f.username.toLowerCase().includes(q) ||
          f.city.toLowerCase().includes(q)
      )
    : friends;

  return [...filtered].sort((a, b) => {
    const score = (f: FriendContact) => {
      let s = 0;
      if (q) {
        const u = f.username.toLowerCase();
        const n = f.fullName.toLowerCase();
        if (u === q || n === q) s += 130;
        else if (u.startsWith(q) || n.startsWith(q)) s += 85;
        else s += 30;
      }
      if (incoming.has(f.username)) s += 90;
      if (followed.has(f.username)) s += 60;
      if (f.isOnline) s += 35;
      if (cityLower && f.city.toLowerCase().includes(cityLower)) s += 25;
      if (options.activeThreadRoomIds?.has(f.roomId)) s += 20;
      if (f.roleTag === "organizer") s += 10;
      return s;
    };
    return score(b) - score(a);
  });
}

/**
 * Ranks group tours using Instagram-style user affinity + promotion placement:
 * Promoted ("TOP") tours stay pinned cleanly, then tours matching destinations
 * the user saved/visited/liked and organizers the user follows rise to the top.
 */
export function rankTours(
  tours: TourItem[],
  signals?: UserAffinitySignals
): TourItem[] {
  if (!signals) {
    return [...tours].sort((a, b) => {
      if (a.isPromoted !== b.isPromoted) return a.isPromoted ? -1 : 1;
      return (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0);
    });
  }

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
  const followed = new Set(signals.followingUsernames ?? []);
  const chatted = new Set(signals.chattedUsernames ?? []);

  return [...tours].sort((a, b) => {
    if (a.isPromoted !== b.isPromoted) return a.isPromoted ? -1 : 1;
    const scoreTour = (t: TourItem) => {
      let s = 0;
      if (preferredSlugs.has(t.destinationSlug)) s += 50;
      const dest = signals.destinations.find((d) => d.slug === t.destinationSlug);
      if (dest && preferredCategories.has(dest.category)) s += 25;
      if (followed.has(t.organizerUsername)) s += 40;
      if (chatted.has(t.organizerUsername)) s += 30;
      s += Math.max(0, 10 - (t.seatsLeft > 0 ? 0 : 10));
      return s * 1e12 + (t.createdAtMs ?? 0);
    };
    return scoreTour(b) - scoreTour(a);
  });
}
