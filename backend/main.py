import os
from fastapi import FastAPI, Query, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Optional
from dotenv import load_dotenv

from models import Place, Category, FilterParams, CompareRequest
from ranking import enrich_and_rank_places
from places_service import PlacesService, CATEGORIES

load_dotenv()

app = FastAPI(
    title="PlacePal API",
    description="Intelligent Local Place Discovery & Decision Platform with OpenStreetMap integration",
    version="1.0.0"
)

# Enable CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

places_service = PlacesService()

@app.get("/health")
def health_check():
    return {"status": "ok", "app": "PlacePal API", "version": "1.0.0"}

@app.get("/api/categories", response_model=List[Category])
def get_categories():
    """Retrieve all place categories."""
    return CATEGORIES

@app.get("/api/places/nearby")
async def get_nearby_places(
    category: str = Query("cafes", description="Category: cafes, restaurants, bars, pg_hostels, salons, malls, theaters, hospitals, petrol_pumps, bus_stops"),
    lat: float = Query(17.4326, description="User latitude (default: Jubilee Hills, Hyderabad)"),
    lng: float = Query(78.4071, description="User longitude (default: Jubilee Hills, Hyderabad)"),
    radius_km: Optional[float] = Query(None, description="Max radius in km (optional)"),
    min_rating: Optional[float] = Query(None, description="Minimum star rating (e.g. 4.5)"),
    open_now_only: bool = Query(False, description="Filter for places currently open"),
    hidden_gems_only: bool = Query(False, description="Show only high rating + low review count hidden gems"),
    max_price: Optional[int] = Query(None, description="Max price level (1 to 4)"),
    search: Optional[str] = Query(None, description="Search term for name or cuisine/tags"),
    sort_by: str = Query("smart_score", description="Sort order: smart_score | rating | reviews | distance | hidden_gems")
):
    """
    Query places filtered by user location, category, smart filters, and sorted via Bayesian algorithm.
    """
    raw_places = await places_service.get_places_by_category(category=category, search_query=search)
    
    # Enrich with distance, Bayesian smart_score, hidden gem flags, and sorting
    enriched = enrich_and_rank_places(
        places=raw_places,
        user_lat=lat,
        user_lng=lng,
        category=category,
        sort_by=sort_by
    )

    # Apply filters
    filtered = []
    for p in enriched:
        # Only filter by radius if explicitly requested and places exist
        if radius_km is not None and radius_km > 0 and p["distance_km"] > radius_km:
            continue
        if min_rating is not None and p["rating"] < min_rating:
            continue
        if open_now_only and not p.get("open_now", True):
            continue
        if hidden_gems_only and not p.get("is_hidden_gem", False):
            continue
        if max_price is not None and p.get("price_level", 2) > max_price:
            continue
        filtered.append(p)

    # Graceful fallback: if radius filtered out everything (e.g. user browsing from remote location), show places sorted by distance
    if len(filtered) == 0 and len(enriched) > 0 and radius_km is not None:
        filtered = [p for p in enriched if (min_rating is None or p["rating"] >= min_rating)]

    return {
        "category": category,
        "user_location": {"latitude": lat, "longitude": lng},
        "total": len(filtered),
        "sort_by": sort_by,
        "places": filtered
    }

@app.get("/api/places/{place_id}")
async def get_place_details(
    place_id: str,
    user_lat: float = Query(17.4326),
    user_lng: float = Query(78.4071)
):
    """Retrieve full place details including reviews, timings, and coordinates."""
    place = await places_service.get_place_by_id(place_id)
    if not place:
        raise HTTPException(status_code=404, detail="Place not found")
    
    enriched = enrich_and_rank_places([place], user_lat, user_lng)[0]
    return enriched

@app.post("/api/places/compare")
async def compare_places(req: CompareRequest):
    """
    Side-by-side comparison for up to 3 selected places.
    """
    if len(req.place_ids) < 1 or len(req.place_ids) > 3:
        raise HTTPException(status_code=400, detail="Please select between 1 and 3 places to compare.")
    
    places = []
    for pid in req.place_ids:
        p = await places_service.get_place_by_id(pid)
        if p:
            places.append(p)

    enriched = enrich_and_rank_places(places, req.user_lat, req.user_lng)
    return {
        "count": len(enriched),
        "places": enriched
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)
