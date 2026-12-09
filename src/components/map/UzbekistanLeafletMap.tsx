"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Destination } from "@/types/hava";
import { useLanguage } from "@/context/LanguageContext";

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

  const { pick } = useLanguage();

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [40.9, 66.8],
      zoom: 6,
      zoomControl: true,
    });

    // 100% free OpenStreetMap tiles (never requires API key)
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    layerRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const group = layerRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();

    destinations.forEach((d) => {
      const isSelected = d.id === selectedId;
      const pinColor = isSelected || d.isWinterPick ? "#0ea5e9" : "#f59e0b";

      const icon = L.divIcon({
        className: "custom-hava-pin",
        html: `
          <div style="
            width:${isSelected ? 22 : 16}px;
            height:${isSelected ? 22 : 16}px;
            border-radius:9999px;
            background:${pinColor};
            border:3px solid #ffffff;
            box-shadow:0 2px 12px rgba(2,132,199,0.75);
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
          duration: 0.85,
        });
      });
    });

    if (userCoords) {
      const userIcon = L.divIcon({
        className: "user-location-pin",
        html: `<div style="width:16px;height:16px;border-radius:9999px;background:#f59e0b;border:3px solid white;box-shadow:0 0 14px #f59e0b;"></div>`,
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
      className={`w-full ${heightClass} rounded-[24px] overflow-hidden border border-[var(--hava-border)] shadow-xl z-10`}
    />
  );
}
