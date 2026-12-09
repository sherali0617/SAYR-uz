"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Film,
  FolderHeart,
  Grid,
  Heart,
  LogOut,
  Plus,
  Settings,
  ShieldCheck,
  User,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { cn } from "@/lib/utils";

type ProfileTab =
  | "overview"
  | "posts"
  | "reels"
  | "saved"
  | "collections"
  | "settings";

export default function ProfilePage() {
  const { t, pick } = useLanguage();
  const {
    role,
    currentUser,
    destinations,
    posts,
    reels,
    savedDestinationIds,
    collections,
    createCollection,
    updateProfile,
    logout,
  } = useAppState();

  const [tab, setTab] = useState<ProfileTab>("overview");
  const [newCollectionTitle, setNewCollectionTitle] = useState("");
  const [editName, setEditName] = useState(currentUser?.fullName || "");
  const [editBio, setEditBio] = useState(
    currentUser ? pick(currentUser.bio) : ""
  );
  const [savedMsg, setSavedMsg] = useState(false);

  if (role === "guest" || !currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="frost-glass rounded-3xl p-8 text-center space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sky-400/15 text-sky-300">
            <User className="h-8 w-8" />
          </div>
          <h1 className="font-display text-2xl font-extrabold">
            {t.profile.guestTitle}
          </h1>
          <p className="text-sm opacity-75">{t.profile.guestDesc}</p>
          <Link
            href="/auth"
            className="inline-flex rounded-full bg-amber-400 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg hover:bg-amber-300"
          >
            {t.profile.goLogin}
          </Link>
        </div>
      </div>
    );
  }

  const userPosts = posts.filter((p) => p.authorId === currentUser.id || p.authorUsername === currentUser.username);
  const userReels = reels.filter((r) => r.authorId === currentUser.id || r.authorUsername === currentUser.username);
  const savedDests = destinations.filter((d) =>
    savedDestinationIds.includes(d.id)
  );

  const tabs: { key: ProfileTab; label: string; icon: React.ElementType }[] = [
    { key: "overview", label: t.profile.tabs.overview, icon: User },
    { key: "posts", label: t.profile.tabs.posts, icon: Grid },
    { key: "reels", label: t.profile.tabs.reels, icon: Film },
    { key: "saved", label: t.profile.tabs.saved, icon: Bookmark },
    { key: "collections", label: t.profile.tabs.collections, icon: FolderHeart },
    { key: "settings", label: t.profile.tabs.settings, icon: Settings },
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile(editName || currentUser.fullName, editBio);
    setSavedMsg(true);
    setTimeout(() => setSavedMsg(false), 2000);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-8">
      {/* Header Card */}
      <div className="frost-glass rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-400 via-cyan-300 to-amber-300 text-2xl font-extrabold text-slate-950 shadow-xl">
              {currentUser.avatarUrl}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="font-display text-2xl font-extrabold">
                  {currentUser.fullName}
                </h1>
                {role === "admin" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 border border-amber-400/40">
                    <ShieldCheck className="h-3 w-3" />
                    Admin
                  </span>
                )}
              </div>
              <p className="text-xs text-sky-300">@{currentUser.username}</p>
              <p className="text-xs sm:text-sm opacity-80 max-w-md pt-1">
                {pick(currentUser.bio)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/create"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
            >
              <Plus className="h-3.5 w-3.5" />
              {t.nav.create}
            </Link>
            {role === "admin" && (
              <Link
                href="/admin"
                className="frost-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-amber-300"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.nav.admin}
              </Link>
            )}
            <button
              type="button"
              onClick={logout}
              className="frost-glass inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold opacity-80 hover:opacity-100"
            >
              <LogOut className="h-3.5 w-3.5" />
              {t.profile.logout}
            </button>
          </div>
        </div>

        {/* Counters */}
        <div className="mt-6 grid grid-cols-4 gap-3 border-t border-white/10 pt-5 text-center">
          <div>
            <div className="font-display text-xl font-extrabold">
              {userPosts.length}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.postsCount}</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold">
              {userReels.length}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.reelsCount}</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold">
              {savedDests.length}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.savedCount}</div>
          </div>
          <div>
            <div className="font-display text-xl font-extrabold">
              {currentUser.followersCount}
            </div>
            <div className="text-[11px] opacity-65">{t.profile.followers}</div>
          </div>
        </div>
      </div>

      {/* 6 Profile Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map((item) => {
          const Icon = item.icon;
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition",
                active
                  ? "bg-sky-300 text-slate-950"
                  : "frost-glass opacity-75 hover:opacity-100"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {(tab === "overview" || tab === "posts") && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {userPosts.map((p) => (
            <div
              key={p.id}
              className="frost-glass overflow-hidden rounded-3xl group"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={p.imageUrl}
                  alt=""
                  className="h-full w-full object-cover group-hover:scale-105 transition duration-500"
                />
              </div>
              <div className="p-4 space-y-2 text-xs">
                <p className="opacity-85">{pick(p.caption)}</p>
                <div className="flex items-center justify-between opacity-65">
                  <span className="inline-flex items-center gap-1 text-rose-400">
                    <Heart className="h-3.5 w-3.5 fill-rose-400" />
                    {p.likesCount}
                  </span>
                  <span>{p.createdAt}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "reels" && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {userReels.map((r) => (
            <Link
              key={r.id}
              href={`/reels?start=${r.id}`}
              className="relative aspect-[9/16] overflow-hidden rounded-3xl border border-sky-200/15"
            >
              <img
                src={r.thumbnailUrl}
                alt=""
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 to-transparent" />
              <div className="absolute bottom-3 inset-x-3 text-white text-xs font-bold">
                {pick(r.destinationName)}
              </div>
            </Link>
          ))}
        </div>
      )}

      {tab === "saved" && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {savedDests.map((d) => (
            <DestinationCard key={d.id} destination={d} />
          ))}
        </div>
      )}

      {tab === "collections" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createCollection(newCollectionTitle);
              setNewCollectionTitle("");
            }}
            className="frost-glass flex gap-2 rounded-2xl p-3"
          >
            <input
              type="text"
              value={newCollectionTitle}
              onChange={(e) => setNewCollectionTitle(e.target.value)}
              placeholder={t.profile.collectionPlaceholder}
              className="flex-1 bg-transparent px-3 text-sm outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-amber-400 px-4 py-2 text-xs font-bold text-slate-950"
            >
              {t.profile.createBtn}
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2">
            {collections.map((col) => (
              <div key={col.id} className="frost-glass rounded-3xl p-5 space-y-2">
                <h3 className="font-display text-lg font-bold">{col.title}</h3>
                <p className="text-xs opacity-70">
                  {col.destinationIds.length} {t.profile.savedCount}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="frost-glass max-w-lg rounded-3xl p-6 space-y-4"
        >
          <h3 className="font-display text-lg font-bold">
            {t.profile.editProfile}
          </h3>
          <label className="block space-y-1 text-xs">
            <span className="opacity-70">{t.auth.fullName}</span>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs">
            <span className="opacity-70">Bio</span>
            <textarea
              rows={3}
              value={editBio}
              onChange={(e) => setEditBio(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-slate-950/40 px-3.5 py-2.5 text-sm outline-none"
            />
          </label>
          <button
            type="submit"
            className="rounded-full bg-sky-300 px-5 py-2.5 text-xs font-bold text-slate-950"
          >
            {savedMsg ? "✓" : t.profile.saveChanges}
          </button>
        </form>
      )}
    </div>
  );
}
