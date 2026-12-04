"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { createPopupContent } from "./MapPopup";

export interface ProgramItem {
  id: string;
  nama: string;
  alamat: string;
  wilayah: string;
  status: "Pengajuan" | "Pengerjaan" | "Rumah Terbangun" | "Dibayarkan";
  lat: number;
  lng: number;
  biaya: number;
}

// Koordinat tengah dan level zoom untuk setiap wilayah
export const WILAYAH_COORDINATES: Record<string, { center: [number, number]; zoom: number }> = {
  Semua: { center: [-6.215, 106.845], zoom: 12 },
  "Jakarta Pusat": { center: [-6.186, 106.834], zoom: 13 },
  "Jakarta Utara": { center: [-6.138, 106.884], zoom: 13 },
  "Jakarta Barat": { center: [-6.168, 106.763], zoom: 13 },
  "Jakarta Selatan": { center: [-6.261, 106.810], zoom: 13 },
  "Jakarta Timur": { center: [-6.225, 106.900], zoom: 13 },
  "Kepulauan Seribu": { center: [-5.612, 106.560], zoom: 11 },
};

//  menghubungkan nama kecamatan dari file GeoJSON (feature.properties.name)
export const KECAMATAN_TO_WILAYAH: Record<string, string> = {
  // Jakarta Pusat
  GAMBIR: "Jakarta Pusat", "SAWAH BESAR": "Jakarta Pusat", KEMAYORAN: "Jakarta Pusat",
  SENEN: "Jakarta Pusat", "CEMPAKA PUTIH": "Jakarta Pusat", MENTENG: "Jakarta Pusat",
  "TANAH ABANG": "Jakarta Pusat", "JOHAR BARU": "Jakarta Pusat",

  // Jakarta Utara
  PENJARINGAN: "Jakarta Utara", "TANJUNG PRIOK": "Jakarta Utara", KOJA: "Jakarta Utara",
  CILINCING: "Jakarta Utara", PADEMANGAN: "Jakarta Utara", "KELAPA GADING": "Jakarta Utara",

  // Jakarta Barat
  CENGKARENG: "Jakarta Barat", "GROGOL PETAMBURAN": "Jakarta Barat", "TAMAN SARI": "Jakarta Barat",
  TAMBORA: "Jakarta Barat", "KEBON JERUK": "Jakarta Barat", KALIDERES: "Jakarta Barat",
  PALMERAH: "Jakarta Barat", KEMBANGAN: "Jakarta Barat",

  // Jakarta Selatan
  TEBET: "Jakarta Selatan", SETIABUDI: "Jakarta Selatan", "MAMPANG PRAPATAN": "Jakarta Selatan",
  "PASAR MINGGU": "Jakarta Selatan", "KEBAYORAN LAMA": "Jakarta Selatan", CILANDAK: "Jakarta Selatan",
  "KEBAYORAN BARU": "Jakarta Selatan", PANCORAN: "Jakarta Selatan", JAGAKARSA: "Jakarta Selatan",
  PESANGGRAHAN: "Jakarta Selatan",

  // Jakarta Timur
  MATRAMAN: "Jakarta Timur", PULOGADUNG: "Jakarta Timur", JATINEGARA: "Jakarta Timur",
  "KRAMAT JATI": "Jakarta Timur", "PASAR REBO": "Jakarta Timur", CAKUNG: "Jakarta Timur",
  "DUREN SAWIT": "Jakarta Timur", MAKASAR: "Jakarta Timur", CIRACAS: "Jakarta Timur",
  CIPAYUNG: "Jakarta Timur",
};

// Pilihan warna garis dan arsir untuk setiap wilayah
export const WILAYAH_COLORS: Record<string, { stroke: string; fill: string }> = {
  "Jakarta Pusat": { stroke: "#d97706", fill: "#f59e0b" },
  "Jakarta Utara": { stroke: "#0284c7", fill: "#38bdf8" },
  "Jakarta Barat": { stroke: "#7c3aed", fill: "#a78bfa" },
  "Jakarta Selatan": { stroke: "#059669", fill: "#10b981" },
  "Jakarta Timur": { stroke: "#e11d48", fill: "#f43f5e" },
  "Kepulauan Seribu": { stroke: "#0d9488", fill: "#14b8a6" },
};

// Konfigurasi warna latar dan ikon pin berdasarkan status pekerjaan
const PIN_CONFIG = {
  Pengajuan: {
    bg: "#2563eb",
    svg: `<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>`,
  },
  Pengerjaan: {
    bg: "#ea580c",
    svg: `<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>`,
  },
  "Rumah Terbangun": {
    bg: "#ec4899",
    svg: `<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>`,
  },
  Dibayarkan: {
    bg: "#10b981",
    svg: `<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>`,
  },
};

// Membuat tampilan visual pin marker di peta
const createCustomPinIcon = (status: ProgramItem["status"]) => {
  const { bg, svg } = PIN_CONFIG[status];
  return L.divIcon({
    className: "custom-map-pin",
    iconSize: [34, 44],
    iconAnchor: [17, 44],
    popupAnchor: [0, -40],
    html: `
      <div style="position:relative; width:34px; height:44px; filter: drop-shadow(0 4px 6px rgba(0,0,0,0.5)); cursor:pointer;">
        <svg viewBox="0 0 34 42" fill="none" style="width:100%; height:100%;">
          <path d="M17 0C7.61 0 0 7.61 0 17C0 26.5 14.5 40 16.2 41.5C16.65 41.9 17.35 41.9 17.8 41.5C19.5 40 34 26.5 34 17C34 7.61 26.39 0 17 0Z" fill="${bg}"/>
          <circle cx="17" cy="17" r="13" fill="white" fill-opacity="0.25"/>
          <g transform="translate(8.5, 8.5) scale(0.72)" stroke="white" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none">
            ${svg}
          </g>
        </svg>
      </div>
    `,
  });
};

interface MapProps {
  items: ProgramItem[];
  selectedWilayah?: string;
  onSelectWilayah?: (wilayah: string) => void;
}

export default function MapComponent({
  items,
  selectedWilayah = "Semua",
  onSelectWilayah,
}: MapProps) {
  // Referensi elemen DOM dan instance Leaflet
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const geoJsonLayerRef = useRef<L.GeoJSON | null>(null);
  const isInitialLoadedRef = useRef(false);

  // Status tampilan peta: standar (jalan) atau satelit
  const [basemapMode, setBasemapMode] = useState<"standard" | "satellite">("standard");
  const standardLayerRef = useRef<L.TileLayer | null>(null);
  const satelliteLayerRef = useRef<L.TileLayer | null>(null);

  // Mengatur warna dan ketebalan arsir batas kecamatan:
  // 1. Membaca nama kecamatan dari file GeoJSON (feature.properties.name)
  // 2. Mencari nama kota di kamus KECAMATAN_TO_WILAYAH (misal: "KALIDERES" -> "Jakarta Barat")
  // 3. Jika cocok dengan wilayah yang dipilih, warnanya ditebalkan; jika tidak, dibuat pudar
  const getFeatureStyle = (feature: any, currentWilayah: string): L.PathOptions => {
    const name = feature.properties.name.toUpperCase();
    const wilayah = KECAMATAN_TO_WILAYAH[name];
    const color = WILAYAH_COLORS[wilayah];

    const isMatch = currentWilayah === "Semua" || currentWilayah === wilayah;

    // Tampilan awal saat semua wilayah dipilih
    if (currentWilayah === "Semua") {
      return {
        color: color.stroke,
        weight: 1.8,
        opacity: 0.85,
        fillColor: color.fill,
        fillOpacity: 0.16,
        dashArray: "3, 4",
      };
    }

    // Tampilan saat wilayah ini cocok dengan yang dipilih (tebal & terang) vs wilayah lain (pudar)
    return {
      color: color.stroke,
      weight: isMatch ? 3.0 : 1.0,
      opacity: isMatch ? 1.0 : 0.35,
      fillColor: color.fill,
      fillOpacity: isMatch ? 0.28 : 0.05,
      dashArray: isMatch ? "" : "2, 4",
    };
  };

  // Inisialisasi peta Leaflet saat komponen pertama kali dimuat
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

    // Tombol zoom di kanan bawah
    L.control.zoom({ position: "bottomright" }).addTo(map);

    // Layer peta Google Maps standar
    const standardLayer = L.tileLayer(
      "https://mt{s}.google.com/vt/lyrs=m&hl=id&gl=id&x={x}&y={y}&z={z}",
      { subdomains: ["0", "1", "2", "3"], maxZoom: 20, attribution: "&copy; Google Maps" }
    );
    standardLayerRef.current = standardLayer;

    // Layer citra satelit Google Maps
    const satelliteLayer = L.tileLayer(
      "https://mt{s}.google.com/vt/lyrs=y&hl=id&gl=id&x={x}&y={y}&z={z}",
      { subdomains: ["0", "1", "2", "3"], maxZoom: 20, attribution: "&copy; Google Maps Satelit" }
    );
    satelliteLayerRef.current = satelliteLayer;

    standardLayer.addTo(map);

    // Wadah layer untuk menampung seluruh pin marker rumah
    const markersLayer = L.layerGroup().addTo(map);
    markersLayerRef.current = markersLayer;

    // Memuat file GeoJSON 
    let isMounted = true;
    fetch("/jakarta-kecamatan.geojson")
      .then((res) => res.json())
      .then((geoData) => {
        if (!isMounted || !mapRef.current) return;

        // 42 potongan kecamatan ke map
        const geoJsonLayer = L.geoJSON(geoData, {
          style: (feature) => getFeatureStyle(feature, selectedWilayah),
          onEachFeature: (feature, layer) => {
            // 'layer' = Gambar fisik area di layar yang bisa disentuh mouse
            // 'feature.properties.name' = Membaca nama kecamatan dari file GeoJSON (misal: "KALIDERES")
            const name = feature.properties.name;
            const wilayah = KECAMATAN_TO_WILAYAH[name.toUpperCase()];
            const color = WILAYAH_COLORS[wilayah];

            // Info tooltip saat kursor mouse diarahkan ke kecamatan
            layer.bindTooltip(
              `<div style="font-size: 11px;">
                <div style="font-weight: 700;">Kec. ${name}</div>
                <div style="color: ${color.stroke}; font-weight: 600; font-size: 10px;">${wilayah}</div>
              </div>`,
              { sticky: true, direction: "top", opacity: 0.95 }
            );

            // Interaksi saat kursor menyentuh atau mengklik gambar fisik kecamatan
            layer.on({
              click: () => onSelectWilayah?.(wilayah), // Mengirim kota hasil pencocokan (misal: "Jakarta Barat")
              mouseover: (e) => e.target.setStyle({ fillOpacity: 0.38, weight: 2.8 }),
              mouseout: (e) => geoJsonLayerRef.current?.resetStyle(e.target),
            });
          },
        }).addTo(mapRef.current);

        geoJsonLayerRef.current = geoJsonLayer;
      })
      .catch((err) => console.warn("Gagal memuat batas kecamatan:", err));

    // Menyesuaikan ukuran kanvas peta setelah elemen siap
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 500);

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

  // Mengganti layer antara peta standar dan satelit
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

  // Memperbarui pin marker ketika data daftar rumah berubah
  useEffect(() => {
    if (!markersLayerRef.current) return;
    markersLayerRef.current.clearLayers();

    items.forEach((item) => {
      const marker = L.marker([item.lat, item.lng], {
        icon: createCustomPinIcon(item.status),
      });

      // Zoom masuk  saat pin diklik
      marker.on("click", () => {
        mapRef.current?.flyTo([item.lat, item.lng], 19, {
          duration: 1.2,
          easeLinearity: 0.25,
        });
      });
      // Auto-zoom saat pin diklik 
      marker.on("click", () => {
        mapRef.current?.flyTo([item.lat, item.lng], 19, {
          duration: 1.2,
          easeLinearity: 0.25,
        });
      });

      marker.bindPopup(createPopupContent(item), {
        autoPan: true,
        autoPanPadding: [50, 50],
      });
      marker.addTo(markersLayerRef.current!);
    });
  }, [items]);

  // Memperbarui warna arsir poligon ketika filter wilayah berubah
  useEffect(() => {
    if (!geoJsonLayerRef.current) return;
    geoJsonLayerRef.current.setStyle((feature) => getFeatureStyle(feature, selectedWilayah));
  }, [selectedWilayah]);

  // Animasi kamera meluncur (flyTo) menuju wilayah yang dipilih
  useEffect(() => {
    if (!mapRef.current) return;
    const target = WILAYAH_COORDINATES[selectedWilayah] || WILAYAH_COORDINATES["Semua"];

    // Lewati animasi saat halaman baru dibuka
    if (!isInitialLoadedRef.current) {
      isInitialLoadedRef.current = true;
      if (selectedWilayah === "Semua") return;
    }

    mapRef.current.flyTo(target.center, target.zoom, {
      duration: 1.4,
      easeLinearity: 0.25,
    });
  }, [selectedWilayah]);

  // Listener tombol refresh untuk mengembalikan peta ke posisi awal DKI Jakarta
  useEffect(() => {
    const handleReset = () => {
      if (!mapRef.current) return;
      mapRef.current.closePopup();
      mapRef.current.flyTo([-6.215, 106.845], 12, {
        duration: 1.2,
        easeLinearity: 0.25,
      });
    };
    window.addEventListener("resetMap", handleReset);
    return () => window.removeEventListener("resetMap", handleReset);
  }, []);

  return (
    <div className="relative w-full h-full">
      {/* Kanvas utama peta Leaflet */}
      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: "100%",
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
        }}
      />

      {/* Kontrol di sudut kiri bawah */}
      <div className="absolute bottom-4 left-4 z-[400] flex flex-col gap-2">
        {/* Kotak legenda warna wilayah */}
        <div className="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl p-2.5 shadow-md flex flex-col gap-1.5 text-[10.5px]">
          <span className="font-bold text-slate-700 text-[10px] uppercase tracking-wider">
            Wilayah Administrasi
          </span>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
            {[
              { nama: "Jakarta Pusat", color: "#f59e0b", border: "#d97706" },
              { nama: "Jakarta Utara", color: "#38bdf8", border: "#0284c7" },
              { nama: "Jakarta Barat", color: "#a78bfa", border: "#7c3aed" },
              { nama: "Jakarta Selatan", color: "#10b981", border: "#059669" },
              { nama: "Jakarta Timur", color: "#f43f5e", border: "#e11d48" },
            ].map((w) => (
              <button
                key={w.nama}
                onClick={() => onSelectWilayah?.(w.nama)}
                className={`flex items-center gap-1.5 px-1 py-0.5 rounded text-left transition cursor-pointer ${selectedWilayah === w.nama
                  ? "bg-slate-100 font-bold"
                  : "hover:bg-slate-50 text-slate-600"
                  }`}
                title={`Fokus ke ${w.nama}`}
              >
                <span
                  className="w-3 h-3 rounded-xs shrink-0 border"
                  style={{
                    backgroundColor: w.color,
                    borderColor: w.border,
                    opacity: selectedWilayah === "Semua" || selectedWilayah === w.nama ? 0.8 : 0.35,
                  }}
                />
                <span className="truncate">{w.nama}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Tombol pengalih peta standar atau satelit */}
        <div className="bg-white/95 backdrop-blur-sm border border-slate-200/90 rounded-xl p-1 shadow-md flex items-center gap-1 text-xs font-bold text-slate-700 w-fit">
          <button
            onClick={() => setBasemapMode("standard")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${basemapMode === "standard"
              ? "bg-[#2B5748] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
              }`}
          >
            Peta
          </button>
          <button
            onClick={() => setBasemapMode("satellite")}
            className={`px-3 py-1.5 rounded-lg transition cursor-pointer ${basemapMode === "satellite"
              ? "bg-[#2B5748] text-white shadow-xs"
              : "text-slate-600 hover:bg-slate-100"
              }`}
          >
            Satelit
          </button>
        </div>
      </div>
    </div>
  );
}
