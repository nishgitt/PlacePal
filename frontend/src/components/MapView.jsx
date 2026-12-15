import React, { useEffect, useRef } from 'react';
import L from 'leaflet';

export default function MapView({ places, selectedPlace, onSelectPlace, userLocation }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersRef = useRef([]);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    // Center on user location or default Hyderabad coordinates (17.4326, 78.4071)
    const initialLat = userLocation?.lat || 17.4326;
    const initialLng = userLocation?.lng || 78.4071;

    if (!mapInstanceRef.current) {
      // Initialize Leaflet map with OpenStreetMap tiles
      const map = L.map(mapContainerRef.current, {
        center: [initialLat, initialLng],
        zoom: 13,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(map);

      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;

    // Clear previous markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Add User Location Pulse Marker
    const userIcon = L.divIcon({
      className: 'user-marker',
      html: `
        <div style="width: 16px; height: 16px; background-color: #2563eb; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(37,99,235,0.6);"></div>
      `,
      iconSize: [16, 16],
      iconAnchor: [8, 8]
    });
    const userMarker = L.marker([initialLat, initialLng], { icon: userIcon }).addTo(map);
    userMarker.bindTooltip("You are here", { permanent: false, direction: "top" });
    markersRef.current.push(userMarker);

    // Plot Place Markers
    const bounds = L.latLngBounds([[initialLat, initialLng]]);

    places.forEach((place, index) => {
      const isSelected = selectedPlace && selectedPlace.id === place.id;
      const markerColor = isSelected ? '#1d4ed8' : '#0f172a';

      const customIcon = L.divIcon({
        className: 'custom-pin',
        html: `
          <div style="background-color: ${markerColor}; color: white; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 11px; border: 2px solid white; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3);">
            ${index + 1}
          </div>
        `,
        iconSize: [28, 28],
        iconAnchor: [14, 14],
        popupAnchor: [0, -14],
      });

      const marker = L.marker([place.latitude, place.longitude], { icon: customIcon }).addTo(map);

      // Popup Content
      const popupHtml = `
        <div style="font-family: inherit; width: 200px; padding: 2px;">
          <img src="${place.photos?.[0] || ''}" style="width: 100%; height: 90px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
          <div style="font-weight: 700; font-size: 13px; color: #0f172a; margin-bottom: 2px;">${place.name}</div>
          <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">${place.locality} • ⭐ ${place.rating} (${place.user_ratings_total})</div>
          <div style="display: flex; gap: 4px; justify-content: space-between; align-items: center;">
            <span style="font-size: 11px; font-weight: 600; color: #2563eb;">${place.distance_km} km away</span>
            <a href="${place.directions_url}" target="_blank" style="background-color: #2563eb; color: white; padding: 3px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; text-decoration: none;">Directions</a>
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
      marker.on('click', () => onSelectPlace(place));

      markersRef.current.push(marker);
      bounds.extend([place.latitude, place.longitude]);
    });

    if (places.length > 0 && !selectedPlace) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    }
  }, [places, userLocation]);

  // Pan when selectedPlace changes
  useEffect(() => {
    if (mapInstanceRef.current && selectedPlace) {
      mapInstanceRef.current.setView([selectedPlace.latitude, selectedPlace.longitude], 15, {
        animate: true,
      });
    }
  }, [selectedPlace]);

  return (
    <div className="relative w-full h-full min-h-[400px] rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
      <div ref={mapContainerRef} className="w-full h-full" />
      <div className="absolute bottom-3 left-3 z-[1000] bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 shadow-xs flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-ping"></span>
        <span>OpenStreetMap Live Data • Hyderabad</span>
      </div>
    </div>
  );
}
