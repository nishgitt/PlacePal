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
  favourites: [],
  collections: [],
  activeCollectionId: null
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
  loadCollections();
  fetchPlaces();
  showSharedCollectionFromHash();
});

window.addEventListener("hashchange", showSharedCollectionFromHash);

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
      renderFavouritesDrawer();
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
      state.favourites.push({ place_id: place.id, name: place.name, category: place.category, rating: place.rating, address: place.address, photo: place.photos?.[0] || "" });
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
    list.innerHTML = `<div class="collections-empty">Save a place with the bookmark button and it will appear here. You can then group saved places into a collection.</div>`;
  } else {
    list.innerHTML = "";
    state.favourites.forEach(fav => {
      const item = document.createElement("div");
      item.className = "collection-place-row";
      if (fav.photo) {
        const img = document.createElement("img");
        img.src = fav.photo;
        img.alt = "";
        img.loading = "lazy";
        item.appendChild(img);
      } else {
        const icon = document.createElement("div");
        icon.className = "shared-place-icon";
        icon.innerHTML = '<i class="fa-solid fa-location-dot"></i>';
        item.appendChild(icon);
      }

      const info = document.createElement("div");
      info.className = "collection-place-info";
      const name = document.createElement("strong");
      name.textContent = fav.name || "Saved place";
      const details = document.createElement("small");
      details.textContent = `⭐ ${fav.rating ?? "—"} · ${(fav.category || "place").toString().replaceAll("_", " ")}`;
      info.append(name, details);

      const view = document.createElement("a");
      view.href = `/place/${encodeURIComponent(fav.place_id)}`;
      view.textContent = "View";
      const remove = document.createElement("button");
      remove.className = "btn-collection-danger";
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove ${fav.name || "place"} from saved places`);
      remove.innerHTML = '<i class="fa-solid fa-xmark"></i>';
      remove.addEventListener("click", () => toggleFavourite(fav.place_id));
      item.append(info, view, remove);
      list.appendChild(item);
    });
  }

  renderCollections();
}

// ==========================================
// COLLECTIONS (browser-local, shareable links)
// ==========================================
function loadCollections() {
  try {
    const saved = JSON.parse(localStorage.getItem("placepal_collections") || "[]");
    state.collections = Array.isArray(saved) ? saved.filter(c => c && typeof c.id === "string" && typeof c.name === "string" && Array.isArray(c.places)) : [];
  } catch (err) {
    state.collections = [];
    console.warn("Could not load saved collections", err);
  }
  renderCollections();
}

function persistCollections() {
  localStorage.setItem("placepal_collections", JSON.stringify(state.collections));
  renderCollections();
}

function setCollectionStatus(message, link) {
  const status = document.getElementById("collectionStatus");
  if (!status) return;
  status.replaceChildren();
  if (link) {
    status.textContent = message + " ";
    const input = document.createElement("input");
    input.type = "text";
    input.readOnly = true;
    input.value = link;
    input.setAttribute("aria-label", "Shareable collection link");
    input.addEventListener("focus", () => input.select());
    status.appendChild(input);
  } else {
    status.textContent = message || "";
  }
}

function renderCollections() {
  const view = document.getElementById("collectionsView");
  if (!view) return;
  const editor = document.getElementById("collectionEditor");
  const detail = document.getElementById("collectionDetail");
  if (state.activeCollectionId && detail?.style.display !== "none") {
    renderCollectionDetail(state.activeCollectionId);
    return;
  }

  view.style.display = "grid";
  if (editor) editor.style.display = "none";
  if (detail) detail.style.display = "none";
  view.replaceChildren();

  if (state.collections.length === 0) {
    const empty = document.createElement("p");
    empty.className = "collections-empty";
    empty.textContent = "No collections yet. Create one to group your saved places and share the shortlist by link.";
    view.appendChild(empty);
    return;
  }

  state.collections.forEach(collection => {
    const card = document.createElement("article");
    card.className = "collection-card";
    const top = document.createElement("div");
    top.className = "collection-card-top";
    const icon = document.createElement("i");
    icon.className = "fa-solid fa-folder-open collection-card-icon";
    const title = document.createElement("strong");
    title.className = "collection-card-title";
    title.textContent = collection.name;
    const count = document.createElement("span");
    count.className = "collection-card-count";
    count.textContent = `${collection.places.length} ${collection.places.length === 1 ? "place" : "places"}`;
    top.append(icon, title, count);

    const actions = document.createElement("div");
    actions.className = "collection-card-actions";
    const open = document.createElement("button");
    open.type = "button";
    open.className = "btn-collection-secondary";
    open.innerHTML = '<i class="fa-regular fa-eye"></i> Open';
    open.addEventListener("click", () => showCollectionDetail(collection.id));
    const share = document.createElement("button");
    share.type = "button";
    share.className = "btn-collection-secondary";
    share.innerHTML = '<i class="fa-solid fa-share-nodes"></i> Share';
    share.addEventListener("click", () => shareCollection(collection));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn-collection-danger";
    remove.setAttribute("aria-label", `Delete ${collection.name}`);
    remove.innerHTML = '<i class="fa-regular fa-trash-can"></i>';
    remove.addEventListener("click", () => {
      if (!window.confirm(`Delete the “${collection.name}” collection? Saved places will stay in your bookmarks.`)) return;
      state.collections = state.collections.filter(c => c.id !== collection.id);
      persistCollections();
      setCollectionStatus("Collection deleted.");
    });
    actions.append(open, share, remove);
    card.append(top, actions);
    view.appendChild(card);
  });
}

function openCollectionEditor(mode, collectionId = null) {
  const view = document.getElementById("collectionsView");
  const editor = document.getElementById("collectionEditor");
  const detail = document.getElementById("collectionDetail");
  const isCreate = mode === "create";
  const collection = state.collections.find(c => c.id === collectionId);
  if (!editor || (!isCreate && !collection)) return;
  if (view) view.style.display = "none";
  if (detail) detail.style.display = "none";
  editor.style.display = "block";
  editor.replaceChildren();

  const heading = document.createElement("h4");
  heading.textContent = isCreate ? "Create a collection" : `Add places to ${collection.name}`;
  const help = document.createElement("p");
  help.textContent = state.favourites.length ? "Choose saved places to include. You can add more later." : "You can save an empty collection now and add places after bookmarking them.";
  editor.append(heading, help);

  const form = document.createElement("form");
  form.className = "collection-form";
  if (isCreate) {
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.maxLength = 60;
    nameInput.placeholder = "Collection name (e.g. Saturday brunch)";
    nameInput.setAttribute("aria-label", "Collection name");
    nameInput.required = true;
    form.appendChild(nameInput);
  }

  const choices = document.createElement("div");
  choices.className = "collection-choice-list";
  const existingIds = new Set((collection?.places || []).map(p => String(p.id || p.place_id)));
  state.favourites.filter(fav => !existingIds.has(String(fav.place_id))).forEach(fav => {
    const label = document.createElement("label");
    label.className = "collection-choice";
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.value = String(fav.place_id);
    const placeName = document.createElement("span");
    placeName.textContent = fav.name || "Saved place";
    const meta = document.createElement("small");
    meta.textContent = `⭐ ${fav.rating ?? "—"}`;
    label.append(checkbox, placeName, meta);
    choices.appendChild(label);
  });
  if (!choices.children.length) {
    const empty = document.createElement("small");
    empty.className = "collections-empty";
    empty.textContent = existingIds.size ? "All saved places are already in this collection." : "No saved places available yet.";
    choices.appendChild(empty);
  }
  form.appendChild(choices);

  const actions = document.createElement("div");
  actions.className = "collection-form-actions";
  const cancel = document.createElement("button");
  cancel.type = "button";
  cancel.className = "btn-collection-secondary";
  cancel.textContent = "Cancel";
  cancel.addEventListener("click", () => {
    if (isCreate) {
      editor.style.display = "none";
      if (view) view.style.display = "grid";
      renderCollections();
    } else {
      showCollectionDetail(collection.id);
    }
  });
  const save = document.createElement("button");
  save.type = "submit";
  save.className = "btn-collection-primary";
  save.textContent = isCreate ? "Create collection" : "Add selected places";
  actions.append(cancel, save);
  form.appendChild(actions);

  form.addEventListener("submit", event => {
    event.preventDefault();
    const selectedIds = Array.from(form.querySelectorAll('input[type="checkbox"]:checked')).map(input => input.value);
    const selectedPlaces = selectedIds.map(id => {
      const fav = state.favourites.find(item => String(item.place_id) === id);
      return fav ? { id: String(fav.place_id), name: fav.name || "Saved place", category: fav.category || "place", rating: Number(fav.rating) || null, photo: fav.photo || "" } : null;
    }).filter(Boolean);

    if (isCreate) {
      const name = form.querySelector('input[type="text"]').value.trim();
      if (!name) return;
      const id = window.crypto?.randomUUID ? window.crypto.randomUUID() : `collection-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      state.collections.unshift({ id, name, places: selectedPlaces, updatedAt: new Date().toISOString() });
      persistCollections();
      showCollectionDetail(id);
      setCollectionStatus("Collection created. Share its link with a friend.");
    } else {
      const target = state.collections.find(c => c.id === collection.id);
      if (!target) return;
      const targetIds = new Set(target.places.map(p => String(p.id || p.place_id)));
      target.places.push(...selectedPlaces.filter(place => !targetIds.has(place.id)));
      target.updatedAt = new Date().toISOString();
      persistCollections();
      showCollectionDetail(target.id);
      setCollectionStatus("Saved places added.");
    }
  });

  editor.appendChild(form);
  if (isCreate) form.querySelector('input[type="text"]')?.focus();
}

function showCollectionDetail(collectionId) {
  const collection = state.collections.find(c => c.id === collectionId);
  const view = document.getElementById("collectionsView");
  const editor = document.getElementById("collectionEditor");
  const detail = document.getElementById("collectionDetail");
  if (!collection || !detail) return;
  state.activeCollectionId = collectionId;
  if (view) view.style.display = "none";
  if (editor) editor.style.display = "none";
  detail.style.display = "block";
  renderCollectionDetail(collectionId);
}

function renderCollectionDetail(collectionId) {
  const collection = state.collections.find(c => c.id === collectionId);
  const detail = document.getElementById("collectionDetail");
  if (!collection || !detail) return;
  detail.style.display = "block";
  detail.replaceChildren();

  const heading = document.createElement("h4");
  heading.textContent = collection.name;
  const help = document.createElement("p");
  help.textContent = `${collection.places.length} ${collection.places.length === 1 ? "place" : "places"} in this shortlist.`;
  detail.append(heading, help);

  const actions = document.createElement("div");
  actions.className = "collection-detail-actions";
  const back = document.createElement("button");
  back.type = "button";
  back.className = "btn-collection-secondary";
  back.innerHTML = '<i class="fa-solid fa-arrow-left"></i> Collections';
  back.addEventListener("click", () => {
    state.activeCollectionId = null;
    renderCollections();
  });
  const add = document.createElement("button");
  add.type = "button";
  add.className = "btn-collection-secondary";
  add.innerHTML = '<i class="fa-solid fa-plus"></i> Add places';
  add.addEventListener("click", () => openCollectionEditor("add", collection.id));
  const share = document.createElement("button");
  share.type = "button";
  share.className = "btn-collection-primary";
  share.innerHTML = '<i class="fa-solid fa-share-nodes"></i> Share';
  share.addEventListener("click", () => shareCollection(collection));
  actions.append(back, add, share);
  detail.appendChild(actions);

  const places = document.createElement("div");
  places.className = "collection-place-list";
  if (!collection.places.length) {
    const empty = document.createElement("div");
    empty.className = "collections-empty";
    empty.textContent = "This collection is empty. Add places from your saved list.";
    places.appendChild(empty);
  }
  collection.places.forEach(place => {
    const row = document.createElement("div");
    row.className = "collection-place-row";
    if (place.photo) {
      const img = document.createElement("img");
      img.src = place.photo;
      img.alt = "";
      img.loading = "lazy";
      row.appendChild(img);
    } else {
      const icon = document.createElement("div");
      icon.className = "shared-place-icon";
      icon.innerHTML = '<i class="fa-solid fa-location-dot"></i>';
      row.appendChild(icon);
    }
    const info = document.createElement("div");
    info.className = "collection-place-info";
    const name = document.createElement("strong");
    name.textContent = place.name || "Saved place";
    const meta = document.createElement("small");
    meta.textContent = `⭐ ${place.rating ?? "—"} · ${(place.category || "place").toString().replaceAll("_", " ")}`;
    info.append(name, meta);
    const view = document.createElement("a");
    view.href = `/place/${encodeURIComponent(place.id || place.place_id)}`;
    view.textContent = "View";
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "btn-collection-danger";
    remove.setAttribute("aria-label", `Remove ${place.name || "place"} from ${collection.name}`);
    remove.innerHTML = '<i class="fa-solid fa-xmark"></i>';
    remove.addEventListener("click", () => {
      collection.places = collection.places.filter(item => String(item.id || item.place_id) !== String(place.id || place.place_id));
      collection.updatedAt = new Date().toISOString();
      persistCollections();
      setCollectionStatus("Place removed from the collection.");
    });
    row.append(info, view, remove);
    places.appendChild(row);
  });
  detail.appendChild(places);
}

async function shareCollection(collection) {
  const shareStatus = document.getElementById("collectionStatus");
  const payload = {
    version: 1,
    name: collection.name,
    places: collection.places.slice(0, 30).map(place => ({
      id: String(place.id || place.place_id || "").slice(0, 180),
      name: String(place.name || "Saved place").slice(0, 100),
      category: String(place.category || "place").slice(0, 40),
      rating: Number(place.rating) || null
    })).filter(place => place.id)
  };
  if (!payload.places.length) {
    setCollectionStatus("Add at least one place before sharing this collection.");
    return;
  }

  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  bytes.forEach(byte => { binary += String.fromCharCode(byte); });
  const encoded = btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  const link = new URL(window.location.href);
  link.hash = `share=${encoded}`;

  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard is unavailable");
    await navigator.clipboard.writeText(link.toString());
    setCollectionStatus(payload.places.length < collection.places.length
      ? `Link copied with the first ${payload.places.length} places.`
      : "Share link copied. Anyone with the link can view this shortlist.");
  } catch (err) {
    setCollectionStatus("Copy this share link:", link.toString());
  }
}

function showSharedCollectionFromHash() {
  const modal = document.getElementById("sharedCollectionModal");
  if (!modal) return;
  const match = window.location.hash.match(/^#share=([A-Za-z0-9_-]+)$/);
  if (!match) return;

  try {
    let encoded = match[1].replace(/-/g, "+").replace(/_/g, "/");
    encoded += "=".repeat((4 - encoded.length % 4) % 4);
    const binary = atob(encoded);
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    const payload = JSON.parse(new TextDecoder().decode(bytes));
    if (payload.version !== 1 || typeof payload.name !== "string" || !Array.isArray(payload.places) || payload.places.length > 30) throw new Error("Invalid collection data");

    const title = document.getElementById("sharedCollectionTitle");
    const summary = document.getElementById("sharedCollectionSummary");
    const places = document.getElementById("sharedCollectionPlaces");
    const count = document.getElementById("sharedCollectionCount");
    title.textContent = payload.name.slice(0, 60);
    summary.textContent = "A friend shared these places with you. Open a place to see its details and directions.";
    places.replaceChildren();
    const validPlaces = payload.places.filter(place => place && typeof place.id === "string" && typeof place.name === "string");
    validPlaces.forEach(place => {
      const card = document.createElement("article");
      card.className = "shared-place-card";
      const icon = document.createElement("div");
      icon.className = "shared-place-icon";
      icon.innerHTML = '<i class="fa-solid fa-location-dot"></i>';
      const info = document.createElement("div");
      info.className = "shared-place-info";
      const name = document.createElement("strong");
      name.textContent = place.name.slice(0, 100);
      const meta = document.createElement("small");
      const category = String(place.category || "place").replaceAll("_", " ").slice(0, 40);
      meta.textContent = `${category}${place.rating ? ` · ⭐ ${Number(place.rating).toFixed(1)}` : ""}`;
      info.append(name, meta);
      const link = document.createElement("a");
      link.href = `/place/${encodeURIComponent(place.id.slice(0, 180))}`;
      link.textContent = "View place";
      card.append(icon, info, link);
      places.appendChild(card);
    });
    if (!validPlaces.length) throw new Error("This shortlist has no places to show");
    count.textContent = `${validPlaces.length} ${validPlaces.length === 1 ? "place" : "places"}`;
    modal.style.display = "flex";
  } catch (err) {
    document.getElementById("sharedCollectionTitle").textContent = "This share link is invalid";
    document.getElementById("sharedCollectionSummary").textContent = "Ask your friend to create and share a new collection link.";
    document.getElementById("sharedCollectionPlaces").replaceChildren();
    document.getElementById("sharedCollectionCount").textContent = "";
    modal.style.display = "flex";
  }
}

function closeSharedCollection() {
  const modal = document.getElementById("sharedCollectionModal");
  if (modal) modal.style.display = "none";
  if (window.location.hash.startsWith("#share=")) {
    history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);
  }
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

  const createCollectionBtn = document.getElementById("createCollectionBtn");
  if (createCollectionBtn) createCollectionBtn.addEventListener("click", () => openCollectionEditor("create"));

  const sharedCollectionModal = document.getElementById("sharedCollectionModal");
  const closeSharedCollectionBtn = document.getElementById("closeSharedCollectionBtn");
  if (closeSharedCollectionBtn) closeSharedCollectionBtn.addEventListener("click", closeSharedCollection);
  if (sharedCollectionModal) {
    sharedCollectionModal.addEventListener("click", event => {
      if (event.target === sharedCollectionModal) closeSharedCollection();
    });
  }
  document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      const sharedModal = document.getElementById("sharedCollectionModal");
      if (sharedModal?.style.display === "flex") closeSharedCollection();
      else if (favModal?.style.display === "flex") favModal.style.display = "none";
    }
  });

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
