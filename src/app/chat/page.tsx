"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Compass,
  Copy,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Send,
  Share2,
  UserCheck,
  UserPlus,
  Users,
  Video,
  X,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { rankFriendsForUser } from "@/lib/algorithm";
import { FriendContact } from "@/types/hava";
import { cn } from "@/lib/utils";

function ChatContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawTarget =
    searchParams.get("to") || searchParams.get("invite") || "";
  const targetUsername = rawTarget.trim().replace(/^@/, "");
  const initialRoomParam = searchParams.get("room") || "";

  const { t, pick } = useLanguage();
  const {
    role,
    currentUser,
    friends,
    onlineCount,
    followingUsernames,
    pendingFollowingUsernames,
    incomingFollowRequests,
    toggleFollowUser,
    acceptFollowRequest,
    declineFollowRequest,
    chatRooms,
    chatMessages,
    destinations,
    tours,
    sendChatMessage,
    inviteFriendToChat,
  } = useAppState();

  const [chatScope, setChatScope] = useState<"friends" | "groups">(
    initialRoomParam && !targetUsername ? "groups" : "friends"
  );
  const [friendQuery, setFriendQuery] = useState("");
  const [friendFilter, setFriendFilter] = useState<
    "all" | "online" | "following" | "organizer"
  >("all");
  const [selectedUsername, setSelectedUsername] = useState(targetUsername);
  const [activeRoomId, setActiveRoomId] = useState(
    initialRoomParam || chatRooms[0]?.id || ""
  );
  const [mobileShowChat, setMobileShowChat] = useState(
    Boolean(targetUsername || initialRoomParam)
  );
  const [message, setMessage] = useState("");
  const [attachedSlug, setAttachedSlug] = useState("");
  const [replyTo, setReplyTo] = useState<{
    author: string;
    body: string;
  } | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [invitedUsernames, setInvitedUsernames] = useState<string[]>([]);

  // Merge optional ?to=<username> contact if author isn't already in friends directory
  const allContacts = useMemo(() => {
    if (!targetUsername) return friends;
    const exists = friends.some(
      (f) => f.username.toLowerCase() === targetUsername.toLowerCase()
    );
    if (exists) return friends;
    const myUname = currentUser?.username.toLowerCase();
    const extra: FriendContact = {
      id: `dm-${targetUsername}`,
      username: targetUsername,
      fullName: `@${targetUsername}`,
      avatar: targetUsername.slice(0, 2).toUpperCase(),
      city: "O‘zbekiston",
      roleTag: "traveler",
      isOnline: false,
      lastSeen: "SAYR a’zosi",
      roomId: myUname
        ? `dm:${[myUname, targetUsername.toLowerCase()].sort().join(":")}`
        : `dm-${targetUsername}`,
    };
    return [extra, ...friends];
  }, [friends, targetUsername, currentUser?.username]);

  const activeThreadRoomIds = useMemo(
    () => new Set(chatMessages.map((m) => m.roomId)),
    [chatMessages]
  );

  // Instagram-style algorithmic ranking for Friends Search + Follow Requests ("Padpiska")
  const visibleFriends = useMemo(() => {
    const ranked = rankFriendsForUser(allContacts, {
      query: friendQuery,
      followingUsernames,
      incomingRequestUsernames: incomingFollowRequests.map((r) => r.username),
      homeCity: currentUser?.homeCity,
      activeThreadRoomIds,
    });
    return ranked.filter((f) => {
      if (friendFilter === "online") return f.isOnline;
      if (friendFilter === "following")
        return followingUsernames.includes(f.username);
      if (friendFilter === "organizer") return f.roleTag === "organizer";
      return true;
    });
  }, [
    allContacts,
    friendQuery,
    followingUsernames,
    incomingFollowRequests,
    currentUser?.homeCity,
    activeThreadRoomIds,
    friendFilter,
  ]);

  const activeFriend =
    allContacts.find(
      (f) =>
        selectedUsername &&
        f.username.toLowerCase() === selectedUsername.toLowerCase()
    ) ??
    visibleFriends[0] ??
    allContacts[0];

  const activeRoom =
    chatRooms.find((r) => r.id === activeRoomId) ?? chatRooms[0];

  const currentThreadId =
    chatScope === "friends" ? activeFriend?.roomId || "" : activeRoom?.id || "";

  const threadMessages = chatMessages.filter((m) => {
    if (m.roomId === currentThreadId) return true;
    if (
      chatScope === "friends" &&
      activeFriend &&
      m.roomId === `dm-${activeFriend.username}`
    ) {
      return true;
    }
    return false;
  });

  const handleFollowToggle = (username: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (role === "guest") {
      router.push("/auth");
      return;
    }
    toggleFollowUser(username);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentThreadId) return;
    const finalText = replyTo
      ? `↩️ @${replyTo.author}: "${replyTo.body.slice(0, 48)}"\n${message}`
      : message;
    if (sendChatMessage(currentThreadId, finalText, attachedSlug)) {
      setMessage("");
      setAttachedSlug("");
      setReplyTo(null);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <MessageCircle className="h-6 w-6 text-[var(--hava-ice)]" />
            {t.chat.title}
          </h1>
          <p className="text-xs sm:text-sm opacity-70">{t.chat.subtitle}</p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            {onlineCount} onlayn
          </span>
          <button
            type="button"
            onClick={() => setShowInviteModal(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0c1b2a] px-3.5 py-1.5 text-xs font-bold text-white shadow hover:opacity-90 transition"
          >
            <UserPlus className="h-3.5 w-3.5 text-[#95cde9]" />
            Do‘st chaqirish
          </button>
        </div>
      </div>

      <div className="hava-card grid w-full overflow-hidden rounded-[26px] md:grid-cols-12 min-h-[68vh]">
        {/* Left Friends Search & Groups Sidebar */}
        <div
          className={cn(
            "md:col-span-4 min-w-0 border-r border-[var(--hava-border)] p-3 space-y-3",
            mobileShowChat ? "hidden md:block" : "block"
          )}
        >
          {/* Switcher: Do'stlar vs Guruhlar */}
          <div className="grid grid-cols-2 gap-1.5 rounded-2xl bg-[var(--hava-bg)] p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setChatScope("friends")}
              className={cn(
                "rounded-xl py-2 transition flex items-center justify-center gap-1.5",
                chatScope === "friends"
                  ? "bg-[#0c1b2a] text-white shadow-sm"
                  : "opacity-70 hover:opacity-100"
              )}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Do‘stlar ({onlineCount})
            </button>
            <button
              type="button"
              onClick={() => setChatScope("groups")}
              className={cn(
                "rounded-xl py-2 transition flex items-center justify-center gap-1.5",
                chatScope === "groups"
                  ? "bg-[#0c1b2a] text-white shadow-sm"
                  : "opacity-70 hover:opacity-100"
              )}
            >
              <Users className="h-3.5 w-3.5" />
              Guruhlar
            </button>
          </div>

          {chatScope === "friends" ? (
            <div className="space-y-2.5">
              {/* Algorithmic Search Input */}
              <div className="relative">
                <Search className="h-3.5 w-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                <input
                  type="search"
                  value={friendQuery}
                  onChange={(e) => setFriendQuery(e.target.value)}
                  placeholder="Ism, @username yoki shahar..."
                  className="w-full rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] pl-8 pr-3 py-2 text-xs outline-none focus:border-[var(--hava-ice)]"
                />
              </div>

              {/* Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-[11px] font-semibold">
                {(
                  [
                    { id: "all", label: "Barchasi" },
                    { id: "online", label: "Onlayn" },
                    { id: "following", label: "Obunalar" },
                    { id: "organizer", label: "Tourchilar" },
                  ] as const
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setFriendFilter(chip.id)}
                    className={cn(
                      "shrink-0 rounded-full px-2.5 py-1 border transition",
                      friendFilter === chip.id
                        ? "bg-[#0c1b2a] text-white border-[#0c1b2a]"
                        : "border-[var(--hava-border)] opacity-70 hover:opacity-100"
                    )}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              {/* Incoming Follow Requests (Instagram Qabul qilish / Rad etish) */}
              {incomingFollowRequests.length > 0 && (
                <div className="rounded-2xl border border-[var(--hava-ice)]/30 bg-[var(--hava-ice-soft)]/50 p-2.5 space-y-2">
                  <div className="text-[11px] font-bold text-[var(--hava-ice)] flex items-center justify-between">
                    <span>Obuna so‘rovlari ({incomingFollowRequests.length})</span>
                  </div>
                  {incomingFollowRequests.map((req) => (
                    <div
                      key={req.username}
                      className="flex items-center justify-between gap-2 rounded-xl bg-[var(--hava-surface)] px-2.5 py-2"
                    >
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold truncate">
                          @{req.username}
                        </div>
                        <div className="text-[10px] opacity-65 truncate">
                          {req.fullName}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => acceptFollowRequest(req.username)}
                          className="rounded-full bg-[#246a8f] px-2.5 py-1 text-[10px] font-bold text-white"
                        >
                          Qabul
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFollowRequest(req.username)}
                          className="rounded-full border border-[var(--hava-border)] px-2 py-1 text-[10px] opacity-70"
                        >
                          Rad
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-1.5 max-h-[46vh] overflow-y-auto no-scrollbar">
                {visibleFriends.length === 0 ? (
                  <p className="py-6 text-center text-xs opacity-60">
                    Foydalanuvchi topilmadi
                  </p>
                ) : (
                  visibleFriends.map((friend) => {
                    const active = friend.username === activeFriend?.username;
                    const isFollowing = followingUsernames.includes(
                      friend.username
                    );
                    const isPending = pendingFollowingUsernames.includes(
                      friend.username
                    );
                    const lastMsg = chatMessages
                      .filter((m) => m.roomId === friend.roomId)
                      .slice(-1)[0];
                    return (
                      <div
                        key={friend.id}
                        onClick={() => {
                          setSelectedUsername(friend.username);
                          setMobileShowChat(true);
                        }}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            setSelectedUsername(friend.username);
                            setMobileShowChat(true);
                          }
                        }}
                        className={cn(
                          "w-full flex items-center gap-2.5 rounded-2xl p-2.5 text-left transition border cursor-pointer",
                          active
                            ? "bg-[var(--hava-ice-soft)] border-[var(--hava-ice)]/30"
                            : "border-transparent hover:bg-[var(--hava-bg)]"
                        )}
                      >
                        <div className="relative shrink-0">
                          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0c1b2a] text-xs font-bold text-white">
                            {friend.avatar}
                          </span>
                          <span
                            title={friend.lastSeen}
                            className={cn(
                              "absolute bottom-0 right-0 h-3 w-3 rounded-full ring-2 ring-[var(--hava-surface)]",
                              friend.isOnline ? "bg-emerald-500" : "bg-slate-400"
                            )}
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold truncate">
                              {friend.fullName}
                            </span>
                            {friend.roleTag === "organizer" && (
                              <span className="shrink-0 rounded-full bg-[#b8862d]/15 px-1.5 py-0.5 text-[9px] font-bold text-[#b8862d] dark:text-[#dfb15b]">
                                Tourchi
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] opacity-65 truncate">
                            {lastMsg
                              ? lastMsg.body
                              : `@${friend.username} • ${friend.city}`}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => handleFollowToggle(friend.username, e)}
                          title={
                            isFollowing
                              ? "Obunadasiz"
                              : isPending
                              ? "So'rov yuborilgan"
                              : "Obuna bo'lish"
                          }
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold border transition inline-flex items-center gap-1",
                            isFollowing || isPending
                              ? "border-[var(--hava-border)] bg-[var(--hava-bg)] opacity-85"
                              : "bg-[#0c1b2a] text-white border-[#0c1b2a]"
                          )}
                        >
                          {isFollowing ? (
                            <>
                              <UserCheck className="h-3 w-3 text-emerald-500" />
                              Obuna
                            </>
                          ) : isPending ? (
                            "So‘rov ✓"
                          ) : (
                            <>
                              <UserPlus className="h-3 w-3" />
                              Qo‘shish
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-1.5">
              {chatRooms.map((room) => {
                const active = room.id === activeRoom?.id;
                const lastMsg = chatMessages
                  .filter((m) => m.roomId === room.id)
                  .slice(-1)[0];
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => {
                      setActiveRoomId(room.id);
                      setMobileShowChat(true);
                    }}
                    className={cn(
                      "w-full flex items-start gap-3 rounded-2xl p-3 text-left transition border",
                      active
                        ? "bg-[var(--hava-ice-soft)] border-[var(--hava-ice)]/30"
                        : "border-transparent hover:bg-[var(--hava-bg)]"
                    )}
                  >
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--hava-bg)] text-xl">
                      {room.badge}
                    </span>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs sm:text-sm font-bold truncate">
                          {pick(room.title)}
                        </span>
                        <span className="font-num text-[10px] opacity-65 shrink-0 flex items-center gap-0.5">
                          <Users className="h-3 w-3" />
                          {room.membersCount}
                        </span>
                      </div>
                      <p className="text-[11px] opacity-70 truncate">
                        {lastMsg ? lastMsg.body : pick(room.subtitle)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right Chat Thread */}
        <div
          className={cn(
            "md:col-span-8 min-w-0 flex flex-col justify-between",
            mobileShowChat ? "flex" : "hidden md:flex"
          )}
        >
          {/* Thread Header */}
          <div className="flex items-center justify-between gap-3 border-b border-[var(--hava-border)] px-4 py-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowChat(false)}
                className="md:hidden rounded-full p-1.5 hover:bg-[var(--hava-bg)]"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>

              {chatScope === "friends" && activeFriend ? (
                <>
                  <div className="relative shrink-0">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0c1b2a] text-xs font-bold text-white">
                      {activeFriend.avatar}
                    </span>
                    <span
                      className={cn(
                        "absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full ring-2 ring-[var(--hava-surface)]",
                        activeFriend.isOnline
                          ? "bg-emerald-500"
                          : "bg-slate-400"
                      )}
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold truncate">
                        {activeFriend.fullName}
                      </span>
                      {activeFriend.roleTag === "organizer" && (
                        <Compass className="h-3.5 w-3.5 shrink-0 text-[#b8862d]" />
                      )}
                    </div>
                    <div className="text-[11px] flex items-center gap-1.5">
                      <span
                        className={cn(
                          "font-semibold",
                          activeFriend.isOnline
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "opacity-60"
                        )}
                      >
                        {activeFriend.lastSeen}
                      </span>
                      <span className="opacity-45">•</span>
                      <span className="opacity-65">@{activeFriend.username}</span>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <span className="text-xl">{activeRoom?.badge}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">
                      {activeRoom && pick(activeRoom.title)}
                    </div>
                    <div className="text-[11px] opacity-65 truncate">
                      {activeRoom && pick(activeRoom.subtitle)}
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {chatScope === "friends" && activeFriend && (
                <button
                  type="button"
                  onClick={() => handleFollowToggle(activeFriend.username)}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-[11px] font-bold border transition inline-flex items-center gap-1",
                    followingUsernames.includes(activeFriend.username) ||
                      pendingFollowingUsernames.includes(activeFriend.username)
                      ? "border-[var(--hava-border)] bg-[var(--hava-bg)]"
                      : "bg-[#0c1b2a] text-white border-[#0c1b2a]"
                  )}
                >
                  {followingUsernames.includes(activeFriend.username) ? (
                    <>
                      <UserCheck className="h-3.5 w-3.5 text-emerald-500" />
                      Obunadasiz
                    </>
                  ) : pendingFollowingUsernames.includes(
                      activeFriend.username
                    ) ? (
                    "So‘rov yuborildi"
                  ) : (
                    <>
                      <UserPlus className="h-3.5 w-3.5" />
                      Obuna
                    </>
                  )}
                </button>
              )}

              {/* Voice & Video Preview Icons */}
              <div
                title="Ovozli va video qo‘ng‘iroq keyingi bosqichda qo‘shiladi"
                className="hidden sm:flex items-center gap-1"
              >
                <button
                  type="button"
                  disabled
                  aria-label="Ovozli qo'ng'iroq tez kunda"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--hava-border)] opacity-40 cursor-not-allowed"
                >
                  <Phone className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled
                  aria-label="Video qo'ng'iroq tez kunda"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--hava-border)] opacity-40 cursor-not-allowed"
                >
                  <Video className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Telegram-Style Pinned Travel Announcement in Group Chats */}
          {chatScope === "groups" && activeRoom && (
            <Link
              href="/tours"
              className="flex items-center justify-between gap-2 border-b border-[var(--hava-border)] bg-[var(--hava-ice-soft)]/50 px-4 py-2 text-[11px] hover:opacity-90 transition"
            >
              <span className="truncate font-semibold">
                📌 <span className="text-[var(--hava-ice)]">Muhim e’lon:</span>{" "}
                {pick(activeRoom.subtitle)}
              </span>
              <span className="shrink-0 font-bold text-[var(--hava-ice)]">
                Turlar →
              </span>
            </Link>
          )}

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[50vh]">
            {threadMessages.length === 0 ? (
              <div className="py-12 text-center text-xs opacity-60">
                Birinchi bo‘lib yozing — sayohat rejalari haqida suhbatlashing!
              </div>
            ) : (
              threadMessages.map((m) => {
                const isMe = currentUser?.username === m.authorUsername;
                const linkedPlace = m.placeSlug
                  ? destinations.find((d) => d.slug === m.placeSlug)
                  : null;
                return (
                  <div
                    key={m.id}
                    className={cn(
                      "flex items-end gap-2.5",
                      isMe ? "justify-end" : "justify-start"
                    )}
                  >
                    {!isMe && (
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0c1b2a] text-[11px] font-bold text-white">
                        {m.authorAvatar}
                      </span>
                    )}

                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm space-y-1.5",
                        isMe
                          ? "bg-[#0c1b2a] text-white"
                          : "bg-[var(--hava-bg)] border border-[var(--hava-border)]"
                      )}
                    >
                      {!isMe && (
                        <div className="text-[11px] font-bold text-[var(--hava-ice)]">
                          @{m.authorUsername}
                        </div>
                      )}
                      <p className="leading-relaxed whitespace-pre-line">{m.body}</p>
                      {linkedPlace && (
                        <div className="flex flex-wrap gap-1.5">
                          <Link
                            href={`/destinations/${linkedPlace.slug}`}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold",
                              isMe
                                ? "bg-white/15 text-[#95cde9]"
                                : "bg-[var(--hava-ice-soft)] text-[var(--hava-ice)]"
                            )}
                          >
                            <MapPin className="h-3 w-3" />
                            {pick(linkedPlace.name)}
                          </Link>
                          <Link
                            href={`/tours?place=${encodeURIComponent(linkedPlace.slug)}`}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold",
                              isMe
                                ? "bg-[#dfb15b] text-slate-950"
                                : "bg-[#dfb15b]/20 text-[#b8862d] dark:text-[#dfb15b]"
                            )}
                          >
                            <Compass className="h-3 w-3" />
                            Turlar
                          </Link>
                        </div>
                      )}
                      <div className="flex items-center justify-end gap-2 font-num text-[10px] opacity-60">
                        <button
                          type="button"
                          onClick={() =>
                            setReplyTo({
                              author: m.authorUsername,
                              body: m.body,
                            })
                          }
                          className="hover:opacity-100 underline"
                        >
                          Javob
                        </button>
                        <span>
                          {m.createdAt}
                          {isMe ? " ✓✓" : ""}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Input Bar */}
          <div className="border-t border-[var(--hava-border)] p-3.5">
            {role === "guest" ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--hava-bg)] px-4 py-2.5 text-xs">
                <span className="opacity-80">{t.chat.loginToChat}</span>
                <Link
                  href="/auth"
                  className="rounded-full bg-[#0c1b2a] px-4 py-1.5 font-bold text-white"
                >
                  {t.nav.login}
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSend} className="space-y-2">
                {replyTo && (
                  <div className="flex items-center justify-between gap-2 rounded-xl border-l-2 border-[var(--hava-ice)] bg-[var(--hava-bg)] px-3 py-1.5 text-[11px]">
                    <div className="truncate">
                      <span className="font-bold text-[var(--hava-ice)] mr-1">
                        @{replyTo.author}:
                      </span>
                      <span className="opacity-75">{replyTo.body}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReplyTo(null)}
                      className="shrink-0 opacity-60 hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={attachedSlug}
                    onChange={(e) => setAttachedSlug(e.target.value)}
                    className="max-w-[170px] rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-1.5 text-[11px] outline-none"
                  >
                    <option value="">📍 {t.chat.noPlace}</option>
                    {destinations.map((d) => (
                      <option key={d.id} value={d.slug}>
                        {pick(d.name)}
                      </option>
                    ))}
                  </select>

                  <select
                    value=""
                    onChange={(e) => {
                      const tr = tours.find((item) => item.id === e.target.value);
                      if (!tr) return;
                      setAttachedSlug(tr.destinationSlug);
                      setMessage((prev) =>
                        prev.trim()
                          ? `${prev} — ${pick(tr.title)} (${tr.priceUzs.toLocaleString("ru-RU")} so‘m)`
                          : `${pick(tr.title)} (${tr.priceUzs.toLocaleString("ru-RU")} so‘m)ga boramizmi?`
                      );
                    }}
                    className="max-w-[175px] rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-1.5 text-[11px] outline-none"
                  >
                    <option value="">🧭 Tur biriktirish</option>
                    {tours.slice(0, 5).map((tr) => (
                      <option key={tr.id} value={tr.id}>
                        {pick(tr.title)} ({Math.round(tr.priceUzs / 1000)}K)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t.chat.placeholder}
                    className="flex-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2.5 text-xs sm:text-sm outline-none focus:border-[var(--hava-ice)]"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0c1b2a] px-5 py-2.5 text-xs font-bold text-white"
                  >
                    <Send className="h-4 w-4" />
                    <span className="hidden sm:inline">{t.chat.send}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {/* INVITE FRIENDS TO CHAT MODAL */}
      {showInviteModal && (
        <div
          onClick={() => setShowInviteModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="hava-card w-full max-w-md rounded-[28px] p-6 space-y-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <UserPlus className="h-5 w-5 text-[var(--hava-ice)]" />
                Do‘stni suhbatga chaqirish
              </h3>
              <button
                type="button"
                onClick={() => setShowInviteModal(false)}
                className="rounded-full p-1 opacity-60 hover:opacity-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* External Share Link (Telegram / SMS / Native Share) */}
            <div className="rounded-2xl bg-[var(--hava-bg)] p-3.5 space-y-3 border border-[var(--hava-border)]">
              <div className="text-xs font-semibold opacity-75">
                Taklif havolasini yuboring:
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const inviteUrl = `${window.location.origin}/chat${
                      currentUser?.username
                        ? `?invite=${encodeURIComponent(currentUser.username)}`
                        : ""
                    }`;
                    try {
                      await navigator.clipboard.writeText(inviteUrl);
                      setCopiedInvite(true);
                      setTimeout(() => setCopiedInvite(false), 2000);
                    } catch {
                      // ignore
                    }
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#0c1b2a] py-2.5 text-xs font-bold text-white"
                >
                  {copiedInvite ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Nusxalandi!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Havola olish
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const inviteUrl = `${window.location.origin}/chat${
                      currentUser?.username
                        ? `?invite=${encodeURIComponent(currentUser.username)}`
                        : ""
                    }`;
                    if (navigator.share) {
                      try {
                        await navigator.share({
                          title: "SAYR — Sayohat Suhbatiga Chaqiruv",
                          text: "Keling, SAYR da qishki sayohatlar va manzillar haqida suhbatlashamiz!",
                          url: inviteUrl,
                        });
                        return;
                      } catch {
                        // fallback to Telegram
                      }
                    }
                    window.open(
                      `https://t.me/share/url?url=${encodeURIComponent(
                        inviteUrl
                      )}&text=${encodeURIComponent(
                        "Keling, SAYR da sayohat suhbatiga qo'shiling!"
                      )}`,
                      "_blank",
                      "noopener,noreferrer"
                    );
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[var(--hava-ice-soft)] text-[var(--hava-ice)] px-4 py-2.5 text-xs font-bold"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Ulashish
                </button>
              </div>
            </div>

            {/* Direct In-App Friend Invite */}
            <div className="space-y-2">
              <div className="text-xs font-semibold opacity-75">
                Yoki SAYR do‘stingizga to‘g‘ridan-to‘g‘ri taklif yuboring:
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1.5 no-scrollbar">
                {friends.slice(0, 6).map((f) => {
                  const sent = invitedUsernames.includes(f.username);
                  return (
                    <div
                      key={f.id}
                      className="flex items-center justify-between gap-2 rounded-2xl bg-[var(--hava-bg)] px-3 py-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0c1b2a] text-[10px] font-bold text-white">
                          {f.avatar}
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-bold truncate">
                            {f.fullName}
                          </div>
                          <div className="text-[10px] opacity-60 truncate">
                            @{f.username}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={sent}
                        onClick={() => {
                          if (role === "guest") {
                            router.push("/auth");
                            return;
                          }
                          if (
                            inviteFriendToChat(
                              f.username,
                              activeRoom ? pick(activeRoom.title) : undefined
                            )
                          ) {
                            setInvitedUsernames((prev) => [...prev, f.username]);
                          }
                        }}
                        className={cn(
                          "rounded-full px-3 py-1 text-[11px] font-bold transition",
                          sent
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                            : "bg-[#0c1b2a] text-white"
                        )}
                      >
                        {sent ? "Yuborildi ✓" : "Chaqirish"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-xs opacity-65">Yuklanmoqda...</div>}
    >
      <ChatContent />
    </Suspense>
  );
}
