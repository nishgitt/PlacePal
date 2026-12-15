// ====================================================
// PlacePal — Client Side Orchestration
// Leaflet OpenStreetMap Sync, Live Filters, Favourites & Compare
// ====================================================

// Application Global State
const state = {
  currentCategory: "all",
  currentLocation: {
    name: "Hyderabad (Jubilee Hills)",
    lat: 17.4326,
    lng: 78.4071
  },
  radiusKm: 10,
  sortBy: "smart_score",
  searchQuery: "",
  openNowOnly: false,
  minRating45: false,
  viewMode: "split",
  places: [],
  comparedPlaces: [],
  favourites: []
};

// Map & Marker references
let leafletMap = null;
let mapMarkers = [];

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  initMap();
  setupEventListeners();
  loadFavourites();
  fetchPlaces();
});

// ==========================================
// INTERACTIVE MAP (OpenStreetMap Leaflet)
// ==========================================
function initMap() {
  const mapElement = document.getElementById("leafletMap");
  if (!mapElement) return;

  leafletMap = L.map("leafletMap", {
    center: [state.currentLocation.lat, state.currentLocation.lng],
    zoom: 13,
    zoomControl: true
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(leafletMap);
}

function updateMapMarkers() {
  if (!leafletMap) return;

  // Clear existing markers
  mapMarkers.forEach(m => m.remove());
  mapMarkers = [];

  const bounds = L.latLngBounds([[state.currentLocation.lat, state.currentLocation.lng]]);

  // User location marker
  const userIcon = L.divIcon({
    className: "user-loc-pin",
    html: `<div style="width: 14px; height: 14px; background: #2563eb; border: 3px solid #fff; border-radius: 50%; box-shadow: 0 0 10px rgba(37,99,235,0.7);"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
  const uMarker = L.marker([state.currentLocation.lat, state.currentLocation.lng], { icon: userIcon }).addTo(leafletMap);
  uMarker.bindTooltip("You are searching here", { direction: "top" });
  mapMarkers.push(uMarker);

  // Place markers
  state.places.forEach((place, index) => {
    const customPin = L.divIcon({
      className: "place-map-pin",
      html: `
        <div style="background: #0f172a; color: #fff; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 11px; border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3);">
          ${index + 1}
        </div>
      `,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14]
    });

    const marker = L.marker([place.latitude, place.longitude], { icon: customPin }).addTo(leafletMap);

    const popupContent = `
      <div style="font-family: inherit; width: 210px; padding: 2px;">
        <img src="${place.photos[0]}" style="width: 100%; height: 95px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
        <div style="font-weight: 800; font-size: 13px; color: #0f172a; margin-bottom: 2px;">${place.name}</div>
        <div style="font-size: 11px; color: #64748b; margin-bottom: 6px;">⭐ ${place.rating} (${place.user_ratings_total}) • ${place.distance_km} km</div>
        <div style="display: flex; gap: 6px;">
          <a href="/place/${place.id}" style="background: #f1f5f9; color: #0f172a; padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; text-decoration: none;">Details</a>
          <a href="${place.directions_url}" target="_blank" style="background: #2563eb; color: #fff; padding: 4px 8px; border-radius: 6px; font-size: 10px; font-weight: 700; text-decoration: none;">Directions</a>
        </div>
      </div>
    `;

    marker.bindPopup(popupContent);
    marker.on("click", () => {
      highlightPlaceCard(place.id);
    });

    mapMarkers.push(marker);
    bounds.extend([place.latitude, place.longitude]);
  });

  if (state.places.length > 0) {
    leafletMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
  }
}

function highlightPlaceCard(placeId) {
  document.querySelectorAll(".place-card").forEach(c => c.classList.remove("highlighted"));
  const card = document.getElementById(`card-${placeId}`);
  if (card) {
    card.classList.add("highlighted");
    card.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

// ==========================================
// DATA FETCHING & RENDERING
// ==========================================
function fetchPlaces() {
  const spinner = document.getElementById("loadingSpinner");
  const grid = document.getElementById("placesGrid");
  const emptyMsg = document.getElementById("noPlacesMessage");
  const countLabel = document.getElementById("placesCount");

  if (spinner) spinner.style.display = "block";
  if (grid) grid.innerHTML = "";
  if (emptyMsg) emptyMsg.style.display = "none";
  if (countLabel) countLabel.innerText = "Finding places...";

  const params = new URLSearchParams({
    category: state.currentCategory,
    lat: state.currentLocation.lat,
    lng: state.currentLocation.lng,
    radius_km: state.radiusKm,
    sort_by: state.sortBy,
    search: state.searchQuery,
    open_now: state.openNowOnly ? "1" : "0",
    min_rating: state.minRating45 ? "4.5" : ""
  });

  fetch(`/api/places?${params.toString()}`)
    .then(res => res.json())
    .then(data => {
      if (spinner) spinner.style.display = "none";
      state.places = data.places || [];
      
      const cleanLocName = state.currentLocation.name.replace("Hyderabad (", "").replace(")", "");
      const heading = document.getElementById("resultsHeading");
      if (heading) heading.innerText = `Showing ${getCategoryName(state.currentCategory)} around ${cleanLocName}`;
      
      if (countLabel) countLabel.innerText = `${state.places.length} Places Found (${state.radiusKm} km radius)`;

      if (state.places.length === 0) {
        if (emptyMsg) emptyMsg.style.display = "block";
      } else {
        renderPlaceCards();
      }

      updateMapMarkers();
    })
    .catch(err => {
      console.error("Error fetching places:", err);
      if (spinner) spinner.style.display = "none";
      if (emptyMsg) emptyMsg.style.display = "block";
    });
}

function renderPlaceCards() {
  const grid = document.getElementById("placesGrid");
  if (!grid) return;
  grid.innerHTML = "";

  state.places.forEach((place, index) => {
    const isComp = state.comparedPlaces.some(p => p.id === place.id);
    const isFav = state.favourites.some(f => f.place_id === place.id);
    const photo = place.photos && place.photos.length > 0 ? place.photos[0] : "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80";
    const categoryName = place.category ? place.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : "Place";
    const reviewSnippet = (place.reviews && place.reviews.length > 0 && place.reviews[0].text)
      ? place.reviews[0].text.length > 95 ? place.reviews[0].text.substring(0, 95) + "..." : place.reviews[0].text
      : "Highly rated local favorite in Hyderabad with authentic visitor reviews.";

    const card = document.createElement("div");
    card.className = "place-card";
    card.id = `card-${place.id}`;

    card.innerHTML = `
      <div class="card-img-wrap">
        <img src="${photo}" alt="${place.name}" class="card-img" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80'">
        <div class="card-gradient"></div>
        
        <!-- Top Left Badges: Rank & Category -->
        <div class="card-top-left-badges">
          <span class="pin-badge">#${index + 1}</span>
          <span class="category-chip">${categoryName}</span>
        </div>

        <!-- Top Right Floating Save/Favorite Button -->
        <button class="btn-fav-float ${isFav ? 'active' : ''}" onclick="event.stopPropagation(); toggleFavourite('${place.id}')" title="${isFav ? 'Remove from Saved' : 'Save to Favorites'}">
          <i class="fa-${isFav ? 'solid' : 'regular'} fa-bookmark"></i>
        </button>

        <!-- Bottom Overlays: Status & Locality -->
        <div class="card-meta-overlay">
          <div class="status-pill">
            <span class="live-dot-green"></span> Open Now
          </div>
          <div class="meta-right-chips">
            <span class="price-chip">${place.price_label || "₹₹"}</span>
          </div>
        </div>
      </div>

      <div class="card-body">
        <div>
          <div class="card-header-row">
            <h3 class="card-title">
              <a href="/place/${place.id}">${place.name}</a>
            </h3>
            <div class="card-rating-badge" title="Bayesian Credibility Score: ${place.smart_score || place.rating}">
              <i class="fa-solid fa-star text-amber"></i> ${place.rating}
              <span class="rating-count">(${place.user_ratings_total.toLocaleString()})</span>
            </div>
          </div>

          <div class="card-subinfo">
            <span class="distance-pill"><i class="fa-solid fa-location-arrow"></i> ${place.distance_km} km away</span>
            <span class="locality-pill"><i class="fa-solid fa-map-pin"></i> ${place.locality}</span>
          </div>

          <!-- Verified Customer Review Highlight -->
          <div class="card-review-snippet">
            <i class="fa-solid fa-quote-left quote-icon"></i>
            <span class="quote-text">"${reviewSnippet}"</span>
          </div>
        </div>

        <!-- Professional Action Button Row -->
        <div class="card-actions-grid">
          <a href="/place/${place.id}" class="btn-card btn-details">
            <i class="fa-solid fa-circle-info"></i> Details
          </a>
          <button class="btn-card btn-compare ${isComp ? 'active' : ''}" onclick="toggleCompare('${place.id}')">
            <i class="fa-solid fa-code-compare"></i> ${isComp ? 'Compared' : 'Compare'}
          </button>
          <a href="${place.directions_url}" target="_blank" class="btn-card btn-directions">
            <i class="fa-solid fa-diamond-turn-right"></i> Directions <i class="fa-solid fa-arrow-up-right-from-square mini-arrow"></i>
          </a>
        </div>
      </div>
    `;

    card.addEventListener("mouseenter", () => {
      panToMarker(index);
    });

    grid.appendChild(card);
  });
}

function panToMarker(index) {
  if (mapMarkers[index + 1] && leafletMap) {
    const marker = mapMarkers[index + 1];
    leafletMap.panTo(marker.getLatLng(), { animate: true });
    marker.openPopup();
  }
}

function getCategoryName(catId) {
  if (catId === "all") return "All Categories";
  return catId.replace("_", " ").title || catId.replace("_", " ");
}

// ==========================================
// SIDE-BY-SIDE QUICK COMPARE
// ==========================================
function toggleCompare(placeId) {
  const place = state.places.find(p => p.id === placeId);
  if (!place) return;

  const idx = state.comparedPlaces.findIndex(p => p.id === placeId);
  if (idx !== -1) {
    state.comparedPlaces.splice(idx, 1);
  } else {
    if (state.comparedPlaces.length >= 3) {
      alert("You can compare up to 3 places at once.");
      return;
    }
    state.comparedPlaces.push(place);
  }

  renderCompareBar();
  renderPlaceCards();
}

function renderCompareBar() {
  const bar = document.getElementById("compareBar");
  const count = document.getElementById("compareCount");
  const grid = document.getElementById("compareCardsGrid");

  if (state.comparedPlaces.length === 0) {
    bar.style.display = "none";
    return;
  }

  bar.style.display = "block";
  count.innerText = state.comparedPlaces.length;
  grid.innerHTML = "";

  state.comparedPlaces.forEach(p => {
    const col = document.createElement("div");
    col.className = "comp-col-card";
    col.innerHTML = `
      <button class="btn-comp-remove" onclick="toggleCompare('${p.id}')">✕</button>
      <div style="display:flex; gap:10px; align-items:center; margin-bottom:8px;">
        <img src="${p.photos[0]}" style="width:40px; height:40px; border-radius:8px; object-fit:cover;" />
        <div style="overflow:hidden;">
          <strong style="font-size:12px; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${p.name}</strong>
          <small style="color:#64748b;">${p.locality}</small>
        </div>
      </div>
      <div style="display:grid; grid-template-columns:1fr 1fr; gap:6px; font-size:11px; background:#fff; padding:6px; border-radius:6px;">
        <div><strong>⭐ Rating:</strong> ${p.rating} (${p.user_ratings_total})</div>
        <div><strong>✨ Score:</strong> ${p.smart_score || p.rating}</div>
        <div><strong>📍 Distance:</strong> ${p.distance_km} km</div>
        <div><strong>💰 Price:</strong> ${p.price_label || '$$'}</div>
      </div>
      <a href="${p.directions_url}" target="_blank" style="margin-top:8px; display:block; text-align:center; background:#2563eb; color:#fff; padding:5px; border-radius:6px; font-size:11px; font-weight:700;">
        Directions →
      </a>
    `;
    grid.appendChild(col);
  });
}

// ==========================================
// FAVOURITES (SQLite Database API)
// ==========================================
function loadFavourites() {
  fetch("/api/favourites")
    .then(res => res.json())
    .then(data => {
      state.favourites = data.favourites || [];
      updateFavBadge();
    })
    .catch(err => console.error(err));
}

function updateFavBadge() {
  const badge = document.getElementById("favCountBadge");
  const drawerCount = document.getElementById("drawerFavCount");
  if (badge) {
    badge.innerText = state.favourites.length;
    badge.style.display = state.favourites.length > 0 ? "flex" : "none";
  }
  if (drawerCount) drawerCount.innerText = state.favourites.length;
}

function toggleFavourite(placeId) {
  const isFav = state.favourites.some(f => f.place_id === placeId);
  const place = state.places.find(p => p.id === placeId);

  if (isFav) {
    fetch("/api/favourites/remove", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ place_id: placeId })
    }).then(() => {
      state.favourites = state.favourites.filter(f => f.place_id !== placeId);
      updateFavBadge();
      renderPlaceCards();
      renderFavouritesDrawer();
    });
  } else if (place) {
    fetch("/api/favourites/add", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ place: place })
    }).then(() => {
      state.favourites.push({ place_id: place.id, name: place.name, category: place.category, rating: place.rating, address: place.address, photo: place.photos[0] });
      updateFavBadge();
      renderPlaceCards();
      renderFavouritesDrawer();
    });
  }
}

function renderFavouritesDrawer() {
  const list = document.getElementById("favouritesList");
  if (!list) return;

  if (state.favourites.length === 0) {
    list.innerHTML = `
      <div style="text-align:center; padding:40px 20px; color:#94a3b8;">
        <i class="fa-regular fa-bookmark" style="font-size:32px; margin-bottom:12px;"></i>
        <p style="font-weight:700; color:#475569;">No saved favourites yet</p>
        <small>Click the Save button on any card to store your favourites here.</small>
      </div>
    `;
    return;
  }

  list.innerHTML = "";
  state.favourites.forEach(fav => {
    const item = document.createElement("div");
    item.style.cssText = "display:flex; gap:12px; align-items:center; background:#f8fafc; border:1px solid #e2e8f0; border-radius:12px; padding:10px; margin-bottom:10px;";
    item.innerHTML = `
      <img src="${fav.photo}" style="width:50px; height:50px; border-radius:8px; object-fit:cover;" />
      <div style="flex:1; min-width:0;">
        <strong style="font-size:13px; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${fav.name}</strong>
        <small style="color:#64748b;">⭐ ${fav.rating} • ${fav.category.toUpperCase()}</small>
      </div>
      <a href="/place/${fav.place_id}" style="background:#2563eb; color:#fff; padding:6px 10px; border-radius:6px; font-size:11px; font-weight:700;">View</a>
      <button onclick="toggleFavourite('${fav.place_id}')" style="color:#ef4444; font-size:14px; padding:6px;">✕</button>
    `;
    list.appendChild(item);
  });
}

// ==========================================
// EVENT LISTENERS
// ==========================================
function setupEventListeners() {
  // Quick Category Filter Search
  const catFilterInput = document.getElementById("categoryFilterInput");
  const clearCatBtn = document.getElementById("clearCatFilterBtn");
  if (catFilterInput) {
    catFilterInput.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase().trim();
      clearCatBtn.style.display = q ? "block" : "none";

      document.querySelectorAll(".cat-pill").forEach(pill => {
        const name = (pill.getAttribute("data-name") || "").toLowerCase();
        const tag = (pill.getAttribute("data-tag") || "").toLowerCase();
        const catId = (pill.getAttribute("data-category") || "").toLowerCase();
        if (!q || name.includes(q) || tag.includes(q) || catId.includes(q) || catId === "all") {
          pill.style.display = "flex";
        } else {
          pill.style.display = "none";
        }
      });
    });

    if (clearCatBtn) {
      clearCatBtn.addEventListener("click", () => {
        catFilterInput.value = "";
        clearCatBtn.style.display = "none";
        document.querySelectorAll(".cat-pill").forEach(p => p.style.display = "flex");
      });
    }
  }

  // Inline Locality Search & Instant Dropdown
  const inlineLocInput = document.getElementById("inlineLocalityInput");
  const locSuggestions = document.getElementById("localitySuggestions");
  const quickGpsBtn = document.getElementById("quickGpsBtn");

  const POPULAR_AREAS = [
    { name: "Attapur, Hyderabad", title: "Attapur", subtitle: "Pillar 140 - 150, PVNR Expressway", lat: 17.3694, lng: 78.4358 },
    { name: "Jubilee Hills, Hyderabad", title: "Jubilee Hills", subtitle: "Road 36 & 45, Nandagiri Hills", lat: 17.4326, lng: 78.4071 },
    { name: "Banjara Hills, Hyderabad", title: "Banjara Hills", subtitle: "Road 1, 10 & 14", lat: 17.4156, lng: 78.4350 },
    { name: "Gachibowli, Hyderabad", title: "Gachibowli", subtitle: "Financial District & ORR", lat: 17.4399, lng: 78.3606 },
    { name: "Hitec City, Hyderabad", title: "Hitec City", subtitle: "Cyber Towers, Mindspace", lat: 17.4474, lng: 78.3762 },
    { name: "Madhapur, Hyderabad", title: "Madhapur", subtitle: "Ayyappa Society, 100ft Road", lat: 17.4485, lng: 78.3892 },
    { name: "Kondapur, Hyderabad", title: "Kondapur", subtitle: "Sarath City Capital Mall", lat: 17.4600, lng: 78.3620 },
    { name: "Begumpet, Hyderabad", title: "Begumpet", subtitle: "Airport Road, Lifestyle", lat: 17.4447, lng: 78.4664 },
    { name: "Secunderabad, Hyderabad", title: "Secunderabad", subtitle: "Clock Tower & Railway Station", lat: 17.4399, lng: 78.4983 },
    { name: "Kukatpally, Hyderabad", title: "Kukatpally", subtitle: "KPHB Colony & Forum Sujana Mall", lat: 17.4938, lng: 78.3995 },
    { name: "Charminar, Hyderabad", title: "Charminar", subtitle: "Old City & Laad Bazaar", lat: 17.3616, lng: 78.4747 }
  ];

  if (inlineLocInput && locSuggestions) {
    inlineLocInput.addEventListener("focus", () => {
      renderLocalitySuggestions(inlineLocInput.value.trim());
    });

    inlineLocInput.addEventListener("input", (e) => {
      renderLocalitySuggestions(e.target.value.trim());
    });

    inlineLocInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        const text = inlineLocInput.value.trim();
        if (text) {
          locSuggestions.style.display = "none";
          fetch(`/api/geocode?q=${encodeURIComponent(text)}`)
            .then(res => res.json())
            .then(data => {
              if (data.lat && data.lng) {
                updateUserLocation(data.name, data.lat, data.lng);
                inlineLocInput.value = "";
              }
            });
        }
      }
    });

    // Close suggestions on outside click
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-loc-search")) {
        locSuggestions.style.display = "none";
      }
    });
  }

  function renderLocalitySuggestions(query) {
    if (!locSuggestions) return;
    const q = (query || "").toLowerCase();
    const matched = POPULAR_AREAS.filter(a => 
      !q || a.title.toLowerCase().includes(q) || a.subtitle.toLowerCase().includes(q) || a.name.toLowerCase().includes(q)
    );

    if (matched.length === 0) {
      locSuggestions.innerHTML = `<div style="padding:10px 12px; font-size:11px; color:#94a3b8; font-style:italic;">Press Enter to search "${query}" with GPS geocoder</div>`;
      locSuggestions.style.display = "block";
      return;
    }

    locSuggestions.innerHTML = "";
    matched.slice(0, 6).forEach(item => {
      const el = document.createElement("div");
      el.className = "loc-item";
      el.innerHTML = `
        <div class="loc-item-title">${item.title}</div>
        <div class="loc-item-subtitle">${item.subtitle}</div>
      `;
      el.addEventListener("click", () => {
        updateUserLocation(item.name, item.lat, item.lng);
        locSuggestions.style.display = "none";
        if (inlineLocInput) inlineLocInput.value = "";
      });
      locSuggestions.appendChild(el);
    });
    locSuggestions.style.display = "block";
  }

  // Quick GPS Button in Navbar
  if (quickGpsBtn) {
    quickGpsBtn.addEventListener("click", () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            updateUserLocation("Current GPS Location", pos.coords.latitude, pos.coords.longitude);
          },
          () => {
            alert("Could not retrieve GPS location from browser. Select locality manually.");
          }
        );
      }
    });
  }
  document.querySelectorAll(".cat-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".cat-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      state.currentCategory = pill.getAttribute("data-category");
      fetchPlaces();
    });
  });

  // Radius Pills
  document.querySelectorAll(".rad-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".rad-pill").forEach(p => p.classList.remove("active"));
      pill.classList.add("active");
      state.radiusKm = parseInt(pill.getAttribute("data-radius"));
      fetchPlaces();
    });
  });

  // Sort Selection
  const sortSelect = document.getElementById("sortBySelect");
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      state.sortBy = e.target.value;
      fetchPlaces();
    });
  }

  // Quick Filter Toggles
  const openNowBtn = document.getElementById("filterOpenNow");
  if (openNowBtn) {
    openNowBtn.addEventListener("click", () => {
      state.openNowOnly = !state.openNowOnly;
      openNowBtn.classList.toggle("active", state.openNowOnly);
      fetchPlaces();
    });
  }

  const highRatingBtn = document.getElementById("filterHighRating");
  if (highRatingBtn) {
    highRatingBtn.addEventListener("click", () => {
      state.minRating45 = !state.minRating45;
      highRatingBtn.classList.toggle("active", state.minRating45);
      fetchPlaces();
    });
  }

  // Global Search Input with debounce
  const searchInput = document.getElementById("globalSearchInput");
  const clearSearchBtn = document.getElementById("clearSearchBtn");
  let searchTimer = null;

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      clearTimeout(searchTimer);
      state.searchQuery = e.target.value.trim();
      clearSearchBtn.style.display = state.searchQuery ? "block" : "none";

      searchTimer = setTimeout(() => {
        fetchPlaces();
      }, 350);
    });

    clearSearchBtn.addEventListener("click", () => {
      searchInput.value = "";
      state.searchQuery = "";
      clearSearchBtn.style.display = "none";
      fetchPlaces();
    });
  }

  // View Mode Buttons (Split vs List)
  const viewSplitBtn = document.getElementById("viewSplitBtn");
  const viewListBtn = document.getElementById("viewListBtn");
  const layout = document.getElementById("contentLayout");

  if (viewSplitBtn && viewListBtn && layout) {
    viewSplitBtn.addEventListener("click", () => {
      viewSplitBtn.classList.add("active");
      viewListBtn.classList.remove("active");
      layout.classList.remove("full-list");
      setTimeout(() => leafletMap?.invalidateSize(), 200);
    });

    viewListBtn.addEventListener("click", () => {
      viewListBtn.classList.add("active");
      viewSplitBtn.classList.remove("active");
      layout.classList.add("full-list");
    });
  }

  // Location Modal Controls
  const locationModal = document.getElementById("locationModal");
  const openLocBtn = document.getElementById("openLocationModalBtn");
  const closeLocBtn = document.getElementById("closeLocationModalBtn");

  if (openLocBtn) openLocBtn.addEventListener("click", () => locationModal.style.display = "flex");
  if (closeLocBtn) closeLocBtn.addEventListener("click", () => locationModal.style.display = "none");

  // Geocoding Search Form
  const locForm = document.getElementById("localitySearchForm");
  const locInput = document.getElementById("localityInput");

  if (locForm && locInput) {
    locForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = locInput.value.trim();
      if (!text) return;

      fetch(`/api/geocode?q=${encodeURIComponent(text)}`)
        .then(res => res.json())
        .then(data => {
          if (data.lat && data.lng) {
            updateUserLocation(data.name, data.lat, data.lng);
            locationModal.style.display = "none";
          }
        });
    });
  }

  // Quick Pick Locality Chips
  document.querySelectorAll(".locality-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const name = chip.getAttribute("data-name");
      const lat = parseFloat(chip.getAttribute("data-lat"));
      const lng = parseFloat(chip.getAttribute("data-lng"));
      updateUserLocation(name, lat, lng);
      locationModal.style.display = "none";
    });
  });

  // GPS Auto Detect
  const gpsBtn = document.getElementById("detectGPSBtn");
  if (gpsBtn) {
    gpsBtn.addEventListener("click", () => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            updateUserLocation("Current GPS Location", pos.coords.latitude, pos.coords.longitude);
            locationModal.style.display = "none";
          },
          () => {
            alert("Could not detect browser GPS. Please select a locality manually.");
          }
        );
      }
    });
  }

  // Favourites Drawer Controls
  const favModal = document.getElementById("favouritesModal");
  const openFavBtn = document.getElementById("openFavouritesBtn");
  const closeFavBtn = document.getElementById("closeFavouritesBtn");

  if (openFavBtn) {
    openFavBtn.addEventListener("click", () => {
      renderFavouritesDrawer();
      favModal.style.display = "flex";
    });
  }
  if (closeFavBtn) closeFavBtn.addEventListener("click", () => favModal.style.display = "none");

  // Clear Compare Button
  const clearCompBtn = document.getElementById("clearCompareBtn");
  if (clearCompBtn) {
    clearCompBtn.addEventListener("click", () => {
      state.comparedPlaces = [];
      renderCompareBar();
      renderPlaceCards();
    });
  }
}

function updateUserLocation(name, lat, lng) {
  state.currentLocation.name = name;
  state.currentLocation.lat = lat;
  state.currentLocation.lng = lng;

  const label = document.getElementById("currentLocationLabel");
  if (label) label.innerText = name;

  fetchPlaces();
}
