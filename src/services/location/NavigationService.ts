import { LocationService } from "./LocationService";
import type { NavigationLinkOption } from "./types";

// No origin: the external navigator handles GPS and route calculation.
export function getExternalNavigationOptions(
  rawLat: number,
  rawLng: number,
  appleDevice = false
): NavigationLinkOption[] {
  const { valid, lat, lng } = LocationService.validateCoordinates(rawLat, rawLng);
  if (!valid) return [];
  const point = encodeURIComponent([lat, lng].join(","));
  const options: NavigationLinkOption[] = [
    { id: "yandex", label: "Yandex Maps",
      webUrl: `https://yandex.ru/maps/?rtext=~${point}&rtt=auto` },
    { id: "google", label: "Google Maps",
      webUrl: `https://www.google.com/maps/dir/?api=1&destination=${point}&travelmode=driving&dir_action=navigate` },
    // 2GIS expects longitude first.
    { id: "twogis", label: "2GIS",
      webUrl: `https://2gis.uz/geo/${lng},${lat}?m=${lng}%2C${lat}%2F16`,
      deepLinkUrl: `dgis://2gis.ru/routeSearch/rsType/car/to/${lng},${lat}` },
  ];
  if (appleDevice) options.push({
    id: "apple", label: "Apple Maps",
    webUrl: `https://maps.apple.com/?daddr=${point}&dirflg=d`,
  });
  options.push({ id: "osm", label: "OpenStreetMap",
    webUrl: `https://www.openstreetmap.org/directions?to=${point}` });
  return options;
}

export const NavigationService = { getOptions: getExternalNavigationOptions };

export function nativeMapLink(lat: number, lng: number, locale: "uz" | "ru" | "en") {
  const point = LocationService.validateCoordinates(lat, lng);
  if (!point.valid) return null;
  const query = new URLSearchParams({
    lat: String(point.lat), lng: String(point.lng), lang: locale,
  });
  return "sayr://maps?" + query;
}

// No package name: Android resolves the user's compatible map apps.
export function androidGeoLink(lat: number, lng: number) {
  const point = LocationService.validateCoordinates(lat, lng);
  if (!point.valid) return null;
  const pair = [point.lat, point.lng].join(",");
  return "geo:" + pair + "?q=" + pair;
}
