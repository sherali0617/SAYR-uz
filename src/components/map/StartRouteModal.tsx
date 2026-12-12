"use client";

import type React from "react";
import { useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Copy, ExternalLink, MapPin, Navigation, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { androidGeoLink, NavigationService, nativeMapLink } from "@/services/location/NavigationService";
import type { NavigationLinkOption } from "@/services/location/types";

const key = "sayr.navigation.provider";
const changed = "sayr:navigation-change";

function subscribe(update: () => void) {
  window.addEventListener(changed, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener("storage", update);
  };
}

function preference() {
  try { return localStorage.getItem(key); } catch { return null; }
}

function device() {
  if (/\bSAYRNative\/1\b/.test(navigator.userAgent)) return "native";
  if (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  if (/Mac/.test(navigator.platform)) return "mac";
  return /Android/.test(navigator.userAgent) ? "android" : "desktop";
}

interface Props {
  lat: number;
  lng: number;
  placeName: string;
  address?: string;
  className?: string;
  label?: string;
}

export function StartRouteButton({ lat, lng, placeName, address, className, label }: Props) {
  const { t: { map }, locale } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const coords = useRef<HTMLSpanElement>(null);
  const [copyState, setCopyState] = useState<"copy" | "copied" | "manual">("copy");
  const [mounted, setMounted] = useState(false);
  const [remember, setRemember] = useState(false);
  const platform = useSyncExternalStore(subscribe, device, () => "desktop");
  const mobile = platform === "ios" || platform === "android";
  const saved = useSyncExternalStore(subscribe, preference, () => null);
  const options = NavigationService.getOptions(lat, lng, platform === "ios" || platform === "mac");
  const geo = platform === "android" ? androidGeoLink(lat, lng) : null;
  const preferred = geo ? undefined : options.find(option => option.id === saved);
  if (!options.length) return <span className="text-xs">{map.invalid}</span>;

  function show(event?: React.MouseEvent) {
    event?.stopPropagation();
    setRemember(Boolean(preferred));
    setCopyState("copy");
    setMounted(true);
  }

  function choose(option: NavigationLinkOption) {
    if (geo) {
      if (!option.deepLinkUrl) dialog.current?.close();
      return;
    }
    try {
      if (remember) localStorage.setItem(key, option.id);
      else localStorage.removeItem(key);
      window.dispatchEvent(new Event(changed));
    } catch { /* Browser storage is optional. */ }
    if (!option.deepLinkUrl || !mobile) dialog.current?.close();
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText([lat, lng].join(", "));
      setCopyState("copied");
    } catch {
      if (coords.current) window.getSelection()?.selectAllChildren(coords.current);
      setCopyState("manual");
    }
  }

  const style = className || "flex w-full items-center justify-center gap-2 rounded-full bg-[#12643e] px-4 py-3 text-sm font-bold text-white";
  const text = <><Navigation size={15} className="shrink-0"/><span className={label === address ? "line-clamp-2" : "truncate"}>{label ?? map.start}</span></>;
  if (platform === "native") {
    const href = nativeMapLink(lat, lng, locale);
    return href ? (
      <a href={href} className={style} onClick={event => event.stopPropagation()}>
        {text}
      </a>
    ) : <span className="text-xs">{map.invalid}</span>;
  }

  return (
    <>
      {geo ? (
        <div className="flex min-w-0 items-center gap-1">
          <a className={style} href={geo} onClick={event => event.stopPropagation()}>{text}</a>
          <button type="button" onClick={show} aria-haspopup="dialog" aria-label={map.choose}
            className="grid size-10 shrink-0 place-items-center rounded-full border border-[var(--hava-border)]">
            <ChevronDown size={18}/>
          </button>
        </div>
      ) : preferred ? (
        <div className="flex min-w-0 items-center gap-1">
          <a className={style} href={mobile && preferred.deepLinkUrl || preferred.webUrl}
            target={mobile ? "_self" : "_blank"} rel="noopener noreferrer"
            onClick={() => { if (mobile && preferred.deepLinkUrl) show(); }}>
            {text}
          </a>
          <button type="button" className="grid size-9 shrink-0 place-items-center rounded-full border border-[var(--hava-border)]"
            aria-label={map.change} title={preferred.label} onClick={show}><ChevronDown size={17}/></button>
        </div>
      ) : (
        <button type="button" aria-haspopup="dialog" className={style} onClick={show}>{text}</button>
      )}
      {mounted && <dialog ref={node => {
        dialog.current = node;
        if (node && !node.open) node.showModal();
      }} onClose={() => setMounted(false)} aria-label={map.choose}
        onKeyDown={e => e.stopPropagation()}
        onDoubleClick={e => e.stopPropagation()}
        onClick={e => { e.stopPropagation(); if (e.target === e.currentTarget) dialog.current?.close(); }}
        className="m-auto mb-0 font-normal text-sm max-h-[92dvh] w-full max-w-md rounded-t-3xl bg-[var(--hava-surface)] text-[var(--hava-text)] backdrop:bg-black/55 sm:mb-auto sm:rounded-3xl">
        <div className="space-y-3 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-left">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[var(--hava-ice)]">{map.choose}</p>
              <h2 className="truncate text-lg font-bold">{placeName}</h2>
              {address && <p className="flex gap-1 text-xs opacity-75"><MapPin size={14} className="shrink-0"/>{address}</p>}
            </div>
            <button type="button" aria-label={map.close} className="p-2" onClick={() => dialog.current?.close()}><X size={20}/></button>
          </div>
          <div className="space-y-2">
            {options.map(option => (
              <div key={option.id} className="flex items-center rounded-2xl bg-[var(--hava-bg)] px-4">
                <a href={mobile && option.deepLinkUrl || option.webUrl} rel="noopener noreferrer"
                  target={mobile ? "_self" : "_blank"} onClick={() => choose(option)}
                  className="flex flex-1 items-center gap-2 py-3.5 text-sm font-bold">
                  {option.label}
                  {preferred?.id === option.id && <Check size={16}/>}
                  <ExternalLink size={15} className="ml-auto"/>
                </a>
                {mobile && option.deepLinkUrl &&
                  <a className="ml-4 py-3 text-xs underline" href={option.webUrl} rel="noreferrer">{map.browser}</a>}
              </div>
            ))}
          </div>
          {mobile && <p className="text-xs opacity-75">{map.fallback}</p>}
          {!geo && <label className="flex items-center gap-2 py-1 text-sm">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="size-4 accent-emerald-700"/>
            {map.remember}
          </label>}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--hava-border)] pt-3 text-xs">
            <span ref={coords} className="select-all font-mono">{lat}, {lng}</span>
            <button type="button" onClick={copy} className="flex items-center gap-1 py-2 font-bold text-[var(--hava-ice)]" aria-live="polite">
              {copyState === "copied" ? <Check size={15}/> : <Copy size={15}/>}{map[copyState]}
            </button>
          </div>
        </div>
      </dialog>}
    </>
  );
}
