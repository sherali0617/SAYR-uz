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
  Camera, CircleDashed, Lock, Hash, ImagePlus, MapPin, PencilLine, X, Video,
} from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";
import { mediaEnabled, saveRestricted } from "@/lib/supabase/restrictedMedia";
import { uploadMediaToSupabase } from "@/lib/supabase/storage";
import { moderateText, verifyMediaMagicBytes } from "@/lib/security";
import { PostLocationPicker } from "@/components/map/PostLocationPicker";
import { PostLocationData } from "@/services/location/types";
import { cn } from "@/lib/utils";

function CreateContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requested = searchParams.get("mode");
  const initialMode = (mediaEnabled && requested === "story") || requested === "reel" ? requested : "post";

  const { t, pick, locale } = useLanguage();
  const { authLoading, supabaseConnected, role, currentUser, destinations, addUserPost, addUserReel } =
    useAppState();

  const defaultDest = destinations[0];
  const [mode, setMode] = useState<"post" | "reel" | "story">(initialMode);
  const [privatePost, setPrivatePost] = useState(false);
  const [extras, setExtras] = useState<File[]>([]);
  const [checking, setChecking] = useState(false);
  const restricted = mode === "story" || privatePost;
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
    setExtras([]);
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

    const files = Array.from(e.target.files ?? []);
    const file = files[0];
    if (!file) return;
    e.target.value = "";
    const append = mediaEnabled && mode === "post" && !privatePost && !!selectedFile && !isVideo;
    const count = files.length + (append ? 1 + extras.length : 0);
    if (count > 5) return setError(t.create.maxImages);
    setChecking(true);
    const results = await Promise.all(files.map(verifyMediaMagicBytes))
      .catch(() => null).finally(() => setChecking(false));
    if (!results) return setError(t.create.invalidFile);
    const invalid = results.find(result => !result.ok || !result.kind);
    if (invalid) return setError(invalid.error || t.create.invalidFile);
    const magic = results[0];
    if (files.length > 1 && (!mediaEnabled || restricted || mode !== "post" || results.some(r => r.kind !== "image"))) {
      return setError(t.create.maxImages);
    }
    if (append && magic.kind === "image") {
      setExtras(prev => [...prev, ...files]);
      return;
    }
    setExtras(files.slice(1));
    const objUrl = URL.createObjectURL(file);
    setSelectedFile(file);
    setIsVideo(magic.kind === "video");
    setVerifiedFile(true);
    setPreviewUrl(objUrl);

    if (magic.kind === "video") {
      if (!restricted) setMode("reel");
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
    if (checking || uploading || done) return;
    if (!selectedFile || !verifiedFile) { setError(t.create.selectMedia); return; }
    if (!caption.trim()) { captionField.current?.focus(); return; }
    setError("");

    const mod = moderateText(caption, { maxLength: 600 });
    if (!mod.ok || !mod.sanitized) {
      setError(mod.messageUz || "Matn platforma qoidalariga mos emas.");
      return;
    }

    if (restricted && !supabaseConnected) return setError(t.create.needsDb);
    setUploading(true);
    try {
      if (restricted) {
        await saveRestricted(selectedFile, mode === "story" ? "story" : "private", mod.sanitized, currentUser.id);
        setDone(true);
        router.push(mode === "story" ? "/chat" : "/me?tab=posts");
        return;
      }
      const galleryUrls: string[] = [];
      for (const file of extras) {
        const result = await uploadMediaToSupabase(file, currentUser.id, "posts");
        if (!result.url || result.error) throw new Error("Upload failed");
        galleryUrls.push(result.url);
      }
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
          postLocation,
          galleryUrls
        );
        if (!res.ok) {
          setError(res.error || "Postni saqlashda xatolik yuz berdi.");
          return;
        }
        setDone(true);
        setTimeout(() => router.push("/"), 700);
      }
    } catch {
      setError(t.create.mediaError);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-5 space-y-3">
      <div className="hava-card flex items-center gap-3 rounded-3xl p-4">
        <PencilLine className="text-[var(--hava-ice)]"/>
        <div><h1 className="text-lg font-extrabold">{t.create.title}</h1>
        <p className="text-xs opacity-70">{t.create.subtitle}</p></div>
      </div>
      <fieldset disabled={checking || uploading || done} className={cn("hava-card grid rounded-full p-1 text-xs font-semibold", mediaEnabled ? "grid-cols-4" : "grid-cols-3")}>
        <button aria-pressed={mode === "post"} onClick={() => { if (mode !== "post") { resetFile(); setPrivatePost(false); setMode("post"); } }}
          className={cn("sayr-mode",mode === "post" && "sayr-active")}><ImageIcon size={19}/>Post</button>
        <button aria-pressed={mode === "reel"} onClick={() => { if (mode !== "reel") { resetFile(); setPrivatePost(false); setMode("reel"); } }}
          className={cn("sayr-mode",mode === "reel" && "sayr-active")}><Film size={19}/>Reels</button>
        {mediaEnabled && <button aria-pressed={mode === "story"} onClick={() => { if (mode !== "story") { resetFile(); setPrivatePost(false); setMode("story"); } }}
          className={cn("sayr-mode",mode === "story" && "sayr-active")}><CircleDashed size={19}/>Story</button>}
        <button onClick={() => video.current?.click()} className="sayr-mode"><Video size={19}/>Video</button>
      </fieldset>
      <form onSubmit={handleSubmit}>
        <fieldset className="space-y-3 min-w-0" disabled={checking || uploading || done}>
        <input hidden multiple={mediaEnabled && mode === "post" && !privatePost} ref={gallery} type="file" accept="image/jpeg,image/png,image/webp,video/mp4,video/webm" onChange={handleFileChange}/>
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

        {mediaEnabled && mode === "post" && !privatePost && <p className="text-xs text-center">{t.create.maxImages}</p>}
        {extras.length > 0 && <div className="grid grid-cols-4 gap-2">
          {extras.map((file,index) => <ExtraPhoto key={index} file={file} remove={() => setExtras(prev => prev.filter((_,i) => i !== index))}/>)}
        </div>}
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
        {mode === "story" ? <p className="hava-card rounded-2xl p-4 text-sm">{t.create.storyHint}</p> :
          mediaEnabled && mode === "post" && (
            <label className="hava-card flex items-center gap-2 rounded-2xl p-4 text-sm">
              <Lock size={17}/>{t.create.audience}
              <select className="ml-auto bg-[var(--hava-surface)] rounded-full p-2" value={privatePost ? "private" : "public"}
                onChange={e => {
                  if (extras.length || isVideo) resetFile();
                  setPrivatePost(e.target.value === "private");
                }}>
                <option value="public">{t.categories.all}</option>
                <option value="private">{t.create.onlyMe}</option>
              </select>
            </label>
          )}
        {restricted && !supabaseConnected && <p role="status" className="hava-card rounded-xl p-3 text-sm">{t.create.needsDb}</p>}
        {!restricted && <details className="hava-card rounded-3xl p-4">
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
        </details>}
        {guest ? <Link className="sayr-mode sayr-active text-sm font-bold" href="/auth">{t.profile.goLogin}</Link> : (
        <button
          type="submit"
          disabled={checking || uploading || done || (restricted && !supabaseConnected)}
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
        </fieldset>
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

function ExtraPhoto({file, remove}: {file: File; remove: () => void}) {
  const ref = React.useRef<HTMLImageElement>(null);
  const { t } = useLanguage();
  React.useEffect(() => {
    const url = URL.createObjectURL(file);
    if (ref.current) ref.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return <button type="button" className="relative" aria-label={t.create.removeMedia} onClick={remove}>
    <img ref={ref} alt={file.name} className="aspect-square rounded-xl object-cover"/>
    <X className="absolute top-1 right-1 rounded-full bg-black/70 text-white" size={18}/>
  </button>;
}
