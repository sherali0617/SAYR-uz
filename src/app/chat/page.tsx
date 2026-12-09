"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Send,
  Users,
  Video,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { cn } from "@/lib/utils";

export default function ChatPage() {
  const { t, pick } = useLanguage();
  const {
    role,
    currentUser,
    friends,
    onlineCount,
    chatRooms,
    chatMessages,
    destinations,
    sendChatMessage,
  } = useAppState();

  const [chatScope, setChatScope] = useState<"friends" | "groups">("friends");
  const [activeFriendId, setActiveFriendId] = useState(friends[0]?.id || "");
  const [activeRoomId, setActiveRoomId] = useState(chatRooms[0]?.id || "");
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [message, setMessage] = useState("");
  const [attachedSlug, setAttachedSlug] = useState("");

  const activeFriend =
    friends.find((f) => f.id === activeFriendId) ?? friends[0];
  const activeRoom =
    chatRooms.find((r) => r.id === activeRoomId) ?? chatRooms[0];

  const currentThreadId =
    chatScope === "friends" ? activeFriend?.roomId || "" : activeRoom?.id || "";

  const threadMessages = chatMessages.filter(
    (m) => m.roomId === currentThreadId
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentThreadId) return;
    if (sendChatMessage(currentThreadId, message, attachedSlug)) {
      setMessage("");
      setAttachedSlug("");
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

        <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/25">
          <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
          {onlineCount} ta do‘st onlayn
        </span>
      </div>

      <div className="hava-card grid w-full overflow-hidden rounded-[26px] md:grid-cols-12 min-h-[68vh]">
        {/* Left Friends & Groups Sidebar */}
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
            <div className="space-y-1.5">
              {friends.map((friend) => {
                const active = friend.id === activeFriend?.id;
                const lastMsg = chatMessages
                  .filter((m) => m.roomId === friend.roomId)
                  .slice(-1)[0];
                return (
                  <button
                    key={friend.id}
                    type="button"
                    onClick={() => {
                      setActiveFriendId(friend.id);
                      setMobileShowChat(true);
                    }}
                    className={cn(
                      "w-full flex items-center gap-3 rounded-2xl p-2.5 text-left transition border",
                      active
                        ? "bg-[var(--hava-ice-soft)] border-[var(--hava-ice)]/30"
                        : "border-transparent hover:bg-[var(--hava-bg)]"
                    )}
                  >
                    <div className="relative shrink-0">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0c1b2a] text-xs font-bold text-white">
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
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="text-xs sm:text-sm font-bold truncate">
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
                          : `${friend.city} • ${friend.lastSeen}`}
                      </p>
                    </div>
                  </button>
                );
              })}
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
                      <span className="opacity-65">{activeFriend.city}</span>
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

            {/* Voice & Video Preview Badge (Text chat active now; Audio/Video next phase) */}
            <div
              title="Ovozli va video qo‘ng‘iroq keyingi bosqichda qo‘shiladi"
              className="flex items-center gap-1.5 shrink-0"
            >
              <button
                type="button"
                disabled
                aria-label="Ovozli qo'ng'iroq tez kunda"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--hava-border)] opacity-45 cursor-not-allowed"
              >
                <Phone className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled
                aria-label="Video qo'ng'iroq tez kunda"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--hava-border)] opacity-45 cursor-not-allowed"
              >
                <Video className="h-3.5 w-3.5" />
              </button>
              <span className="hidden sm:inline rounded-full bg-[var(--hava-bg)] px-2.5 py-1 text-[10px] font-semibold opacity-65">
                Ovoz/Video tez kunda
              </span>
            </div>
          </div>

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
                      <p className="leading-relaxed">{m.body}</p>
                      {linkedPlace && (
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
                      )}
                      <div className="font-num text-[10px] opacity-60 text-right">
                        {m.createdAt}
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
                <select
                  value={attachedSlug}
                  onChange={(e) => setAttachedSlug(e.target.value)}
                  className="max-w-[180px] rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3 py-1.5 text-[11px] outline-none"
                >
                  <option value="">📍 {t.chat.noPlace}</option>
                  {destinations.map((d) => (
                    <option key={d.id} value={d.slug}>
                      {pick(d.name)}
                    </option>
                  ))}
                </select>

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
    </div>
  );
}
