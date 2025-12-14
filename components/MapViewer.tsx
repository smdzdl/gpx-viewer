import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { GpxStats } from '../types';

interface MapViewerProps {
  data: GpxStats | null;
  hoveredPointIndex: number | null;
}

const MapViewer: React.FC<MapViewerProps> = ({ data, hoveredPointIndex }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const polylineRef = useRef<L.Polyline | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);
  const hoverMarkerRef = useRef<L.CircleMarker | null>(null);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    // Default view (World)
    const map = L.map(mapContainerRef.current).setView([0, 0], 2);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    markersRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    // Cleanup
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update Data & Polyline
  useEffect(() => {
    const map = mapInstanceRef.current;
    const markers = markersRef.current;
    
    if (!map || !markers) return;

    // Clear previous layers
    if (polylineRef.current) {
      polylineRef.current.remove();
      polylineRef.current = null;
    }
    // Remove hover marker if exists
    if (hoverMarkerRef.current) {
        hoverMarkerRef.current.remove();
        hoverMarkerRef.current = null;
    }
    markers.clearLayers();

    if (!data || data.points.length === 0) return;

    // Convert points to Leaflet format
    const latLngs = data.points.map(p => [p.lat, p.lon] as [number, number]);

    // Draw Polyline
    const polyline = L.polyline(latLngs, { color: '#3b82f6', weight: 4 }).addTo(map);
    polylineRef.current = polyline;

    // Add Start Marker (Green Circle)
    const startPoint = latLngs[0];
    const startMarker = L.circleMarker(startPoint, {
      radius: 6,
      fillColor: '#22c55e', // green-500
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 1
    }).bindPopup("Start");
    markers.addLayer(startMarker);

    // Add Finish Marker (Red Circle)
    const endPoint = latLngs[latLngs.length - 1];
    const endMarker = L.circleMarker(endPoint, {
      radius: 6,
      fillColor: '#ef4444', // red-500
      color: '#fff',
      weight: 2,
      opacity: 1,
      fillOpacity: 1
    }).bindPopup("Finish");
    markers.addLayer(endMarker);

    // Fit Bounds
    map.fitBounds(polyline.getBounds(), { padding: [50, 50] });

  }, [data]);

  // Handle Hover Effect
  useEffect(() => {
    if (!mapInstanceRef.current || !data) return;

    if (hoveredPointIndex !== null && data.points[hoveredPointIndex]) {
        const point = data.points[hoveredPointIndex];
        const latLng = [point.lat, point.lon] as [number, number];

        if (!hoverMarkerRef.current) {
            hoverMarkerRef.current = L.circleMarker(latLng, {
                radius: 8,
                fillColor: '#2563eb', // blue-600
                color: '#fff',
                weight: 3,
                opacity: 1,
                fillOpacity: 1
            }).addTo(mapInstanceRef.current);
        } else {
            hoverMarkerRef.current.setLatLng(latLng);
            if (!mapInstanceRef.current.hasLayer(hoverMarkerRef.current)) {
                hoverMarkerRef.current.addTo(mapInstanceRef.current);
            }
        }
        // Ensure the marker stays on top of the polyline
        hoverMarkerRef.current.bringToFront();
    } else {
        if (hoverMarkerRef.current) {
            hoverMarkerRef.current.remove();
            hoverMarkerRef.current = null;
        }
    }
  }, [hoveredPointIndex, data]);

  return <div ref={mapContainerRef} className="w-full h-full bg-gray-200" />;
};

export default MapViewer;