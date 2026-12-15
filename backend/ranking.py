import math
from typing import List, Dict, Any

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """Calculate great-circle distance between two points in km."""
    R = 6371.0  # Earth's radius in kilometers
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = (math.sin(dlat / 2) ** 2 +
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) *
         math.sin(dlon / 2) ** 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return round(R * c, 2)

def calculate_bayesian_score(rating: float, review_count: int, m: int = 50, C: float = 4.0) -> float:
    """
    Weighted Bayesian rating:
    Score = (v / (v + m)) * R + (m / (v + m)) * C
    - v: number of reviews for the place
    - m: minimum threshold of reviews for high credibility (default 50)
    - R: place average rating
    - C: category average / baseline rating (default 4.0)
    """
    if review_count <= 0:
        return round(C * 0.7, 2)
    score = (review_count / (review_count + m)) * rating + (m / (review_count + m)) * C
    return round(score, 2)

def is_hidden_gem(rating: float, review_count: int) -> bool:
    """
    Places with high ratings but fewer reviews (undiscovered boutique spots).
    """
    return rating >= 4.4 and 15 <= review_count <= 250

def enrich_and_rank_places(
    places: List[Dict[str, Any]],
    user_lat: float,
    user_lng: float,
    category: str = "cafes",
    sort_by: str = "smart_score"
) -> List[Dict[str, Any]]:
    """Enrich places with distance, smart score, badges, and sort them."""
    enriched = []
    for p in places:
        item = dict(p)
        lat = item.get("latitude", 17.43)
        lng = item.get("longitude", 78.40)
        item["distance_km"] = haversine_distance(user_lat, user_lng, lat, lng)
        rating = float(item.get("rating", 4.0))
        reviews = int(item.get("user_ratings_total", 0))
        item["smart_score"] = calculate_bayesian_score(rating, reviews)
        item["is_hidden_gem"] = is_hidden_gem(rating, reviews)
        
        # Google Maps navigation URL
        destination = f"{item.get('name', '')}, {item.get('address', '')}"
        item["directions_url"] = f"https://www.google.com/maps/dir/?api=1&destination={destination.replace(' ', '+')}"
        enriched.append(item)

    if sort_by == "smart_score":
        enriched.sort(key=lambda x: (x["smart_score"], x["rating"]), reverse=True)
    elif sort_by == "rating":
        enriched.sort(key=lambda x: (x["rating"], x["user_ratings_total"]), reverse=True)
    elif sort_by == "reviews":
        enriched.sort(key=lambda x: x["user_ratings_total"], reverse=True)
    elif sort_by == "distance":
        enriched.sort(key=lambda x: x["distance_km"])
    elif sort_by == "hidden_gems":
        # prioritize hidden gems first, then by rating
        enriched.sort(key=lambda x: (x["is_hidden_gem"], x["smart_score"]), reverse=True)

    return enriched
