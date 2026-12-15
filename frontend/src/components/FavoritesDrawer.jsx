import React from 'react';
import { X, Bookmark, MapPin, Navigation, ArrowUpRight, Trash2 } from 'lucide-react';

export default function FavoritesDrawer({
  isOpen,
  onClose,
  favorites,
  onRemoveFavorite,
  onSelectPlace
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/40 backdrop-blur-xs flex justify-end">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-blue-600 fill-blue-600" />
            <h3 className="font-extrabold text-base text-slate-900">Saved Places ({favorites.length})</h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Favorites List */}
        <div className="p-4 flex-1 overflow-y-auto space-y-3">
          {favorites.length === 0 ? (
            <div className="text-center py-12 text-slate-400">
              <Bookmark className="w-10 h-10 mx-auto mb-2 text-slate-300 stroke-[1.5]" />
              <p className="font-semibold text-sm text-slate-600">No saved places yet</p>
              <p className="text-xs text-slate-400 mt-1">Click the bookmark icon on any card to shortlist it here.</p>
            </div>
          ) : (
            favorites.map((place) => (
              <div
                key={place.id}
                onClick={() => {
                  onSelectPlace(place);
                  onClose();
                }}
                className="group p-3 rounded-2xl border border-slate-200/90 hover:border-blue-400 bg-white hover:shadow-md transition cursor-pointer flex gap-3"
              >
                <img
                  src={place.photos?.[0]}
                  alt={place.name}
                  className="w-16 h-16 rounded-xl object-cover shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-1">
                    <h4 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition truncate">
                      {place.name}
                    </h4>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onRemoveFavorite(place.id);
                      }}
                      className="text-slate-300 hover:text-red-500 p-1 transition"
                      title="Remove"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    {place.locality} • ⭐ {place.rating}
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-blue-600">{place.distance_km} km away</span>
                    <a
                      href={place.directions_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="flex items-center gap-1 text-[11px] font-bold text-slate-700 hover:text-blue-600"
                    >
                      <span>Directions</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
