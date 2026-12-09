"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, MapPin, MessageCircle, Send, Users } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { cn } from "@/lib/utils";

export default function ChatPage() {
  const { t, pick } = useLanguage();
  const {
    role,
    currentUser,
    chatRooms,
    chatMessages,
    destinations,
    sendChatMessage,
  } = useAppState();

  const [activeRoomId, setActiveRoomId] = useState(chatRooms[0]?.id || "");
  const [mobileShowChat, setMobileShowChat] = useState(false);
  const [message, setMessage] = useState("");
  const [attachedSlug, setAttachedSlug] = useState("");

  const activeRoom =
    chatRooms.find((r) => r.id === activeRoomId) ?? chatRooms[0];
  const roomMessages = chatMessages.filter((m) => m.roomId === activeRoom?.id);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (sendChatMessage(activeRoom.id, message, attachedSlug)) {
      setMessage("");
      setAttachedSlug("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 py-5 sm:px-6 space-y-5">
      <div>
        <span className="inline-flex items-center gap-1 rounded-full bg-[#0e1e2e] px-3 py-1 text-[11px] font-bold text-white mb-2">
          + {t.nav.chat}
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <MessageCircle className="h-6 w-6 text-sky-500" />
          {t.chat.title}
        </h1>
        <p className="text-xs sm:text-sm opacity-70">{t.chat.subtitle}</p>
      </div>

      <div className="hava-card grid w-full overflow-hidden rounded-[26px] md:grid-cols-12 min-h-[68vh]">
        {/* Left Rooms List */}
        <div
          className={cn(
            "md:col-span-4 min-w-0 border-r border-[var(--hava-border)] p-3 space-y-2",
            mobileShowChat ? "hidden md:block" : "block"
          )}
        >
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
                    ? "bg-[#e0f2fe] text-slate-950 border-sky-300 dark:bg-sky-500/20 dark:text-white dark:border-sky-400/40"
                    : "border-transparent hover:bg-sky-500/5"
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

        {/* Right Chat Thread */}
        <div
          className={cn(
            "md:col-span-8 min-w-0 flex flex-col justify-between",
            mobileShowChat ? "flex" : "hidden md:flex"
          )}
        >
          {/* Thread Header */}
          <div className="flex items-center gap-3 border-b border-[var(--hava-border)] px-4 py-3.5">
            <button
              type="button"
              onClick={() => setMobileShowChat(false)}
              className="md:hidden rounded-full p-1.5 hover:bg-sky-500/10"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <span className="text-xl">{activeRoom?.badge}</span>
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {activeRoom && pick(activeRoom.title)}
              </div>
              <div className="text-[11px] opacity-65 truncate">
                {activeRoom && pick(activeRoom.subtitle)}
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[52vh]">
            {roomMessages.map((m) => {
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
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#0e1e2e] text-[11px] font-bold text-white">
                      {m.authorAvatar}
                    </span>
                  )}

                  <div
                    className={cn(
                      "max-w-[80%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm space-y-1.5",
                      isMe
                        ? "bg-[#0e1e2e] text-white"
                        : "bg-[var(--hava-bg)] border border-[var(--hava-border)]"
                    )}
                  >
                    {!isMe && (
                      <div className="text-[11px] font-bold text-sky-600 dark:text-sky-400">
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
                            ? "bg-white/15 text-sky-300"
                            : "bg-sky-500/15 text-sky-700 dark:text-sky-300"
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
            })}
          </div>

          {/* Input Bar */}
          <div className="border-t border-[var(--hava-border)] p-3.5">
            {role === "guest" ? (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[var(--hava-bg)] px-4 py-2.5 text-xs">
                <span className="opacity-80">{t.chat.loginToChat}</span>
                <Link
                  href="/auth"
                  className="rounded-full bg-[#0e1e2e] px-4 py-1.5 font-bold text-white"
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
                    className="flex-1 rounded-full border border-[var(--hava-border)] bg-[var(--hava-bg)] px-4 py-2.5 text-xs sm:text-sm outline-none focus:border-sky-500"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0e1e2e] px-5 py-2.5 text-xs font-bold text-white"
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
