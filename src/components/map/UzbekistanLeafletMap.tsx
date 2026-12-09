"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Destination } from "@/types/hava";
import { useLanguage } from "@/context/LanguageContext";
import { useAppState } from "@/context/AppStateContext";

interface MapProps {
  destinations: Destination[];
  selectedId: string | null;
  onSelect: (dest: Destination) => void;
  userCoords?: { lat: number; lng: number } | null;
  heightClass?: string;
}

export default function UzbekistanLeafletMap({
  destinations,
  selectedId,
  onSelect,
  userCoords,
  heightClass = "h-[540px]",
}: MapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const tileRef = useRef<L.TileLayer | null>(null);

  const { pick } = useLanguage();
  const { themeMode } = useAppState();

  // Initialize Leaflet once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [40.9, 66.8],
      zoom: 6,
      zoomControl: true,
    });

    const tileUrl =
      themeMode === "day"
        ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

    const tile = L.tileLayer(tileUrl, {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerRef.current = group;
    tileRef.current = tile;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
      tileRef.current = null;
    };
  }, []);

  // Update tiles when themeMode changes
  useEffect(() => {
    if (!tileRef.current) return;
    const nextUrl =
      themeMode === "day"
        ? "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
    tileRef.current.setUrl(nextUrl);
  }, [themeMode]);

  // Render destination markers
  useEffect(() => {
    const group = layerRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    destinations.forEach((d) => {
      const isSelected = d.id === selectedId;
      const pinColor = isSelected || d.isWinterPick ? "#fbbf24" : "#7dd3fc";

      const icon = L.divIcon({
        className: "custom-hava-pin",
        html: `
          <div style="
            width:${isSelected ? 22 : 16}px;
            height:${isSelected ? 22 : 16}px;
            border-radius:9999px;
            background:${pinColor};
            border:3px solid #070b14;
            box-shadow:0 0 18px ${pinColor};
            transition:transform 0.2s ease;
          "></div>
        `,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });

      const marker = L.marker([d.coordinates.lat, d.coordinates.lng], { icon })
        .addTo(group)
        .bindTooltip(`${pick(d.name)} (${d.winterTempC}°C)`, {
          direction: "top",
          offset: [0, -8],
        });

      marker.on("click", () => {
        onSelect(d);
        map.flyTo([d.coordinates.lat, d.coordinates.lng], 9, {
          duration: 0.9,
        });
      });
    });

    if (userCoords) {
      const userIcon = L.divIcon({
        className: "user-location-pin",
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:#38bdf8;border:3px solid white;box-shadow:0 0 16px #38bdf8;"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });
      L.marker([userCoords.lat, userCoords.lng], { icon: userIcon }).addTo(group);
      map.flyTo([userCoords.lat, userCoords.lng], 8, { duration: 1.0 });
    }
  }, [destinations, selectedId, userCoords, pick, onSelect]);

  return (
    <div
      ref={containerRef}
      className={`w-full ${heightClass} rounded-3xl overflow-hidden border border-sky-200/15 shadow-2xl z-10`}
    />
  );
}
