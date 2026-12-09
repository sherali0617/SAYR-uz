"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
} from "@/data/mockData";
import {
  ChatMessage,
  ChatRoom,
  CommentItem,
  Destination,
  PostItem,
  ReelItem,
  ReportItem,
  UserProfile,
  UserRole,
} from "@/types/hava";

interface AppStateContextValue {
  role: UserRole;
  currentUser: UserProfile | null;
  destinations: Destination[];
  dailyPickId: string;
  reels: ReelItem[];
  posts: PostItem[];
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

  // Actions
  loginAsDemo: (role: "user" | "admin") => void;
  loginWithForm: (email: string, fullName?: string, username?: string) => void;
  logout: () => void;
  updateProfile: (
    fullName: string,
    bioUz: string,
    homeCity: string,
    travelNote: string
  ) => void;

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
  toggleDestinationInCollection: (collectionId: string, destinationId: string) => void;
  addRecentSearch: (q: string) => void;

  addUserPost: (destinationSlug: string, imageUrl: string, caption: string) => void;
  addUserReel: (destinationSlug: string, mediaUrl: string, caption: string, isVideo: boolean) => void;
  submitReport: (targetType: ReportItem["targetType"], targetId: string, preview: string, reason: string) => void;

  // Admin Actions
  setDailyPickId: (destinationId: string) => void;
  addDestination: (dest: Omit<Destination, "id" | "viewsCount" | "rating">) => void;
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
  const [role, setRole] = useState<UserRole>("guest");
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [destinations, setDestinations] = useState<Destination[]>(INITIAL_DESTINATIONS);
  const [dailyPickId, setDailyPickId] = useState<string>("dest-tashkent-city");
  const [reels, setReels] = useState<ReelItem[]>(INITIAL_REELS);
  const [posts, setPosts] = useState<PostItem[]>(INITIAL_POSTS);
  const [comments, setComments] = useState<CommentItem[]>(INITIAL_COMMENTS);
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_REPORTS);
  const [chatRooms] = useState<ChatRoom[]>(INITIAL_CHAT_ROOMS);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);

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
  const [themeMode, setThemeMode] = useState<"night" | "day">("night");
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [musicVolume, setMusicVolumeState] = useState(0.35);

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
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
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
      const savedRole = localStorage.getItem("hava_demo_role") as UserRole | null;
      if (savedRole === "user") {
        setRole("user");
        setCurrentUser(DEMO_USER);
      } else if (savedRole === "admin") {
        setRole("admin");
        setCurrentUser(DEMO_ADMIN);
      }
      const savedTheme = localStorage.getItem("hava_theme") as "night" | "day" | null;
      if (savedTheme === "day" || savedTheme === "night") {
        setThemeMode(savedTheme);
      }
    } catch {
      // ignore
    }
  }, []);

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

  const loginWithForm = (email: string, fullName?: string, username?: string) => {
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
  };

  const logout = () => {
    setRole("guest");
    setCurrentUser(null);
    try {
      localStorage.removeItem("hava_demo_role");
    } catch {
      // ignore
    }
  };

  const updateProfile = (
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
    setReels((prev) =>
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
    setPosts((prev) =>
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
      setReels((prev) =>
        prev.map((r) =>
          r.id === targetId ? { ...r, commentsCount: r.commentsCount + 1 } : r
        )
      );
    }
    return true;
  };

  const sendChatMessage = (roomId: string, body: string, placeSlug?: string) => {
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

  const addUserPost = (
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
      createdAt: "Hozirgina",
    };
    setPosts((prev) => [newPost, ...prev]);
  };

  const addUserReel = (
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
      accentGradient: "from-sky-900/40 via-slate-950/20 to-amber-950/60",
    };
    setReels((prev) => [newReel, ...prev]);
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
        role,
        currentUser,
        destinations,
        dailyPickId,
        reels,
        posts,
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
