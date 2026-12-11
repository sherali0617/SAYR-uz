import { MapTileProvider } from "./types";

const OSM_STANDARD_PROVIDER: MapTileProvider = {
  id: "osm_standard",
  name: "OpenStreetMap Standard",
  tileUrl: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution: "&copy; OpenStreetMap contributors",
  maxZoom: 18,
};

/**
 * Adapter-based map tile provider resolver.
 * Set NEXT_PUBLIC_MAP_TILE_URL (+ optional NEXT_PUBLIC_MAP_TILE_ATTRIBUTION)
 * to switch seamlessly to MapTiler, Mapbox, Stadia, or a self-hosted tile server.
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
  return OSM_STANDARD_PROVIDER;
}

export function getFallbackMapTileProvider(): MapTileProvider {
  return OSM_STANDARD_PROVIDER;
}

export const MapService = {
  getActiveProvider: getActiveMapTileProvider,
  getFallbackProvider: getFallbackMapTileProvider,
  providers: {
    OSM_STANDARD_PROVIDER,
  },
};
