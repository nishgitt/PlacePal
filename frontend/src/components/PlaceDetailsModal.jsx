import React from 'react';
import { X, Star, MapPin, Phone, Globe, Clock, Navigation, Sparkles, Gem, ArrowUpRight, Bookmark, Share2 } from 'lucide-react';

export default function PlaceDetailsModal({
  place,
  onClose,
  isFavorite,
  onToggleFavorite
}) {
  if (!place) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-900/70 hover:bg-slate-900 text-white flex items-center justify-center backdrop-blur-md transition shadow-md"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Gallery */}
        <div className="relative h-64 sm:h-72 w-full bg-slate-100">
          <img
            src={place.photos?.[0]}
            alt={place.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/20" />

          {/* Badges */}
          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-300">
                  {place.category_label || place.locality}
                </span>
                {place.is_hidden_gem && (
                  <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-white">
                    <Gem className="w-3 h-3 fill-white" />
                    Hidden Gem
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-extrabold text-white drop-shadow-md">{place.name}</h2>
              <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-blue-400" />
                {place.address}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/20 text-white">
              <Sparkles className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-extrabold">{place.smart_score || place.rating}</span>
              <span className="text-[10px] text-slate-300">Smart Score</span>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">Google Rating</span>
              <span className="text-base font-bold text-slate-800 flex items-center justify-center gap-1 mt-0.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
                {place.rating} <span className="text-xs text-slate-400">({place.user_ratings_total})</span>
              </span>
            </div>
            <div className="border-x border-slate-200">
              <span className="text-[11px] text-slate-500 font-medium block">Distance</span>
              <span className="text-base font-bold text-blue-600 mt-0.5 block">
                {place.distance_km} km
              </span>
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-medium block">Price Level</span>
              <span className="text-base font-bold text-slate-800 mt-0.5 block">
                {place.price_label || "$$"}
              </span>
            </div>
          </div>

          {/* Tags */}
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Highlights & Features</h4>
            <div className="flex flex-wrap gap-2">
              {place.tags?.map((tag, i) => (
                <span key={i} className="px-3 py-1 bg-blue-50 border border-blue-200/60 text-blue-700 text-xs font-semibold rounded-lg">
                  ✓ {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Contact & Hours */}
          <div className="space-y-2.5 text-xs text-slate-600 bg-slate-50/70 p-4 rounded-xl border border-slate-100">
            {place.opening_hours?.length > 0 && (
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-700">Opening Hours:</span>
                <span>{place.opening_hours.join(", ")}</span>
              </div>
            )}
            {place.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="font-semibold text-slate-700">Phone:</span>
                <span>{place.phone}</span>
              </div>
            )}
          </div>

          {/* Authentic Reviews */}
          {place.reviews?.length > 0 && (
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Top Customer Reviews</h4>
              <div className="space-y-2.5">
                {place.reviews.map((rev, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-bold text-slate-800">{rev.author_name}</span>
                      <span className="text-amber-600 font-semibold flex items-center gap-1">
                        ⭐ {rev.rating}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 italic">"{rev.text}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
            <button
              onClick={() => onToggleFavorite(place)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl border font-semibold text-xs transition ${
                isFavorite
                  ? "bg-red-50 border-red-200 text-red-600"
                  : "bg-slate-100 hover:bg-slate-200 border-slate-200 text-slate-700"
              }`}
            >
              <Bookmark className={`w-4 h-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
              <span>{isFavorite ? "Saved to Favourites" : "Save Place"}</span>
            </button>

            <a
              href={place.directions_url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 transition"
            >
              <Navigation className="w-4 h-4 fill-white" />
              <span>Show Directions on Google Maps</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
