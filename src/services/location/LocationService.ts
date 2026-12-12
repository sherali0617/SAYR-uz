import { sanitizePlainText } from "@/lib/security";
import { haversineKm } from "@/lib/search";
import type { Locale } from "@/types/hava";
import type { Coordinates } from "./types";

export interface CoordinateValidationResult {
  valid: boolean;
  lat: number;
  lng: number;
  error?: string;
}

/**
 * Validates and normalizes geographic coordinates to 6 decimal places (~0.11m precision).
 */
export function validateCoordinates(
  rawLat: unknown,
  rawLng: unknown
): CoordinateValidationResult {
  const parse = (value: unknown) => typeof value === "number" ? value :
    typeof value === "string" && value.trim() ? Number(value) : NaN;
  const lat = parse(rawLat);
  const lng = parse(rawLng);

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
    return { valid: false, lat: 0, lng: 0, error: "Koordinatalar son bo‘lishi kerak." };
  }
  if (lat < -90 || lat > 90) {
    return { valid: false, lat: 0, lng: 0, error: "Kenglik (latitude) -90 dan +90 gacha bo‘lishi kerak." };
  }
  if (lng < -180 || lng > 180) {
    return { valid: false, lat: 0, lng: 0, error: "Uzunlik (longitude) -180 dan +180 gacha bo‘lishi kerak." };
  }
  if (Math.abs(lat) < 0.0001 && Math.abs(lng) < 0.0001) {
    return { valid: false, lat: 0, lng: 0, error: "Haqiqiy manzil nuqtasini tanlang (0, 0 ruxsat etilmaydi)." };
  }

  return {
    valid: true,
    lat: Number(lat.toFixed(6)),
    lng: Number(lng.toFixed(6)),
  };
}

export function isWithinUzbekistan(lat: number, lng: number): boolean {
  return lat >= 37.0 && lat <= 45.7 && lng >= 55.9 && lng <= 73.3;
}

export function calculateDistanceKm(
  from: Pick<Coordinates, "lat" | "lng">,
  to: Pick<Coordinates, "lat" | "lng">
): number | null {
  const a = validateCoordinates(from.lat, from.lng);
  const b = validateCoordinates(to.lat, to.lng);
  if (!a.valid || !b.valid) return null;
  return haversineKm({ lat: a.lat, lng: a.lng }, { lat: b.lat, lng: b.lng });
}

export function formatDistance(km: number, locale: Locale = "uz"): string {
  if (km < 1) {
    const meters = Math.max(10, Math.round(km * 1000));
    return `${meters} m`;
  }
  const rounded = km < 10 ? km.toFixed(1) : Math.round(km).toString();
  return locale === "ru" ? `${rounded} км` : `${rounded} km`;
}

export function sanitizeLocationText(raw: string, maxLength = 140): string {
  return sanitizePlainText(raw, maxLength);
}

export const LocationService = {
  validateCoordinates,
  isWithinUzbekistan,
  calculateDistanceKm,
  formatDistance,
  sanitizeLocationText,
};
