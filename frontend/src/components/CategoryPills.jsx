import React, { useState } from 'react';
import { 
  Coffee, Utensils, Wine, HeartPulse, Fuel, Bus, 
  Home, Scissors, ShoppingBag, Film, Compass, Search, X,
  Dumbbell, Pill
} from 'lucide-react';

const ICON_MAP = {
  Coffee: Coffee,
  Utensils: Utensils,
  Wine: Wine,
  Home: Home,
  Scissors: Scissors,
  ShoppingBag: ShoppingBag,
  Film: Film,
  Dumbbell: Dumbbell,
  Pill: Pill,
  HeartPulse: HeartPulse,
  Fuel: Fuel,
  Bus: Bus,
};

export default function CategoryPills({ categories, activeCategory, onSelectCategory }) {
  const [filterText, setFilterText] = useState("");

  // Filter categories by quick search
  const visibleCategories = categories.filter((cat) =>
    cat.name.toLowerCase().includes(filterText.toLowerCase()) ||
    cat.popular_tag.toLowerCase().includes(filterText.toLowerCase())
  );

  return (
    <div className="w-full bg-white border-b border-slate-200/70 py-3 shadow-2xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          
          {/* Quick Search Categories Filter */}
          <div className="relative shrink-0 w-full sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Filter categories (e.g. Gym, Pharmacy, PG, Mall)..."
              className="w-full pl-8 pr-7 py-2 text-xs bg-slate-100 hover:bg-slate-100/80 focus:bg-white text-slate-800 placeholder-slate-400 rounded-xl border border-transparent focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition outline-none"
            />
            {filterText && (
              <button
                onClick={() => setFilterText("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Horizontally Scrollable Category Pills */}
          <div className="flex-1 overflow-x-auto no-scrollbar py-0.5">
            <div className="flex items-center gap-2 min-w-max">
              {visibleCategories.map((cat) => {
                const Icon = ICON_MAP[cat.icon] || Compass;
                const isActive = activeCategory === cat.id;

                return (
                  <button
                    key={cat.id}
                    onClick={() => onSelectCategory(cat.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all shadow-2xs whitespace-nowrap ${
                      isActive
                        ? "bg-slate-900 text-white shadow-sm shadow-slate-900/15 scale-[1.02]"
                        : "bg-white text-slate-700 hover:bg-slate-100/90 border border-slate-200/90"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                        isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-left">
                      <p className="leading-tight font-bold">{cat.name}</p>
                      <p className={`text-[10px] font-normal leading-none mt-0.5 ${isActive ? "text-slate-300" : "text-slate-400"}`}>
                        {cat.popular_tag}
                      </p>
                    </div>
                  </button>
                );
              })}

              {visibleCategories.length === 0 && (
                <span className="text-xs text-slate-400 italic px-2">No category matching "{filterText}"</span>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
