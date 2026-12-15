import React from 'react';
import { X, Layers, Star, MapPin, Sparkles, Navigation, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function CompareDrawer({
  comparedPlaces,
  onRemoveFromCompare,
  onClearCompare,
  onOpenDirections
}) {
  if (comparedPlaces.length === 0) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl p-4 transition-all animate-in slide-in-from-bottom-5">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center">
              <Layers className="w-3.5 h-3.5" />
            </div>
            <span className="font-bold text-sm text-slate-900">
              Side-by-Side Comparison ({comparedPlaces.length} of 3 selected)
            </span>
            <span className="text-xs text-slate-500 hidden sm:inline">
              Compare ratings, distance, and key strengths to choose the best option.
            </span>
          </div>
          <button
            onClick={onClearCompare}
            className="text-xs font-semibold text-slate-500 hover:text-red-600 transition"
          >
            Clear All
          </button>
        </div>

        {/* Comparison Columns Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-3">
          {comparedPlaces.map((place) => (
            <div
              key={place.id}
              className="relative bg-slate-50/80 rounded-xl p-3 border border-slate-200 flex flex-col justify-between"
            >
              <button
                onClick={() => onRemoveFromCompare(place.id)}
                className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-400 hover:text-slate-800 flex items-center justify-center transition"
                title="Remove"
              >
                <X className="w-3.5 h-3.5" />
              </button>

              <div>
                <div className="flex items-center gap-3">
                  <img
                    src={place.photos?.[0]}
                    alt={place.name}
                    className="w-12 h-12 rounded-lg object-cover"
                  />
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 leading-tight line-clamp-1">{place.name}</h4>
                    <p className="text-[11px] text-slate-500">{place.locality}</p>
                  </div>
                </div>

                {/* Metrics Comparison Table */}
                <div className="grid grid-cols-2 gap-2 mt-3 text-xs">
                  <div className="bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-medium">Smart Score</span>
                    <span className="font-extrabold text-blue-600 flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      {place.smart_score || place.rating}
                    </span>
                  </div>

                  <div className="bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-medium">Rating & Reviews</span>
                    <span className="font-bold text-slate-800 flex items-center gap-1">
                      ⭐ {place.rating} ({place.user_ratings_total})
                    </span>
                  </div>

                  <div className="bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-medium">Distance</span>
                    <span className="font-bold text-slate-800">
                      📍 {place.distance_km} km
                    </span>
                  </div>

                  <div className="bg-white p-2 rounded-lg border border-slate-100">
                    <span className="text-[10px] text-slate-400 block font-medium">Price Level</span>
                    <span className="font-bold text-slate-800">
                      {place.price_label || "$$"}
                    </span>
                  </div>
                </div>

                {/* Key Strengths */}
                <div className="mt-2.5 flex items-center gap-1 flex-wrap">
                  {place.tags?.slice(0, 2).map((t, idx) => (
                    <span key={idx} className="text-[10px] font-semibold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded">
                      ✓ {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Button */}
              <a
                href={place.directions_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs"
              >
                <Navigation className="w-3 h-3 fill-white" />
                <span>Directions to {place.name.split(" ")[0]}</span>
                <ArrowUpRight className="w-3 h-3" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
