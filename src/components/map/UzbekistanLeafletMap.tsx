"use client";

import React, { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { AlertTriangle, Loader2, RefreshCw } from "lucide-react";
import { Destination } from "@/types/hava";
import { useLanguage } from "@/context/LanguageContext";
import { MapService } from "@/services/location/MapService";
import { LocationService } from "@/services/location/LocationService";
import { MapTileProvider } from "@/services/location/types";

interface MapProps {
  destinations: Destination[];
  selectedId: string | null;
  onSelect: (dest: Destination) => void;
  userCoords?: { lat: number; lng: number } | null;
  heightClass?: string;
  pickMode?: boolean;
  pickedCoords?: { lat: number; lng: number } | null;
  onPickCoords?: (coords: { lat: number; lng: number }) => void;
  initialCenter?: { lat: number; lng: number };
  fitResults?: boolean;
  focusKey?: number;
  initialZoom?: number;
}

export default function UzbekistanLeafletMap({
  destinations,
  selectedId,
  onSelect,
  userCoords,
  heightClass = "h-[540px]",
  pickMode = false,
  pickedCoords = null,
  onPickCoords,
  initialCenter,
  fitResults,
  focusKey,
  initialZoom,
}: MapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const lastUserFlyRef = useRef<string | null>(null);
  const lastPickedFlyRef = useRef<string | null>(null);
  const pickHandlerRef = useRef(onPickCoords);

  useEffect(() => {
    pickHandlerRef.current = onPickCoords;
  }, [onPickCoords]);

  const initialLat = initialCenter?.lat;
  const initialLng = initialCenter?.lng;

  const { pick, t } = useLanguage();
  const [provider, setProvider] = useState<MapTileProvider>(() =>
    MapService.getActiveProvider()
  );
  const [tilesLoading, setTilesLoading] = useState(true);
  const [tileError, setTileError] = useState(false);
  const triedFallbackRef = useRef(false);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const startLat = initialLat ?? 40.9;
    const startLng = initialLng ?? 66.8;
    const startZoom = initialZoom ?? (initialLat !== undefined ? 13 : 6);

    const map = L.map(containerRef.current, {
      center: [startLat, startLng],
      zoom: startZoom,
      zoomControl: true,
    });

    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerRef.current = group;

    if (pickMode) {
      map.on("click", (ev: L.LeafletMouseEvent) => {
        const check = LocationService.validateCoordinates(
          ev.latlng.lat,
          ev.latlng.lng
        );
        if (check.valid && pickHandlerRef.current) {
          pickHandlerRef.current({ lat: check.lat, lng: check.lng });
        }
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      tileLayerRef.current = null;
    };
  }, [initialLat, initialLng, initialZoom, pickMode]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }

    setTilesLoading(true);
    setTileError(false);
    let errorCount = 0;

    const layer = L.tileLayer(provider.tileUrl, {
      attribution: provider.attribution,
      maxZoom: provider.maxZoom,
      ...(provider.subdomains ? { subdomains: provider.subdomains } : {}),
    });

    layer.on("load", () => {
      setTilesLoading(false);
      setTileError(errorCount >= 4);
    });

    layer.on("tileerror", () => {
      errorCount += 1;
      if (errorCount >= 4) {
        if (!triedFallbackRef.current && provider.id !== MapService.getFallbackProvider().id) {
          triedFallbackRef.current = true;
          setProvider(MapService.getFallbackProvider());
        } else {
          setTilesLoading(false);
          setTileError(true);
        }
      }
    });

    layer.addTo(map);
    tileLayerRef.current = layer;
    return () => {
      layer.off();
      if (map.hasLayer(layer)) map.removeLayer(layer);
      tileLayerRef.current = null;
    };
  }, [provider, initialLat, initialLng, initialZoom, pickMode]);

  useEffect(() => {
    const group = layerRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    destinations.forEach((d) => {
      const check = LocationService.validateCoordinates(
        d.coordinates.lat,
        d.coordinates.lng
      );
      if (!check.valid) return;

      const isSelected = d.id === selectedId;
      const pinColor = isSelected ? "#1f5c47" : "#0b1622";

      const icon = L.divIcon({
        className: "custom-hava-pin",
        html: `
          <div style="
            width:${isSelected ? 22 : 16}px;
            height:${isSelected ? 22 : 16}px;
            border-radius:9999px;
            background:${pinColor};
            border:3px solid #ffffff;
            box-shadow:0 2px 12px rgba(11,22,34,0.45);
          "></div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const marker = L.marker([check.lat, check.lng], { icon, title: pick(d.name) })
        .addTo(group)
        .bindTooltip(`${pick(d.name)} • ${pick(d.city)}`, {
          direction: "top",
          offset: [0, -8],
        });

      marker.on("click", () => {
        onSelect(d);
        if (pickMode && pickHandlerRef.current) {
          pickHandlerRef.current({ lat: check.lat, lng: check.lng });
        }
        if (focusKey === undefined) map.flyTo([check.lat, check.lng], Math.max(map.getZoom(), 10), {
          duration: 0.75,
        });
      });
    });

    if (pickedCoords) {
      const check = LocationService.validateCoordinates(
        pickedCoords.lat,
        pickedCoords.lng
      );
      if (check.valid) {
        const pickedIcon = L.divIcon({
          className: "picked-location-pin",
          html: `<div style="width:22px;height:22px;border-radius:9999px;background:#1f5c47;border:3px solid #ffffff;box-shadow:0 0 0 4px rgba(31,92,71,0.35);"></div>`,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });
        L.marker([check.lat, check.lng], { icon: pickedIcon })
          .addTo(group)
          .bindTooltip(`${check.lat.toFixed(4)}, ${check.lng.toFixed(4)}`, {
            direction: "top",
            offset: [0, -10],
          });
        const pickedKey = `${check.lat},${check.lng}`;
        if (lastPickedFlyRef.current !== pickedKey) {
          lastPickedFlyRef.current = pickedKey;
          map.flyTo([check.lat, check.lng], Math.max(map.getZoom(), 12), {
            duration: 0.65,
          });
        }
      }
    }

    if (userCoords) {
      const check = LocationService.validateCoordinates(
        userCoords.lat,
        userCoords.lng
      );
      if (check.valid) {
        const userIcon = L.divIcon({
          className: "user-location-pin",
          html: `<div style="width:16px;height:16px;border-radius:9999px;background:#f59e0b;border:3px solid white;box-shadow:0 0 14px #f59e0b;"></div>`,
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        });
        L.marker([check.lat, check.lng], { icon: userIcon })
          .addTo(group)
          .bindTooltip(t.map.here, {
            direction: "top",
            offset: [0, -8],
          });

        const userKey = `${check.lat},${check.lng}`;
        if (lastUserFlyRef.current !== userKey) {
          lastUserFlyRef.current = userKey;
          map.flyTo([check.lat, check.lng], 10, { duration: 0.85 });
        }
      }
    }
  }, [destinations, selectedId, userCoords, pickedCoords, pickMode, pick, onSelect, focusKey, t.map.here, initialLat, initialLng, initialZoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitResults === undefined) return;
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [fitResults]);

  const target = focusKey === undefined ? undefined : destinations.find(d => d.id === selectedId);
  useEffect(() => {
    if (!target || !mapRef.current) return;
    const { lat, lng } = target.coordinates;
    if (LocationService.validateCoordinates(lat, lng).valid) {
      mapRef.current.flyTo([lat, lng], 13, { duration: 0.75 });
    }
  }, [target, focusKey]);

  const previousView = useRef<{ center: L.LatLng; zoom: number } | null>(null);
  useEffect(() => {
    const map = mapRef.current;
    if (!map || fitResults === undefined) return;
    if (!fitResults) {
      if (previousView.current && !userCoords) {
        const { center, zoom } = previousView.current;
        map.setView(center, zoom);
      }
      previousView.current = null;
      return;
    }
    previousView.current ??= { center: map.getCenter(), zoom: map.getZoom() };
    const bounds = L.latLngBounds([]);
    for (const { coordinates } of destinations) {
      const point = LocationService.validateCoordinates(coordinates.lat, coordinates.lng);
      if (point.valid) bounds.extend([point.lat, point.lng]);
    }
    if (bounds.isValid()) map.fitBounds(bounds, { padding: [32, 40], maxZoom: 13 });
  }, [fitResults, destinations, userCoords]);

  return (
    <div
      className={`relative w-full ${heightClass} rounded-[24px] overflow-hidden border border-[var(--hava-border)] shadow-xl z-10`}
    >
      <div
        ref={containerRef}
        style={{ isolation: "isolate" }}
        className={`h-full w-full ${pickMode ? "cursor-crosshair" : ""}`}
      />

      {tilesLoading && !tileError && (
        <div className="pointer-events-none absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 rounded-full bg-[#0b1622]/85 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md">
          <Loader2 className="h-3 w-3 animate-spin text-[#8ec9b2]" />
          {t.map.tiles}
        </div>
      )}

      {tileError && (
        <div className="absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-[#0b1622]/92 px-3.5 py-2.5 text-xs text-white backdrop-blur-md border border-white/15">
          <span className="inline-flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0" />
            {t.map.tileError}
          </span>
          <button
            type="button"
            onClick={() => {
              triedFallbackRef.current = false;
              setTileError(false);
              setProvider({ ...MapService.getActiveProvider() });
            }}
            className="inline-flex items-center gap-1 rounded-full bg-[#1f5c47] px-3 py-1 text-[11px] font-bold text-white"
          >
            <RefreshCw className="h-3 w-3" />
            {t.map.retry}
          </button>
        </div>
      )}
    </div>
  );
}
