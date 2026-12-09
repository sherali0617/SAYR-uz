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
  DEMO_ADMIN,
  DEMO_USER,
  INITIAL_CHAT_MESSAGES,
  INITIAL_CHAT_ROOMS,
  INITIAL_COMMENTS,
  INITIAL_DESTINATIONS,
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
  ChatMessage,
  ChatRoom,
  CommentItem,
  Destination,
  PostItem,
  ReelItem,
  ReportItem,
  TourItem,
  UserProfile,
  UserRole,
} from "@/types/hava";

interface AppStateContextValue {
  supabaseConnected: boolean;
  role: UserRole;
  currentUser: UserProfile | null;
  destinations: Destination[];
  dailyPickId: string;
  reels: ReelItem[];
  posts: PostItem[];
  tours: TourItem[];
  bookedTourIds: string[];
  comments: CommentItem[];
  reports: ReportItem[];
  chatRooms: ChatRoom[];
  chatMessages: ChatMessage[];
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
  logout: () => Promise<void>;
  updateProfile: (
    fullName: string,
    bioUz: string,
    homeCity: string,
    travelNote: string
  ) => Promise<void>;

  // Content & Engagement
  toggleSaveDestination: (destinationId: string) => boolean;
  toggleVisitedDestination: (destinationId: string) => boolean;
  toggleLikeReel: (reelId: string) => boolean;
  toggleLikePost: (postId: string) => boolean;
  addComment: (
    targetType: CommentItem["targetType"],
    targetId: string,
    body: string
  ) => boolean;
  sendChatMessage: (roomId: string, body: string, placeSlug?: string) => boolean;
  createCollection: (title: string) => void;
  toggleDestinationInCollection: (
    collectionId: string,
    destinationId: string
  ) => void;
  addRecentSearch: (q: string) => void;

  // Real Uploads & Tours
  addUserPost: (
    destinationSlug: string,
    imageUrl: string,
    caption: string
  ) => Promise<void>;
  addUserReel: (
    destinationSlug: string,
    mediaUrl: string,
    caption: string,
    isVideo: boolean
  ) => Promise<void>;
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
  bookTour: (tourId: string) => boolean;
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
    dest: Omit<Destination, "id" | "viewsCount" | "rating">
  ) => void;
  deleteDestination: (id: string) => void;
  resolveReport: (id: string, status: "resolved" | "dismissed") => void;

  // Atmosphere
  setSnowEnabled: (val: boolean) => void;
  setThemeMode: (mode: "night" | "day") => void;
  toggleMusic: () => void;
  setMusicVolume: (vol: number) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const supabaseConnected = isSupabaseConfigured();

  const [role, setRole] = useState<UserRole>("guest");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [destinations, setDestinations] =
    useState<Destination[]>(INITIAL_DESTINATIONS);
  const [dailyPickId, setDailyPickId] = useState<string>("dest-tashkent-city");
  const [rawReels, setRawReels] = useState<ReelItem[]>(INITIAL_REELS);
  const [rawPosts, setRawPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [rawTours, setRawTours] = useState<TourItem[]>(INITIAL_TOURS);
  const [bookedTourIds, setBookedTourIds] = useState<string[]>([]);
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
  const [musicVolume, setMusicVolumeState] = useState(0.35);

  // Ranked feeds using Instagram-style HAVA algorithm
  const posts = useMemo(
    () =>
      rankPostsForUser(rawPosts, {
        savedDestinationIds,
        visitedDestinationIds,
        likedPostIds,
        likedReelIds,
        destinations,
      }),
    [
      rawPosts,
      savedDestinationIds,
      visitedDestinationIds,
      likedPostIds,
      likedReelIds,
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
        destinations,
      }),
    [
      rawReels,
      savedDestinationIds,
      visitedDestinationIds,
      likedPostIds,
      likedReelIds,
      destinations,
    ]
  );

  const tours = useMemo(() => rankTours(rawTours), [rawTours]);

  // Sync live Supabase session & public tables when configured
  useEffect(() => {
    if (!supabase) return;

    const loadSupabaseSessionAndData = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const [{ data: profile }, { data: adminRow }] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase
            .from("admin_roles")
            .select("role")
            .eq("user_id", user.id)
            .maybeSingle(),
        ]);

        const isAdm = Boolean(adminRow);
        setRole(isAdm ? "admin" : "user");
        setCurrentUser({
          id: user.id,
          username:
            profile?.username ||
            user.email?.split("@")[0] ||
            "traveler",
          fullName: profile?.full_name || "HAVA Sayohatchi",
          avatarUrl:
            profile?.avatar_url ||
            (profile?.full_name?.[0] || "H").toUpperCase(),
          bio: {
            uz: profile?.bio || DEMO_USER.bio.uz,
            ru: profile?.bio || DEMO_USER.bio.ru,
            en: profile?.bio || DEMO_USER.bio.en,
          },
          homeCity: profile?.home_city || "Toshkent",
          travelNote: profile?.travel_note || "",
          role: isAdm ? "admin" : "user",
          followersCount: profile?.followers_count ?? 0,
        });
      }

      // Fetch real posts, reels, tours if present in Supabase
      const [{ data: dbPosts }, { data: dbReels }, { data: dbTours }] =
        await Promise.all([
          supabase
            .from("posts")
            .select("*, profiles(username, full_name, avatar_url)")
            .order("created_at", { ascending: false })
            .limit(30),
          supabase
            .from("reels")
            .select("*, profiles(username, full_name, avatar_url)")
            .order("created_at", { ascending: false })
            .limit(30),
          supabase
            .from("tours")
            .select("*, profiles(username, full_name)")
            .order("created_at", { ascending: false })
            .limit(30),
        ]);

      if (dbPosts && dbPosts.length > 0) {
        const mapped: PostItem[] = dbPosts.map((p: Record<string, unknown>) => {
          const prof = p.profiles as Record<string, string> | null;
          const cap = String(p.caption || "");
          return {
            id: String(p.id),
            authorId: String(p.author_id),
            authorName: prof?.full_name || "Sayohatchi",
            authorUsername: prof?.username || "hava_user",
            authorAvatar: prof?.avatar_url || "HU",
            destinationSlug: String(p.destination_slug),
            imageUrl: String(p.image_url),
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
            return {
              id: String(r.id),
              authorId: String(r.author_id),
              authorName: prof?.full_name || "Sayohatchi",
              authorUsername: prof?.username || "hava_user",
              authorAvatar: prof?.avatar_url || "HU",
              destinationSlug: dest.slug,
              destinationName: dest.name,
              regionName: dest.region,
              thumbnailUrl: String(r.thumbnail_url || dest.coverImage),
              videoUrl: String(r.video_url || ""),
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
              organizerName: prof?.full_name || "HAVA Tour",
              organizerUsername: prof?.username || "hava_tour",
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
              createdAtMs: new Date(String(tRow.created_at)).getTime(),
            };
          }
        );
        setRawTours([...mappedTours, ...INITIAL_TOURS]);
      }
    };

    loadSupabaseSessionAndData();
  }, [supabase]);

  // Web Audio API Winter Ambient Synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopAmbientAudio = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (masterGainRef.current && audioCtxRef.current) {
      try {
        masterGainRef.current.gain.setTargetAtTime(
          0.0001,
          audioCtxRef.current.currentTime,
          0.35
        );
      } catch {
        // ignore
      }
    }
    setMusicPlaying(false);
  }, []);

  const startAmbientAudio = useCallback(() => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!audioCtxRef.current) audioCtxRef.current = new AudioCtx();
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") ctx.resume();

      if (!masterGainRef.current) {
        const gain = ctx.createGain();
        gain.gain.value = musicVolume * 0.14;
        gain.connect(ctx.destination);
        masterGainRef.current = gain;
      } else {
        masterGainRef.current.gain.setTargetAtTime(
          musicVolume * 0.14,
          ctx.currentTime,
          0.3
        );
      }

      const notes = [261.63, 311.13, 392.0, 466.16, 523.25, 622.25];
      let step = 0;

      const playChime = () => {
        if (!audioCtxRef.current || !masterGainRef.current) return;
        const now = audioCtxRef.current.currentTime;
        const osc = audioCtxRef.current.createOscillator();
        const noteGain = audioCtxRef.current.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length];
        step += Math.random() > 0.4 ? 1 : 2;

        noteGain.gain.setValueAtTime(0.0001, now);
        noteGain.gain.exponentialRampToValueAtTime(0.28, now + 0.6);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);

        osc.connect(noteGain);
        noteGain.connect(masterGainRef.current);
        osc.start(now);
        osc.stop(now + 4.0);
      };

      playChime();
      if (intervalRef.current) clearInterval(intervalRef.current);
      intervalRef.current = setInterval(playChime, 2400);
      setMusicPlaying(true);
    } catch {
      setMusicPlaying(false);
    }
  }, [musicVolume]);

  const toggleMusic = () => {
    if (musicPlaying) stopAmbientAudio();
    else startAmbientAudio();
  };

  const setMusicVolume = (vol: number) => {
    setMusicVolumeState(vol);
    if (masterGainRef.current && audioCtxRef.current && musicPlaying) {
      masterGainRef.current.gain.setTargetAtTime(
        vol * 0.14,
        audioCtxRef.current.currentTime,
        0.1
      );
    }
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    try {
      if (!supabaseConnected) {
        const savedRole = localStorage.getItem(
          "hava_demo_role"
        ) as UserRole | null;
        if (savedRole === "user") {
          setRole("user");
          setCurrentUser(DEMO_USER);
        } else if (savedRole === "admin") {
          setRole("admin");
          setCurrentUser(DEMO_ADMIN);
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
    setRole(targetRole);
    setCurrentUser(targetRole === "admin" ? DEMO_ADMIN : DEMO_USER);
    try {
      localStorage.setItem("hava_demo_role", targetRole);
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
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();
        setRole("user");
        setCurrentUser({
          id: data.user.id,
          username: profile?.username || email.split("@")[0],
          fullName: profile?.full_name || email.split("@")[0],
          avatarUrl: profile?.avatar_url || "H",
          bio: DEMO_USER.bio,
          homeCity: profile?.home_city || "Toshkent",
          travelNote: profile?.travel_note || "",
          role: "user",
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
          redirectTo: `${window.location.origin}/me`,
        },
      });
      return;
    }
    loginAsDemo("user");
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
    travelNote: string
  ) => {
    if (!currentUser) return;
    setCurrentUser({
      ...currentUser,
      fullName,
      homeCity,
      travelNote,
      bio: { ...currentUser.bio, uz: bioUz, ru: bioUz, en: bioUz },
    });

    if (supabase) {
      await supabase
        .from("profiles")
        .update({
          full_name: fullName,
          bio: bioUz,
          home_city: homeCity,
          travel_note: travelNote,
        })
        .eq("id", currentUser.id);
    }
  };

  const toggleSaveDestination = (destinationId: string) => {
    if (role === "guest") return false;
    setSavedDestinationIds((prev) =>
      prev.includes(destinationId)
        ? prev.filter((id) => id !== destinationId)
        : [...prev, destinationId]
    );
    return true;
  };

  const toggleVisitedDestination = (destinationId: string) => {
    if (role === "guest") return false;
    setVisitedDestinationIds((prev) =>
      prev.includes(destinationId)
        ? prev.filter((id) => id !== destinationId)
        : [...prev, destinationId]
    );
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
    return true;
  };

  const addComment = (
    targetType: CommentItem["targetType"],
    targetId: string,
    body: string
  ) => {
    if (role === "guest" || !currentUser || !body.trim()) return false;
    const newComment: CommentItem = {
      id: `c-${Date.now()}`,
      targetType,
      targetId,
      authorName: currentUser.fullName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      body: body.trim(),
      createdAt: "Hozirgina",
    };
    setComments((prev) => [newComment, ...prev]);
    if (targetType === "reel") {
      setRawReels((prev) =>
        prev.map((r) =>
          r.id === targetId ? { ...r, commentsCount: r.commentsCount + 1 } : r
        )
      );
    }
    if (supabase) {
      supabase.from("comments").insert({
        author_id: currentUser.id,
        target_type: targetType,
        target_id: targetId,
        body: body.trim(),
      });
    }
    return true;
  };

  const sendChatMessage = (
    roomId: string,
    body: string,
    placeSlug?: string
  ) => {
    if (role === "guest" || !currentUser || !body.trim()) return false;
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
      body: body.trim(),
      placeSlug: placeSlug || undefined,
      createdAt: timeStr,
    };
    setChatMessages((prev) => [...prev, msg]);
    if (supabase) {
      supabase.from("chat_messages").insert({
        room_id: roomId,
        author_id: currentUser.id,
        body: body.trim(),
        place_slug: placeSlug || null,
      });
    }
    return true;
  };

  const createCollection = (title: string) => {
    if (!title.trim()) return;
    setCollections((prev) => [
      { id: `col-${Date.now()}`, title: title.trim(), destinationIds: [] },
      ...prev,
    ]);
  };

  const toggleDestinationInCollection = (
    collectionId: string,
    destinationId: string
  ) => {
    setCollections((prev) =>
      prev.map((col) => {
        if (col.id !== collectionId) return col;
        const exists = col.destinationIds.includes(destinationId);
        return {
          ...col,
          destinationIds: exists
            ? col.destinationIds.filter((id) => id !== destinationId)
            : [...col.destinationIds, destinationId],
        };
      })
    );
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
    caption: string
  ) => {
    if (!currentUser) return;
    const newPost: PostItem = {
      id: `post-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      destinationSlug,
      imageUrl,
      caption: { uz: caption, ru: caption, en: caption },
      likesCount: 1,
      commentsCount: 0,
      createdAt: "Hozirgina",
      createdAtMs: Date.now(),
    };
    setRawPosts((prev) => [newPost, ...prev]);

    if (supabase && !imageUrl.startsWith("blob:")) {
      await supabase.from("posts").insert({
        author_id: currentUser.id,
        destination_slug: destinationSlug,
        image_url: imageUrl,
        caption,
      });
    }
  };

  const addUserReel = async (
    destinationSlug: string,
    mediaUrl: string,
    caption: string,
    isVideo: boolean
  ) => {
    if (!currentUser) return;
    const dest =
      destinations.find((d) => d.slug === destinationSlug) ?? destinations[0];
    const newReel: ReelItem = {
      id: `reel-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.fullName,
      authorUsername: currentUser.username,
      authorAvatar: currentUser.avatarUrl,
      destinationSlug: dest.slug,
      destinationName: dest.name,
      regionName: dest.region,
      thumbnailUrl: isVideo ? dest.coverImage : mediaUrl,
      videoUrl: isVideo ? mediaUrl : undefined,
      caption: { uz: caption, ru: caption, en: caption },
      likesCount: 1,
      commentsCount: 0,
      createdAt: "Hozirgina",
      createdAtMs: Date.now(),
      accentGradient: "from-sky-900/40 via-slate-950/20 to-amber-950/60",
    };
    setRawReels((prev) => [newReel, ...prev]);

    if (supabase && !mediaUrl.startsWith("blob:")) {
      await supabase.from("reels").insert({
        author_id: currentUser.id,
        destination_slug: dest.slug,
        video_url: mediaUrl,
        thumbnail_url: dest.coverImage,
        caption,
      });
    }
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
    const dest =
      destinations.find((d) => d.slug === tourInput.destinationSlug) ??
      destinations[0];
    const cover = tourInput.coverImage || dest.coverImage;
    const newTour: TourItem = {
      id: `tour-${Date.now()}`,
      organizerId: currentUser.id,
      organizerName: currentUser.fullName,
      organizerUsername: currentUser.username,
      organizerPhone: tourInput.organizerPhone,
      destinationSlug: dest.slug,
      title: { uz: tourInput.title, ru: tourInput.title, en: tourInput.title },
      description: {
        uz: tourInput.description,
        ru: tourInput.description,
        en: tourInput.description,
      },
      priceUzs: tourInput.priceUzs,
      departureCity: currentUser.homeCity || "Toshkent",
      departureDate: tourInput.departureDate,
      durationLabel: { uz: "1 kun", ru: "1 день", en: "1 day" },
      seatsTotal: tourInput.seatsTotal,
      seatsLeft: tourInput.seatsTotal,
      includes: {
        uz: tourInput.includes,
        ru: tourInput.includes,
        en: tourInput.includes,
      },
      coverImage: cover,
      isPromoted: tourInput.isPromoted,
      promotedLabel: tourInput.isPromoted ? "Reklama • TOP" : undefined,
      createdAtMs: Date.now(),
    };
    setRawTours((prev) => [newTour, ...prev]);

    if (supabase) {
      await supabase.from("tours").insert({
        organizer_id: currentUser.id,
        destination_slug: dest.slug,
        title: tourInput.title,
        description: tourInput.description,
        price_uzs: tourInput.priceUzs,
        departure_city: currentUser.homeCity || "Toshkent",
        departure_date: tourInput.departureDate,
        seats_total: tourInput.seatsTotal,
        seats_left: tourInput.seatsTotal,
        includes: tourInput.includes,
        organizer_phone: tourInput.organizerPhone,
        cover_image: cover,
        is_promoted: tourInput.isPromoted,
      });
    }
  };

  const bookTour = (tourId: string) => {
    if (role === "guest") return false;
    if (bookedTourIds.includes(tourId)) return true;
    setBookedTourIds((prev) => [...prev, tourId]);
    setRawTours((prev) =>
      prev.map((t) =>
        t.id === tourId && t.seatsLeft > 0
          ? { ...t, seatsLeft: t.seatsLeft - 1 }
          : t
      )
    );
    return true;
  };

  const togglePromoteTour = (tourId: string) => {
    if (role !== "admin") return;
    setRawTours((prev) =>
      prev.map((t) =>
        t.id === tourId
          ? {
              ...t,
              isPromoted: !t.isPromoted,
              promotedLabel: !t.isPromoted ? "Reklama • TOP" : undefined,
            }
          : t
      )
    );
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
  };

  const addDestination = (
    dest: Omit<Destination, "id" | "viewsCount" | "rating">
  ) => {
    if (role !== "admin") return;
    setDestinations((prev) => [
      {
        ...dest,
        id: `dest-${Date.now()}`,
        viewsCount: 1,
        rating: 4.9,
      },
      ...prev,
    ]);
  };

  const deleteDestination = (id: string) => {
    if (role !== "admin") return;
    setDestinations((prev) => prev.filter((d) => d.id !== id));
  };

  const resolveReport = (id: string, status: "resolved" | "dismissed") => {
    if (role !== "admin") return;
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status } : r))
    );
  };

  return (
    <AppStateContext.Provider
      value={{
        supabaseConnected,
        role,
        currentUser,
        destinations,
        dailyPickId,
        reels,
        posts,
        tours,
        bookedTourIds,
        comments,
        reports,
        chatRooms,
        chatMessages,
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
        loginAsDemo,
        loginWithForm,
        loginWithGoogle,
        logout,
        updateProfile,
        toggleSaveDestination,
        toggleVisitedDestination,
        toggleLikeReel,
        toggleLikePost,
        addComment,
        sendChatMessage,
        createCollection,
        toggleDestinationInCollection,
        addRecentSearch,
        addUserPost,
        addUserReel,
        addTour,
        bookTour,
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
