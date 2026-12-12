export type LocationSource = "catalog" | "map_pick" | "search";

export interface Coordinates {
  lat: number;
  lng: number;
  accuracyMeters?: number;
  timestamp?: number;
}

export interface MapTileProvider {
  id: string;
  name: string;
  tileUrl: string;
  attribution: string;
  maxZoom: number;
  subdomains?: string | string[];
}

export type GeolocationErrorCode =
  | "unsupported"
  | "permission_denied"
  | "unavailable"
  | "timeout"
  | "inaccurate";

export type GeolocationResult =
  | {
      ok: true;
      coords: Coordinates;
      fromCache: boolean;
      lowAccuracyWarning?: boolean;
    }
  | {
      ok: false;
      errorCode: GeolocationErrorCode;
      message: string;
    };

export interface PostLocationData {
  destinationSlug: string;
  latitude: number;
  longitude: number;
  placeName: string;
  address?: string;
  locationSource: LocationSource;
  locationVerified: boolean;
}

export type NavigationAppId = "yandex" | "twogis" | "google" | "apple" | "osm";

export interface NavigationLinkOption {
  id: NavigationAppId;
  label: string;
  webUrl: string;
  deepLinkUrl?: string;
}
