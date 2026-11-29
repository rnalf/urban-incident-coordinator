"use client";

import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { IncidentReport, PriorityLevel } from "@/types";

interface LeafletMapProps {
  mode: "picker" | "heatmap" | "incident-detail";
  center?: [number, number];
  zoom?: number;
  incidents?: IncidentReport[];
  selectedIncident?: IncidentReport | null;
  onSelectIncident?: (incident: IncidentReport) => void;
  onPickLocation?: (lat: number, lng: number, addressSuggestion?: string) => void;
  height?: string;
  interactive?: boolean;
}

const PRIORITY_COLORS: Record<PriorityLevel, string> = {
  P1: "#ef4444", // Red (Critical)
  P2: "#f97316", // Orange (High)
  P3: "#eab308", // Yellow (Medium)
  P4: "#3b82f6", // Blue (Low)
};

export default function LeafletMap({
  mode,
  center = [-6.2297, 106.8306],
  zoom = 13,
  incidents = [],
  selectedIncident,
  onSelectIncident,
  onPickLocation,
  height = "400px",
  interactive = true,
}: LeafletMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center,
      zoom,
      zoomControl: interactive,
      dragging: interactive,
      scrollWheelZoom: interactive,
    });

    // Pilih penyedia tile lewat NEXT_PUBLIC_MAP_TILE: esri (default) | osm | carto.
    // CARTO sejak ~Agustus 2026 mewajibkan API key (parameter `?key=`), kalau tidak
    // tile-nya jadi watermark "API KEY REQUIRED".
    // Default ESRI: gratis, tanpa key, dan tidak memblokir IP demo seperti OSM.
    const provider = (process.env.NEXT_PUBLIC_MAP_TILE || "esri").toLowerCase();
    const cartoKey = process.env.NEXT_PUBLIC_CARTO_API_KEY;

    const osmAttribution =
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    let tileUrl: string;
    let attribution: string;

    if (provider === "carto" && cartoKey) {
      tileUrl = `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png?key=${cartoKey}`;
      attribution = `&copy; <a href="https://carto.com/">CARTO</a> ${osmAttribution}`;
    } else if (provider === "esri") {
      tileUrl =
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
      attribution =
        'Tiles &copy; <a href="https://www.esri.com/">Esri</a>, HERE, Garmin, OpenStreetMap contributors';
    } else {
      tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
      attribution = osmAttribution;
    }

    L.tileLayer(tileUrl, {
      attribution,
      maxZoom: 19,
      ...(tileUrl.includes("{s}") ? { subdomains: "abcd" } : {}),
    }).addTo(map);

    const markerGroup = L.layerGroup().addTo(map);
    markersRef.current = markerGroup;
    mapInstanceRef.current = map;

    // If picker mode, handle map clicks
    if (mode === "picker" && onPickLocation) {
      map.on("click", (e: L.LeafletMouseEvent) => {
        const { lat, lng } = e.latlng;
        if (pickerMarkerRef.current) {
          pickerMarkerRef.current.setLatLng([lat, lng]);
        } else {
          const pinIcon = L.divIcon({
            className: "custom-pin",
            html: `
              <div style="background-color: #ef4444; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.8); display: flex; align-items: center; justify-content: center;">
                <div style="width: 6px; height: 6px; background-color: white; border-radius: 50%;"></div>
              </div>
            `,
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          });
          const marker = L.marker([lat, lng], { icon: pinIcon, draggable: true }).addTo(map);
          marker.on("dragend", () => {
            const pos = marker.getLatLng();
            onPickLocation(pos.lat, pos.lng);
          });
          pickerMarkerRef.current = marker;
        }
        onPickLocation(lat, lng);
      });
    }

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  // Update map when center / mode changes
  useEffect(() => {
    if (!mapInstanceRef.current) return;
    mapInstanceRef.current.setView(center, zoom);
  }, [center[0], center[1], zoom]);

  // Update markers
  useEffect(() => {
    if (!mapInstanceRef.current || !markersRef.current) return;
    markersRef.current.clearLayers();

    if (mode === "heatmap" || mode === "incident-detail") {
      incidents.forEach((inc) => {
        const isSelected = selectedIncident?.id === inc.id;
        const color =
          inc.id === "INC-2026-0891" ? PRIORITY_COLORS.P1 :
          inc.category === "Bencana" ? PRIORITY_COLORS.P1 :
          inc.category === "Infrastruktur" ? PRIORITY_COLORS.P2 : PRIORITY_COLORS.P3;

        // Custom pulsing marker for high priority
        const iconHtml = `
          <div style="position: relative; display: flex; align-items: center; justify-content: center;">
            ${isSelected ? `<span style="position: absolute; width: 34px; height: 34px; border-radius: 50%; background-color: ${color}; opacity: 0.4; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></span>` : ""}
            <div style="width: ${isSelected ? "26px" : "20px"}; height: ${isSelected ? "26px" : "20px"}; border-radius: 50%; background: ${color}; border: 2px solid #ffffff; box-shadow: 0 4px 10px rgba(0,0,0,0.3); display: flex; align-items: center; justify-content: center; color: white; font-size: 10px; font-weight: bold;">
              !
            </div>
          </div>
        `;

        const customIcon = L.divIcon({
          className: "incident-map-marker",
          html: iconHtml,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });

        const marker = L.marker([inc.location.latitude, inc.location.longitude], {
          icon: customIcon,
        });

        const popupContent = `
          <div style="font-family: sans-serif; font-size: 12px; min-width: 180px; padding: 4px;">
            <div style="font-weight: 700; color: #1e293b; margin-bottom: 2px;">${inc.title}</div>
            <div style="color: #64748b; font-size: 11px; margin-bottom: 6px;">📍 ${inc.location.address}</div>
            <div style="display: flex; gap: 4px; align-items: center;">
              <span style="background: ${color}20; color: ${color}; font-weight: 600; padding: 2px 6px; border-radius: 4px; font-size: 10px;">
                ${inc.category}
              </span>
              <span style="font-size: 10px; color: #94a3b8;">${inc.timestamp}</span>
            </div>
          </div>
        `;

        marker.bindPopup(popupContent);

        marker.on("click", () => {
          if (onSelectIncident) {
            onSelectIncident(inc);
          }
        });

        markersRef.current?.addLayer(marker);

        // Add radius buffer circle around critical incident to simulate impact zone
        if (isSelected || inc.id === "INC-2026-0891") {
          const circle = L.circle([inc.location.latitude, inc.location.longitude], {
            color,
            fillColor: color,
            fillOpacity: 0.12,
            radius: 350,
            weight: 1.5,
          });
          markersRef.current?.addLayer(circle);
        }
      });
    }

    if (mode === "picker" && center) {
      if (!pickerMarkerRef.current && mapInstanceRef.current) {
        const pinIcon = L.divIcon({
          className: "custom-pin",
          html: `
            <div style="background-color: #ef4444; width: 22px; height: 22px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(239, 68, 68, 0.8); display: flex; align-items: center; justify-content: center;">
              <div style="width: 6px; height: 6px; background-color: white; border-radius: 50%;"></div>
            </div>
          `,
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        });
        const marker = L.marker(center, { icon: pinIcon, draggable: true }).addTo(mapInstanceRef.current);
        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          if (onPickLocation) onPickLocation(pos.lat, pos.lng);
        });
        pickerMarkerRef.current = marker;
      } else if (pickerMarkerRef.current) {
        pickerMarkerRef.current.setLatLng(center);
      }
    }
  }, [mode, incidents, selectedIncident, center]);

  return (
    <div className="relative w-full overflow-hidden rounded-lg border border-slate-200 shadow-sm dark:border-slate-800">
      <div ref={mapContainerRef} style={{ height, width: "100%" }} />
    </div>
  );
}
