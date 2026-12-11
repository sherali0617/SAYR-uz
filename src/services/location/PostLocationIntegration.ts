import { LocationService } from "./LocationService";
import { LocationSource, PostLocationData } from "./types";

export interface BuildPostLocationInput {
  destinationSlug?: string;
  latitude: number;
  longitude: number;
  placeName: string;
  address?: string;
  locationSource: LocationSource;
}

export type BuildPostLocationResult =
  | { ok: true; data: PostLocationData }
  | { ok: false; error: string };

/**
 * Validates and builds the persisted location payload attached to a social post.
 */
export function buildPostLocationPayload(
  input: BuildPostLocationInput
): BuildPostLocationResult {
  const coordCheck = LocationService.validateCoordinates(
    input.latitude,
    input.longitude
  );
  if (!coordCheck.valid) {
    return {
      ok: false,
      error: coordCheck.error || "Yaroqsiz koordinatalar.",
    };
  }

  const cleanName = LocationService.sanitizeLocationText(input.placeName, 120);
  if (cleanName.length < 2) {
    return {
      ok: false,
      error: "Joy nomi kamida 2 ta belgidan iborat bo‘lishi kerak.",
    };
  }

  const cleanAddress = input.address
    ? LocationService.sanitizeLocationText(input.address, 200)
    : undefined;

  const cleanSlug =
    LocationService.sanitizeLocationText(input.destinationSlug || "", 80) ||
    "custom-pin";

  const validSource: LocationSource =
    input.locationSource === "catalog" ||
    input.locationSource === "search" ||
    input.locationSource === "map_pick"
      ? input.locationSource
      : "map_pick";

  return {
    ok: true,
    data: {
      destinationSlug: cleanSlug,
      latitude: coordCheck.lat,
      longitude: coordCheck.lng,
      placeName: cleanName,
      address: cleanAddress || undefined,
      locationSource: validSource,
      locationVerified: validSource === "catalog",
    },
  };
}

export const PostLocationIntegration = {
  buildPayload: buildPostLocationPayload,
};
