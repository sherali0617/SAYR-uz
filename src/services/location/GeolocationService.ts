import { Locale } from "@/types/hava";
import { Coordinates, GeolocationErrorCode, GeolocationResult } from "./types";

const CACHE_TTL_MS = 30_000;
const GEO_TIMEOUT_MS = 8_000;
const ACCURACY_WARNING_METERS = 2500;

let cachedCoords: Coordinates | null = null;
let cachedAt = 0;
let inFlightPromise: Promise<GeolocationResult> | null = null;

function formatGeoError(code: GeolocationErrorCode, locale: Locale): string {
  const messages: Record<GeolocationErrorCode, Record<Locale, string>> = {
    unsupported: {
      uz: "Brauzeringiz GPS joylashuvni qo‘llab-quvvatlamaydi.",
      ru: "Ваш браузер не поддерживает геолокацию.",
      en: "Geolocation is not supported by your browser.",
    },
    permission_denied: {
      uz: "Joylashuvga ruxsat berilmadi. Brauzer sozlamasidan ruxsat bering.",
      ru: "Доступ к геолокации запрещён. Разрешите его в настройках браузера.",
      en: "Location permission was denied. Enable it in browser settings.",
    },
    unavailable: {
      uz: "GPS signali topilmadi. Internet yoki joylashuv xizmatini tekshiring.",
      ru: "Сигнал GPS недоступен. Проверьте сеть или службы геолокации.",
      en: "Location information is currently unavailable.",
    },
    timeout: {
      uz: "Joylashuvni aniqlash vaqti tugadi. Qayta urinib ko‘ring.",
      ru: "Превышено время ожидания геолокации. Попробуйте снова.",
      en: "Location request timed out. Please try again.",
    },
    inaccurate: {
      uz: "GPS aniqligi juda past. Ochiqroq joyda qayta urining.",
      ru: "Точность GPS слишком низкая. Попробуйте снова.",
      en: "GPS reading accuracy is too low.",
    },
  };
  return messages[code][locale] || messages[code].uz;
}

/**
 * Single-flight, cached browser Geolocation wrapper.
 * Prevents excessive GPS polling and enforces accuracy/permission checks.
 * Live coordinates remain strictly client-side unless the user explicitly shares a post pin.
 */
export async function getCurrentPosition(
  options: { forceRefresh?: boolean; locale?: Locale } = {}
): Promise<GeolocationResult> {
  const locale = options.locale ?? "uz";
  const now = Date.now();

  if (!options.forceRefresh && cachedCoords && now - cachedAt < CACHE_TTL_MS) {
    return {
      ok: true,
      coords: cachedCoords,
      fromCache: true,
      lowAccuracyWarning:
        typeof cachedCoords.accuracyMeters === "number" &&
        cachedCoords.accuracyMeters > ACCURACY_WARNING_METERS,
    };
  }

  if (typeof window === "undefined" || !("geolocation" in navigator)) {
    return {
      ok: false,
      errorCode: "unsupported",
      message: formatGeoError("unsupported", locale),
    };
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = new Promise<GeolocationResult>((resolve) => {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const accuracyMeters = Number.isFinite(pos.coords.accuracy)
          ? Math.round(pos.coords.accuracy)
          : undefined;

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
          resolve({
            ok: false,
            errorCode: "unavailable",
            message: formatGeoError("unavailable", locale),
          });
          return;
        }

        const coords: Coordinates = {
          lat,
          lng,
          accuracyMeters,
          timestamp: pos.timestamp || Date.now(),
        };
        cachedCoords = coords;
        cachedAt = Date.now();

        resolve({
          ok: true,
          coords,
          fromCache: false,
          lowAccuracyWarning:
            typeof accuracyMeters === "number" &&
            accuracyMeters > ACCURACY_WARNING_METERS,
        });
      },
      (err) => {
        let errorCode: GeolocationErrorCode = "unavailable";
        if (err.code === err.PERMISSION_DENIED) {
          errorCode = "permission_denied";
        } else if (err.code === err.TIMEOUT) {
          errorCode = "timeout";
        }
        resolve({
          ok: false,
          errorCode,
          message: formatGeoError(errorCode, locale),
        });
      },
      {
        enableHighAccuracy: true,
        timeout: GEO_TIMEOUT_MS,
        maximumAge: CACHE_TTL_MS,
      }
    );
  }).finally(() => {
    inFlightPromise = null;
  });

  return inFlightPromise;
}

export function getCachedPosition(): Coordinates | null {
  if (!cachedCoords || Date.now() - cachedAt >= CACHE_TTL_MS * 4) {
    return null;
  }
  return cachedCoords;
}

export const GeolocationService = {
  getCurrentPosition,
  getCachedPosition,
};
