"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  ProgramItem,
  WILAYAH_COORDINATES,
  KECAMATAN_TO_WILAYAH,
  WILAYAH_COLORS,
} from "./MapComponent";

interface AdminMapPickerProps {
  items: ProgramItem[];
  lat: number | null;
  lng: number | null;
  wilayah: string;
  editingId: string | null;
  onPickLocation: (lat: number, lng: number, detectedWilayah?: string) => void;
  onSelectExisting?: (item: ProgramItem) => void;
}

const STATUS_DOT_COLOR: Record<ProgramItem["status"], string> = {
  Pengajuan: "#2563eb",
  Pengerjaan: "#ea580c",
  "Rumah Terbangun": "#ec4899",
  Dibayarkan: "#10b981",
};

// Pin target aktif (dapat digeser untuk presisi koordinat rumah)
const createPickerPinIcon = () =>
  L.divIcon({
    className: "custom-picker-pin",
    iconSize: [38, 48],
    iconAnchor: [19, 48],
    html: `
      <div style="position:relative; width:38px; height:48px; filter: drop-shadow(0 4px 8px rgba(0,0,0,0.45)); cursor:grab;">
        <svg viewBox="0 0 38 48" fill="none" style="width:100%; height:100%;">
          <path d="M19 0C8.5 0 0 8.5 0 19C0 29.8 16.2 45.2 18.1 47C18.6 47.5 19.4 47.5 19.9 47C21.8 45.2 38 29.8 38 19C38 8.5 29.5 0 19 0Z" fill="#2B5748"/>
          <circle cx="19" cy="18" r="8" fill="#ffffff"/>
          <circle cx="19" cy="18" r="4" fill="#2B5748"/>
        </svg>
      </div>
    `,
  });

export default function AdminMapPicker({
  items,
  lat,
  lng,
  wilayah,
  editingId,
  onPickLocation,
  onSelectExisting,
}: AdminMapPickerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const existingLayerRef = useRef<L.LayerGroup | null>(null);
  const pickerMarkerRef = useRef<L.Marker | null>(null);
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
  const onPickRef = useRef(onPickLocation);
  const onSelectExistingRef = useRef(onSelectExisting);

  const [basemapMode, setBasemapMode] = useState<"standard" | "satellite">("standard");
  const standardLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);

  useEffect(() => {
    onPickRef.current = onPickLocation;
  }, [onPickLocation]);

  useEffect(() => {
    onSelectExistingRef.current = onSelectExisting;
  }, [onSelectExisting]);

  // Inisialisasi peta picker Leaflet
  useEffect(() => {
    if (!containerRef.current) return;

    if (mapRef.current) {
      mapRef.current.remove();
      mapRef.current = null;
    }

    const map = L.map(containerRef.current, {
      center: [-6.215, 106.845],
      zoom: 12,
      zoomControl: false,
    });
    mapRef.current = map;

    L.control.zoom({ position: "bottomright" }).addTo(map);

    const standardLayer = L.tileLayer(
      "https://mt{s}.google.com/vt/lyrs=m&hl=id&gl=id&x={x}&y={y}&z={z}",
      { subdomains: ["0", "1", "2", "3"], maxZoom: 20, attribution: "&copy; Google Maps" }
    );
    standardLayerRef.current = standardLayer;

    const satelliteLayer = L.tileLayer(
      "https://mt{s}.google.com/vt/lyrs=y&hl=id&gl=id&x={x}&y={y}&z={z}",
      { subdomains: ["0", "1", "2", "3"], maxZoom: 20, attribution: "&copy; Google Maps Satelit" }
    );
    satelliteLayerRef.current = satelliteLayer;

    standardLayer.addTo(map);

    const existingLayer = L.layerGroup().addTo(map);
    existingLayerRef.current = existingLayer;

    // Muat batas kecamatan agar admin mudah melihat wilayah & deteksi otomatis wilayah saat klik
    let isMounted = true;
    fetch("/jakarta-kecamatan.geojson")
      .then((res) => res.json())
      .then((geoData) => {
        if (!isMounted || !mapRef.current) return;

        const geoLayer = L.geoJSON(geoData, {
          style: (feature) => {
            const name = feature?.properties?.name?.toUpperCase() || "";
            const w = KECAMATAN_TO_WILAYAH[name];
            const color = WILAYAH_COLORS[w] || WILAYAH_COLORS["Jakarta Pusat"];
            return {
              color: color.stroke,
              weight: 1.5,
              opacity: 0.75,
              fillColor: color.fill,
              fillOpacity: 0.12,
              dashArray: "3, 4",
            };
          },
          onEachFeature: (feature, layer) => {
            const name = feature.properties.name;
            const detectedWilayah = KECAMATAN_TO_WILAYAH[name.toUpperCase()];

            layer.bindTooltip(
              `<div style="font-size: 10.5px; font-weight: 700;">Kec. ${name} (${detectedWilayah})</div>`,
              { sticky: true, direction: "top", opacity: 0.9 }
            );

            // Klik di dalam poligon kecamatan mengisi koordinat sekaligus mendeteksi wilayahnya
            layer.on("click", (e: L.LeafletMouseEvent) => {
              L.DomEvent.stopPropagation(e);
              const pickedLat = Number(e.latlng.lat.toFixed(6));
              const pickedLng = Number(e.latlng.lng.toFixed(6));
              onPickRef.current(pickedLat, pickedLng, detectedWilayah);
            });
          },
        }).addTo(mapRef.current);

        geoJsonLayerRef.current = geoLayer;
      })
      .catch((err) => console.warn("Gagal memuat batas kecamatan:", err));

    // Fallback klik di luar poligon (misal Kepulauan Seribu atau area perbatasan)
    map.on("click", (e: L.LeafletMouseEvent) => {
      const pickedLat = Number(e.latlng.lat.toFixed(6));
      const pickedLng = Number(e.latlng.lng.toFixed(6));
      onPickRef.current(pickedLat, pickedLng);
    });

    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 450);

    return () => {
      isMounted = false;
      clearTimeout(t1);
      clearTimeout(t2);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Switch basemap Peta vs Satelit
  useEffect(() => {
    if (!mapRef.current || !standardLayerRef.current || !satelliteLayerRef.current) return;
    if (basemapMode === "satellite") {
      mapRef.current.removeLayer(standardLayerRef.current);
      mapRef.current.addLayer(satelliteLayerRef.current);
    } else {
      mapRef.current.removeLayer(satelliteLayerRef.current);
      mapRef.current.addLayer(standardLayerRef.current);
    }
  }, [basemapMode]);

  // Render titik rumah eksisting di peta agar admin tidak input dobel
  useEffect(() => {
    if (!existingLayerRef.current) return;
    existingLayerRef.current.clearLayers();

    items.forEach((item) => {
      // Lewati item yang sedang diedit karena digantikan oleh pin target
      if (editingId && item.id === editingId) return;

      const dotColor = STATUS_DOT_COLOR[item.status] || "#2B5748";
      const circle = L.circleMarker([item.lat, item.lng], {
        radius: 6,
        color: "#ffffff",
        weight: 2,
        fillColor: dotColor,
        fillOpacity: 0.9,
      });

      circle.bindTooltip(
        `<div style="font-size: 11px;">
          <div style="font-weight: 700;">${item.id} • ${item.nama}</div>
          <div style="font-size: 10px; color: #475569;">${item.alamat} (${item.status})</div>
          <div style="font-size: 9.5px; color: #2B5748; font-weight: 600;">Klik titik untuk edit</div>
        </div>`,
        { direction: "top", offset: [0, -6] }
      );

      circle.on("click", (e: L.LeafletMouseEvent) => {
        L.DomEvent.stopPropagation(e);
        onSelectExistingRef.current?.(item);
      });

      circle.addTo(existingLayerRef.current!);
    });
  }, [items, editingId]);

  // Tampilkan & sinkronkan pin target yang dapat digeser (draggable)
  useEffect(() => {
    if (!mapRef.current) return;

    if (lat === null || lng === null || Number.isNaN(lat) || Number.isNaN(lng)) {
      if (pickerMarkerRef.current) {
        mapRef.current.removeLayer(pickerMarkerRef.current);
        pickerMarkerRef.current = null;
      }
      return;
    }

    if (!pickerMarkerRef.current) {
      const marker = L.marker([lat, lng], {
        icon: createPickerPinIcon(),
        draggable: true,
        zIndexOffset: 1000,
      }).addTo(mapRef.current);

      marker.on("dragend", () => {
        const pos = marker.getLatLng();
        onPickRef.current(
          Number(pos.lat.toFixed(6)),
          Number(pos.lng.toFixed(6))
        );
      });

      pickerMarkerRef.current = marker;
    } else {
      pickerMarkerRef.current.setLatLng([lat, lng]);
    }
  }, [lat, lng]);

  // Arahkan kamera saat memilih item edit atau ganti wilayah
  useEffect(() => {
    if (!mapRef.current) return;
    if (editingId && lat !== null && lng !== null) {
      mapRef.current.flyTo([lat, lng], 16, { duration: 1.0 });
    }
  }, [editingId]);

  useEffect(() => {
    if (!mapRef.current || editingId) return;
    const target = WILAYAH_COORDINATES[wilayah] || WILAYAH_COORDINATES["Semua"];
    mapRef.current.flyTo(target.center, target.zoom, { duration: 1.0 });
  }, [wilayah, editingId]);

  return (
    <div
      className="relative w-full h-full z-0 isolate"
      style={{ isolation: "isolate", zIndex: 0 }}
    >
      <div
        ref={containerRef}
        className="w-full h-full cursor-crosshair"
        style={{ position: "absolute", inset: 0 }}
      />

      {/* Petunjuk klik peta */}
      <div className="absolute top-3 left-3 z-[400] bg-white/95 backdrop-blur-sm border border-[#9CB080] px-3 py-1.5 rounded-lg shadow-sm text-[11px] font-semibold text-[#273338] pointer-events-none">
        Klik pada peta untuk menentukan titik rumah, atau klik titik berwarna untuk edit data
      </div>

      {/* Pengalih Peta vs Satelit */}
      <div className="absolute bottom-3 left-3 z-[400] bg-white/95 backdrop-blur-sm border border-slate-200 rounded-lg p-1 shadow-sm flex items-center gap-1 text-[11px] font-bold text-slate-700">
        <button
          type="button"
          onClick={() => setBasemapMode("standard")}
          className={`px-2.5 py-1 rounded-md transition cursor-pointer ${basemapMode === "standard"
            ? "bg-[#2B5748] text-white"
            : "text-slate-600 hover:bg-slate-100"
            }`}
        >
          Peta
        </button>
        <button
          type="button"
          onClick={() => setBasemapMode("satellite")}
          className={`px-2.5 py-1 rounded-md transition cursor-pointer ${basemapMode === "satellite"
            ? "bg-[#2B5748] text-white"
            : "text-slate-600 hover:bg-slate-100"
            }`}
        >
          Satelit
        </button>
      </div>
    </div>
  );
}
