# PlacePal 📍 — Discover Better Places, Explore Smarter

A location-based place discovery and decision-making platform for **Hyderabad** (and expandable to any city) that solves Google Maps' cluttered, decision-fatigued browsing experience through a simplified, category-driven interface, Bayesian credibility ranking, side-by-side comparison, and interactive **OpenStreetMap** integration.

---

## 🌟 The Core Problem We Solve
Instead of opening Google Maps and fighting through dozens of indistinguishable pins, sponsored listings, and fragmented ratings:
1. **Category Discovery:** Instant 1-click access to Cafes, Restaurants, Bars, Hospitals, Petrol Pumps, and Bus Stops.
2. **Bayesian Weighted Credibility Ranking:** A place with 4.8★ and 12 reviews does not blindly outrank a city legend with 4.6★ and 2,000 reviews.
3. **Hidden Gems:** Automatically surfaces top-tier places (4.5★+) with moderate review counts that tourists and newcomers miss.
4. **Side-by-Side Quick Compare:** Compare up to 3 places at once across rating, distance, price level, and key features.
5. **Zero-API-Cost Directions:** One-click navigation via universal Google Maps deep-links without paying for Maps directions APIs.
6. **OpenStreetMap & Leaflet Integration:** Free, open-source, interactive map split view with live numbered pins synchronized with the place feed.

---

## 🧠 Smart Ranking Formula (Weighted Bayesian Score)
The backend calculates credibility scores using a Bayesian weighted model:

$$\text{Score} = \left(\frac{v}{v + m}\right) \cdot R + \left(\frac{m}{v + m}\right) \cdot C$$

- $v$ = Number of verified reviews for the establishment
- $m$ = Minimum threshold of reviews needed for high credibility ($m = 50$)
- $R$ = Average star rating of the establishment
- $C$ = Category baseline rating average ($C = 4.0$)

---

## 🏗️ Architecture

```
                       PlacePal (React + Tailwind + Leaflet)
                                        │
                         REST API calls │ (Port 5173 ──► 8000)
                                        ▼
                           FastAPI Backend (Python)
                                        │
           ┌────────────────────────────┼───────────────────────────┐
           ▼                            ▼                           ▼
    Bayesian Ranking            Seeded Hyderabad Data         Google Places API
  & Haversine Distance        (Jubilee Hills, Banjara Hills,     (Live Proxy Fallback)
                               Hitec City, Gachibowli)
```

---

## 🚀 How to Run the Project

### 1. Start the FastAPI Backend
```bash
cd backend
.\venv\Scripts\activate
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```
- **Backend API:** `http://127.0.0.1:8000`
- **Interactive Swagger Docs:** `http://127.0.0.1:8000/docs`

### 2. Start the React Frontend
```bash
cd frontend
npm run dev
```
- **Web App:** `http://localhost:5173`

On Vercel, the Flask app stores its SQLite file in the function's temporary /tmp directory so imports work on the read-only deployment filesystem. That file is ephemeral; use a managed database if favorites must persist across function instances.

---

## 📁 Project Structure

```
PlacePal/
├── backend/
│   ├── main.py              # FastAPI endpoints (places, categories, compare, health)
│   ├── models.py            # Pydantic data schemas
│   ├── places_service.py    # Seeded Hyderabad dataset & Places API client
│   ├── ranking.py           # Bayesian scoring & Haversine distance calculator
│   ├── requirements.txt     # Python dependencies (fastapi, uvicorn, pydantic, httpx)
│   └── venv/                # Dedicated virtual environment
├── frontend/
│   ├── package.json         # React 18, Vite, Leaflet, Lucide icons, Tailwind
│   ├── vite.config.js       # Vite build & dev config
│   ├── tailwind.config.js   # Custom color palettes & styling
│   ├── index.html           # Leaflet CSS & Plus Jakarta Sans typography
│   └── src/
│       ├── App.jsx          # Main orchestrator (feed, split map, modals)
│       ├── components/
│       │   ├── Navbar.jsx           # Search bar, location badge, favorites count
│       │   ├── CategoryPills.jsx    # Category filter pills with icons
│       │   ├── SmartFilterBar.jsx   # Sort selector & quick toggle filters
│       │   ├── PlaceCard.jsx        # Rich discovery card with badges
│       │   ├── MapView.jsx          # Leaflet + OpenStreetMap interactive canvas
│       │   ├── CompareDrawer.jsx    # Side-by-side 3-place comparison
│       │   ├── PlaceDetailsModal.jsx# Extended details, photos & reviews
│       │   └── FavoritesDrawer.jsx  # Saved shortlist management
│       ├── services/
│       │   └── api.js               # API service connecting to FastAPI
│       └── index.css                # Tailwind directives & map sizing
└── README.md                # Project documentation
```
