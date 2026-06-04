'use client';

import { useEffect, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

import type { MapMarker } from '@/types';

const MapContainer = dynamic(
  () => import('react-leaflet').then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer = dynamic(
  () => import('react-leaflet').then((m) => m.TileLayer),
  { ssr: false }
);
const Marker = dynamic(
  () => import('react-leaflet').then((m) => m.Marker),
  { ssr: false }
);
const Popup = dynamic(
  () => import('react-leaflet').then((m) => m.Popup),
  { ssr: false }
);
const Circle = dynamic(
  () => import('react-leaflet').then((m) => m.Circle),
  { ssr: false }
);

interface WeatherMapProps {
  center: [number, number];
  markers: MapMarker[];
  zoom?: number;
}

function MapInner({ center, markers, zoom = 10 }: WeatherMapProps) {
  const L = useMemo(() => {
    if (typeof window !== 'undefined') {
      return require('leaflet');
    }
    return null;
  }, []);

  useEffect(() => {
    if (L) {
      delete (L.Icon.Default.prototype as Record<string, unknown>)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
    }
  }, [L]);

  const bounds = useMemo(() => {
    if (L && markers.length > 0) {
      return markers.map((m) => [m.lat, m.lng] as [number, number]);
    }
    return [center];
  }, [L, markers, center]);

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className="w-full h-full rounded-2xl"
      zoomControl={false}
      scrollWheelZoom={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {markers.map((marker, index) => (
        <Marker key={index} position={[marker.lat, marker.lng]}>
          <Popup>
            <div className="text-center">
              <p className="font-semibold text-sm">{marker.name}</p>
              <p className="text-lg font-bold text-blue-600">
                {Math.round(marker.temp)}°C
              </p>
            </div>
          </Popup>
        </Marker>
      ))}
      {markers.length === 1 && (
        <Circle
          center={[markers[0].lat, markers[0].lng]}
          radius={5000}
          pathOptions={{
            color: 'rgba(59, 130, 246, 0.4)',
            fillColor: 'rgba(59, 130, 246, 0.1)',
            fillOpacity: 0.3,
            weight: 2,
          }}
        />
      )}
      {bounds.length > 1 && L && (
        <FitBounds bounds={bounds} />
      )}
    </MapContainer>
  );
}

function FitBounds({ bounds }: { bounds: [number, number][] }) {
  const map = require('react-leaflet').useMap();
  useEffect(() => {
    if (bounds.length > 0) {
      map.fitBounds(bounds.map((b) => [b[0], b[1]]), { padding: [50, 50] });
    }
  }, [map, bounds]);
  return null;
}

export function WeatherMap(props: WeatherMapProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.5 }}
      className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 dark:border-white/10 rounded-2xl p-1 overflow-hidden"
      style={{ height: 400 }}
    >
      <MapInner {...props} />
    </motion.div>
  );
}
