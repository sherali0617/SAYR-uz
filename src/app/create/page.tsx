"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Film, Image as ImageIcon, UploadCloud } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { cn } from "@/lib/utils";

const MAX_BYTES = 50 * 1024 * 1024; // 50MB

function CreateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "reel" ? "reel" : "post";

  const { t, pick } = useLanguage();
  const { role, destinations, addUserPost, addUserReel } = useAppState();

  const [mode, setMode] = useState<"post" | "reel">(initialMode);
  const [destinationSlug, setDestinationSlug] = useState(
    destinations[0]?.slug || ""
  );
  const [caption, setCaption] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string>("/images/amirsoy-winter.jpg");
  const [isVideo, setIsVideo] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  if (role === "guest") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="frost-glass rounded-3xl p-8 text-center space-y-4">
          <h1 className="font-display text-2xl font-bold">{t.create.title}</h1>
          <p className="text-sm opacity-75">{t.profile.guestDesc}</p>
          <Link
            href="/auth"
            className="inline-flex rounded-full bg-amber-400 px-6 py-2.5 text-xs font-bold text-slate-950"
          >
            {t.profile.goLogin}
          </Link>
        </div>
      </div>
    );
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) return;

    const validImage = ["image/jpeg", "image/png", "image/webp"].includes(
      file.type
    );
    const validVideo = ["video/mp4", "video/webm"].includes(file.type);
    if (!validImage && !validVideo) {
      setError(t.create.invalidFile);
      return;
    }
    if (file.size > MAX_BYTES) {
      setError(t.create.tooLarge);
      return;
    }

    setIsVideo(validVideo);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim()) return;
    if (mode === "reel") {
      addUserReel(destinationSlug, previewUrl, caption, isVideo);
      setDone(true);
      setTimeout(() => router.push("/reels"), 900);
    } else {
      addUserPost(destinationSlug, previewUrl, caption);
      setDone(true);
      setTimeout(() => router.push("/me"), 900);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-extrabold">{t.create.title}</h1>
        <p className="text-sm opacity-75 mt-1">{t.create.subtitle}</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("post")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold",
            mode === "post"
              ? "bg-sky-300 text-slate-950"
              : "frost-glass opacity-75"
          )}
        >
          <ImageIcon className="h-4 w-4" />
          {t.create.typePost}
        </button>
        <button
          type="button"
          onClick={() => setMode("reel")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold",
            mode === "reel"
              ? "bg-amber-400 text-slate-950"
              : "frost-glass opacity-75"
          )}
        >
          <Film className="h-4 w-4" />
          {t.create.typeReel}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="frost-glass rounded-3xl p-6 space-y-5"
      >
        {/* File Dropzone */}
        <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-sky-300/35 bg-slate-950/30 p-6 text-center cursor-pointer hover:border-amber-400/60 transition">
          <UploadCloud className="h-8 w-8 text-sky-300" />
          <span className="text-xs font-semibold">{t.create.selectMedia}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {error && (
          <p className="rounded-xl bg-rose-500/20 px-3 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        {/* Live Preview */}
        <div
          className={cn(
            "mx-auto overflow-hidden rounded-2xl border border-white/10",
            mode === "reel" ? "aspect-[9/16] max-w-[220px]" : "h-52 w-full"
          )}
        >
          {isVideo ? (
            <video
              src={previewUrl}
              controls
              className="h-full w-full object-cover"
            />
          ) : (
            <img
              src={previewUrl}
              alt="Preview"
              className="h-full w-full object-cover"
            />
          )}
        </div>

        <label className="block space-y-1.5 text-xs">
          <span className="opacity-75">{t.create.selectPlace}</span>
          <select
            value={destinationSlug}
            onChange={(e) => setDestinationSlug(e.target.value)}
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          >
            {destinations.map((d) => (
              <option key={d.id} value={d.slug}>
                {pick(d.name)}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1.5 text-xs">
          <span className="opacity-75">{t.create.captionLabel}</span>
          <textarea
            rows={3}
            required
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          />
        </label>

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-sky-300 to-amber-300 py-3 text-sm font-bold text-slate-950"
        >
          {done ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              {t.create.success}
            </>
          ) : (
            t.create.publish
          )}
        </button>
      </form>
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
      <CreateContent />
    </Suspense>
  );
}
