import { MapTileProvider } from "./types";

const CARTO_VOYAGER_PROVIDER: MapTileProvider = {
  id: "carto_voyager",
  name: "CARTO Voyager (OpenStreetMap)",
  tileUrl: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
  attribution: "&copy; OpenStreetMap contributors &copy; CARTO",
  maxZoom: 19,
  subdomains: ["a", "b", "c", "d"],
};

const OSM_STANDARD_PROVIDER: MapTileProvider = {
  id: "osm_standard",
  name: "OpenStreetMap Standard",
  tileUrl: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 18,
};

/**
 * Adapter-based map tile provider resolver.
 * Supports swapping tile servers via NEXT_PUBLIC_MAP_TILE_URL without touching UI components,
 * and falls back cleanly between compliant providers on tile network errors.
 */
export function getActiveMapTileProvider(): MapTileProvider {
  const customUrl = process.env.NEXT_PUBLIC_MAP_TILE_URL?.trim();
  if (customUrl) {
    return {
      id: "custom_env",
      name: "Configured Map Tile Provider",
      tileUrl: customUrl,
      attribution:
        process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION?.trim() ||
        "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    };
  }
  return CARTO_VOYAGER_PROVIDER;
}

export function getFallbackMapTileProvider(currentId: string): MapTileProvider {
  if (currentId === OSM_STANDARD_PROVIDER.id) {
    return CARTO_VOYAGER_PROVIDER;
  }
  return OSM_STANDARD_PROVIDER;
}

export const MapService = {
  getActiveProvider: getActiveMapTileProvider,
  getFallbackProvider: getFallbackMapTileProvider,
  providers: {
    CARTO_VOYAGER_PROVIDER,
    OSM_STANDARD_PROVIDER,
  },
};
