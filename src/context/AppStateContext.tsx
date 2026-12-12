"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  DEMO_USER,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_ROOMS,
  INITIAL_COMMENTS,
  INITIAL_DESTINATIONS,
  INITIAL_FOLLOW_REQUESTS,
  INITIAL_FRIENDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_REELS,
  INITIAL_REPORTS,
  INITIAL_TOURS,
} from "@/data/mockData";
import {
  rankPostsForUser,
  rankReelsForUser,
  rankTours,
} from "@/lib/algorithm";
import {
  createSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  checkActionCooldown,
  moderateText,
  sanitizePlainText,
} from "@/lib/security";
import { isVideoMediaUrl } from "@/lib/utils";
import { PostLocationIntegration } from "@/services/location/PostLocationIntegration";
import { PostLocationData } from "@/services/location/types";
import {
  ActivityNotification,
  ChatMessage,
  ChatRoom,
  CommentItem,
  Destination,
  FollowRequestItem,
  FriendContact,
  PostItem,
  ReelItem,
  ReportItem,
  TourBookingItem,
  TourItem,
  UserProfile,
  UserRole,
} from "@/types/hava";

interface AppStateContextValue {
  supabaseConnected: boolean;
  catalogStatus: "loading" | "ready" | "error";
  authLoading: boolean;
  role: UserRole;
  currentUser: UserProfile | null;
  destinations: Destination[];
  dailyPickId: string;
  reels: ReelItem[];
  posts: PostItem[];
  tours: TourItem[];
  bookedTourIds: string[];
  tourBookings: TourBookingItem[];
  comments: CommentItem[];
  reports: ReportItem[];
  chatRooms: ChatRoom[];
  chatMessages: ChatMessage[];
  friends: FriendContact[];
  onlineCount: number;
  followingUsernames: string[];
  pendingFollowingUsernames: string[];
  followerUsernames: string[];
  incomingFollowRequests: FollowRequestItem[];
  notifications: ActivityNotification[];
  unreadNotificationsCount: number;
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
  savedDestinationIds: string[];
  visitedDestinationIds: string[];
  likedReelIds: string[];
  likedPostIds: string[];
  collections: { id: string; title: string; destinationIds: string[] }[];
  recentSearches: string[];
  snowEnabled: boolean;
  themeMode: "night" | "day";
  musicPlaying: boolean;
  musicVolume: number;
  safetyAlert: string | null;
  clearSafetyAlert: () => void;

  // Auth Actions
  loginAsDemo: (role: "user" | "admin") => void;
  loginWithForm: (
    email: string,
    password: string,
    mode?: "login" | "signup",
    fullName?: string,
    username?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateProfile: (
    fullName: string,
    bioUz: string,
    homeCity: string,
    travelNote: string,
    accountType?: "traveler" | "organizer"
  ) => Promise<void>;

  // Content & Engagement
  toggleSaveDestination: (destinationId: string) => boolean;
  toggleVisitedDestination: (destinationId: string) => boolean;
  toggleLikeReel: (reelId: string) => boolean;
  toggleLikePost: (postId: string) => boolean;
  toggleFollowUser: (username: string) => boolean;
  acceptFollowRequest: (username: string) => void;
  declineFollowRequest: (username: string) => void;
  addComment: (
    targetType: CommentItem["targetType"],
    targetId: string,
    body: string,
    rating?: number
  ) => boolean;
  sendChatMessage: (roomId: string, body: string, placeSlug?: string) => boolean;
  inviteFriendToChat: (
    friendUsername: string,
    contextLabel?: string,
    placeSlug?: string
  ) => boolean;
  createCollection: (title: string) => void;
  deleteCollection: (collectionId: string) => void;
  toggleDestinationInCollection: (
    collectionId: string,
    destinationId: string
  ) => void;
  addRecentSearch: (q: string) => void;

  // Real Uploads & Tours
  updateAvatar: (avatarUrl: string) => Promise<void>;
  addUserPost: (
    destinationSlug: string,
    imageUrl: string,
    caption: string,
    location?: PostLocationData,
    galleryUrls?: string[]
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteUserPost: (postId: string) => Promise<void>;
  addUserReel: (
    destinationSlug: string,
    mediaUrl: string,
    caption: string,
    isVideo: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteUserReel: (reelId: string) => Promise<void>;
  addTour: (tour: {
    destinationSlug: string;
    title: string;
    description: string;
    priceUzs: number;
    departureDate: string;
    organizerPhone: string;
    includes: string;
    seatsTotal: number;
    isPromoted: boolean;
    coverImage?: string;
  }) => Promise<void>;
  bookTour: (tourId: string, phone?: string, seats?: number) => boolean;
  cancelBooking: (tourId: string) => Promise<void>;
  toggleTourStatus: (tourId: string) => Promise<void>;
  deleteTour: (tourId: string) => Promise<void>;
  togglePromoteTour: (tourId: string) => void;
  submitReport: (
    targetType: ReportItem["targetType"],
    targetId: string,
    preview: string,
    reason: string
  ) => void;

  // Admin Actions
  setDailyPickId: (destinationId: string) => void;
  addDestination: (
    dest: Omit<Destination, "id" | "viewsCount" | "rating" | "reviewsCount">
  ) => Promise<{ ok: boolean; error?: string }>;
  deleteDestination: (id: string) => void;
  resolveReport: (id: string, status: "resolved" | "dismissed") => void;

  // Atmosphere
  setSnowEnabled: (val: boolean) => void;
  setThemeMode: (mode: "night" | "day") => void;
  toggleMusic: () => void;
  setMusicVolume: (vol: number) => void;
}

const isUuid = (id: string) =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);

const LEGACY_DEST_ID_BY_SLUG = new Map(
  INITIAL_DESTINATIONS.map((d) => [d.slug, d.id])
);

const toLocalized = (
  val: unknown,
  fallback = ""
): Destination["name"] => {
  if (val && typeof val === "object") {
    const obj = val as Record<string, unknown>;
    const uz = String(obj.uz ?? obj.en ?? obj.ru ?? fallback);
    const ru = String(obj.ru ?? uz);
    const en = String(obj.en ?? uz);
    return { uz, ru, en };
  }
  const s = typeof val === "string" ? val : fallback;
  return { uz: s, ru: s, en: s };
};

const mapDbDestination = (row: Record<string, unknown>): Destination => {
  const slug = String(row.slug);
  const stableId = LEGACY_DEST_ID_BY_SLUG.get(slug) ?? String(row.id);
  const vp = row.verified_price as Record<string, unknown> | null;
  const ct = row.contact as Record<string, unknown> | null;
  const galleryRaw = Array.isArray(row.gallery)
    ? row.gallery.map((g) => String(g)).filter(Boolean)
    : [];
  const cover = String(row.cover_image || "/images/zomin-winter.jpg");
  return {
    id: stableId,
    slug,
    name: toLocalized(row.name, slug),
    city: toLocalized(row.city, "O‘zbekiston"),
    region: toLocalized(row.region, "O‘zbekiston"),
    country: toLocalized(row.country, "O‘zbekiston"),
    regionKey: String(row.region_key || "tashkent"),
    category: (row.category as Destination["category"]) || "nature",
    isInternational: Boolean(row.is_international),
    description: toLocalized(row.description),
    address: toLocalized(row.address),
    directions: toLocalized(row.directions),
    bestSeason: (row.best_season as Destination["bestSeason"]) || "spring",
    travelTips: toLocalized(row.travel_tips),
    openingHours: row.opening_hours ? toLocalized(row.opening_hours) : undefined,
    verifiedPrice: vp
      ? {
          label: toLocalized(vp.label),
          minUzs: typeof vp.minUzs === "number" ? vp.minUzs : undefined,
          isFree: typeof vp.isFree === "boolean" ? vp.isFree : undefined,
        }
      : undefined,
    priceTier: (row.price_tier as Destination["priceTier"]) || "unverified",
    contact: ct
      ? {
          phone: ct.phone ? String(ct.phone) : undefined,
          website: ct.website ? String(ct.website) : undefined,
        }
      : undefined,
    tags: Array.isArray(row.tags) ? row.tags.map((t) => String(t)) : [],
    coordinates: {
      lat: Number(row.lat ?? NaN),
      lng: Number(row.lng ?? NaN),
    },
    altitudeMeters: Number(row.altitude_meters ?? 500),
    winterTempC:
      row.winter_temp_c !== null && row.winter_temp_c !== undefined
        ? Number(row.winter_temp_c)
        : undefined,
    coverImage: cover,
    gallery: galleryRaw.length > 0 ? galleryRaw : [cover],
    videoUrl: row.video_url ? String(row.video_url) : undefined,
    rating:
      row.rating !== null && row.rating !== undefined
        ? Number(row.rating)
        : null,
    reviewsCount: 0,
    viewsCount: Number(row.views_count ?? 0),
    lastUpdated: String(row.last_updated || "2026-12-11"),
    isTrending: Boolean(row.is_trending),
    isWinterPick: Boolean(row.is_winter_pick),
    isTashkentTop: Boolean(row.is_tashkent_top),
  };
};

const runDb = (op: PromiseLike<{ error: unknown }>) => {
  void Promise.resolve(op).then(
    ({ error }) => {
      if (error) console.error("[SAYR DB]", error);
    },
    (err) => console.error("[SAYR DB]", err)
  );
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const supabaseConnected = isSupabaseConfigured();

  const [authLoading, setAuthLoading] = useState<boolean>(Boolean(supabase));
  const [role, setRole] = useState<UserRole>("guest");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [catalogStatus, setCatalogStatus] = useState<"loading" | "ready" | "error">(
    supabase ? "loading" : "ready"
  );
  const [destinations, setDestinations] =
    useState<Destination[]>(INITIAL_DESTINATIONS);
  const [dailyPickId, setDailyPickIdState] = useState<string>("dest-tashkent-city");
  const [rawReels, setRawReels] = useState<ReelItem[]>(INITIAL_REELS);
  const [rawPosts, setRawPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [rawTours, setRawTours] = useState<TourItem[]>(INITIAL_TOURS);
  const [bookedTourIds, setBookedTourIds] = useState<string[]>([]);
  const [tourBookings, setTourBookings] = useState<TourBookingItem[]>([]);
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [chatRooms] = useState<ChatRoom[]>(INITIAL_CHAT_ROOMS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(
    INITIAL_CHAT_MESSAGES
  );

  const [savedDestinationIds, setSavedDestinationIds] = useState<string[]>([
    "dest-tashkent-city",
    "dest-amirsoy",
  ]);
  const [visitedDestinationIds, setVisitedDestinationIds] = useState<string[]>([
    "dest-tashkent-city",
    "dest-chorsu",
    "dest-magic-city",
  ]);
  const [likedReelIds, setLikedReelIds] = useState<string[]>(["reel-1"]);
  const [likedPostIds, setLikedPostIds] = useState<string[]>(["post-1"]);
  const [collections, setCollections] = useState<
    { id: string; title: string; destinationIds: string[] }[]
  >([
    {
      id: "col-1",
      title: "Toshkent Qishki Reja ❄️",
      destinationIds: ["dest-tashkent-city", "dest-magic-city", "dest-amirsoy"],
    },
  ]);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    "Tashkent City",
    "Magic City",
    "Amirsoy",
    "Chorsu",
  ]);

  const [snowEnabled, setSnowEnabled] = useState(true);
  const [themeMode, setThemeMode] = useState<"night" | "day">("day");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicMounted, setMusicMounted] = useState(false);
  const [musicVolume, setMusicVolumeState] = useState(0.35);
  const [onlineUsernames, setOnlineUsernames] = useState<string[]>([
    "alisher_uz",
    "madina_travels",
    "amirsoy_pro",
  ]);
  const [followingUsernames, setFollowingUsernames] = useState<string[]>([
    "alisher_uz",
  ]);
  const [pendingFollowingUsernames, setPendingFollowingUsernames] = useState<
    string[]
  >([]);
  const [followerUsernames, setFollowerUsernames] = useState<string[]>([
    "alisher_uz",
  ]);
  const [incomingFollowRequests, setIncomingFollowRequests] = useState<
    FollowRequestItem[]
  >(INITIAL_FOLLOW_REQUESTS);
  const [notifications, setNotifications] = useState<ActivityNotification[]>(
    INITIAL_NOTIFICATIONS
  );
  const [directoryProfiles, setDirectoryProfiles] = useState<FriendContact[]>(
    []
  );
  const [safetyAlert, setSafetyAlert] = useState<string | null>(null);
  const clearSafetyAlert = useCallback(() => setSafetyAlert(null), []);
  const triggerSafetyAlert = useCallback((msg: string) => {
    setSafetyAlert(msg);
    setTimeout(() => setSafetyAlert((cur) => (cur === msg ? null : cur)), 4500);
  }, []);

  const chattedUsernames = useMemo(() => {
    const names = new Set<string>();
    for (const m of chatMessages) {
      if (m.roomId.startsWith("dm:") || m.roomId.startsWith("dm-")) {
        names.add(m.authorUsername);
      }
    }
    return Array.from(names);
  }, [chatMessages]);

  const likedAuthorUsernames = useMemo(() => {
    const names = new Set<string>();
    for (const p of rawPosts) {
      if (likedPostIds.includes(p.id)) names.add(p.authorUsername);
    }
    for (const r of rawReels) {
      if (likedReelIds.includes(r.id)) names.add(r.authorUsername);
    }
    return Array.from(names);
  }, [rawPosts, rawReels, likedPostIds, likedReelIds]);

  const commentedAuthorUsernames = useMemo(() => {
    const names = new Set<string>();
    const myUname = currentUser?.username;
    for (const c of comments) {
      if (myUname && c.authorUsername === myUname) {
        const p = rawPosts.find((item) => item.id === c.targetId);
        if (p) names.add(p.authorUsername);
        const r = rawReels.find((item) => item.id === c.targetId);
        if (r) names.add(r.authorUsername);
      }
    }
    return Array.from(names);
  }, [comments, currentUser?.username, rawPosts, rawReels]);

  // Ranked feeds using Instagram-style SAYR algorithm
  const posts = useMemo(
    () =>
      rankPostsForUser(rawPosts, {
        savedDestinationIds,
        visitedDestinationIds,
        likedPostIds,
        likedReelIds,
        followingUsernames,
        followerUsernames,
        chattedUsernames,
        likedAuthorUsernames,
        commentedAuthorUsernames,
        destinations,
      }),
    [
      rawPosts,
      savedDestinationIds,
      visitedDestinationIds,
      likedPostIds,
      likedReelIds,
      followingUsernames,
      followerUsernames,
      chattedUsernames,
      likedAuthorUsernames,
      commentedAuthorUsernames,
      destinations,
    ]
  );

  const reels = useMemo(
    () =>
      rankReelsForUser(rawReels, {
        savedDestinationIds,
        visitedDestinationIds,
        likedPostIds,
        likedReelIds,
        followingUsernames,
        followerUsernames,
        chattedUsernames,
        likedAuthorUsernames,
        commentedAuthorUsernames,
        destinations,
      }),
    [
      rawReels,
      savedDestinationIds,
      visitedDestinationIds,
      likedPostIds,
      likedReelIds,
      followingUsernames,
      followerUsernames,
      chattedUsernames,
      likedAuthorUsernames,
      commentedAuthorUsernames,
      destinations,
    ]
  );

  const tours = useMemo(
    () =>
      rankTours(rawTours, {
        savedDestinationIds,
        visitedDestinationIds,
        likedPostIds,
        likedReelIds,
        followingUsernames,
        chattedUsernames,
        likedAuthorUsernames,
        destinations,
      }),
    [
      rawTours,
      savedDestinationIds,
      visitedDestinationIds,
      likedPostIds,
      likedReelIds,
      followingUsernames,
      chattedUsernames,
      likedAuthorUsernames,
      destinations,
    ]
  );

  const ensureSupabaseProfile = useCallback(
    async (user: {
      id: string;
      username: string;
      fullName: string;
      avatarUrl: string;
      homeCity?: string;
    }) => {
      if (!supabase) return true;
      const { data: existing } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", user.id)
        .maybeSingle();
      if (existing) return true;

      const baseUname =
        user.username.replace(/[^a-zA-Z0-9_]/g, "_").slice(0, 24) ||
        `sayr_${user.id.slice(0, 6)}`;
      const { error: firstErr } = await supabase.from("profiles").insert({
        id: user.id,
        username: baseUname,
        full_name: user.fullName || baseUname,
        avatar_url: user.avatarUrl || baseUname.slice(0, 2).toUpperCase(),
        home_city: user.homeCity || "Toshkent",
      });
      if (!firstErr) return true;

      const fallbackUname = `${baseUname}_${user.id.slice(0, 4)}`;
      const { error: secondErr } = await supabase.from("profiles").insert({
        id: user.id,
        username: fallbackUname,
        full_name: user.fullName || fallbackUname,
        avatar_url: user.avatarUrl || fallbackUname.slice(0, 2).toUpperCase(),
        home_city: user.homeCity || "Toshkent",
      });
      return !secondErr;
    },
    [supabase]
  );

  // Sync live Supabase session & public tables when configured
  useEffect(() => {
    if (!supabase) return;

    const loadSupabaseSessionAndData = async () => {
      let userSavedSlugs: string[] | null = null;
      let userVisitedSlugs: string[] | null = null;
      let userCollectionRows: { id: string; title: string; destination_slugs: string[] }[] | null = null;
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (user) {
          const [
            { data: profile },
            { data: adminRow },
            { data: savedRows },
            { data: visitedRows },
            { data: likeRows },
            { data: bookingRows },
            { data: dbCollections, error: colErr },
          ] = await Promise.all([
            supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
            supabase
              .from("admin_roles")
              .select("role")
              .eq("user_id", user.id)
              .maybeSingle(),
            supabase
              .from("saved_destinations")
              .select("destination_slug")
              .eq("user_id", user.id),
            supabase
              .from("visited_destinations")
              .select("destination_slug")
              .eq("user_id", user.id),
            supabase
              .from("likes")
              .select("target_type, target_id")
              .eq("user_id", user.id),
            supabase
              .from("tour_bookings")
              .select("*, profiles(username, full_name)")
              .order("created_at", { ascending: false }),
            supabase
              .from("collections")
              .select("id, title, destination_slugs")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false }),
          ]);
          if (!colErr && dbCollections) {
            userCollectionRows = dbCollections.map((c) => ({
              id: String(c.id),
              title: String(c.title),
              destination_slugs: Array.isArray(c.destination_slugs)
                ? c.destination_slugs.map((s) => String(s))
                : [],
            }));
          }

          const meta = (user.user_metadata || {}) as Record<string, string>;
          const googleName = meta.full_name || meta.name;
          const googlePic = meta.avatar_url || meta.picture;
          const resolvedUsername =
            profile?.username ||
            meta.username ||
            user.email?.split("@")[0] ||
            `traveler_${user.id.slice(0, 4)}`;
          const resolvedFullName =
            profile?.full_name || googleName || "SAYR Sayohatchi";
          const resolvedAvatar =
            profile?.avatar_url ||
            googlePic ||
            resolvedFullName[0].toUpperCase();

          if (!profile) {
            void ensureSupabaseProfile({
              id: user.id,
              username: resolvedUsername,
              fullName: resolvedFullName,
              avatarUrl: resolvedAvatar,
            });
          }

          const isAdm = Boolean(adminRow);
          let savedAccType: "traveler" | "organizer" =
            profile?.account_type === "organizer" || meta.account_type === "organizer"
              ? "organizer"
              : "traveler";
          try {
            const localAcc = localStorage.getItem(`sayr_acc_type_${user.id}`);
            if (
              !profile?.account_type &&
              (localAcc === "organizer" || localAcc === "traveler")
            ) {
              savedAccType = localAcc;
            }
          } catch {
            // ignore
          }
          setRole(isAdm ? "admin" : "user");
          setCurrentUser({
            id: user.id,
            username: resolvedUsername,
            fullName: resolvedFullName,
            avatarUrl: resolvedAvatar,
            bio: {
              uz: profile?.bio || DEMO_USER.bio.uz,
              ru: profile?.bio || DEMO_USER.bio.ru,
              en: profile?.bio || DEMO_USER.bio.en,
            },
            homeCity: profile?.home_city || "Toshkent",
            travelNote: profile?.travel_note || "",
            role: isAdm ? "admin" : "user",
            accountType: savedAccType,
            followersCount: profile?.followers_count ?? 0,
          });

          if (savedRows) {
            userSavedSlugs = savedRows.map((s) => String(s.destination_slug));
            const savedIds = INITIAL_DESTINATIONS.filter((d) =>
              userSavedSlugs?.includes(d.slug)
            ).map((d) => d.id);
            setSavedDestinationIds(savedIds);
          }
          if (visitedRows) {
            userVisitedSlugs = visitedRows.map((v) => String(v.destination_slug));
            const visitedIds = INITIAL_DESTINATIONS.filter((d) =>
              userVisitedSlugs?.includes(d.slug)
            ).map((d) => d.id);
            setVisitedDestinationIds(visitedIds);
          }
          if (likeRows) {
            setLikedPostIds(
              likeRows
                .filter((l) => l.target_type === "post")
                .map((l) => String(l.target_id))
            );
            setLikedReelIds(
              likeRows
                .filter((l) => l.target_type === "reel")
                .map((l) => String(l.target_id))
            );
          }
          if (bookingRows) {
            const mappedBookings: TourBookingItem[] = bookingRows.map(
              (b: Record<string, unknown>) => {
                const prof = b.profiles as Record<string, string> | null;
                return {
                  id: String(b.id),
                  tourId: String(b.tour_id),
                  userId: String(b.user_id),
                  username: prof?.username || "sayr_user",
                  fullName: prof?.full_name || "Sayohatchi",
                  phone: String(b.phone || ""),
                  seats: Number(b.seats || 1),
                  note: String(b.note || ""),
                  createdAt: "Yaqinda",
                };
              }
            );
            setTourBookings(mappedBookings);
            setBookedTourIds(
              mappedBookings
                .filter((b) => b.userId === user.id)
                .map((b) => b.tourId)
            );
          }
          try {
            const localFollowed = localStorage.getItem(
              `sayr_following_${user.id}`
            );
            if (localFollowed) {
              setFollowingUsernames(JSON.parse(localFollowed) as string[]);
            }
            const localPending = localStorage.getItem(
              `sayr_pending_following_${user.id}`
            );
            if (localPending) {
              setPendingFollowingUsernames(JSON.parse(localPending) as string[]);
            }
          } catch {
            // ignore
          }
          void (async () => {
            const { data: dbNotifs, error: notifErr } = await supabase
              .from("notifications")
              .select("*")
              .ilike("recipient_username", resolvedUsername)
              .order("created_at", { ascending: false })
              .limit(30);
            if (!notifErr && dbNotifs && dbNotifs.length > 0) {
              const mappedNotifs: ActivityNotification[] = dbNotifs.map(
                (n: Record<string, unknown>) => ({
                  id: String(n.id),
                  type: (n.type as ActivityNotification["type"]) || "invite",
                  actorUsername: String(n.actor_username || "sayr_user"),
                  actorAvatar: String(n.actor_avatar || "SU"),
                  targetUsername: String(n.recipient_username || resolvedUsername),
                  text: String(n.text || ""),
                  href: String(n.href || "/"),
                  createdAt: "Yaqinda",
                  read: Boolean(n.read),
                })
              );
              setNotifications(mappedNotifs);
            }
          })().catch(() => undefined);

          void (async () => {
            const [{ data: dbFollows, error: followsErr }, { data: incomingRows }] =
              await Promise.all([
                supabase
                  .from("follows")
                  .select("following_username, status")
                  .eq("follower_id", user.id),
                supabase
                  .from("follows")
                  .select("follower_id, status")
                  .eq("following_username", resolvedUsername),
              ]);

            if (!followsErr && dbFollows && dbFollows.length > 0) {
              const accepted = dbFollows
                .filter((f) => (f.status ?? "accepted") === "accepted")
                .map((f) => String(f.following_username));
              const pending = dbFollows
                .filter((f) => f.status === "pending")
                .map((f) => String(f.following_username));
              if (accepted.length > 0) {
                setFollowingUsernames((prev) =>
                  Array.from(new Set([...prev, ...accepted]))
                );
              }
              if (pending.length > 0) {
                setPendingFollowingUsernames((prev) =>
                  Array.from(new Set([...prev, ...pending]))
                );
              }
            }

            if (!followsErr && incomingRows && incomingRows.length > 0) {
              const followerIds = incomingRows.map((r) => String(r.follower_id));
              const { data: reqProfiles } = await supabase
                .from("profiles")
                .select("id, username, full_name, avatar_url, home_city")
                .in("id", followerIds);

              if (reqProfiles && reqProfiles.length > 0) {
                const byId = new Map(
                  reqProfiles.map((pr) => [String(pr.id), pr])
                );
                const acceptedFolls: string[] = [];
                const pendingReqs: FollowRequestItem[] = [];

                for (const row of incomingRows) {
                  const prof = byId.get(String(row.follower_id));
                  if (!prof?.username) continue;
                  const uname = String(prof.username);
                  if ((row.status ?? "accepted") === "accepted") {
                    acceptedFolls.push(uname);
                  } else if (row.status === "pending") {
                    const fname = String(prof.full_name || uname);
                    const av = String(prof.avatar_url || fname.slice(0, 2).toUpperCase());
                    pendingReqs.push({
                      username: uname,
                      fullName: fname,
                      avatar: av.startsWith("http")
                        ? fname.slice(0, 2).toUpperCase()
                        : av.slice(0, 2).toUpperCase(),
                      city: String(prof.home_city || "O‘zbekiston"),
                      createdAt: "Yaqinda",
                    });
                  }
                }

                if (acceptedFolls.length > 0) {
                  setFollowerUsernames((prev) =>
                    Array.from(new Set([...prev, ...acceptedFolls]))
                  );
                }
                if (pendingReqs.length > 0) {
                  setIncomingFollowRequests((prev) => {
                    const existing = new Set(prev.map((r) => r.username));
                    const fresh = pendingReqs.filter((r) => !existing.has(r.username));
                    return fresh.length > 0 ? [...fresh, ...prev] : prev;
                  });
                }
              }
            }
          })().catch(() => undefined);

          if (isAdm) {
            const { data: dbReports } = await supabase
              .from("reports")
              .select("*, profiles(username)")
              .order("created_at", { ascending: false })
              .limit(40);
            if (dbReports && dbReports.length > 0) {
              const mappedReports: ReportItem[] = dbReports.map(
                (rep: Record<string, unknown>) => {
                  const prof = rep.profiles as Record<string, string> | null;
                  return {
                    id: String(rep.id),
                    targetType: rep.target_type as ReportItem["targetType"],
                    targetId: String(rep.target_id),
                    targetPreview: String(rep.target_preview || ""),
                    reporterUsername: prof?.username || "sayr_user",
                    reason: String(rep.reason || ""),
                    status: (rep.status as ReportItem["status"]) || "pending",
                    createdAt: "Yaqinda",
                  };
                }
              );
              setReports([...mappedReports, ...INITIAL_REPORTS]);
            }
          }
        }
      } finally {
        setAuthLoading(false);
      }

      // Fetch real destinations, app settings, posts, reels, tours, comments, chat messages, and public user profiles
      const [
        { data: dbDestinations, error: destsErr },
        { data: dbDailyPick },
        { data: dbPosts },
        { data: dbReels },
        { data: dbTours },
        { data: dbComments },
        { data: dbChat },
        { data: dbProfiles },
      ] = await Promise.all([
        supabase
          .from("destinations")
          .select("*")
          .order("is_tashkent_top", { ascending: false })
          .order("created_at", { ascending: false })
          .limit(100),
        supabase
          .from("app_settings")
          .select("key, value")
          .eq("key", "daily_pick_slug")
          .maybeSingle(),
        supabase
          .from("posts")
          .select("*, profiles(username, full_name, avatar_url)")
          .eq("status", "active")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("reels")
          .select("*, profiles(username, full_name, avatar_url)")
          .eq("status", "active")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("tours")
          .select("*, profiles(username, full_name)")
          .neq("status", "hidden")
          .order("created_at", { ascending: false })
          .limit(30),
        supabase
          .from("comments")
          .select("*, profiles(username, full_name, avatar_url)")
          .order("created_at", { ascending: false })
          .limit(50),
        supabase
          .from("chat_messages")
          .select("*, profiles(username, full_name, avatar_url)")
          .order("created_at", { ascending: false })
          .limit(60),
        supabase
          .from("profiles")
          .select("*")
          .limit(40),
      ]);

      let activeDestinations = INITIAL_DESTINATIONS;
      setCatalogStatus(destsErr || !dbDestinations ? "error" : "ready");
      if (!destsErr && dbDestinations) {
        const mappedDests = dbDestinations.map((row) =>
          mapDbDestination(row as Record<string, unknown>)
        );
        activeDestinations = mappedDests;
        setDestinations(mappedDests);

        if (userSavedSlugs) {
          setSavedDestinationIds(
            mappedDests
              .filter((d) => userSavedSlugs?.includes(d.slug))
              .map((d) => d.id)
          );
        }
        if (userVisitedSlugs) {
          setVisitedDestinationIds(
            mappedDests
              .filter((d) => userVisitedSlugs?.includes(d.slug))
              .map((d) => d.id)
          );
        }
      }

      if (dbDailyPick?.value && typeof dbDailyPick.value === "string") {
        const pickMatch = activeDestinations.find(
          (d) => d.slug === dbDailyPick.value
        );
        if (pickMatch) {
          setDailyPickIdState(pickMatch.id);
        }
      }

      if (userCollectionRows && userCollectionRows.length > 0) {
        setCollections(
          userCollectionRows.map((c) => ({
            id: c.id,
            title: c.title,
            destinationIds: activeDestinations
              .filter((d) => c.destination_slugs.includes(d.slug))
              .map((d) => d.id),
          }))
        );
      }

      if (dbProfiles && dbProfiles.length > 0) {
        const mappedUsers: FriendContact[] = dbProfiles
          .filter((pr: Record<string, unknown>) => Boolean(pr.username))
          .map((pr: Record<string, unknown>) => {
            const uname = String(pr.username);
            const fname = String(pr.full_name || uname);
            const av = String(pr.avatar_url || fname.slice(0, 2).toUpperCase());
            return {
              id: `prof-${String(pr.id)}`,
              username: uname,
              fullName: fname,
              avatar: av.startsWith("http")
                ? fname.slice(0, 2).toUpperCase()
                : av.slice(0, 2).toUpperCase(),
              city: String(pr.home_city || "O‘zbekiston"),
              roleTag:
                pr.account_type === "organizer" ? "organizer" : "traveler",
              isOnline: false,
              lastSeen: "SAYR a’zosi",
              roomId: `dm-${uname}`,
            };
          });
        setDirectoryProfiles(mappedUsers);
      }

      if (dbPosts && dbPosts.length > 0) {
        const mapped: PostItem[] = dbPosts.map((p: Record<string, unknown>) => {
          const prof = p.profiles as Record<string, string> | null;
          const cap = String(p.caption || "");
          return {
            id: String(p.id),
            authorId: String(p.author_id),
            authorName: prof?.full_name || "Sayohatchi",
            authorUsername: prof?.username || "sayr_user",
            authorAvatar: prof?.avatar_url || "SU",
            destinationSlug: String(p.destination_slug),
            latitude:
              typeof p.latitude === "number" ? Number(p.latitude) : undefined,
            longitude:
              typeof p.longitude === "number" ? Number(p.longitude) : undefined,
            placeName: p.place_name ? String(p.place_name) : undefined,
            address: p.address ? String(p.address) : undefined,
            locationSource:
              p.location_source === "catalog" ||
              p.location_source === "map_pick" ||
              p.location_source === "search"
                ? p.location_source
                : undefined,
            locationVerified:
              typeof p.location_verified === "boolean"
                ? p.location_verified
                : undefined,
            imageUrl: String(p.image_url),
            galleryUrls: Array.isArray(p.gallery_urls) ? p.gallery_urls.map(String) : [],
            caption: { uz: cap, ru: cap, en: cap },
            likesCount: Number(p.likes_count || 0),
            commentsCount: Number(p.comments_count || 0),
            createdAt: "Yaqinda",
            createdAtMs: new Date(String(p.created_at)).getTime(),
          };
        });
        setRawPosts([...mapped, ...INITIAL_POSTS]);
      }

      if (dbReels && dbReels.length > 0) {
        const mappedReels: ReelItem[] = dbReels.map(
          (r: Record<string, unknown>) => {
            const prof = r.profiles as Record<string, string> | null;
            const cap = String(r.caption || "");
            const dest =
              INITIAL_DESTINATIONS.find(
                (d) => d.slug === String(r.destination_slug)
              ) ?? INITIAL_DESTINATIONS[0];
            const rawVideoUrl = String(r.video_url || "");
            const rawThumbUrl = String(r.thumbnail_url || "");
            const validVideoUrl = isVideoMediaUrl(rawVideoUrl)
              ? rawVideoUrl
              : undefined;
            const resolvedThumb =
              rawThumbUrl ||
              (!validVideoUrl && rawVideoUrl ? rawVideoUrl : "") ||
              dest.coverImage;
            return {
              id: String(r.id),
              authorId: String(r.author_id),
              authorName: prof?.full_name || "Sayohatchi",
              authorUsername: prof?.username || "sayr_user",
              authorAvatar: prof?.avatar_url || "SU",
              destinationSlug: dest.slug,
              destinationName: dest.name,
              regionName: dest.region,
              thumbnailUrl: resolvedThumb,
              videoUrl: validVideoUrl,
              caption: { uz: cap, ru: cap, en: cap },
              likesCount: Number(r.likes_count || 0),
              commentsCount: Number(r.comments_count || 0),
              createdAt: "Yaqinda",
              createdAtMs: new Date(String(r.created_at)).getTime(),
              accentGradient: "from-sky-900/40 via-slate-950/20 to-amber-950/60",
            };
          }
        );
        setRawReels([...mappedReels, ...INITIAL_REELS]);
      }

      if (dbTours && dbTours.length > 0) {
        const mappedTours: TourItem[] = dbTours.map(
          (tRow: Record<string, unknown>) => {
            const prof = tRow.profiles as Record<string, string> | null;
            const titleStr = String(tRow.title || "");
            const descStr = String(tRow.description || "");
            const incStr = String(tRow.includes || "");
            const durStr = String(tRow.duration_label || "1 kun");
            return {
              id: String(tRow.id),
              organizerId: String(tRow.organizer_id),
              organizerName: prof?.full_name || "SAYR Tour",
              organizerUsername: prof?.username || "sayr_tour",
              organizerPhone: String(tRow.organizer_phone || ""),
              destinationSlug: String(tRow.destination_slug),
              title: { uz: titleStr, ru: titleStr, en: titleStr },
              description: { uz: descStr, ru: descStr, en: descStr },
              priceUzs: Number(tRow.price_uzs || 0),
              departureCity: String(tRow.departure_city || "Toshkent"),
              departureDate: String(tRow.departure_date || ""),
              durationLabel: { uz: durStr, ru: durStr, en: durStr },
              seatsTotal: Number(tRow.seats_total || 18),
              seatsLeft: Number(tRow.seats_left || 10),
              includes: { uz: incStr, ru: incStr, en: incStr },
              coverImage: String(
                tRow.cover_image || "/images/amirsoy-winter.jpg"
              ),
              isPromoted: Boolean(tRow.is_promoted),
              promotedLabel: String(tRow.promoted_label || "Reklama"),
              status: tRow.status === "closed" ? "closed" : "active",
              createdAtMs: new Date(String(tRow.created_at)).getTime(),
            };
          }
        );
        setRawTours([...mappedTours, ...INITIAL_TOURS]);
      }

      if (dbComments && dbComments.length > 0) {
        const mappedComments: CommentItem[] = dbComments.map(
          (c: Record<string, unknown>) => {
            const prof = c.profiles as Record<string, string> | null;
            const rawRating = Number(c.rating);
            return {
              id: String(c.id),
              targetType: c.target_type as CommentItem["targetType"],
              targetId: String(c.target_id),
              authorName: prof?.full_name || "Sayohatchi",
              authorUsername: prof?.username || "sayr_user",
              authorAvatar: prof?.avatar_url || "SU",
              body: String(c.body || ""),
              rating:
                Number.isFinite(rawRating) && rawRating >= 1 && rawRating <= 5
                  ? rawRating
                  : undefined,
              createdAt: "Yaqinda",
            };
          }
        );
        setComments([...mappedComments, ...INITIAL_COMMENTS]);
      }

      if (dbChat && dbChat.length > 0) {
        const mappedChat: ChatMessage[] = [...dbChat].reverse().map(
          (m: Record<string, unknown>) => {
            const prof = m.profiles as Record<string, string> | null;
            const dt = new Date(String(m.created_at));
            const timeStr = Number.isNaN(dt.getTime())
              ? "Hozir"
              : `${String(dt.getHours()).padStart(2, "0")}:${String(
                  dt.getMinutes()
                ).padStart(2, "0")}`;
            return {
              id: String(m.id),
              roomId: String(m.room_id),
              authorName: prof?.full_name || "Sayohatchi",
              authorUsername: prof?.username || "sayr_user",
              authorAvatar: prof?.avatar_url || "SU",
              body: String(m.body || ""),
              placeSlug: m.place_slug ? String(m.place_slug) : undefined,
              createdAt: timeStr,
            };
          }
        );
        setChatMessages([...INITIAL_CHAT_MESSAGES, ...mappedChat]);
      }
    };

    loadSupabaseSessionAndData().catch(() => {
      setAuthLoading(false);
      setCatalogStatus(status => status === "loading" ? "error" : status);
    });
  }, [supabase, ensureSupabaseProfile]);

  // Public Realtime Feed Sync (so newly uploaded posts & reels appear live for everyone)
  const feedChannelRef = useRef<ReturnType<
    NonNullable<typeof supabase>["channel"]
  > | null>(null);

  useEffect(() => {
    if (!supabase) return;
    const channel = supabase
      .channel("sayr-feed")
      .on("broadcast", { event: "new_post" }, ({ payload }) => {
        const incoming = payload as PostItem | undefined;
        if (!incoming || !incoming.id) return;
        setRawPosts((prev) =>
          prev.some((p) => p.id === incoming.id) ? prev : [incoming, ...prev]
        );
      })
      .on("broadcast", { event: "new_reel" }, ({ payload }) => {
        const incoming = payload as ReelItem | undefined;
        if (!incoming || !incoming.id) return;
        const normalized: ReelItem = {
          ...incoming,
          videoUrl: isVideoMediaUrl(incoming.videoUrl)
            ? incoming.videoUrl
            : undefined,
        };
        setRawReels((prev) =>
          prev.some((r) => r.id === normalized.id) ? prev : [normalized, ...prev]
        );
      })
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          feedChannelRef.current = channel;
        }
      });

    return () => {
      feedChannelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [supabase]);

  // Official YouTube Track: Dean Martin – Let It Snow! Let It Snow! Let It Snow! (Rnil5LyK_B0)
  const ytIframeRef = useRef<HTMLIFrameElement | null>(null);

  const sendYtCommand = useCallback(
    (func: "playVideo" | "pauseVideo" | "setVolume", args: unknown[] = []) => {
      try {
        ytIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: "command", func, args }),
          "https://www.youtube.com"
        );
      } catch {
        // ignore postMessage errors
      }
    },
    []
  );

  const stopAmbientAudio = useCallback(() => {
    sendYtCommand("pauseVideo");
    setMusicPlaying(false);
  }, [sendYtCommand]);

  const startAmbientAudio = useCallback(() => {
    setMusicMounted(true);
    setTimeout(() => {
      sendYtCommand("setVolume", [Math.round(musicVolume * 100)]);
      sendYtCommand("playVideo");
    }, 150);
    setMusicPlaying(true);
  }, [musicVolume, sendYtCommand]);

  // Live Supabase Presence + Broadcast for instant online friends & live messages
  const liveChatChannelRef = useRef<ReturnType<NonNullable<typeof supabase>["channel"]> | null>(null);

  useEffect(() => {
    if (!supabase || !currentUser) return;
    const channel = supabase.channel("sayr-online", {
      config: { presence: { key: currentUser.username } },
    });

    channel
      .on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        const activeNames = Object.keys(state);
        setOnlineUsernames(
          Array.from(
            new Set([
              "alisher_uz",
              "madina_travels",
              "amirsoy_pro",
              currentUser.username,
              ...activeNames,
            ])
          )
        );
      })
      .on("broadcast", { event: "new_message" }, ({ payload }) => {
        const incoming = payload as ChatMessage | undefined;
        if (!incoming || !incoming.id || !incoming.roomId) return;
        if (incoming.authorUsername === currentUser.username) return;
        setChatMessages((prev) =>
          prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
        );
        const myKey = currentUser.username.toLowerCase();
        if (
          incoming.roomId.startsWith("dm:") &&
          incoming.roomId.split(":").includes(myKey)
        ) {
          setNotifications((prev) => [
            {
              id: `notif-dm-${incoming.id}`,
              type: "invite",
              actorUsername: incoming.authorUsername,
              actorAvatar: incoming.authorAvatar,
              text: `sizga yozdi: "${incoming.body.slice(0, 46)}"`,
              href: `/chat?to=${encodeURIComponent(incoming.authorUsername)}`,
              createdAt: "Hozir",
              read: false,
            },
            ...prev.slice(0, 29),
          ]);
        }
      })
      .on("broadcast", { event: "new_notification" }, ({ payload }) => {
        const incoming = payload as ActivityNotification | undefined;
        if (!incoming || !incoming.id) return;
        if (
          incoming.targetUsername &&
          incoming.targetUsername.toLowerCase() !==
            currentUser.username.toLowerCase()
        ) {
          return;
        }
        setNotifications((prev) =>
          prev.some((n) => n.id === incoming.id)
            ? prev
            : [{ ...incoming, read: false }, ...prev.slice(0, 29)]
        );
      })
      .on("broadcast", { event: "follow_request" }, ({ payload }) => {
        const req = payload as
          | (FollowRequestItem & { targetUsername: string })
          | undefined;
        if (
          !req ||
          req.targetUsername.toLowerCase() !== currentUser.username.toLowerCase()
        ) {
          return;
        }
        setIncomingFollowRequests((prev) =>
          prev.some((item) => item.username === req.username)
            ? prev
            : [
                {
                  username: req.username,
                  fullName: req.fullName,
                  avatar: req.avatar,
                  city: req.city,
                  createdAt: "Hozir",
                },
                ...prev,
              ]
        );
        setNotifications((prev) => [
          {
            id: `notif-req-${req.username}-${Date.now()}`,
            type: "follow_request",
            actorUsername: req.username,
            actorAvatar: req.avatar,
            text: "sizga obuna so‘rovi yubordi",
            href: `/chat?to=${encodeURIComponent(req.username)}`,
            createdAt: "Hozir",
            read: false,
          },
          ...prev.slice(0, 29),
        ]);
      })
      .on("broadcast", { event: "follow_accepted" }, ({ payload }) => {
        const acc = payload as
          | { fromUsername: string; targetUsername: string; avatar: string }
          | undefined;
        if (
          !acc ||
          acc.targetUsername.toLowerCase() !== currentUser.username.toLowerCase()
        ) {
          return;
        }
        setPendingFollowingUsernames((prev) =>
          prev.filter((u) => u !== acc.fromUsername)
        );
        setFollowingUsernames((prev) =>
          Array.from(new Set([...prev, acc.fromUsername]))
        );
        setNotifications((prev) => [
          {
            id: `notif-acc-${acc.fromUsername}-${Date.now()}`,
            type: "follow_accepted",
            actorUsername: acc.fromUsername,
            actorAvatar: acc.avatar,
            text: "obuna so‘rovingizni qabul qildi ✓",
            href: `/chat?to=${encodeURIComponent(acc.fromUsername)}`,
            createdAt: "Hozir",
            read: false,
          },
          ...prev.slice(0, 29),
        ]);
      })
      .on("broadcast", { event: "follow_declined" }, ({ payload }) => {
        const dec = payload as
          | { fromUsername: string; targetUsername: string }
          | undefined;
        if (
          !dec ||
          dec.targetUsername.toLowerCase() !== currentUser.username.toLowerCase()
        ) {
          return;
        }
        setPendingFollowingUsernames((prev) =>
          prev.filter((u) => u !== dec.fromUsername)
        );
      })
      .subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          liveChatChannelRef.current = channel;
          await channel.track({
            username: currentUser.username,
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      liveChatChannelRef.current = null;
      void supabase.removeChannel(channel);
    };
  }, [supabase, currentUser]);

  const friends = useMemo(() => {
    const byUsername = new Map<string, FriendContact>();
    for (const f of INITIAL_FRIENDS) {
      byUsername.set(f.username.toLowerCase(), f);
    }
    for (const prof of directoryProfiles) {
      const key = prof.username.toLowerCase();
      if (!byUsername.has(key)) {
        byUsername.set(key, prof);
      }
    }
    const myUname = currentUser?.username.toLowerCase();
    return Array.from(byUsername.values())
      .filter(
        (f) => !myUname || f.username.toLowerCase() !== myUname
      )
      .map((f) => {
        const isLiveOnline = onlineUsernames.includes(f.username);
        const canonicalRoom = myUname
          ? `dm:${[myUname, f.username.toLowerCase()].sort().join(":")}`
          : f.roomId;
        return {
          ...f,
          roomId: canonicalRoom,
          isOnline: isLiveOnline || f.isOnline,
          lastSeen: isLiveOnline || f.isOnline ? "Onlayn" : f.lastSeen,
        };
      });
  }, [directoryProfiles, onlineUsernames, currentUser]);

  const unreadNotificationsCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (supabase && currentUser) {
      runDb(
        supabase
          .from("notifications")
          .update({ read: true })
          .ilike("recipient_username", currentUser.username)
          .eq("read", false)
      );
    }
  }, [supabase, currentUser]);

  const markNotificationRead = useCallback(
    (id: string) => {
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      if (supabase && isUuid(id)) {
        runDb(supabase.from("notifications").update({ read: true }).eq("id", id));
      }
    },
    [supabase]
  );

  const emitSocialNotification = useCallback(
    (
      type: ActivityNotification["type"],
      targetUsername: string | undefined,
      text: string,
      href: string
    ) => {
      if (!currentUser || !targetUsername) return;
      if (targetUsername.toLowerCase() === currentUser.username.toLowerCase())
        return;
      const actorAvatar = currentUser.avatarUrl.startsWith("http")
        ? currentUser.fullName.slice(0, 2).toUpperCase()
        : currentUser.avatarUrl.slice(0, 2).toUpperCase();
      const notif: ActivityNotification = {
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        type,
        actorUsername: currentUser.username,
        actorAvatar,
        targetUsername,
        text,
        href,
        createdAt: "Hozir",
        read: false,
      };
      if (liveChatChannelRef.current) {
        void liveChatChannelRef.current.send({
          type: "broadcast",
          event: "new_notification",
          payload: notif,
        });
      }
      if (supabase) {
        runDb(
          supabase.from("notifications").insert({
            recipient_username: targetUsername,
            actor_username: currentUser.username,
            actor_avatar: actorAvatar,
            type,
            text: text.slice(0, 240),
            href,
          })
        );
      }
    },
    [currentUser, supabase]
  );

  const onlineCount = useMemo(
    () => friends.filter((f) => f.isOnline).length,
    [friends]
  );

  const toggleMusic = () => {
    if (musicPlaying) stopAmbientAudio();
    else startAmbientAudio();
  };

  const setMusicVolume = (vol: number) => {
    setMusicVolumeState(vol);
    sendYtCommand("setVolume", [Math.round(vol * 100)]);
  };

  useEffect(() => {
    queueMicrotask(() => {
      try {
        if (!supabaseConnected) {
          const savedRole = localStorage.getItem(
            "hava_demo_role"
          ) as UserRole | null;
          if (savedRole === "user") {
            setRole("user");
            setCurrentUser(DEMO_USER);
          }
        }
        const savedTheme = localStorage.getItem("hava_theme") as
          | "night"
          | "day"
          | null;
        if (savedTheme === "day" || savedTheme === "night") {
          setThemeMode(savedTheme);
        }
      } catch {
        // ignore
      }
    });
  }, [supabaseConnected]);

  useEffect(() => {
    document.documentElement.dataset.theme = themeMode;
    try {
      localStorage.setItem("hava_theme", themeMode);
    } catch {
      // ignore
    }
  }, [themeMode]);

  const loginAsDemo = (targetRole: "user" | "admin") => {
    if (supabaseConnected) return;
    const safeRole = targetRole === "admin" ? "user" : targetRole;
    setRole(safeRole);
    setCurrentUser(DEMO_USER);
    try {
      localStorage.setItem("hava_demo_role", safeRole);
    } catch {
      // ignore
    }
  };

  const loginWithForm = async (
    email: string,
    password: string,
    mode: "login" | "signup" = "login",
    fullName?: string,
    username?: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (supabase) {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName, username },
          },
        });
        if (error) return { ok: false, error: error.message };
        if (data.user) {
          setRole("user");
          setCurrentUser({
            id: data.user.id,
            username: username || email.split("@")[0],
            fullName: fullName || email.split("@")[0],
            avatarUrl: (fullName?.[0] || "H").toUpperCase(),
            bio: DEMO_USER.bio,
            homeCity: "Toshkent",
            travelNote: "",
            role: "user",
            followersCount: 0,
          });
        }
        return { ok: true };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) return { ok: false, error: error.message };
      if (data.user) {
        const [{ data: profile }, { data: adminRow }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", data.user.id).maybeSingle(),
          supabase
            .from("admin_roles")
            .select("role")
            .eq("user_id", data.user.id)
            .maybeSingle(),
        ]);
        const isAdm = Boolean(adminRow);
        setRole(isAdm ? "admin" : "user");
        setCurrentUser({
          id: data.user.id,
          username: profile?.username || email.split("@")[0],
          fullName: profile?.full_name || email.split("@")[0],
          avatarUrl: profile?.avatar_url || "S",
          bio: DEMO_USER.bio,
          homeCity: profile?.home_city || "Toshkent",
          travelNote: profile?.travel_note || "",
          role: isAdm ? "admin" : "user",
          followersCount: profile?.followers_count ?? 0,
        });
      }
      return { ok: true };
    }

    // Demo fallback when Supabase keys are not yet added
    const cleanName = fullName?.trim() || email.split("@")[0] || "Sayohatchi";
    const cleanHandle =
      username?.trim().replace(/^@/, "") ||
      email.split("@")[0].toLowerCase().replace(/[^a-z0-9_]/g, "_");
    const initials = cleanName
      .split(" ")
      .map((s) => s[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

    setRole("user");
    setCurrentUser({
      id: `user-${Date.now()}`,
      username: cleanHandle,
      fullName: cleanName,
      avatarUrl: initials || "UZ",
      bio: DEMO_USER.bio,
      homeCity: "Toshkent",
      travelNote: DEMO_USER.travelNote,
      role: "user",
      followersCount: 1,
    });
    try {
      localStorage.setItem("hava_demo_role", "user");
    } catch {
      // ignore
    }
    return { ok: true };
  };

  const loginWithGoogle = async () => {
    if (supabase) {
      await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=/me`,
        },
      });
      return;
    }
    loginAsDemo("user");
  };

  const resetPassword = async (
    email: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim();
    if (!cleanEmail) return { ok: false, error: "Email kiriting" };
    if (!supabase) return { ok: true };
    const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
      redirectTo: `${window.location.origin}/auth/callback?next=/me`,
    });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  };

  const logout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setRole("guest");
    setCurrentUser(null);
    try {
      localStorage.removeItem("hava_demo_role");
    } catch {
      // ignore
    }
  };

  const updateProfile = async (
    fullName: string,
    bioUz: string,
    homeCity: string,
    travelNote: string,
    accountType?: "traveler" | "organizer"
  ) => {
    if (!currentUser) return;
    const modName = moderateText(fullName, { maxLength: 60 });
    const modBio = moderateText(bioUz, { maxLength: 240 });
    const modNote = moderateText(travelNote, { maxLength: 140 });
    const modCity = moderateText(homeCity, { maxLength: 40 });
    if (!modName.ok || !modBio.ok || !modNote.ok || !modCity.ok) {
      triggerSafetyAlert(
        modBio.messageUz ||
          modNote.messageUz ||
          modName.messageUz ||
          "Taqiqlangan matn"
      );
      return;
    }
    const cleanName = modName.sanitized || currentUser.fullName;
    const cleanBio = modBio.sanitized;
    const cleanCity = modCity.sanitized || "Toshkent";
    const cleanNote = modNote.sanitized;
    const nextType = accountType ?? currentUser.accountType ?? "traveler";

    setCurrentUser({
      ...currentUser,
      fullName: cleanName,
      homeCity: cleanCity,
      travelNote: cleanNote,
      accountType: nextType,
      bio: { ...currentUser.bio, uz: cleanBio, ru: cleanBio, en: cleanBio },
    });

    try {
      localStorage.setItem(`sayr_acc_type_${currentUser.id}`, nextType);
    } catch {
      // ignore
    }

    if (supabase) {
      const baseUpdate = {
        full_name: cleanName,
        bio: cleanBio,
        home_city: cleanCity,
        travel_note: cleanNote,
      };
      const [{ error: profErr }] = await Promise.all([
        supabase
          .from("profiles")
          .update({ ...baseUpdate, account_type: nextType })
          .eq("id", currentUser.id),
        supabase.auth.updateUser({ data: { account_type: nextType } }),
      ]);
      if (profErr) {
        await supabase
          .from("profiles")
          .update(baseUpdate)
          .eq("id", currentUser.id);
      }
    }
  };

  const toggleFollowUser = (targetUsername: string) => {
    if (role === "guest" || !currentUser) return false;
    const clean = targetUsername.trim().replace(/^@/, "");
    if (!clean || clean === currentUser.username) return false;

    const isFollowing = followingUsernames.includes(clean);
    const isPending = pendingFollowingUsernames.includes(clean);

    // 1. Unfollow or Cancel pending request
    if (isFollowing || isPending) {
      const nextAccepted = followingUsernames.filter((u) => u !== clean);
      const nextPending = pendingFollowingUsernames.filter((u) => u !== clean);
      setFollowingUsernames(nextAccepted);
      setPendingFollowingUsernames(nextPending);

      try {
        localStorage.setItem(
          `sayr_following_${currentUser.id}`,
          JSON.stringify(nextAccepted)
        );
        localStorage.setItem(
          `sayr_pending_following_${currentUser.id}`,
          JSON.stringify(nextPending)
        );
      } catch {
        // ignore
      }

      if (supabase) {
        void Promise.resolve(
          supabase
            .from("follows")
            .delete()
            .eq("follower_id", currentUser.id)
            .eq("following_username", clean)
        ).catch(() => undefined);
      }
      return true;
    }

    // 2. Tour Organizers auto-accept; Travel Friends receive live Follow Request
    const targetFriend = friends.find(
      (f) => f.username.toLowerCase() === clean.toLowerCase()
    );
    const isOrganizerAccount = targetFriend?.roleTag === "organizer";

    if (isOrganizerAccount) {
      const nextAccepted = [...followingUsernames, clean];
      setFollowingUsernames(nextAccepted);
      try {
        localStorage.setItem(
          `sayr_following_${currentUser.id}`,
          JSON.stringify(nextAccepted)
        );
      } catch {
        // ignore
      }
      emitSocialNotification(
        "follow",
        clean,
        "sizga obuna bo‘ldi",
        `/chat?to=${encodeURIComponent(currentUser.username)}`
      );
      if (supabase) {
        void Promise.resolve(
          supabase.from("follows").upsert({
            follower_id: currentUser.id,
            following_username: clean,
            status: "accepted",
          })
        ).catch(() => undefined);
      }
      return true;
    }

    // Send real-time Follow Request (pending until friend clicks Qabul qilish)
    const nextPending = [...pendingFollowingUsernames, clean];
    setPendingFollowingUsernames(nextPending);
    try {
      localStorage.setItem(
        `sayr_pending_following_${currentUser.id}`,
        JSON.stringify(nextPending)
      );
    } catch {
      // ignore
    }

    const myAvatar = currentUser.avatarUrl.startsWith("http")
      ? currentUser.fullName.slice(0, 2).toUpperCase()
      : currentUser.avatarUrl.slice(0, 2).toUpperCase();

    if (liveChatChannelRef.current) {
      void liveChatChannelRef.current.send({
        type: "broadcast",
        event: "follow_request",
        payload: {
          username: currentUser.username,
          fullName: currentUser.fullName,
          avatar: myAvatar,
          city: currentUser.homeCity,
          targetUsername: clean,
        },
      });
    }

    if (supabase) {
      void Promise.resolve(
        supabase.from("follows").upsert({
          follower_id: currentUser.id,
          following_username: clean,
          status: "pending",
        })
      ).catch(() => undefined);
    }
    return true;
  };

  const acceptFollowRequest = useCallback(
    (requesterUsername: string) => {
      if (!currentUser) return;
      const clean = requesterUsername.trim().replace(/^@/, "");
      setIncomingFollowRequests((prev) =>
        prev.filter((r) => r.username !== clean)
      );
      setFollowerUsernames((prev) => Array.from(new Set([...prev, clean])));
      setNotifications((prev) =>
        prev.map((n) =>
          n.actorUsername === clean && n.type === "follow_request"
            ? {
                ...n,
                type: "follow",
                text: "obunangizga qo‘shildi (qabul qilindi ✓)",
                read: true,
              }
            : n
        )
      );

      const myAvatar = currentUser.avatarUrl.startsWith("http")
        ? currentUser.fullName.slice(0, 2).toUpperCase()
        : currentUser.avatarUrl.slice(0, 2).toUpperCase();

      if (liveChatChannelRef.current) {
        void liveChatChannelRef.current.send({
          type: "broadcast",
          event: "follow_accepted",
          payload: {
            fromUsername: currentUser.username,
            targetUsername: clean,
            avatar: myAvatar,
          },
        });
      }

      if (supabase) {
        void (async () => {
          const { data: reqProf } = await supabase
            .from("profiles")
            .select("id")
            .eq("username", clean)
            .maybeSingle();
          if (reqProf?.id) {
            await supabase
              .from("follows")
              .update({ status: "accepted" })
              .eq("follower_id", reqProf.id)
              .eq("following_username", currentUser.username);
          }
        })().catch(() => undefined);
      }
    },
    [currentUser, supabase]
  );

  const declineFollowRequest = useCallback(
    (requesterUsername: string) => {
      if (!currentUser) return;
      const clean = requesterUsername.trim().replace(/^@/, "");
      setIncomingFollowRequests((prev) =>
        prev.filter((r) => r.username !== clean)
      );
      setNotifications((prev) =>
        prev.filter(
          (n) => !(n.actorUsername === clean && n.type === "follow_request")
        )
      );
      if (liveChatChannelRef.current) {
        void liveChatChannelRef.current.send({
          type: "broadcast",
          event: "follow_declined",
          payload: {
            fromUsername: currentUser.username,
            targetUsername: clean,
          },
        });
      }
      if (supabase) {
        void (async () => {
          const { data: reqProf } = await supabase
            .from("profiles")
            .select("id")
            .eq("username", clean)
            .maybeSingle();
          if (reqProf?.id) {
            await supabase
              .from("follows")
              .delete()
              .eq("follower_id", reqProf.id)
              .eq("following_username", currentUser.username);
          }
        })().catch(() => undefined);
      }
    },
    [currentUser, supabase]
  );


  const toggleSaveDestination = (destinationId: string) => {
    if (role === "guest") return false;
    const isSaved = savedDestinationIds.includes(destinationId);
    setSavedDestinationIds((prev) =>
      isSaved
        ? prev.filter((id) => id !== destinationId)
        : [...prev, destinationId]
    );
    if (supabase && currentUser) {
      const dest = destinations.find((d) => d.id === destinationId);
      if (dest) {
        if (isSaved) {
          runDb(
            supabase
              .from("saved_destinations")
              .delete()
              .eq("user_id", currentUser.id)
              .eq("destination_slug", dest.slug)
          );
        } else {
          runDb(
            supabase.from("saved_destinations").upsert({
              user_id: currentUser.id,
              destination_slug: dest.slug,
            })
          );
        }
      }
    }
    return true;
  };


  const toggleVisitedDestination = (destinationId: string) => {
    if (role === "guest") return false;
    const isVisited = visitedDestinationIds.includes(destinationId);
    setVisitedDestinationIds((prev) =>
      isVisited
        ? prev.filter((id) => id !== destinationId)
        : [...prev, destinationId]
    );
    if (supabase && currentUser) {
      const dest = destinations.find((d) => d.id === destinationId);
      if (dest) {
        if (isVisited) {
          runDb(
            supabase
              .from("visited_destinations")
              .delete()
              .eq("user_id", currentUser.id)
              .eq("destination_slug", dest.slug)
          );
        } else {
          runDb(
            supabase.from("visited_destinations").upsert({
              user_id: currentUser.id,
              destination_slug: dest.slug,
            })
          );
        }
      }
    }
    return true;
  };


  const toggleLikeReel = (reelId: string) => {
    if (role === "guest") return false;
    const isLiked = likedReelIds.includes(reelId);
    setLikedReelIds((prev) =>
      isLiked ? prev.filter((id) => id !== reelId) : [...prev, reelId]
    );
    setRawReels((prev) =>
      prev.map((r) =>
        r.id === reelId
          ? { ...r, likesCount: r.likesCount + (isLiked ? -1 : 1) }
          : r
      )
    );
    if (!isLiked) {
      const targetReel = rawReels.find((r) => r.id === reelId);
      if (targetReel) {
        emitSocialNotification(
          "like",
          targetReel.authorUsername,
          "Reels videongizga layk bosdi",
          `/reels?start=${reelId}`
        );
      }
    }
    if (supabase && currentUser && isUuid(reelId)) {
      if (isLiked) {
        runDb(
          supabase
            .from("likes")
            .delete()
            .eq("user_id", currentUser.id)
            .eq("target_type", "reel")
            .eq("target_id", reelId)
        );
      } else {
        runDb(
          supabase.from("likes").upsert({
            user_id: currentUser.id,
            target_type: "reel",
            target_id: reelId,
          })
        );
      }
    }
    return true;
  };


  const toggleLikePost = (postId: string) => {
    if (role === "guest") return false;
    const isLiked = likedPostIds.includes(postId);
    setLikedPostIds((prev) =>
      isLiked ? prev.filter((id) => id !== postId) : [...prev, postId]
    );
    setRawPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, likesCount: p.likesCount + (isLiked ? -1 : 1) }
          : p
      )
    );
    if (!isLiked) {
      const targetPost = rawPosts.find((p) => p.id === postId);
      if (targetPost) {
        emitSocialNotification(
          "like",
          targetPost.authorUsername,
          "postingizga layk bosdi",
          "/"
        );
      }
    }
    if (supabase && currentUser && isUuid(postId)) {
      if (isLiked) {
        runDb(
          supabase
            .from("likes")
            .delete()
            .eq("user_id", currentUser.id)
            .eq("target_type", "post")
            .eq("target_id", postId)
        );
      } else {
        runDb(
          supabase.from("likes").upsert({
            user_id: currentUser.id,
            target_type: "post",
            target_id: postId,
          })
        );
      }
    }
    return true;
  };


  const addComment = (
    targetType: CommentItem["targetType"],
    targetId: string,
    body: string,
    rating?: number
  ) => {
    if (role === "guest" || !currentUser || !body.trim()) return false;
    if (!checkActionCooldown(`comment-${currentUser.id}`, 1800)) {
      triggerSafetyAlert("Iltimos, izohlar orasida biroz kuting.");
      return false;
    }
    const mod = moderateText(body, { maxLength: 500 });
    if (!mod.ok || !mod.sanitized) {
      triggerSafetyAlert(mod.messageUz || "Izoh qoidalarga mos emas.");
      return false;
    }
    const safeRating =
      typeof rating === "number" && rating >= 1 && rating <= 5
        ? Math.round(rating)
        : undefined;
    const cleanBody = mod.sanitized;
    const newComment: CommentItem = {
      id: `c-${Date.now()}`,
      targetType,
      targetId,
      authorName: currentUser.fullName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      body: cleanBody,
      rating: safeRating,
      createdAt: "Hozirgina",
    };
    setComments((prev) => [newComment, ...prev]);
    if (targetType === "reel") {
      const targetReel = rawReels.find((r) => r.id === targetId);
      if (targetReel) {
        emitSocialNotification(
          "comment",
          targetReel.authorUsername,
          `Reelsga izoh yozdi: "${cleanBody.slice(0, 40)}"`,
          `/reels?start=${targetId}`
        );
      }
      setRawReels((prev) =>
        prev.map((r) =>
          r.id === targetId ? { ...r, commentsCount: r.commentsCount + 1 } : r
        )
      );
    } else if (targetType === "post") {
      const targetPost = rawPosts.find((p) => p.id === targetId);
      if (targetPost) {
        emitSocialNotification(
          "comment",
          targetPost.authorUsername,
          `postingizga izoh yozdi: "${cleanBody.slice(0, 40)}"`,
          "/"
        );
      }
      setRawPosts((prev) =>
        prev.map((p) =>
          p.id === targetId
            ? { ...p, commentsCount: (p.commentsCount ?? 0) + 1 }
            : p
        )
      );
    }
    if (supabase) {
      void (async () => {
        const payload: Record<string, unknown> = {
          author_id: currentUser.id,
          target_type: targetType,
          target_id: targetId,
          body: cleanBody,
        };
        if (safeRating) payload.rating = safeRating;
        const { error } = await supabase.from("comments").insert(payload);
        if (error && safeRating) {
          // Fallback if 006 rating column hasn't been applied yet
          await supabase.from("comments").insert({
            author_id: currentUser.id,
            target_type: targetType,
            target_id: targetId,
            body: cleanBody,
          });
        }
      })();
    }
    return true;
  };


  const sendChatMessage = (
    roomId: string,
    body: string,
    placeSlug?: string
  ) => {
    if (role === "guest" || !currentUser || !body.trim()) return false;
    if (!checkActionCooldown(`chat-${currentUser.id}`, 1200)) {
      triggerSafetyAlert("Xabarlar orasida biroz tanaffus qiling.");
      return false;
    }
    const mod = moderateText(body, { maxLength: 500 });
    if (!mod.ok || !mod.sanitized) {
      triggerSafetyAlert(mod.messageUz || "Xabar qoidalarga mos emas.");
      return false;
    }
    const cleanBody = mod.sanitized;
    const now = new Date();
    const timeStr = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;
    const msg: ChatMessage = {
      id: `m-${Date.now()}`,
      roomId,
      authorName: currentUser.fullName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      body: cleanBody,
      placeSlug: placeSlug || undefined,
      createdAt: timeStr,
    };
    setChatMessages((prev) => [...prev, msg]);
    if (liveChatChannelRef.current) {
      void liveChatChannelRef.current.send({
        type: "broadcast",
        event: "new_message",
        payload: msg,
      });
    }
    if (supabase) {
      runDb(
        supabase.from("chat_messages").insert({
          room_id: roomId,
          author_id: currentUser.id,
          body: cleanBody,
          place_slug: placeSlug || null,
        })
      );
      if (roomId.startsWith("dm:")) {
        const parts = roomId.split(":");
        const myKey = currentUser.username.toLowerCase();
        const partner = parts.slice(1).find((p) => p.toLowerCase() !== myKey);
        if (partner) {
          emitSocialNotification(
            "invite",
            partner,
            `sizga yozdi: "${cleanBody.slice(0, 46)}"`,
            `/chat?to=${encodeURIComponent(currentUser.username)}`
          );
        }
      }
    }
    return true;
  };


  const inviteFriendToChat = (
    friendUsername: string,
    contextLabel?: string,
    placeSlug?: string
  ) => {
    if (role === "guest" || !currentUser) return false;
    const cleanTarget = friendUsername.trim().replace(/^@/, "").toLowerCase();
    const myUname = currentUser.username.toLowerCase();
    if (!cleanTarget || cleanTarget === myUname) return false;
    const roomId = `dm:${[myUname, cleanTarget].sort().join(":")}`;
    const inviteText = contextLabel
      ? `Salom! Sizni SAYR da "${contextLabel}" bo‘yicha suhbatga taklif qilaman ❄️`
      : `Salom! Keling, SAYR da sayohat va manzillar haqida suhbatlashamiz ❄️`;
    return sendChatMessage(roomId, inviteText, placeSlug);
  };

  const createCollection = (title: string) => {
    const clean = sanitizePlainText(title, 60);
    if (!clean) return;
    const tempId = `col-${Date.now()}`;
    setCollections((prev) => [
      { id: tempId, title: clean, destinationIds: [] },
      ...prev,
    ]);
    if (supabase && currentUser) {
      void (async () => {
        const { data } = await supabase
          .from("collections")
          .insert({
            user_id: currentUser.id,
            title: clean,
            destination_slugs: [],
          })
          .select("id")
          .single();
        if (data?.id) {
          setCollections((prev) =>
            prev.map((c) => (c.id === tempId ? { ...c, id: String(data.id) } : c))
          );
        }
      })().catch(() => undefined);
    }
  };

  const deleteCollection = (collectionId: string) => {
    setCollections((prev) => prev.filter((c) => c.id !== collectionId));
    if (supabase && currentUser && isUuid(collectionId)) {
      runDb(
        supabase
          .from("collections")
          .delete()
          .eq("id", collectionId)
          .eq("user_id", currentUser.id)
      );
    }
  };

  const toggleDestinationInCollection = (
    collectionId: string,
    destinationId: string
  ) => {
    const targetCol = collections.find((c) => c.id === collectionId);
    const exists = targetCol?.destinationIds.includes(destinationId) ?? false;
    const nextIds = targetCol
      ? exists
        ? targetCol.destinationIds.filter((id) => id !== destinationId)
        : [...targetCol.destinationIds, destinationId]
      : [];

    setCollections((prev) =>
      prev.map((col) =>
        col.id === collectionId ? { ...col, destinationIds: nextIds } : col
      )
    );

    if (supabase && currentUser && targetCol && isUuid(collectionId)) {
      const slugs = destinations
        .filter((d) => nextIds.includes(d.id))
        .map((d) => d.slug);
      runDb(
        supabase
          .from("collections")
          .update({ destination_slugs: slugs })
          .eq("id", collectionId)
          .eq("user_id", currentUser.id)
      );
    }
  };

  const updateAvatar = async (avatarUrl: string) => {
    if (!currentUser || !avatarUrl.trim()) return;
    setCurrentUser((prev) =>
      prev ? { ...prev, avatarUrl: avatarUrl.trim() } : prev
    );
    if (supabase) {
      await Promise.all([
        supabase
          .from("profiles")
          .update({ avatar_url: avatarUrl.trim() })
          .eq("id", currentUser.id),
        supabase.auth.updateUser({ data: { avatar_url: avatarUrl.trim() } }),
      ]);
    }
  };

  const deleteUserPost = async (postId: string) => {
    if (!currentUser) return;
    setRawPosts((prev) => prev.filter((p) => p.id !== postId));
    if (supabase && isUuid(postId)) {
      await supabase
        .from("posts")
        .delete()
        .eq("id", postId)
        .eq("author_id", currentUser.id);
    }
  };

  const deleteUserReel = async (reelId: string) => {
    if (!currentUser) return;
    setRawReels((prev) => prev.filter((r) => r.id !== reelId));
    if (supabase && isUuid(reelId)) {
      await supabase
        .from("reels")
        .delete()
        .eq("id", reelId)
        .eq("author_id", currentUser.id);
    }
  };

  const addRecentSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) =>
      [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(
        0,
        6
      )
    );
  };

  const addUserPost = async (
    destinationSlug: string,
    imageUrl: string,
    caption: string,
    location?: PostLocationData,
    galleryUrls?: string[]
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!currentUser) return { ok: false, error: "Avval tizimga kiring." };
    const mod = moderateText(caption, { maxLength: 600 });
    if (!mod.ok || !mod.sanitized) {
      const msg = mod.messageUz || "Matn qoidalarga mos emas.";
      triggerSafetyAlert(msg);
      return { ok: false, error: msg };
    }

    let validatedLoc: PostLocationData | undefined;
    if (location) {
      const localCheck = PostLocationIntegration.buildPayload(location);
      if (!localCheck.ok) {
        triggerSafetyAlert(localCheck.error);
        return { ok: false, error: localCheck.error };
      }
      validatedLoc = localCheck.data;

      try {
        const res = await fetch("/api/locations/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(validatedLoc),
        });
        const body = (await res.json()) as {
          ok?: boolean;
          data?: PostLocationData;
          error?: string;
        };
        if (!res.ok || !body.ok || !body.data) {
          const msg = body.error || "Joylashuv koordinatalari yaroqsiz.";
          triggerSafetyAlert(msg);
          return { ok: false, error: msg };
        }
        validatedLoc = body.data;
      } catch {
        // Offline / network fallback keeps validated localCheck.data + DB CHECK constraint protection
      }
    }

    const effectiveSlug = validatedLoc?.destinationSlug || destinationSlug;
    const cleanCaption = mod.sanitized;
    const tempId = `post-${Date.now()}`;
    const newPost: PostItem = {
      id: tempId,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      destinationSlug: effectiveSlug,
      latitude: validatedLoc?.latitude,
      longitude: validatedLoc?.longitude,
      placeName: validatedLoc?.placeName,
      address: validatedLoc?.address,
      locationSource: validatedLoc?.locationSource,
      locationVerified: validatedLoc?.locationVerified,
      imageUrl,
      galleryUrls,
      caption: { uz: cleanCaption, ru: cleanCaption, en: cleanCaption },
      likesCount: 0,
      commentsCount: 0,
      createdAt: "Hozirgina",
      createdAtMs: Date.now(),
    };
    setRawPosts((prev) => [newPost, ...prev]);

    if (supabase) {
      if (imageUrl.startsWith("blob:")) {
        setRawPosts((prev) => prev.filter((p) => p.id !== tempId));
        return {
          ok: false,
          error: "Rasm Supabase Storage'ga yuklanmadi. Qayta urinib ko‘ring.",
        };
      }
      const profileOk = await ensureSupabaseProfile({
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
        avatarUrl: currentUser.avatarUrl,
        homeCity: currentUser.homeCity,
      });
      if (!profileOk) {
        setRawPosts((prev) => prev.filter((p) => p.id !== tempId));
        return {
          ok: false,
          error: "Profil bazada yaratilmadi. Qayta login qilib ko‘ring.",
        };
      }

      const insertPayload: Record<string, unknown> = {
        author_id: currentUser.id,
        destination_slug: effectiveSlug,
        image_url: imageUrl,
        ...(galleryUrls?.length ? { gallery_urls: galleryUrls } : {}),
        caption: cleanCaption,
      };
      if (validatedLoc) {
        insertPayload.latitude = validatedLoc.latitude;
        insertPayload.longitude = validatedLoc.longitude;
        insertPayload.place_name = validatedLoc.placeName;
        insertPayload.address = validatedLoc.address ?? null;
        insertPayload.location_source = validatedLoc.locationSource;
        insertPayload.location_verified = validatedLoc.locationVerified;
      }

      let { data, error } = await supabase
        .from("posts")
        .insert(insertPayload)
        .select("id")
        .single();

      if (error?.code === "PGRST204" && validatedLoc && !galleryUrls?.length) {
        // Fallback if 011_post_locations.sql hasn't been applied on DB yet
        ({ data, error } = await supabase
          .from("posts")
          .insert({
            author_id: currentUser.id,
            destination_slug: effectiveSlug,
            image_url: imageUrl,
            caption: cleanCaption,
          })
          .select("id")
          .single());
      }

      if (error || !data?.id) {
        setRawPosts((prev) => prev.filter((p) => p.id !== tempId));
        const errMsg =
          error?.message || "Postni bazaga saqlab bo‘lmadi.";
        triggerSafetyAlert(errMsg);
        return { ok: false, error: errMsg };
      }
      const savedPost: PostItem = { ...newPost, id: String(data.id) };
      setRawPosts((prev) =>
        prev.map((p) => (p.id === tempId ? savedPost : p))
      );
      if (feedChannelRef.current) {
        void feedChannelRef.current.send({
          type: "broadcast",
          event: "new_post",
          payload: savedPost,
        });
      }
    }
    return { ok: true };
  };

  const addUserReel = async (
    destinationSlug: string,
    mediaUrl: string,
    caption: string,
    isVideo: boolean
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!currentUser) return { ok: false, error: "Avval tizimga kiring." };
    const mod = moderateText(caption, { maxLength: 600 });
    if (!mod.ok || !mod.sanitized) {
      const msg = mod.messageUz || "Matn qoidalarga mos emas.";
      triggerSafetyAlert(msg);
      return { ok: false, error: msg };
    }
    const cleanCaption = mod.sanitized;
    const dest =
      destinations.find((d) => d.slug === destinationSlug) ?? destinations[0];
    const thumb = isVideo ? dest.coverImage : mediaUrl;
    const tempId = `reel-${Date.now()}`;
    const newReel: ReelItem = {
      id: tempId,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      destinationSlug: dest.slug,
      destinationName: dest.name,
      regionName: dest.region,
      thumbnailUrl: thumb,
      videoUrl: isVideo ? mediaUrl : undefined,
      caption: { uz: cleanCaption, ru: cleanCaption, en: cleanCaption },
      likesCount: 0,
      commentsCount: 0,
      createdAt: "Hozirgina",
      createdAtMs: Date.now(),
      accentGradient: "from-sky-900/40 via-slate-950/20 to-amber-950/60",
    };
    setRawReels((prev) => [newReel, ...prev]);

    if (supabase) {
      if (mediaUrl.startsWith("blob:")) {
        setRawReels((prev) => prev.filter((r) => r.id !== tempId));
        return {
          ok: false,
          error: "Video Supabase Storage'ga yuklanmadi. Qayta urinib ko‘ring.",
        };
      }
      const profileOk = await ensureSupabaseProfile({
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
        avatarUrl: currentUser.avatarUrl,
        homeCity: currentUser.homeCity,
      });
      if (!profileOk) {
        setRawReels((prev) => prev.filter((r) => r.id !== tempId));
        return {
          ok: false,
          error: "Profil bazada yaratilmadi. Qayta login qilib ko‘ring.",
        };
      }
      const { data, error } = await supabase
        .from("reels")
        .insert({
          author_id: currentUser.id,
          destination_slug: dest.slug,
          video_url: isVideo ? mediaUrl : "",
          thumbnail_url: thumb,
          caption: cleanCaption,
        })
        .select("id")
        .single();
      if (error || !data?.id) {
        setRawReels((prev) => prev.filter((r) => r.id !== tempId));
        const errMsg =
          error?.message || "Videoni bazaga saqlab bo‘lmadi.";
        triggerSafetyAlert(errMsg);
        return { ok: false, error: errMsg };
      }
      const savedReel: ReelItem = { ...newReel, id: String(data.id) };
      setRawReels((prev) =>
        prev.map((r) => (r.id === tempId ? savedReel : r))
      );
      if (feedChannelRef.current) {
        void feedChannelRef.current.send({
          type: "broadcast",
          event: "new_reel",
          payload: savedReel,
        });
      }
    }
    return { ok: true };
  };

  const addTour = async (tourInput: {
    destinationSlug: string;
    title: string;
    description: string;
    priceUzs: number;
    departureDate: string;
    organizerPhone: string;
    includes: string;
    seatsTotal: number;
    isPromoted: boolean;
    coverImage?: string;
  }) => {
    if (!currentUser) return;
    const modTitle = moderateText(tourInput.title, { maxLength: 140 });
    const modDesc = moderateText(tourInput.description, { maxLength: 900 });
    const modInc = moderateText(tourInput.includes, { maxLength: 200 });
    if (!modTitle.ok || !modDesc.ok || !modInc.ok) {
      triggerSafetyAlert(
        modTitle.messageUz ||
          modDesc.messageUz ||
          modInc.messageUz ||
          "Tur matni qoidalarga mos emas."
      );
      return;
    }
    const cleanTitle = modTitle.sanitized;
    const cleanDesc = modDesc.sanitized;
    const cleanInc = modInc.sanitized;
    const cleanPhone = sanitizePlainText(tourInput.organizerPhone, 30);
    const cleanDate = sanitizePlainText(tourInput.departureDate, 60);
    const dest =
      destinations.find((d) => d.slug === tourInput.destinationSlug) ??
      destinations[0];
    const cover = tourInput.coverImage || dest.coverImage;
    const tempId = `tour-${Date.now()}`;
    const newTour: TourItem = {
      id: tempId,
      organizerId: currentUser.id,
      organizerName: currentUser.fullName,
      organizerUsername: currentUser.username,
      organizerPhone: cleanPhone,
      destinationSlug: dest.slug,
      title: { uz: cleanTitle, ru: cleanTitle, en: cleanTitle },
      description: {
        uz: cleanDesc,
        ru: cleanDesc,
        en: cleanDesc,
      },
      priceUzs: tourInput.priceUzs,
      departureCity: currentUser.homeCity || "Toshkent",
      departureDate: cleanDate,
      durationLabel: { uz: "1 kun", ru: "1 день", en: "1 day" },
      seatsTotal: tourInput.seatsTotal,
      seatsLeft: tourInput.seatsTotal,
      includes: {
        uz: cleanInc,
        ru: cleanInc,
        en: cleanInc,
      },
      coverImage: cover,
      isPromoted: tourInput.isPromoted,
      promotedLabel: tourInput.isPromoted ? "Reklama • TOP" : undefined,
      createdAtMs: Date.now(),
    };
    setRawTours((prev) => [newTour, ...prev]);

    if (supabase) {
      await ensureSupabaseProfile({
        id: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
        avatarUrl: currentUser.avatarUrl,
        homeCity: currentUser.homeCity,
      });
      const { data } = await supabase
        .from("tours")
        .insert({
          organizer_id: currentUser.id,
          destination_slug: dest.slug,
          title: cleanTitle,
          description: cleanDesc,
          price_uzs: tourInput.priceUzs,
          departure_city: currentUser.homeCity || "Toshkent",
          departure_date: cleanDate,
          seats_total: tourInput.seatsTotal,
          seats_left: tourInput.seatsTotal,
          includes: cleanInc,
          organizer_phone: cleanPhone,
          cover_image: cover,
          is_promoted: tourInput.isPromoted,
        })
        .select("id")
        .single();
      if (data?.id) {
        setRawTours((prev) =>
          prev.map((t) => (t.id === tempId ? { ...t, id: String(data.id) } : t))
        );
      }
    }
  };

  const bookTour = (tourId: string, phone?: string, seats = 1) => {
    if (role === "guest" || !currentUser) return false;
    if (bookedTourIds.includes(tourId)) return true;
    const safeSeats = Math.max(1, Math.min(10, Math.round(seats)));
    const safePhone = sanitizePlainText(phone || currentUser.username, 30);
    const targetTour = rawTours.find((t) => t.id === tourId);
    if (targetTour && targetTour.seatsLeft < safeSeats) {
      triggerSafetyAlert("Ushbu turda bo‘sh joy qolmagan.");
      return false;
    }

    setBookedTourIds((prev) => [...prev, tourId]);
    setRawTours((prev) =>
      prev.map((t) =>
        t.id === tourId
          ? { ...t, seatsLeft: Math.max(0, t.seatsLeft - safeSeats) }
          : t
      )
    );
    setTourBookings((prev) => [
      {
        id: `bk-${Date.now()}`,
        tourId,
        userId: currentUser.id,
        username: currentUser.username,
        fullName: currentUser.fullName,
        phone: safePhone,
        seats: safeSeats,
        note: "",
        createdAt: "Hozirgina",
      },
      ...prev,
    ]);

    if (targetTour) {
      emitSocialNotification(
        "booking",
        targetTour.organizerUsername,
        `turingizdan ${safeSeats} ta joy band qildi ✓`,
        "/dashboard"
      );
    }

    if (supabase && isUuid(tourId)) {
      runDb(
        supabase.from("tour_bookings").insert({
          tour_id: tourId,
          user_id: currentUser.id,
          seats: safeSeats,
          phone: safePhone,
        })
      );
    }
    return true;
  };

  const cancelBooking = async (tourId: string) => {
    if (!currentUser) return;
    const existing = tourBookings.find(
      (b) => b.tourId === tourId && b.userId === currentUser.id
    );
    const restoreSeats = existing?.seats ?? 1;
    setBookedTourIds((prev) => prev.filter((id) => id !== tourId));
    setTourBookings((prev) =>
      prev.filter((b) => !(b.tourId === tourId && b.userId === currentUser.id))
    );
    setRawTours((prev) =>
      prev.map((t) =>
        t.id === tourId
          ? { ...t, seatsLeft: Math.min(t.seatsTotal, t.seatsLeft + restoreSeats) }
          : t
      )
    );
    if (supabase && isUuid(tourId)) {
      await supabase
        .from("tour_bookings")
        .delete()
        .eq("tour_id", tourId)
        .eq("user_id", currentUser.id);
    }
  };

  const toggleTourStatus = async (tourId: string) => {
    if (!currentUser) return;
    const target = rawTours.find((t) => t.id === tourId);
    if (!target) return;
    const nextStatus: "active" | "closed" =
      target.status === "closed" ? "active" : "closed";
    setRawTours((prev) =>
      prev.map((t) => (t.id === tourId ? { ...t, status: nextStatus } : t))
    );
    if (supabase && isUuid(tourId)) {
      await supabase
        .from("tours")
        .update({ status: nextStatus })
        .eq("id", tourId)
        .eq("organizer_id", currentUser.id);
    }
  };

  const deleteTour = async (tourId: string) => {
    if (!currentUser) return;
    setRawTours((prev) => prev.filter((t) => t.id !== tourId));
    if (supabase && isUuid(tourId)) {
      await supabase
        .from("tours")
        .delete()
        .eq("id", tourId)
        .eq("organizer_id", currentUser.id);
    }
  };


  const togglePromoteTour = (tourId: string) => {
    if (role !== "admin") return;
    const current = rawTours.find((t) => t.id === tourId);
    const nextPromoted = current ? !current.isPromoted : true;
    setRawTours((prev) =>
      prev.map((t) =>
        t.id === tourId
          ? {
              ...t,
              isPromoted: nextPromoted,
              promotedLabel: nextPromoted ? "Reklama • TOP" : undefined,
            }
          : t
      )
    );
    if (supabase && isUuid(tourId)) {
      runDb(
        supabase
          .from("tours")
          .update({
            is_promoted: nextPromoted,
            promoted_label: nextPromoted ? "Reklama • TOP" : "Reklama",
          })
          .eq("id", tourId)
      );
    }
  };

  const submitReport = (
    targetType: ReportItem["targetType"],
    targetId: string,
    preview: string,
    reason: string
  ) => {
    const newReport: ReportItem = {
      id: `rep-${Date.now()}`,
      targetType,
      targetId,
      targetPreview: preview,
      reporterUsername: currentUser?.username || "guest",
      reason,
      status: "pending",
      createdAt: "Hozirgina",
    };
    setReports((prev) => [newReport, ...prev]);
    if (supabase && currentUser) {
      runDb(
        supabase.from("reports").insert({
          reporter_id: currentUser.id,
          target_type: targetType,
          target_id: targetId,
          target_preview: preview,
          reason,
        })
      );
    }
  };

  const setDailyPickId = (destinationId: string) => {
    setDailyPickIdState(destinationId);
    if (supabase && role === "admin") {
      const dest = destinations.find((d) => d.id === destinationId);
      if (dest) {
        runDb(
          supabase.from("app_settings").upsert({
            key: "daily_pick_slug",
            value: dest.slug,
          })
        );
      }
    }
  };

  const addDestination = async (
    dest: Omit<Destination, "id" | "viewsCount" | "rating" | "reviewsCount">
  ): Promise<{ ok: boolean; error?: string }> => {
    if (role !== "admin") {
      return { ok: false, error: "Faqat admin manzil qo‘sha oladi." };
    }
    const tempId = `dest-${Date.now()}`;
    const optimistic: Destination = {
      ...dest,
      id: tempId,
      viewsCount: 0,
      reviewsCount: 0,
      rating: null,
    };
    setDestinations((prev) => [optimistic, ...prev]);

    if (supabase) {
      const { data, error } = await supabase
        .from("destinations")
        .insert({
          slug: dest.slug,
          name: dest.name,
          city: dest.city,
          region: dest.region,
          country: dest.country,
          region_key: dest.regionKey,
          category: dest.category,
          is_international: Boolean(dest.isInternational),
          description: dest.description,
          address: dest.address,
          directions: dest.directions,
          best_season: dest.bestSeason,
          travel_tips: dest.travelTips,
          opening_hours: dest.openingHours ?? null,
          verified_price: dest.verifiedPrice ?? null,
          price_tier: dest.priceTier,
          contact: dest.contact ?? null,
          tags: dest.tags,
          lat: dest.coordinates.lat,
          lng: dest.coordinates.lng,
          altitude_meters: dest.altitudeMeters,
          winter_temp_c: dest.winterTempC ?? null,
          cover_image: dest.coverImage,
          gallery: dest.gallery,
          video_url: dest.videoUrl ?? null,
          rating: null,
          last_updated: dest.lastUpdated,
          is_trending: Boolean(dest.isTrending),
          is_winter_pick: Boolean(dest.isWinterPick),
          is_tashkent_top: Boolean(dest.isTashkentTop),
        })
        .select("*")
        .single();

      if (error || !data) {
        setDestinations((prev) => prev.filter((d) => d.id !== tempId));
        const errMsg = error?.message || "Manzilni bazaga saqlab bo‘lmadi.";
        triggerSafetyAlert(errMsg);
        return { ok: false, error: errMsg };
      }

      const saved = mapDbDestination(data as Record<string, unknown>);
      setDestinations((prev) =>
        prev.map((d) => (d.id === tempId ? saved : d))
      );
    }

    return { ok: true };
  };

  const deleteDestination = (id: string) => {
    if (role !== "admin") return;
    const target = destinations.find((d) => d.id === id);
    setDestinations((prev) => prev.filter((d) => d.id !== id));
    if (supabase && target) {
      runDb(supabase.from("destinations").delete().eq("slug", target.slug));
    }
  };

  const resolveReport = (id: string, status: "resolved" | "dismissed") => {
    if (role !== "admin") return;
    const targetReport = reports.find((r) => r.id === id);
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
    if (status === "resolved" && targetReport) {
      if (targetReport.targetType === "post") {
        setRawPosts((prev) => prev.filter((p) => p.id !== targetReport.targetId));
        if (supabase && isUuid(targetReport.targetId)) {
          runDb(
            supabase
              .from("posts")
              .update({ status: "hidden" })
              .eq("id", targetReport.targetId)
          );
        }
      } else if (targetReport.targetType === "reel") {
        setRawReels((prev) => prev.filter((r) => r.id !== targetReport.targetId));
        if (supabase && isUuid(targetReport.targetId)) {
          runDb(
            supabase
              .from("reels")
              .update({ status: "hidden" })
              .eq("id", targetReport.targetId)
          );
        }
      } else if (targetReport.targetType === "tour") {
        setRawTours((prev) => prev.filter((t) => t.id !== targetReport.targetId));
        if (supabase && isUuid(targetReport.targetId)) {
          runDb(
            supabase
              .from("tours")
              .update({ status: "hidden" })
              .eq("id", targetReport.targetId)
          );
        }
      }
    }
    if (supabase && isUuid(id)) {
      runDb(supabase.from("reports").update({ status }).eq("id", id));
    }
  };

  return (
    <AppStateContext.Provider
      value={{
        supabaseConnected,
        catalogStatus,
        authLoading,
        role,
        currentUser,
        destinations,
        dailyPickId,
        reels,
        posts,
        tours,
        bookedTourIds,
        tourBookings,
        comments,
        reports,
        chatRooms,
        chatMessages,
        friends,
        onlineCount,
        followingUsernames,
        pendingFollowingUsernames,
        followerUsernames,
        incomingFollowRequests,
        notifications,
        unreadNotificationsCount,
        markAllNotificationsRead,
        markNotificationRead,
        savedDestinationIds,
        visitedDestinationIds,
        likedReelIds,
        likedPostIds,
        collections,
        recentSearches,
        snowEnabled,
        themeMode,
        musicPlaying,
        musicVolume,
        safetyAlert,
        clearSafetyAlert,
        loginAsDemo,
        loginWithForm,
        loginWithGoogle,
        resetPassword,
        logout,
        updateProfile,
        toggleSaveDestination,
        toggleVisitedDestination,
        toggleLikeReel,
        toggleLikePost,
        toggleFollowUser,
        acceptFollowRequest,
        declineFollowRequest,
        addComment,
        sendChatMessage,
        inviteFriendToChat,
        createCollection,
        deleteCollection,
        toggleDestinationInCollection,
        addRecentSearch,
        updateAvatar,
        addUserPost,
        deleteUserPost,
        addUserReel,
        deleteUserReel,
        addTour,
        bookTour,
        cancelBooking,
        toggleTourStatus,
        deleteTour,
        togglePromoteTour,
        submitReport,
        setDailyPickId,
        addDestination,
        deleteDestination,
        resolveReport,
        setSnowEnabled,
        setThemeMode,
        toggleMusic,
        setMusicVolume,
      }}
    >
      {musicMounted && (
        <iframe
          ref={ytIframeRef}
          title="Dean Martin - Let It Snow"
          src="https://www.youtube.com/embed/Rnil5LyK_B0?enablejsapi=1&autoplay=1&loop=1&playlist=Rnil5LyK_B0&playsinline=1&controls=0&rel=0"
          allow="autoplay; encrypted-media"
          className="pointer-events-none fixed bottom-0 right-0 h-px w-px opacity-0"
        />
      )}
      {children}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error("useAppState must be used within AppStateProvider");
  }
  return ctx;
}

// A shared link can point outside the first page of the catalog.
export function useDestinationLookup(slug: string | null) {
  const { destinations, catalogStatus } = useAppState();
  const cached = destinations.find(d => d.slug === slug);
  const [lookup, setLookup] = useState<{
    slug: string;
    status: "ready" | "error";
    destination?: Destination;
  } | null>(null);
  const fetchSlug = catalogStatus === "ready" && !cached && slug && isSupabaseConfigured() ? slug : null;

  useEffect(() => {
    if (!fetchSlug) return;
    const client = createSupabaseBrowserClient();
    if (!client) return;
    const controller = new AbortController();
    const load = async () => {
      try {
        const result = await client.from("destinations").select("*").eq("slug", fetchSlug)
          .abortSignal(controller.signal).maybeSingle();
        if (controller.signal.aborted) return;
        if (result.error) throw result.error;
        setLookup({ slug: fetchSlug, status: "ready", destination: result.data ? mapDbDestination(result.data) : undefined });
      } catch {
        if (!controller.signal.aborted) setLookup({ slug: fetchSlug, status: "error" });
      }
    };
    void load();
    return () => controller.abort();
  }, [fetchSlug]);

  if (catalogStatus !== "ready") return { status: catalogStatus, destination: undefined };
  if (!fetchSlug) return { status: "ready" as const, destination: cached };
  if (lookup?.slug === fetchSlug) return lookup;
  return { status: "loading" as const, destination: undefined };
}
