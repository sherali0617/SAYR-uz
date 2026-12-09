"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CheckCircle2, Film, Image as ImageIcon, Loader2, UploadCloud } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { uploadMediaToSupabase } from "@/lib/supabase/storage";
import { cn } from "@/lib/utils";

const MAX_BYTES = 50 * 1024 * 1024; // 50MB

function CreateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "reel" ? "reel" : "post";

  const { t, pick } = useLanguage();
  const { role, currentUser, destinations, addUserPost, addUserReel } =
    useAppState();

  const [mode, setMode] = useState<"post" | "reel">(initialMode);
  const [destinationSlug, setDestinationSlug] = useState(
    destinations[0]?.slug || ""
  );
  const [caption, setCaption] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    "/images/tashkent-city-winter.jpg"
  );
  const [isVideo, setIsVideo] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);

  if (role === "guest" || !currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="hava-card rounded-[28px] p-8 text-center space-y-4">
          <h1 className="text-2xl font-bold">{t.create.title}</h1>
          <p className="text-sm opacity-75">{t.profile.guestDesc}</p>
          <Link
            href="/auth"
            className="inline-flex rounded-full bg-[#0e1e2e] px-6 py-2.5 text-xs font-bold text-white"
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

    setSelectedFile(file);
    setIsVideo(validVideo);
    setPreviewUrl(URL.createObjectURL(file));
    if (validVideo) setMode("reel");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() || uploading) return;
    setError("");
    setUploading(true);

    let finalUrl = previewUrl;
    if (selectedFile) {
      const { url, error: uploadErr } = await uploadMediaToSupabase(
        selectedFile,
        currentUser.id,
        mode === "reel" ? "reels" : "posts"
      );
      if (uploadErr || !url) {
        setError(uploadErr || t.create.invalidFile);
        setUploading(false);
        return;
      }
      finalUrl = url;
    }

    if (mode === "reel") {
      await addUserReel(destinationSlug, finalUrl, caption, isVideo);
      setUploading(false);
      setDone(true);
      setTimeout(() => router.push("/reels"), 800);
    } else {
      await addUserPost(destinationSlug, finalUrl, caption);
      setUploading(false);
      setDone(true);
      setTimeout(() => router.push("/me"), 800);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">{t.create.title}</h1>
        <p className="text-xs sm:text-sm opacity-75 mt-1">{t.create.subtitle}</p>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setMode("post")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold border",
            mode === "post"
              ? "bg-[#0e1e2e] text-white border-[#0e1e2e]"
              : "hava-card opacity-75"
          )}
        >
          <ImageIcon className="h-4 w-4" />
          {t.create.typePost}
        </button>
        <button
          type="button"
          onClick={() => setMode("reel")}
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold border",
            mode === "reel"
              ? "bg-[#0e1e2e] text-white border-[#0e1e2e]"
              : "hava-card opacity-75"
          )}
        >
          <Film className="h-4 w-4" />
          {t.create.typeReel}
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="hava-card rounded-[26px] p-5 sm:p-6 space-y-5"
      >
        <label className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-sky-500/40 bg-[var(--hava-bg)] p-6 text-center cursor-pointer hover:border-sky-500 transition">
          <UploadCloud className="h-8 w-8 text-sky-500" />
          <span className="text-xs font-semibold">{t.create.selectMedia}</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>

        {error && (
          <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-500 font-semibold">
            {error}
          </p>
        )}

        <div
          className={cn(
            "mx-auto overflow-hidden rounded-2xl border border-[var(--hava-border)]",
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
          disabled={uploading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0e1e2e] py-3 text-sm font-bold text-white disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.create.uploading}
            </>
          ) : done ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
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
