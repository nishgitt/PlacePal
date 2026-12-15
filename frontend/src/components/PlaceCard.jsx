import React from 'react';
import { Star, MapPin, Navigation, Sparkles, Gem, Clock, Bookmark, Layers, ArrowUpRight } from 'lucide-react';

export default function PlaceCard({
  place,
  onSelect,
  isCompared,
  onToggleCompare,
  isFavorite,
  onToggleFavorite,
  index
}) {
  const photo = place.photos?.[0] || "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80";

  return (
    <div
      onClick={() => onSelect(place)}
      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 flex flex-col cursor-pointer relative"
    >
      {/* Photo Header */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={photo}
          alt={place.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-950/10 to-transparent" />

        {/* Index Badge */}
        <div className="absolute top-3 left-3 w-7 h-7 rounded-full bg-slate-900/80 backdrop-blur-md text-white text-xs font-bold flex items-center justify-center border border-white/20 shadow-sm">
          {index + 1}
        </div>

        {/* Badges: Smart Score & Hidden Gem */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          {place.is_hidden_gem && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/90 text-white backdrop-blur-md shadow-xs">
              <Gem className="w-3 h-3 fill-white" />
              Hidden Gem
            </span>
          )}
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-extrabold bg-blue-600/95 text-white backdrop-blur-md shadow-xs">
            <Sparkles className="w-3 h-3" />
            {place.smart_score || place.rating}
          </span>
        </div>

        {/* Category & Price overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <span className="font-semibold text-white/90 drop-shadow-sm">{place.category_label || place.locality}</span>
          <span className="font-bold bg-slate-900/60 backdrop-blur-sm px-2 py-0.5 rounded-md border border-white/10">
            {place.price_label || "$$"}
          </span>
        </div>
      </div>

      {/* Place Content */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Title & Star Rating */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-['Outfit'] font-bold text-base text-slate-900 group-hover:text-blue-600 transition-colors line-clamp-1 tracking-tight">
              {place.name}
            </h3>
            <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200 shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <span className="text-xs font-bold text-amber-900">{place.rating}</span>
              <span className="text-[10px] text-amber-700 font-medium">({place.user_ratings_total?.toLocaleString()})</span>
            </div>
          </div>

          {/* Address & Distance */}
          <div className="flex items-center gap-2 mt-2 text-xs text-slate-500">
            <span className="flex items-center gap-1 text-blue-700 font-bold bg-blue-50 px-2 py-0.5 rounded-md">
              <MapPin className="w-3 h-3" />
              {place.distance_km} km away
            </span>
            <span className="text-slate-400">•</span>
            <span className="truncate">{place.locality}</span>
          </div>

          {/* Tags */}
          <div className="flex items-center gap-1.5 mt-3 flex-wrap">
            {place.tags?.slice(0, 3).map((tag, i) => (
              <span key={i} className="text-[11px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Actions Bar: Quick Compare, Directions, Favorite */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          {/* Compare Checkbox */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleCompare(place);
            }}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition border ${
              isCompared
                ? "bg-indigo-50 border-indigo-300 text-indigo-700"
                : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-600"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{isCompared ? "Comparing" : "Compare"}</span>
          </button>

          <div className="flex items-center gap-1.5">
            {/* Bookmark */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(place);
              }}
              className={`p-1.5 rounded-lg border transition ${
                isFavorite
                  ? "bg-red-50 border-red-200 text-red-600"
                  : "bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-400 hover:text-slate-700"
              }`}
              title={isFavorite ? "Remove from Favorites" : "Save to Favorites"}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
            </button>

            {/* Directions Link */}
            <a
              href={place.directions_url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition shadow-xs"
              title="Open Directions in Google Maps"
            >
              <Navigation className="w-3 h-3 fill-white" />
              <span>Directions</span>
              <ArrowUpRight className="w-3 h-3 opacity-80" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
