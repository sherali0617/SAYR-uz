"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Film,
  Image as ImageIcon,
  Loader2,
  ShieldCheck,
  Camera, Hash, ImagePlus, MapPin, PencilLine, X, Video,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { uploadMediaToSupabase } from "@/lib/supabase/storage";
import { moderateText, verifyMediaMagicBytes } from "@/lib/security";
import { PostLocationPicker } from "@/components/map/PostLocationPicker";
import { PostLocationData } from "@/services/location/types";
import { cn } from "@/lib/utils";

function CreateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "reel" ? "reel" : "post";

  const { t, pick, locale } = useLanguage();
  const { authLoading, role, currentUser, destinations, addUserPost, addUserReel } =
    useAppState();

  const defaultDest = destinations[0];
  const [mode, setMode] = useState<"post" | "reel">(initialMode);
  const [destinationSlug, setDestinationSlug] = useState(
    defaultDest?.slug || ""
  );
  const [postLocation, setPostLocation] = useState<PostLocationData>(() => ({
    destinationSlug: defaultDest?.slug || "tashkent-city-park",
    latitude: defaultDest?.coordinates.lat ?? 41.3156,
    longitude: defaultDest?.coordinates.lng ?? 69.2485,
    placeName: defaultDest ? pick(defaultDest.name) : "Tashkent City Parki",
    address: defaultDest ? pick(defaultDest.address) : "Toshkent",
    locationSource: "catalog",
    locationVerified: true,
  }));
  const [caption, setCaption] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>(
    ""
  );
  const [isVideo, setIsVideo] = useState(false);
  const [error, setError] = useState("");
  const [verifiedFile, setVerifiedFile] = useState(false);
  const [frameMode, setFrameMode] = useState<"landscape" | "portrait" | "reel">(
    initialMode === "reel" ? "reel" : "landscape"
  );
  const [uploading, setUploading] = useState(false);
  const [done, setDone] = useState(false);
  const gallery = React.useRef<HTMLInputElement>(null);
  const camera = React.useRef<HTMLInputElement>(null);
  const video = React.useRef<HTMLInputElement>(null);
  const captionField = React.useRef<HTMLTextAreaElement>(null);
  const guest = role === "guest" || !currentUser;
  React.useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);
  const resetFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");
    setVerifiedFile(false);
    setIsVideo(false);
    setError("");
  };

  if (authLoading) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <div className="hava-card rounded-3xl p-8 text-center space-y-3 animate-pulse">
          <div className="mx-auto h-10 w-10 rounded-full bg-[var(--hava-ice-soft)]" />
          <div className="mx-auto h-4 w-44 rounded-full bg-[var(--hava-border)]" />
          <div className="mx-auto h-3 w-64 rounded-full bg-[var(--hava-border)]/70" />
        </div>
      </div>
    );
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");

    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";

    const magic = await verifyMediaMagicBytes(file);
    if (!magic.ok || !magic.kind) {
      setError(magic.error || t.create.invalidFile);
      return;
    }

    const objUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setIsVideo(magic.kind === "video");
    setVerifiedFile(true);
    setPreviewUrl(objUrl);

    if (magic.kind === "video") {
      setMode("reel");
      const vid = document.createElement("video");
      vid.preload = "metadata";
      vid.onloadedmetadata = () => {
        setFrameMode(vid.videoWidth > vid.videoHeight ? "landscape" : "reel");
      };
      vid.src = objUrl;
    } else {
      const img = new window.Image();
      img.onload = () => {
        setFrameMode(img.width >= img.height ? "landscape" : "portrait");
      };
      img.src = objUrl;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (guest) { router.push("/auth"); return; }
    if (uploading || done) return;
    if (!selectedFile || !verifiedFile) { setError(t.create.selectMedia); return; }
    if (!caption.trim()) { captionField.current?.focus(); return; }
    setError("");

    const mod = moderateText(caption, { maxLength: 600 });
    if (!mod.ok || !mod.sanitized) {
      setError(mod.messageUz || "Matn platforma qoidalariga mos emas.");
      return;
    }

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
      const res = await addUserReel(
        destinationSlug,
        finalUrl,
        mod.sanitized,
        isVideo
      );
      setUploading(false);
      if (!res.ok) {
        setError(res.error || "Videoni saqlashda xatolik yuz berdi.");
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/reels"), 700);
    } else {
      const res = await addUserPost(
        postLocation.destinationSlug || destinationSlug,
        finalUrl,
        mod.sanitized,
        postLocation
      );
      setUploading(false);
      if (!res.ok) {
        setError(res.error || "Postni saqlashda xatolik yuz berdi.");
        return;
      }
      setDone(true);
      setTimeout(() => router.push("/"), 700);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-5 space-y-3">
      <div className="hava-card flex items-center gap-3 rounded-3xl p-4">
        <PencilLine className="text-[var(--hava-ice)]"/>
        <div><h1 className="text-lg font-extrabold">{t.create.title}</h1>
        <p className="text-xs opacity-70">{t.create.subtitle}</p></div>
      </div>
      <div className="hava-card grid grid-cols-3 rounded-full p-1 text-xs font-semibold">
        <button aria-pressed={mode === "post"} onClick={() => { if (isVideo) resetFile(); setMode("post"); }}
          className={cn("sayr-mode",mode === "post" && "sayr-active")}><ImageIcon size={19}/>Post</button>
        <button aria-pressed={mode === "reel"} onClick={() => setMode("reel")}
          className={cn("sayr-mode",mode === "reel" && "sayr-active")}><Film size={19}/>Reels</button>
        <button onClick={() => video.current?.click()} className="sayr-mode"><Video size={19}/>Video</button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-3">
        <input hidden ref={gallery} type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={handleFileChange}/>
        <input hidden ref={camera} type="file" accept="image/*" capture="environment" onChange={handleFileChange}/>
        <input hidden ref={video} type="file" accept="video/mp4,video/webm" onChange={handleFileChange}/>
        <div className="hava-card rounded-3xl p-3">
          <div className="rounded-2xl border border-dashed border-[var(--hava-ice)]/40 p-3">
            <button type="button" className="flex w-full flex-col items-center gap-2 py-4 text-sm font-bold" onClick={() => gallery.current?.click()}>
              <ImagePlus size={34} className="text-[var(--hava-ice)]"/>{t.create.selectMedia}
            </button>
            <div className="grid grid-cols-2 gap-2 text-sm font-semibold">
              <button type="button" className="sayr-mode bg-[var(--hava-bg)]" onClick={() => gallery.current?.click()}><ImageIcon size={17}/>{locale === "uz" ? "Galereya" : locale === "ru" ? "Галерея" : "Gallery"}</button>
              <button type="button" className="sayr-mode bg-[var(--hava-bg)]" onClick={() => camera.current?.click()}><Camera size={17}/>{locale === "uz" ? "Kamera" : locale === "ru" ? "Камера" : "Camera"}</button>
            </div>
          </div>
        </div>
        {error && (
          <p className="rounded-xl bg-rose-500/15 px-3 py-2 text-xs text-rose-500 font-semibold">
            {error}
          </p>
        )}

        {selectedFile && <div className="hava-card rounded-3xl p-3">
          <button type="button" aria-label={t.explore.resetFilters} onClick={resetFile} className="ml-auto block p-2"><X size={18}/></button>
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <div className="flex items-center gap-1.5">
              {(
                [
                  { id: "landscape", label: "Keng 16:9" },
                  { id: "portrait", label: "Klassik 4:5" },
                  { id: "reel", label: "Reels 9:16" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFrameMode(opt.id)}
                  className={cn(
                    "rounded-full px-3 py-1 font-semibold border transition",
                    frameMode === opt.id
                      ? "bg-[#0b1622] text-white border-[#0b1622]"
                      : "border-[var(--hava-border)] opacity-70 hover:opacity-100"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            {verifiedFile && (
              <span className="inline-flex items-center gap-1 text-[var(--hava-ice)] font-semibold">
                <ShieldCheck className="h-3.5 w-3.5" />
                {mode === "reel" && !isVideo
                  ? "Foto-reel (jonli rasm)"
                  : "Xavfsiz fayl"}
              </span>
            )}
          </div>

          <div
            className={cn(
              "mx-auto overflow-hidden rounded-2xl border border-[var(--hava-border)] bg-[#0b1622]",
              frameMode === "reel"
                ? "aspect-[9/16] max-w-[220px]"
                : frameMode === "portrait"
                ? "aspect-[4/5] max-w-[280px]"
                : "aspect-video w-full"
            )}
          >
            {isVideo ? (
              <video
                src={previewUrl}
                controls
                className="h-full w-full object-contain"
              />
            ) : (
              <img
                src={previewUrl}
                alt="Preview"
                className="h-full w-full object-cover"
              />
            )}
          </div>
        </div>
        </div>}
        <div className="hava-card rounded-3xl p-4">
        <label className="block space-y-1.5 text-xs">
          <span className="opacity-75">{t.create.captionLabel}</span>
          <textarea
            ref={captionField} maxLength={600} rows={2}
            required={!guest}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            className="w-full rounded-xl border border-[var(--hava-border)] bg-[var(--hava-bg)] px-3.5 py-2.5 text-sm outline-none"
          />
        </label>
          <div className="flex items-center justify-between mt-2 text-xs">
            <button type="button" className="flex items-center gap-1 font-bold" onClick={() => {
              setCaption(value => (value + (value ? " #" : "#")).slice(0,600));
              captionField.current?.focus();
            }}><Hash size={15}/>Hashtag</button>
            <span>{caption.length}/600</span>
          </div>
        </div>
        <details className="hava-card rounded-3xl p-4">
          <summary className="cursor-pointer text-sm font-semibold"><MapPin className="inline mr-2" size={17}/>{t.create.selectPlace}</summary>
          <div className="mt-3">
        {mode === "post" ? (
          <PostLocationPicker
            value={postLocation}
            onChange={(next) => {
              setPostLocation(next);
              if (next.destinationSlug && next.destinationSlug !== "custom-pin") {
                setDestinationSlug(next.destinationSlug);
              }
            }}
          />
        ) : (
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
        )}
          </div>
        </details>
        {guest ? <Link className="sayr-mode sayr-active text-sm font-bold" href="/auth">{t.profile.goLogin}</Link> : (
        <button
          type="submit"
          disabled={uploading || done}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1f5c47] py-3 text-sm font-bold text-white hover:bg-[#2b755b] transition disabled:opacity-60"
        >
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t.create.uploading}
            </>
          ) : done ? (
            <>
              <CheckCircle2 className="h-4 w-4" />
              {t.create.success}
            </>
          ) : (
            t.create.publish
          )}
        </button>)}
      </form>
    </div>
  );
}

export default function CreatePage() {
  return (
    <Suspense
      fallback={<div className="p-10 text-center text-sm">Loading...</div>}
    >
      <CreateContent />
    </Suspense>
  );
}
