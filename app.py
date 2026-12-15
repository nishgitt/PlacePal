import os
from flask import Flask, render_template, request, jsonify, redirect, url_for
from config import Config
from services.google_places import (
    GooglePlacesService,
    CATEGORY_GROUPS,
    ALL_CATEGORIES,
    geocode_location,
    get_category_by_id
)
from database.db import (
    init_db,
    add_favourite,
    remove_favourite,
    get_all_favourites,
    check_is_favourite
)

# Initialize Flask application
app = Flask(__name__)
app.config.from_object(Config)

# Initialize Places service & SQLite database
places_service = GooglePlacesService()
init_db()

# ==========================================
# PAGE ROUTES
# ==========================================

@app.route("/")
def home():
    """
    Home page: Renders the PlacePal discovery interface with categories,
    filters, cards feed, and interactive Leaflet map.
    """
    return render_template(
        "index.html",
        category_groups=CATEGORY_GROUPS,
        all_categories=ALL_CATEGORIES
    )

@app.route("/place/<place_id>")
def place_details(place_id):
    """
    Details page: Displays authentic Google reviews, photo gallery,
    timings, contact information, and directions for a selected place.
    """
    user_lat = request.args.get("lat", default=Config.DEFAULT_LATITUDE, type=float)
    user_lng = request.args.get("lng", default=Config.DEFAULT_LONGITUDE, type=float)

    place = places_service.get_place_by_id(place_id, user_lat=user_lat, user_lng=user_lng)
    if not place:
        return redirect(url_for("home"))

    is_fav = check_is_favourite(place_id)
    return render_template(
        "place_details.html",
        place=place,
        is_favourite=is_fav
    )

# ==========================================
# REST API ENDPOINTS
# ==========================================

@app.route("/api/categories")
def api_categories():
    """Returns all available categories and category groups."""
    return jsonify({
        "groups": CATEGORY_GROUPS,
        "categories": ALL_CATEGORIES
    })

@app.route("/api/places")
def api_places():
    """
    API endpoint: Retrieves places filtered by category, location, and radius.
    Supports smart Bayesian ranking, rating filters, and search queries.
    """
    category = request.args.get("category", default="all", type=str)
    lat = request.args.get("lat", default=Config.DEFAULT_LATITUDE, type=float)
    lng = request.args.get("lng", default=Config.DEFAULT_LONGITUDE, type=float)
    radius_km = request.args.get("radius_km", default=10.0, type=float)
    sort_by = request.args.get("sort_by", default="smart_score", type=str)
    search = request.args.get("search", default=None, type=str)
    open_now = request.args.get("open_now", default="0", type=str) == "1"
    min_rating = request.args.get("min_rating", default=None, type=float)

    # Fetch places from service
    raw_places = places_service.search_places(
        category_id=category,
        user_lat=lat,
        user_lng=lng,
        radius_km=radius_km,
        search_text=search
    )

    # Filter by radius and user options
    filtered = []
    for p in raw_places:
        # Distance filter
        if radius_km is not None and radius_km > 0 and p.get("distance_km", 0) > radius_km:
            continue
        # Minimum rating filter
        if min_rating is not None and p.get("rating", 0) < min_rating:
            continue
        # Open now filter
        if open_now and not p.get("open_now", True):
            continue
        filtered.append(p)

    # Fallback if radius filtered out everything (e.g. remote testing), show nearest
    if len(filtered) == 0 and len(raw_places) > 0 and radius_km < 25:
        filtered = [p for p in raw_places if (min_rating is None or p.get("rating", 0) >= min_rating)]

    # Sorting
    if sort_by == "smart_score":
        filtered.sort(key=lambda x: (x.get("smart_score", 0), x.get("rating", 0)), reverse=True)
    elif sort_by == "rating":
        filtered.sort(key=lambda x: (x.get("rating", 0), x.get("user_ratings_total", 0)), reverse=True)
    elif sort_by == "reviews":
        filtered.sort(key=lambda x: x.get("user_ratings_total", 0), reverse=True)
    elif sort_by == "distance":
        filtered.sort(key=lambda x: x.get("distance_km", 999))

    return jsonify({
        "total": len(filtered),
        "category": category,
        "location": {"latitude": lat, "longitude": lng},
        "radius_km": radius_km,
        "places": filtered
    })

@app.route("/api/geocode")
def api_geocode():
    """Geocode a location or locality name into coordinates."""
    query = request.args.get("q", default="Hyderabad", type=str)
    name, lat, lng = geocode_location(query)
    return jsonify({
        "name": name,
        "lat": lat,
        "lng": lng
    })

# ==========================================
# FAVOURITES API (SQLite Database)
# ==========================================

@app.route("/api/favourites", methods=["GET"])
def api_get_favourites():
    """Retrieve all saved favourite places from SQLite."""
    favourites = get_all_favourites()
    return jsonify({"favourites": favourites})

@app.route("/api/favourites/add", methods=["POST"])
def api_add_favourite():
    """Save a place to favourites."""
    data = request.get_json() or {}
    place = data.get("place", {})
    if not place or not place.get("id"):
        return jsonify({"success": False, "error": "Invalid place data"}), 400

    success = add_favourite(place)
    return jsonify({"success": success})

@app.route("/api/favourites/remove", methods=["POST"])
def api_remove_favourite():
    """Remove a place from favourites."""
    data = request.get_json() or {}
    place_id = data.get("place_id")
    if not place_id:
        return jsonify({"success": False, "error": "Missing place_id"}), 400

    success = remove_favourite(place_id)
    return jsonify({"success": success})

@app.route("/health")
def health():
    return jsonify({"status": "ok", "app": "PlacePal Flask", "version": "2.0.0"})

# ==========================================
# APPLICATION ENTRYPOINT
# ==========================================
if __name__ == "__main__":
    print("\n" + "="*50)
    print("📍 Starting PlacePal on http://127.0.0.1:5000")
    print("="*50 + "\n")
    app.run(host="127.0.0.1", port=5000, debug=True)
