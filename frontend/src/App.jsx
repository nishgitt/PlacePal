import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import CategoryPills from './components/CategoryPills';
import SmartFilterBar from './components/SmartFilterBar';
import PlaceCard from './components/PlaceCard';
import MapView from './components/MapView';
import PlaceDetailsModal from './components/PlaceDetailsModal';
import CompareDrawer from './components/CompareDrawer';
import FavoritesDrawer from './components/FavoritesDrawer';
import LocationSelectorModal from './components/LocationSelectorModal';
import { fetchCategories, fetchNearbyPlaces } from './services/api';
import { Compass, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';

export default function App() {
  // Navigation & Category
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("cafes");
  
  // User Location (Default: Jubilee Hills, Hyderabad)
  const [userLocation, setUserLocation] = useState({ 
    lat: 17.4326, 
    lng: 78.4071, 
    name: "Hyderabad (Jubilee Hills)" 
  });
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);

  // Search & Filtering
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("smart_score");
  const [filters, setFilters] = useState({
    minRating45: false,
    openNowOnly: false,
    hiddenGemsOnly: false,
  });

  // Data & State
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // View Mode: 'list' (full width cards) or 'split' (side-by-side with OpenStreetMap)
  const [viewMode, setViewMode] = useState("split");

  // Selection & Interactivity
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [comparedPlaces, setComparedPlaces] = useState([]);
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = localStorage.getItem("placewise_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isFavoritesOpen, setIsFavoritesOpen] = useState(false);

  // Sync favorites with localStorage
  useEffect(() => {
    localStorage.setItem("placewise_favorites", JSON.stringify(favorites));
  }, [favorites]);

  // Request browser geolocation if available
  const handleRequestGPS = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            name: "Current GPS Location"
          });
        },
        () => {
          // Fallback Jubilee Hills, Hyderabad
          setUserLocation({ lat: 17.4326, lng: 78.4071, name: "Hyderabad (Jubilee Hills)" });
        }
      );
    }
  };

  // Select location from LocationSelectorModal
  const handleSelectLocation = (loc) => {
    setUserLocation({
      lat: loc.lat,
      lng: loc.lng,
      name: loc.name
    });
  };

  // Load Categories on mount
  useEffect(() => {
    fetchCategories().then((cats) => {
      if (cats && cats.length > 0) setCategories(cats);
    });
  }, []);

  // Fetch Places whenever category, search, sorting, or location changes
  useEffect(() => {
    let isCancelled = false;
    setLoading(true);
    setError(null);

    const params = {
      category: activeCategory,
      lat: userLocation.lat,
      lng: userLocation.lng,
      sort_by: sortBy,
      search: searchQuery || undefined,
      min_rating: filters.minRating45 ? 4.5 : undefined,
      open_now_only: filters.openNowOnly ? true : undefined,
      hidden_gems_only: filters.hiddenGemsOnly ? true : undefined,
    };

    fetchNearbyPlaces(params)
      .then((data) => {
        if (!isCancelled) {
          setPlaces(data.places || []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!isCancelled) {
          setError(err.message || "Failed to load places");
          setLoading(false);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [activeCategory, sortBy, filters, searchQuery, userLocation]);

  // Comparison toggle
  const handleToggleCompare = (place) => {
    setComparedPlaces((prev) => {
      const exists = prev.some((p) => p.id === place.id);
      if (exists) {
        return prev.filter((p) => p.id !== place.id);
      }
      if (prev.length >= 3) {
        alert("You can compare up to 3 places at once.");
        return prev;
      }
      return [...prev, place];
    });
  };

  // Favorite toggle
  const handleToggleFavorite = (place) => {
    setFavorites((prev) => {
      const exists = prev.some((p) => p.id === place.id);
      if (exists) {
        return prev.filter((p) => p.id !== place.id);
      }
      return [...prev, place];
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 pb-28">
      {/* Navbar with clickable Location button & Inline Location Search */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        favoritesCount={favorites.length}
        onOpenFavorites={() => setIsFavoritesOpen(true)}
        userLocationName={userLocation.name}
        onOpenLocationModal={() => setIsLocationModalOpen(true)}
        onSelectLocation={handleSelectLocation}
        onRequestGPS={handleRequestGPS}
      />

      {/* Hero Strip / Intro */}
      <div className="bg-gradient-to-b from-blue-50/60 to-transparent py-4 border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <span>Explore {categories.find((c) => c.id === activeCategory)?.name || "Places"} around {userLocation.name.replace("Hyderabad (", "").replace(")", "")}</span>
                <span className="text-blue-600 inline-block">✨</span>
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">
                Sorted using Bayesian weighted credibility ranking so the truly best spots rise to the top.
              </p>
            </div>
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-2xs self-start sm:self-auto">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>{places.length} Places Found</span>
            </div>
          </div>
        </div>
      </div>

      {/* Category Pills & Category Search */}
      <CategoryPills
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
      />

      {/* Smart Filters & View Mode Toggle */}
      <SmartFilterBar
        sortBy={sortBy}
        setSortBy={setSortBy}
        filters={filters}
        setFilters={setFilters}
        viewMode={viewMode}
        setViewMode={setViewMode}
        totalPlaces={places.length}
      />

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6 flex-1 w-full">
        {loading ? (
          <div className="py-24 text-center">
            <RefreshCw className="w-8 h-8 mx-auto text-blue-600 animate-spin mb-3" />
            <p className="text-sm font-semibold text-slate-700">Loading places with Bayesian ranking...</p>
          </div>
        ) : error ? (
          <div className="py-16 text-center max-w-md mx-auto bg-red-50 p-6 rounded-2xl border border-red-200">
            <AlertCircle className="w-8 h-8 mx-auto text-red-500 mb-2" />
            <p className="text-sm font-bold text-red-800">Connection Error</p>
            <p className="text-xs text-red-600 mt-1">{error}</p>
          </div>
        ) : places.length === 0 ? (
          <div className="py-20 text-center max-w-md mx-auto">
            <Compass className="w-12 h-12 mx-auto text-slate-300 mb-3" />
            <h3 className="font-bold text-slate-800 text-base">No places found</h3>
            <p className="text-xs text-slate-500 mt-1">Try resetting your filters or searching for another term.</p>
          </div>
        ) : viewMode === "split" ? (
          /* Split View: List on Left, OpenStreetMap on Right */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* List Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {places.map((place, idx) => (
                  <PlaceCard
                    key={place.id}
                    place={place}
                    index={idx}
                    onSelect={setSelectedPlace}
                    isCompared={comparedPlaces.some((p) => p.id === place.id)}
                    onToggleCompare={handleToggleCompare}
                    isFavorite={favorites.some((p) => p.id === place.id)}
                    onToggleFavorite={handleToggleFavorite}
                  />
                ))}
              </div>
            </div>

            {/* Sticky Interactive Map Column */}
            <div className="lg:col-span-5 sticky top-36 h-[620px] hidden lg:block">
              <MapView
                places={places}
                selectedPlace={selectedPlace}
                onSelectPlace={setSelectedPlace}
                userLocation={userLocation}
              />
            </div>
          </div>
        ) : (
          /* Pure List View (Full Width) */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {places.map((place, idx) => (
              <PlaceCard
                key={place.id}
                place={place}
                index={idx}
                onSelect={setSelectedPlace}
                isCompared={comparedPlaces.some((p) => p.id === place.id)}
                onToggleCompare={handleToggleCompare}
                isFavorite={favorites.some((p) => p.id === place.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </main>

      {/* Location Selector Modal */}
      <LocationSelectorModal
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        currentLocation={userLocation}
        onSelectLocation={handleSelectLocation}
        onRequestGPS={handleRequestGPS}
      />

      {/* Place Details Modal */}
      <PlaceDetailsModal
        place={selectedPlace}
        onClose={() => setSelectedPlace(null)}
        isFavorite={selectedPlace ? favorites.some((p) => p.id === selectedPlace.id) : false}
        onToggleFavorite={handleToggleFavorite}
      />

      {/* Compare Tray & Modal */}
      <CompareDrawer
        comparedPlaces={comparedPlaces}
        onRemoveFromCompare={(id) => setComparedPlaces((prev) => prev.filter((p) => p.id !== id))}
        onClearCompare={() => setComparedPlaces([])}
      />

      {/* Favorites Drawer */}
      <FavoritesDrawer
        isOpen={isFavoritesOpen}
        onClose={() => setIsFavoritesOpen(false)}
        favorites={favorites}
        onRemoveFavorite={(id) => setFavorites((prev) => prev.filter((p) => p.id !== id))}
        onSelectPlace={setSelectedPlace}
      />
    </div>
  );
}
