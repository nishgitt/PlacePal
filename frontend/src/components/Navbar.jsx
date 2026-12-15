import React, { useState, useRef, useEffect } from 'react';
import { MapPin, Search, Bookmark, Navigation, ChevronDown, Crosshair } from 'lucide-react';

const POPULAR_AREAS = [
  { name: "Attapur, Hyderabad", title: "Attapur", subtitle: "Pillar 140 - 150, PVNR", lat: 17.3694, lng: 78.4358 },
  { name: "Jubilee Hills, Hyderabad", title: "Jubilee Hills", subtitle: "Road 36 & 45", lat: 17.4326, lng: 78.4071 },
  { name: "Banjara Hills, Hyderabad", title: "Banjara Hills", subtitle: "Road 1, 10 & 14", lat: 17.4156, lng: 78.4350 },
  { name: "Gachibowli, Hyderabad", title: "Gachibowli", subtitle: "Financial District & ORR", lat: 17.4399, lng: 78.3606 },
  { name: "Hitec City, Hyderabad", title: "Hitec City", subtitle: "Cyber Towers & Mindspace", lat: 17.4474, lng: 78.3762 },
  { name: "Madhapur, Hyderabad", title: "Madhapur", subtitle: "Ayyappa Society, 100ft Rd", lat: 17.4485, lng: 78.3892 },
  { name: "Kondapur, Hyderabad", title: "Kondapur", subtitle: "Sarath City Capital Mall", lat: 17.4600, lng: 78.3620 },
  { name: "Begumpet, Hyderabad", title: "Begumpet", subtitle: "Airport Road & Prakash Nagar", lat: 17.4447, lng: 78.4664 },
  { name: "Secunderabad, Hyderabad", title: "Secunderabad", subtitle: "Clock Tower & Station", lat: 17.4399, lng: 78.4983 },
  { name: "Kukatpally, Hyderabad", title: "Kukatpally", subtitle: "KPHB Colony & JNTU", lat: 17.4938, lng: 78.3995 },
  { name: "Charminar, Hyderabad", title: "Charminar", subtitle: "Old City & Laad Bazaar", lat: 17.3616, lng: 78.4747 }
];

export default function Navbar({
  searchQuery,
  setSearchQuery,
  favoritesCount,
  onOpenFavorites,
  userLocationName,
  onOpenLocationModal,
  onSelectLocation,
  onRequestGPS
}) {
  const [locInput, setLocInput] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredAreas = POPULAR_AREAS.filter((a) =>
    !locInput ||
    a.title.toLowerCase().includes(locInput.toLowerCase()) ||
    a.subtitle.toLowerCase().includes(locInput.toLowerCase()) ||
    a.name.toLowerCase().includes(locInput.toLowerCase())
  );

  const handleSelectArea = (area) => {
    if (onSelectLocation) {
      onSelectLocation({ name: area.name, lat: area.lat, lng: area.lng });
    }
    setLocInput("");
    setIsDropdownOpen(false);
  };

  const handleKeyDown = async (e) => {
    if (e.key === "Enter" && locInput.trim()) {
      e.preventDefault();
      try {
        const query = locInput.includes("Hyderabad") ? locInput : `${locInput}, Hyderabad, India`;
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1`);
        const data = await res.json();
        if (data && data.length > 0) {
          const areaName = data[0].display_name.split(",")[0] + ", Hyderabad";
          if (onSelectLocation) {
            onSelectLocation({ name: areaName, lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) });
          }
        }
      } catch (err) {
        console.error("Geocoding failed:", err);
      }
      setLocInput("");
      setIsDropdownOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Navigation className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-slate-900 to-blue-900 bg-clip-text text-transparent">
                PlacePal
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 rounded-md">
                Smart
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block font-medium">Discover better places. Explore smarter.</p>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="flex-1 max-w-md mx-2 hidden md:block">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search cafe name, biryani, cinema, mall, or area..."
              className="w-full pl-10 pr-4 py-2 bg-slate-100/80 hover:bg-slate-100 focus:bg-white text-sm text-slate-900 placeholder-slate-400 rounded-full border border-transparent focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
            />
          </div>
        </div>

        {/* Location Search & Selection Option */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          
          {/* Direct Location Search Input */}
          <div className="relative" ref={dropdownRef}>
            <div className="flex items-center gap-1.5 px-3 py-1 bg-slate-100 hover:bg-slate-100/80 focus-within:bg-white focus-within:ring-2 focus-within:ring-blue-100 focus-within:border-blue-500 border border-slate-200/90 rounded-full transition-all">
              <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <input
                type="text"
                value={locInput}
                onChange={(e) => {
                  setLocInput(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onFocus={() => setIsDropdownOpen(true)}
                onKeyDown={handleKeyDown}
                placeholder="Search area (e.g. Attapur)..."
                className="w-28 sm:w-44 text-xs font-semibold bg-transparent text-slate-800 placeholder-slate-400 outline-none"
              />
              {onRequestGPS && (
                <button
                  type="button"
                  onClick={onRequestGPS}
                  title="Detect GPS Location"
                  className="w-5 h-5 rounded-full flex items-center justify-center text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                >
                  <Crosshair className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Instant Location Suggestions Dropdown */}
            {isDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 max-h-64 overflow-y-auto">
                <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                  Select Locality
                </div>
                {filteredAreas.slice(0, 6).map((area) => (
                  <button
                    key={area.title}
                    onClick={() => handleSelectArea(area)}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 transition flex flex-col"
                  >
                    <span className="text-xs font-bold text-slate-800">{area.title}</span>
                    <span className="text-[10px] text-slate-500">{area.subtitle}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Current Location Badge / Modal Trigger */}
          <button
            onClick={onOpenLocationModal}
            title="Click to view full locality selector & radius"
            className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-blue-50/80 hover:bg-blue-100 text-blue-900 border border-blue-200/80 transition shadow-2xs cursor-pointer"
          >
            <span className="max-w-[110px] sm:max-w-[140px] truncate">{userLocationName || "Hyderabad (Jubilee Hills)"}</span>
            <ChevronDown className="w-3 h-3 text-blue-500 opacity-80" />
          </button>

          <button
            onClick={onOpenFavorites}
            className="relative p-2.5 rounded-full bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-700 transition"
            title="Saved Places"
          >
            <Bookmark className="w-4 h-4" />
            {favoritesCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-blue-600 text-white rounded-full text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                {favoritesCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
