import { LocationService } from "./LocationService";
import { NavigationAppId, NavigationLinkOption } from "./types";

/**
 * Builds verified external navigation links for Yandex Maps and 2GIS (plus OSM fallback).
 * Never fabricates route availability; passes exact validated destination coordinates.
 */
export function getExternalNavigationOptions(
  rawLat: number,
  rawLng: number,
  placeLabel?: string
): NavigationLinkOption[] {
  const check = LocationService.validateCoordinates(rawLat, rawLng);
  if (!check.valid) return [];

  const { lat, lng } = check;
  const safeLabel = placeLabel
    ? encodeURIComponent(LocationService.sanitizeLocationText(placeLabel, 80))
    : "";

  return [
    {
      id: "yandex",
      label: "Yandex Maps",
      subtitle: "Avto / Piyoda marshrut",
      webUrl: `https://yandex.com/maps/?rtext=~${lat},${lng}&rtt=auto`,
      deepLinkUrl: `yandexmaps://maps.yandex.ru/?rtext=~${lat},${lng}&rtt=auto`,
    },
    {
      id: "twogis",
      label: "2GIS",
      subtitle: "Shahar va ko‘cha xaritasi",
      webUrl: safeLabel
        ? `https://2gis.uz/geo/${lng},${lat}?m=${lng}%2C${lat}%2F16`
        : `https://2gis.uz/geo/${lng},${lat}`,
      deepLinkUrl: `dgis://2gis.ru/routeSearch/rsType/car/to/${lng},${lat}`,
    },
    {
      id: "osm",
      label: "OpenStreetMap",
      subtitle: "Ochiq veb-xarita",
      webUrl: `https://www.openstreetmap.org/directions?to=${lat}%2C${lng}`,
      deepLinkUrl: `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=16/${lat}/${lng}`,
    },
  ];
}

/**
 * Attempts to launch the selected navigation app on mobile, safely falling back
 * to its verified web version if the native app does not intercept.
 */
export function openExternalNavigation(option: NavigationLinkOption): void {
  if (typeof window === "undefined") return;

  const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  if (!isMobile || option.deepLinkUrl.startsWith("https://")) {
    window.open(option.webUrl, "_blank", "noopener,noreferrer");
    return;
  }

  let appOpened = false;
  const onBlur = () => {
    appOpened = true;
    window.removeEventListener("blur", onBlur);
  };
  window.addEventListener("blur", onBlur);

  window.location.href = option.deepLinkUrl;

  window.setTimeout(() => {
    window.removeEventListener("blur", onBlur);
    if (!appOpened && !document.hidden) {
      window.open(option.webUrl, "_blank", "noopener,noreferrer");
    }
  }, 900);
}

export function getNavigationOptionById(
  id: NavigationAppId,
  lat: number,
  lng: number,
  placeLabel?: string
): NavigationLinkOption | null {
  return (
    getExternalNavigationOptions(lat, lng, placeLabel).find((o) => o.id === id) ??
    null
  );
}

export const NavigationService = {
  getOptions: getExternalNavigationOptions,
  open: openExternalNavigation,
  getById: getNavigationOptionById,
};
