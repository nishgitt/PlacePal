const API_BASE = "http://127.0.0.1:8000/api";

export async function fetchCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error("Failed to fetch categories");
    return await res.json();
  } catch (err) {
    console.error("API error, using fallback categories:", err);
    return [
      { id: "cafes", name: "Cafes", icon: "Coffee", description: "Artisanal roasters & brunch", popular_tag: "Specialty Coffee" },
      { id: "restaurants", name: "Restaurants", icon: "Utensils", description: "Iconic biryani & fine dining", popular_tag: "Hyderabadi Dum Biryani" },
      { id: "bars", name: "Bars & Pubs", icon: "Wine", description: "Microbreweries & taprooms", popular_tag: "Craft Beer" },
      { id: "pg_hostels", name: "PG & Hostels", icon: "Home", description: "Co-living spaces & executive PGs", popular_tag: "Co-Living & WiFi" },
      { id: "salons", name: "Salons & Spas", icon: "Scissors", description: "Luxury grooming & styling", popular_tag: "Hair & Grooming" },
      { id: "malls", name: "Shopping Malls", icon: "ShoppingBag", description: "Mega malls & food courts", popular_tag: "Retail & Dining" },
      { id: "theaters", name: "Theaters & IMAX", icon: "Film", description: "Multiplexes & giant screens", popular_tag: "IMAX & Superplex" },
      { id: "gyms", name: "Gyms", icon: "Dumbbell", description: "Fitness centers & workout gyms", popular_tag: "Workout & Fitness" },
      { id: "pharmacies", name: "Pharmacies", icon: "Pill", description: "24/7 medicine & health stores", popular_tag: "24/7 Medicine" },
      { id: "hospitals", name: "Hospitals", icon: "HeartPulse", description: "24/7 emergency healthcare", popular_tag: "Emergency Care" },
      { id: "petrol_pumps", name: "Petrol Pumps", icon: "Fuel", description: "Fuel & EV fast charging", popular_tag: "Speed / Power" },
      { id: "bus_stops", name: "Bus Stops", icon: "Bus", description: "Transit hubs & metro feeder stops", popular_tag: "City Transit" }
    ];
  }
}

export async function fetchNearbyPlaces(params = {}) {
  const query = new URLSearchParams();
  if (params.category) query.append("category", params.category);
  if (params.lat) query.append("lat", params.lat);
  if (params.lng) query.append("lng", params.lng);
  if (params.radius_km) query.append("radius_km", params.radius_km);
  if (params.min_rating) query.append("min_rating", params.min_rating);
  if (params.open_now_only) query.append("open_now_only", "true");
  if (params.hidden_gems_only) query.append("hidden_gems_only", "true");
  if (params.max_price) query.append("max_price", params.max_price);
  if (params.search) query.append("search", params.search);
  if (params.sort_by) query.append("sort_by", params.sort_by);

  const res = await fetch(`${API_BASE}/places/nearby?${query.toString()}`);
  if (!res.ok) throw new Error("Failed to fetch places");
  return await res.json();
}

export async function fetchPlaceDetails(placeId, userLat = 17.4326, userLng = 78.4071) {
  const res = await fetch(`${API_BASE}/places/${placeId}?user_lat=${userLat}&user_lng=${userLng}`);
  if (!res.ok) throw new Error("Failed to fetch place details");
  return await res.json();
}

export async function comparePlaces(placeIds, userLat = 17.4326, userLng = 78.4071) {
  const res = await fetch(`${API_BASE}/places/compare`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ place_ids: placeIds, user_lat: userLat, user_lng: userLng })
  });
  if (!res.ok) throw new Error("Failed to compare places");
  return await res.json();
}
