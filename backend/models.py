from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class Review(BaseModel):
    author_name: str
    rating: float
    text: str
    relative_time_description: str
    profile_photo_url: Optional[str] = None

class Place(BaseModel):
    id: str
    name: str
    category: str
    category_label: str
    address: str
    locality: str
    latitude: float
    longitude: float
    rating: float
    user_ratings_total: int
    smart_score: Optional[float] = None
    distance_km: Optional[float] = None
    is_hidden_gem: Optional[bool] = False
    price_level: Optional[int] = 2  # 1: $, 2: $$, 3: $$$, 4: $$$$
    price_label: Optional[str] = "$$"
    open_now: bool = True
    opening_hours: List[str] = []
    phone: Optional[str] = None
    website: Optional[str] = None
    photos: List[str] = []
    tags: List[str] = []
    reviews: List[Review] = []
    directions_url: Optional[str] = None

class Category(BaseModel):
    id: str
    name: str
    icon: str
    description: str
    popular_tag: str

class FilterParams(BaseModel):
    category: str = "cafes"
    lat: float = 17.4326  # Default: Jubilee Hills / Banjara Hills, Hyderabad
    lng: float = 78.4071
    radius_km: float = 15.0
    min_rating: Optional[float] = None
    open_now_only: bool = False
    max_price_level: Optional[int] = None
    hidden_gems_only: bool = False
    search_query: Optional[str] = None
    sort_by: str = "smart_score"  # smart_score | rating | reviews | distance | hidden_gems

class CompareRequest(BaseModel):
    place_ids: List[str]
    user_lat: float = 17.4326
    user_lng: float = 78.4071
