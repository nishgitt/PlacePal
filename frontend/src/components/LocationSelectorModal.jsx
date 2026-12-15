import React, { useState } from 'react';
import { X, MapPin, Navigation, Search, Check, Sparkles, Loader2 } from 'lucide-react';

const POPULAR_AREAS = [
  { name: "Attapur", locality: "Pillar 140 - 150, PVNR Expressway", lat: 17.3694, lng: 78.4358 },
  { name: "Jubilee Hills", locality: "Road 36 & 45", lat: 17.4326, lng: 78.4071 },
  { name: "Banjara Hills", locality: "Road 1, 10 & 14", lat: 17.4156, lng: 78.4350 },
  { name: "Hitec City", locality: "Cyber Towers & Mindspace", lat: 17.4474, lng: 78.3762 },
  { name: "Gachibowli", locality: "Financial District & ORR", lat: 17.4399, lng: 78.3606 },
  { name: "Madhapur", locality: "Ayyappa Society & Durgam Cheruvu", lat: 17.4485, lng: 78.3892 },
  { name: "Kondapur", locality: "Near Sarath City Mall", lat: 17.4600, lng: 78.3620 },
  { name: "Begumpet", locality: "Airport Road & Prakash Nagar", lat: 17.4447, lng: 78.4664 },
  { name: "Secunderabad", locality: "Clock Tower & Station", lat: 17.4399, lng: 78.4983 },
  { name: "RTC X Roads", locality: "Chikkadpally & Musheerabad", lat: 17.4062, lng: 78.4983 },
  { name: "Necklace Road", locality: "Hussain Sagar & Tank Bund", lat: 17.4230, lng: 78.4680 },
  { name: "Kukatpally", locality: "KPHB Colony & JNTU", lat: 17.4938, lng: 78.3995 },
  { name: "Charminar", locality: "Old City & Laad Bazaar", lat: 17.3616, lng: 78.4747 }
];

export default function LocationSelectorModal({
  isOpen,
  onClose,
  currentLocation,
  onSelectLocation,
  onRequestGPS
}) {
  const [query, setQuery] = useState("");
  const [geocodingResults, setGeocodingResults] = useState([]);
  const [searching, setSearching] = useState(false);

  if (!isOpen) return null;

  // Search OpenStreetMap Nominatim for any custom address
  const handleSearchSubmit = async (e) => {
    e?.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query.includes("Hyderabad") ? query : `${query}, Hyderabad, India`
        )}&limit=5`
      );
      const data = await res.json();
      setGeocodingResults(
        data.map((item) => ({
          name: item.display_name.split(",")[0],
          locality: item.display_name.split(",").slice(1, 4).join(","),
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon)
        }))
      );
    } catch (err) {
      console.error("Geocoding error:", err);
    } finally {
      setSearching(false);
    }
  };

  // Filter curated areas
  const filteredCurated = POPULAR_AREAS.filter(
    (area) =>
      area.name.toLowerCase().includes(query.toLowerCase()) ||
      area.locality.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">Change Location</h3>
              <p className="text-xs text-slate-500">Pick a neighborhood or search any address</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar & GPS Trigger */}
        <div className="p-5 space-y-3 bg-slate-50/70 border-b border-slate-100">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search area (e.g. Madhapur, Kukatpally, Gachibowli)..."
              className="w-full pl-10 pr-20 py-2.5 text-xs bg-white text-slate-900 placeholder-slate-400 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition outline-none shadow-2xs"
            />
            <button
              type="submit"
              disabled={searching}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shadow-2xs"
            >
              {searching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Search"}
            </button>
          </form>

          {/* Use Current GPS Location */}
          <button
            onClick={() => {
              onRequestGPS();
              onClose();
            }}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-blue-50/70 border border-slate-200 text-xs font-semibold text-slate-700 hover:text-blue-700 transition group shadow-2xs"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center group-hover:scale-110 transition">
                <Navigation className="w-3.5 h-3.5 fill-blue-600" />
              </div>
              <div className="text-left">
                <p className="font-bold text-slate-800 group-hover:text-blue-700">Use My Current Location</p>
                <p className="text-[10px] text-slate-400">Detect GPS from your browser</p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-blue-600">Detect GPS →</span>
          </button>
        </div>

        {/* Search Results if any */}
        {geocodingResults.length > 0 && (
          <div className="p-4 border-b border-slate-100 bg-blue-50/30">
            <h4 className="text-[11px] font-bold text-blue-900 uppercase tracking-wider mb-2">Search Results</h4>
            <div className="space-y-1.5 max-h-40 overflow-y-auto">
              {geocodingResults.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    onSelectLocation({ name: item.name, lat: item.lat, lng: item.lng });
                    onClose();
                  }}
                  className="w-full text-left p-2.5 rounded-xl bg-white hover:bg-blue-100/60 border border-blue-200/60 transition flex items-center justify-between"
                >
                  <div className="truncate mr-2">
                    <p className="font-bold text-xs text-slate-900 truncate">{item.name}</p>
                    <p className="text-[10px] text-slate-500 truncate">{item.locality}</p>
                  </div>
                  <span className="text-[10px] font-bold text-blue-700 shrink-0">Select</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Popular Neighborhoods in Hyderabad */}
        <div className="p-5 max-h-72 overflow-y-auto space-y-2">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
            <span>Popular Hyderabad Neighborhoods</span>
            <span>{filteredCurated.length} areas</span>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {filteredCurated.map((area, idx) => {
              const isSelected =
                Math.abs(currentLocation.lat - area.lat) < 0.005 &&
                Math.abs(currentLocation.lng - area.lng) < 0.005;

              return (
                <button
                  key={idx}
                  onClick={() => {
                    onSelectLocation({ name: `Hyderabad (${area.name})`, lat: area.lat, lng: area.lng });
                    onClose();
                  }}
                  className={`p-2.5 rounded-xl border text-left transition flex items-start justify-between ${
                    isSelected
                      ? "bg-blue-50/90 border-blue-400 text-blue-900 shadow-2xs"
                      : "bg-white hover:bg-slate-50 border-slate-200/90 text-slate-700"
                  }`}
                >
                  <div className="min-w-0 pr-1">
                    <p className="font-bold text-xs truncate">{area.name}</p>
                    <p className="text-[10px] text-slate-400 truncate">{area.locality}</p>
                  </div>
                  {isSelected && <Check className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
}
