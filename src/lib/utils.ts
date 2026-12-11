import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatNumber(n: number): string {
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(n);
}

/**
 * Checks whether a media URL points to a playable video stream/file
 * rather than a static image stored in `reels.video_url`.
 */
export function isVideoMediaUrl(url?: string | null): boolean {
  if (!url) return false;
  const trimmed = url.trim().toLowerCase();
  if (!trimmed) return false;
  if (trimmed.startsWith("data:video/") || trimmed.startsWith("blob:")) {
    return !/\.(jpe?g|png|webp|gif|avif|svg)(\?|#|$)/i.test(trimmed);
  }
  return /\.(mp4|webm|mov|m4v|ogg|ogv)(\?|#|$)/i.test(trimmed);
}
