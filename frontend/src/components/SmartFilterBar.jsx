import React from 'react';
import { Sparkles, Star, Gem, Clock, SlidersHorizontal, Map, List } from 'lucide-react';

export default function SmartFilterBar({
  sortBy,
  setSortBy,
  filters,
  setFilters,
  viewMode,
  setViewMode,
  totalPlaces
}) {
  const toggleFilter = (key) => {
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="bg-white border-y border-slate-200/80 sticky top-18 z-20 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Quick Filter Badges */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => toggleFilter("hiddenGemsOnly")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              filters.hiddenGemsOnly
                ? "bg-amber-50 border-amber-300 text-amber-900 shadow-2xs"
                : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <Gem className={`w-3.5 h-3.5 ${filters.hiddenGemsOnly ? "text-amber-600 fill-amber-500" : "text-amber-500"}`} />
            <span>Hidden Gems</span>
          </button>

          <button
            onClick={() => toggleFilter("minRating45")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              filters.minRating45
                ? "bg-blue-50 border-blue-300 text-blue-900 shadow-2xs"
                : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${filters.minRating45 ? "text-blue-600 fill-blue-500" : "text-slate-400"}`} />
            <span>4.5+ Stars</span>
          </button>

          <button
            onClick={() => toggleFilter("openNowOnly")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
              filters.openNowOnly
                ? "bg-emerald-50 border-emerald-300 text-emerald-900 shadow-2xs"
                : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700"
            }`}
          >
            <Clock className={`w-3.5 h-3.5 ${filters.openNowOnly ? "text-emerald-600" : "text-slate-400"}`} />
            <span>Open Now</span>
          </button>
        </div>

        {/* Right: Sort Dropdown & View Mode Switcher */}
        <div className="flex items-center gap-3 ml-auto">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline font-medium">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              <option value="smart_score">✨ Smart Bayesian Score</option>
              <option value="rating">⭐ Highest Rated</option>
              <option value="reviews">💬 Most Reviewed</option>
              <option value="distance">📍 Distance (Nearest)</option>
              <option value="hidden_gems">💎 Hidden Gems First</option>
            </select>
          </div>

          {/* List vs Split Map View Toggle */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => setViewMode("list")}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition ${
                viewMode === "list" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600 hover:text-slate-900"
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
              <span className="hidden md:inline">List</span>
            </button>
            <button
              onClick={() => setViewMode(viewMode === "split" ? "list" : "split")}
              className={`p-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition ${
                viewMode === "split" ? "bg-white text-blue-600 shadow-xs font-semibold" : "text-slate-600 hover:text-slate-900"
              }`}
              title="Toggle OpenStreetMap"
            >
              <Map className="w-4 h-4" />
              <span className="hidden md:inline">Map</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
