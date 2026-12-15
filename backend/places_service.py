import os
import httpx
from typing import List, Dict, Any, Optional

CATEGORIES = [
    {
        "id": "cafes",
        "name": "Cafes",
        "icon": "Coffee",
        "description": "Artisanal roasters, cozy workspaces & aesthetic brunch spots",
        "popular_tag": "Specialty Coffee"
    },
    {
        "id": "restaurants",
        "name": "Restaurants",
        "icon": "Utensils",
        "description": "Legendary biryanis, fine dining & authentic regional cuisine",
        "popular_tag": "Hyderabadi Dum Biryani"
    },
    {
        "id": "bars",
        "name": "Bars & Pubs",
        "icon": "Wine",
        "description": "Craft microbreweries, rooftop lounges & nightlife",
        "popular_tag": "Craft Beer"
    },
    {
        "id": "pg_hostels",
        "name": "PG & Hostels",
        "icon": "Home",
        "description": "Premium co-living spaces, executive PGs & student hostels",
        "popular_tag": "Co-Living & WiFi"
    },
    {
        "id": "salons",
        "name": "Salons & Spas",
        "icon": "Scissors",
        "description": "Luxury hair styling, royal grooming & wellness retreats",
        "popular_tag": "Hair & Grooming"
    },
    {
        "id": "malls",
        "name": "Shopping Malls",
        "icon": "ShoppingBag",
        "description": "Mega malls, international fashion brands & entertainment",
        "popular_tag": "Retail & Food Court"
    },
    {
        "id": "theaters",
        "name": "Theaters & IMAX",
        "icon": "Film",
        "description": "Luxury multiplexes, giant screens & Dolby Atmos cinema",
        "popular_tag": "IMAX & Superplex"
    },
    {
        "id": "gyms",
        "name": "Gyms",
        "icon": "Dumbbell",
        "description": "Strength training, crossfit, cardio & personal trainers",
        "popular_tag": "Workout & Fitness"
    },
    {
        "id": "pharmacies",
        "name": "Pharmacies",
        "icon": "Pill",
        "description": "24/7 medical stores, prescription medicines & health supplies",
        "popular_tag": "24/7 Medicine"
    },
    {
        "id": "hospitals",
        "name": "Hospitals",
        "icon": "HeartPulse",
        "description": "24/7 multispecialty emergency healthcare & trauma care",
        "popular_tag": "Emergency Care"
    },
    {
        "id": "petrol_pumps",
        "name": "Petrol Pumps",
        "icon": "Fuel",
        "description": "Fuel stations, EV fast charging & 24/7 highway stops",
        "popular_tag": "Speed / Power"
    },
    {
        "id": "bus_stops",
        "name": "Bus Stops",
        "icon": "Bus",
        "description": "TSRTC transit hubs, metro feeder bus bays & stations",
        "popular_tag": "City Transit"
    }
]

SEED_PLACES: List[Dict[str, Any]] = [
    # ATTAPUR PLACES (Exact coordinates: 17.3694, 78.4358)
    {
        "id": "place_attapur_cafe_01",
        "name": "Chai Point Attapur",
        "category": "cafes",
        "category_label": "Chai & Snacks",
        "address": "Pillar 143, PVNR Expressway, Hyderguda Main Rd, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3710,
        "longitude": 78.4340,
        "rating": 4.5,
        "user_ratings_total": 1280,
        "price_level": 1,
        "price_label": "₹",
        "open_now": True,
        "opening_hours": ["7:00 AM - 11:30 PM"],
        "phone": "+91 88801 41141",
        "website": "https://chaipoint.com",
        "photos": [
            "https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Masala Chai", "Ginger Tea", "Fresh Samosas", "Express Takeaway"],
        "reviews": [
            {"author_name": "Syed Farooq", "rating": 5, "text": "Very clean place right near Pillar 143. Ginger chai and hot samosas are fresh.", "relative_time_description": "2 days ago"},
            {"author_name": "Rakesh Sharma", "rating": 4, "text": "Good quick stop on the way to airport. Prompt service.", "relative_time_description": "a week ago"}
        ]
    },
    {
        "id": "place_attapur_rest_01",
        "name": "Pista House Attapur",
        "category": "restaurants",
        "category_label": "Hyderabadi Dum Biryani & Haleem",
        "address": "Pillar No 150, Mehdipatnam - Shamshabad Rd, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3685,
        "longitude": 78.4372,
        "rating": 4.4,
        "user_ratings_total": 14200,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["11:00 AM - 11:30 PM"],
        "phone": "+91 93965 00786",
        "website": "https://pistahouse.in",
        "photos": [
            "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Dum Biryani", "Zafrani Mutton", "Bakery Goods", "Haleem"],
        "reviews": [
            {"author_name": "Mirza Baig", "rating": 5, "text": "Authentic mutton biryani and the famous Haleem during season.", "relative_time_description": "yesterday"}
        ]
    },
    {
        "id": "place_attapur_hosp_01",
        "name": "Germanten Hospitals Attapur",
        "category": "hospitals",
        "category_label": "Multispeciality & Emergency",
        "address": "Pillar 148, PVNR Expressway, Hyderguda, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3698,
        "longitude": 78.4365,
        "rating": 4.6,
        "user_ratings_total": 4820,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 90009 00043",
        "website": "https://germantenhospitals.com",
        "photos": [
            "https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["24/7 Emergency", "Orthopedics", "Trauma Care", "ICU"],
        "reviews": [
            {"author_name": "Govind Raj", "rating": 5, "text": "Top class orthopedic and emergency trauma care in the Attapur area.", "relative_time_description": "3 days ago"}
        ]
    },
    {
        "id": "place_attapur_petrol_01",
        "name": "Indian Oil Petrol Pump Attapur",
        "category": "petrol_pumps",
        "category_label": "Fuel & Nitrogen Air",
        "address": "Hyderguda Main Rd, Near Pillar 140, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3715,
        "longitude": 78.4328,
        "rating": 4.4,
        "user_ratings_total": 2900,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 40 2401 2233",
        "photos": [
            "https://images.unsplash.com/photo-1527018607637-a61633088657?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["XP95 Petrol", "High Speed Diesel", "Nitrogen Air", "24/7 Open"],
        "reviews": [
            {"author_name": "Md Imran", "rating": 5, "text": "Prompt fuel dispensing, clean tyre air station, 24 hours open.", "relative_time_description": "4 days ago"}
        ]
    },
    {
        "id": "place_attapur_mall_01",
        "name": "MCube Mall Attapur",
        "category": "malls",
        "category_label": "Shopping Mall & Entertainment",
        "address": "Pillar 140, PVNR Expressway, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3720,
        "longitude": 78.4335,
        "rating": 4.3,
        "user_ratings_total": 5100,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["10:30 AM - 10:00 PM"],
        "photos": [
            "https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Fashion Brands", "Supermarket", "Food Court", "Cinema"],
        "reviews": [
            {"author_name": "Kavitha M.", "rating": 4, "text": "Good shopping center in Attapur with cinema, supermarket and apparel.", "relative_time_description": "a week ago"}
        ]
    },
    {
        "id": "place_attapur_pg_01",
        "name": "Zolo Stays - Attapur Executive PG",
        "category": "pg_hostels",
        "category_label": "Co-Living & WiFi",
        "address": "Beside Pillar 142, Hyderguda Main Road, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3705,
        "longitude": 78.4350,
        "rating": 4.5,
        "user_ratings_total": 380,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["24/7 Security & Access"],
        "phone": "+91 88801 08010",
        "photos": [
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Furnished AC Rooms", "High-speed WiFi", "Home Food", "Daily Housekeeping"],
        "reviews": [
            {"author_name": "Karthik Verma", "rating": 5, "text": "Superb furnished PG near Attapur pillar 142. Clean rooms, high speed WiFi, food included.", "relative_time_description": "3 days ago"}
        ]
    },
    {
        "id": "place_attapur_theater_01",
        "name": "Cineplanet Multiplex Attapur",
        "category": "theaters",
        "category_label": "IMAX & Dolby Atmos Cinema",
        "address": "4th Floor, MCube Mall, Pillar 140, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3725,
        "longitude": 78.4338,
        "rating": 4.4,
        "user_ratings_total": 6840,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["9:00 AM - Midnight"],
        "phone": "+91 40 2401 5566",
        "photos": [
            "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Dolby Atmos", "Recliner Seats", "Multiplex Screens", "Popcorn & Snacks"],
        "reviews": [
            {"author_name": "Suresh Babu", "rating": 5, "text": "Dolby Atmos sound and comfortable recliner seats. Great theatre for movies in Attapur.", "relative_time_description": "yesterday"}
        ]
    },
    {
        "id": "place_attapur_salon_01",
        "name": "Naturals Salon & Spa Attapur",
        "category": "salons",
        "category_label": "Hair & Grooming Studio",
        "address": "1st Floor, Above Reliance Digital, Pillar 144, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3695,
        "longitude": 78.4360,
        "rating": 4.6,
        "user_ratings_total": 1450,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["9:00 AM - 9:00 PM"],
        "phone": "+91 93478 99001",
        "photos": [
            "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Hair Spa", "Keratin", "Beard Styling", "Facials & Massage"],
        "reviews": [
            {"author_name": "Pooja Reddy", "rating": 5, "text": "Very clean salon and courteous stylists. Hair spa and beard trim were great.", "relative_time_description": "4 days ago"}
        ]
    },
    {
        "id": "place_attapur_atm_01",
        "name": "HDFC Bank ATM & Branch Attapur",
        "category": "atms",
        "category_label": "ATM & Banking",
        "address": "Opp Pillar 145, Hyderguda, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3702,
        "longitude": 78.4350,
        "rating": 4.5,
        "user_ratings_total": 420,
        "price_level": 1,
        "price_label": "₹",
        "open_now": True,
        "opening_hours": ["24 Hours ATM"],
        "photos": [
            "https://images.unsplash.com/photo-1601597111158-2fceff292cdc?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["24/7 ATM", "Cash Deposit", "Passbook Kiosk"],
        "reviews": [
            {"author_name": "Naveen B.", "rating": 5, "text": "AC works, clean lobby, cash always available.", "relative_time_description": "yesterday"}
        ]
    },
    {
        "id": "place_attapur_gym_01",
        "name": "Iron Kingdom Fitness & Gym",
        "category": "gyms",
        "category_label": "Crossfit & Strength Training",
        "address": "3rd Floor, MCube Mall, Pillar 140, PVNR Expressway, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3718,
        "longitude": 78.4340,
        "rating": 4.7,
        "user_ratings_total": 1820,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["5:30 AM - 10:30 PM"],
        "phone": "+91 98499 12340",
        "photos": [
            "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Weight Training", "Steam Bath", "Certified Trainers", "Cardio Zone"],
        "reviews": [
            {"author_name": "Vamshi Krishna", "rating": 5, "text": "Top gym in Attapur! High-end imported equipment and energetic trainers.", "relative_time_description": "2 days ago"}
        ]
    },
    {
        "id": "place_attapur_pharm_01",
        "name": "Apollo Pharmacy 24/7 Attapur",
        "category": "pharmacies",
        "category_label": "24/7 Pharmacy & Wellness",
        "address": "Pillar 146, Hyderguda Main Rd, Attapur, Hyderabad",
        "locality": "Attapur",
        "latitude": 17.3700,
        "longitude": 78.4352,
        "rating": 4.6,
        "user_ratings_total": 2150,
        "price_level": 1,
        "price_label": "₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 40 2401 8899",
        "website": "https://apollopharmacy.in",
        "photos": [
            "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1576602976047-174e57a47881?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["24/7 Emergency", "Prescription Medicine", "Baby Care", "Home Delivery"],
        "reviews": [
            {"author_name": "Kavita S.", "rating": 5, "text": "Lifesaver at night near Pillar 146. Always stocked with authentic medicines.", "relative_time_description": "yesterday"}
        ]
    },

    # JUBILEE HILLS / BANJARA HILLS
    {
        "id": "place_cafe_01",
        "name": "Roastery Coffee House",
        "category": "cafes",
        "category_label": "Specialty Coffee",
        "address": "Plot 418, 8-2-287/12, Road 14, Banjara Hills, Hyderabad",
        "locality": "Banjara Hills",
        "latitude": 17.4182,
        "longitude": 78.4358,
        "rating": 4.6,
        "user_ratings_total": 8420,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["8:00 AM - 11:00 PM"],
        "phone": "+91 40 2335 1200",
        "website": "https://roasterycoffee.co.in",
        "photos": [
            "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Pour Over", "Outdoor Garden", "Mac & Cheese", "Breakfast"],
        "reviews": [
            {"author_name": "Aditya V.", "rating": 5, "text": "Best monsoon pour-over coffee experience in Hyderabad. The bungalow seating is unmatched.", "relative_time_description": "2 days ago"},
            {"author_name": "Pooja Reddy", "rating": 4.5, "text": "Cold brew and garlic bread are exceptional. Arrive early on weekends.", "relative_time_description": "a week ago"}
        ]
    },
    {
        "id": "place_cafe_02",
        "name": "Roast CCX",
        "category": "cafes",
        "category_label": "Artisan Roaster",
        "address": "Road 45, Nandagiri Hills, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4371,
        "longitude": 78.4069,
        "rating": 4.7,
        "user_ratings_total": 3150,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["7:30 AM - Midnight"],
        "phone": "+91 91000 88991",
        "photos": [
            "https://images.unsplash.com/photo-1559925393-8be0ec4767c8?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Single Origin", "Specialty Roastery", "Gourmet Bakery", "Co-working"],
        "reviews": [
            {"author_name": "Vikram C.", "rating": 5, "text": "World class coffee equipment and knowledgeable baristas. Try the Aeropress.", "relative_time_description": "3 days ago"}
        ]
    },
    {
        "id": "place_cafe_04",
        "name": "True Black Coffee",
        "category": "cafes",
        "category_label": "Third-Wave Coffee",
        "address": "Road 36, CBI Colony, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4390,
        "longitude": 78.4011,
        "rating": 4.8,
        "user_ratings_total": 620,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["8:00 AM - 11:00 PM"],
        "phone": "+91 98490 12345",
        "photos": [
            "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Third Wave", "Espresso Tonic", "Minimalist", "Hidden Gem"],
        "reviews": [
            {"author_name": "Karthik R.", "rating": 5, "text": "Hands down the purest coffee in Hyderabad. No fluff, just serious espresso.", "relative_time_description": "yesterday"}
        ]
    },

    # RESTAURANTS
    {
        "id": "place_rest_01",
        "name": "Bawarchi Restaurant",
        "category": "restaurants",
        "category_label": "Iconic Biryani",
        "address": "RTC Cross Roads, Beside Sandhya Theatre, Chikkadpally, Hyderabad",
        "locality": "RTC X Roads",
        "latitude": 17.4062,
        "longitude": 78.4983,
        "rating": 4.4,
        "user_ratings_total": 52400,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["11:30 AM - 11:30 PM"],
        "phone": "+91 40 2763 4490",
        "photos": [
            "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Mutton Biryani", "Tangdi Kabab", "Heritage", "Always Busy"],
        "reviews": [
            {"author_name": "Mohammed Z.", "rating": 5, "text": "The benchmark for authentic Hyderabadi mutton dum biryani.", "relative_time_description": "2 days ago"}
        ]
    },
    {
        "id": "place_rest_02",
        "name": "Tatva Pure Vegetarian",
        "category": "restaurants",
        "category_label": "Fine Dining Vegetarian",
        "address": "Road 36, CBI Colony, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4345,
        "longitude": 78.4082,
        "rating": 4.6,
        "user_ratings_total": 7890,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["12:00 PM - 3:30 PM, 7:00 PM - 11:00 PM"],
        "phone": "+91 40 2355 6777",
        "photos": [
            "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Fine Dining", "Pure Veg", "Continental & Indian", "Family"],
        "reviews": [
            {"author_name": "Sunita Rao", "rating": 5, "text": "Exceptional vegetarian gourmet.", "relative_time_description": "3 days ago"}
        ]
    },

    # BARS & PUBS
    {
        "id": "place_bar_01",
        "name": "Zero40 Brewing",
        "category": "bars",
        "category_label": "Microbrewery & Taproom",
        "address": "Road 10, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4320,
        "longitude": 78.4112,
        "rating": 4.6,
        "user_ratings_total": 14200,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["12:00 PM - Midnight"],
        "phone": "+91 74160 40040",
        "photos": [
            "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Craft Brews", "Hefeweizen", "Outdoor Terraces", "Live Sports"],
        "reviews": [
            {"author_name": "Naveen G.", "rating": 5, "text": "Best brewed beers in town. 'Sipping Tonic' is a staple.", "relative_time_description": "2 days ago"}
        ]
    },
    {
        "id": "place_bar_02",
        "name": "Broadway - The Brewery",
        "category": "bars",
        "category_label": "Grand Brewery & Dining",
        "address": "Road 46A, Masthan Nagar, CBI Colony, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4398,
        "longitude": 78.3980,
        "rating": 4.7,
        "user_ratings_total": 19400,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["12:00 PM - Midnight"],
        "phone": "+91 91549 01234",
        "photos": [
            "https://images.unsplash.com/photo-1538488881522-4321453a4d4c?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Epic Architecture", "Fresh Wheat Beer", "Stone-Fired Pizza"],
        "reviews": [
            {"author_name": "Divya M.", "rating": 5, "text": "Massive high-ceiling space and amazing vibes.", "relative_time_description": "yesterday"}
        ]
    },

    # PG & HOSTELS
    {
        "id": "place_pg_01",
        "name": "Boston Living Co-Living",
        "category": "pg_hostels",
        "category_label": "Luxury Co-Living Community",
        "address": "Financial District Road, Near Gachibowli Junction, Hyderabad",
        "locality": "Gachibowli",
        "latitude": 17.4362,
        "longitude": 78.3610,
        "rating": 4.6,
        "user_ratings_total": 1650,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["24/7 Concierge & Security"],
        "phone": "+91 90140 11223",
        "website": "https://bostonliving.com",
        "photos": [
            "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["High-Speed WiFi", "Gym & Pool", "Housekeeping", "Gourmet Meals", "No Brokerage"],
        "reviews": [
            {"author_name": "Rohan Mehta", "rating": 5, "text": "Best co-living experience in Hyderabad. Modern private studios with gym and community events.", "relative_time_description": "4 days ago"},
            {"author_name": "Shruti Nair", "rating": 4.5, "text": "Super secure for working professionals, great crowd, and spotless housekeeping.", "relative_time_description": "2 weeks ago"}
        ]
    },
    {
        "id": "place_pg_02",
        "name": "Stanza Living - Poznan House",
        "category": "pg_hostels",
        "category_label": "Executive Techie & Student PG",
        "address": "Plot 78, Ayyappa Society Main Rd, Madhapur, Hyderabad",
        "locality": "Madhapur",
        "latitude": 17.4485,
        "longitude": 78.3892,
        "rating": 4.5,
        "user_ratings_total": 920,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["24/7 Resident Access"],
        "phone": "+91 80 4600 7700",
        "photos": [
            "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Chef Prepared Food", "Biometric Entry", "Attached Washrooms", "Gaming Zone"],
        "reviews": [
            {"author_name": "Kunal Sharma", "rating": 5, "text": "Walking distance to Mindspace IT park. Food is very hygienic and WiFi is reliable.", "relative_time_description": "a week ago"}
        ]
    },
    {
        "id": "place_pg_03",
        "name": "Isthara Co-Living Parks",
        "category": "pg_hostels",
        "category_label": "Smart Co-Living Suites",
        "address": "Opposite Bio Diversity Park, Gachibowli, Hyderabad",
        "locality": "Gachibowli",
        "latitude": 17.4338,
        "longitude": 78.3755,
        "rating": 4.4,
        "user_ratings_total": 1340,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 91211 44556",
        "photos": [
            "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["AC Rooms", "Laundry Included", "Bio-Diversity View", "Zero Lock-in"],
        "reviews": [
            {"author_name": "Ananya Roy", "rating": 5, "text": "Very clean, great management and quiet study corners for engineers.", "relative_time_description": "3 weeks ago"}
        ]
    },

    # SALONS & SPAS
    {
        "id": "place_salon_01",
        "name": "Truefitt & Hill Jubilee Hills",
        "category": "salons",
        "category_label": "Royal Men's Grooming Barbershop",
        "address": "Road 36, Near Peddamma Temple, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4340,
        "longitude": 78.4045,
        "rating": 4.8,
        "user_ratings_total": 1840,
        "price_level": 4,
        "price_label": "₹₹₹₹",
        "open_now": True,
        "opening_hours": ["9:00 AM - 9:00 PM"],
        "phone": "+91 40 2355 9999",
        "photos": [
            "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Royal Shave", "Beard Sculpting", "Luxury Haircut", "British Heritage"],
        "reviews": [
            {"author_name": "Arjun V.", "rating": 5, "text": "The quintessential royal barber experience. Precision haircut and hot towel shave are unrivaled.", "relative_time_description": "yesterday"}
        ]
    },
    {
        "id": "place_salon_02",
        "name": "Toni & Guy Hairdressing",
        "category": "salons",
        "category_label": "International Hair Styling & Spa",
        "address": "Road 10, Banjara Hills, Hyderabad",
        "locality": "Banjara Hills",
        "latitude": 17.4250,
        "longitude": 78.4310,
        "rating": 4.6,
        "user_ratings_total": 2650,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["10:00 AM - 8:30 PM"],
        "phone": "+91 40 2335 5588",
        "photos": [
            "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Balayage & Colour", "Keratin Therapy", "Bridal Makeover", "Top Stylists"],
        "reviews": [
            {"author_name": "Priyanka Desai", "rating": 5, "text": "Master stylists who understand modern hair texture and personalized cuts.", "relative_time_description": "5 days ago"}
        ]
    },
    {
        "id": "place_salon_03",
        "name": "Mirrors Luxury Salons",
        "category": "salons",
        "category_label": "Celebrity Hair & Skin Studio",
        "address": "Plot 1299, Road 1, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4278,
        "longitude": 78.4125,
        "rating": 4.7,
        "user_ratings_total": 3100,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["9:30 AM - 9:00 PM"],
        "phone": "+91 40 2354 4433",
        "photos": [
            "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Celebrity Favorite", "Hydra Facial", "Aroma Spa", "Unisex"],
        "reviews": [
            {"author_name": "Sameera Reddy", "rating": 5, "text": "Luxurious ambience, ultra-hygienic tools, and friendly staff.", "relative_time_description": "a week ago"}
        ]
    },

    # SHOPPING MALLS
    {
        "id": "place_mall_01",
        "name": "Sarath City Capital Mall",
        "category": "malls",
        "category_label": "Mega Mall & Entertainment Zone",
        "address": "Gachibowli - Miyapur Rd, Whitefields, Kondapur, Hyderabad",
        "locality": "Kondapur",
        "latitude": 17.4578,
        "longitude": 78.3638,
        "rating": 4.6,
        "user_ratings_total": 68400,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["11:00 AM - 10:30 PM"],
        "phone": "+91 40 6815 0000",
        "website": "https://sarathcitycapitalmall.com",
        "photos": [
            "https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Largest Mall in Telangana", "AMB Cinemas", "Food Court", "Snow Kingdom", "500+ Brands"],
        "reviews": [
            {"author_name": "Venkat R.", "rating": 5, "text": "Huge 7-storey mall with every brand imaginable. AMB Cinemas on top is magnificent.", "relative_time_description": "2 days ago"}
        ]
    },
    {
        "id": "place_mall_02",
        "name": "Inorbit Mall Madhapur",
        "category": "malls",
        "category_label": "Lakeside Shopping & Dining",
        "address": "S No. 64, Inorbit Mall Rd, Mindspace, Madhapur, Hyderabad",
        "locality": "Madhapur",
        "latitude": 17.4348,
        "longitude": 78.3868,
        "rating": 4.5,
        "user_ratings_total": 74500,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["11:00 AM - 11:00 PM"],
        "phone": "+91 40 4488 0000",
        "photos": [
            "https://images.unsplash.com/photo-1567449303078-57ad995bd301?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Durgam Cheruvu View", "PVR Cinemas", "Brewpubs", "Global Brands"],
        "reviews": [
            {"author_name": "Deepika K.", "rating": 5, "text": "The terrace view overlooking Durgam Cheruvu lake cable bridge at night is breathtaking.", "relative_time_description": "yesterday"}
        ]
    },

    # THEATERS & CINEMAS
    {
        "id": "place_theater_01",
        "name": "Prasads Multiplex & PCX",
        "category": "theaters",
        "category_label": "Iconic Giant Screen & Multiplex",
        "address": "NTR Marg, Khairatabad, Necklace Road, Hyderabad",
        "locality": "Necklace Road",
        "latitude": 17.4116,
        "longitude": 78.4682,
        "rating": 4.6,
        "user_ratings_total": 89200,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["8:30 AM - 1:00 AM"],
        "phone": "+91 40 2344 8888",
        "photos": [
            "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Prasads Large Screen PCX", "Dolby Atmos", "Hussain Sagar Lake View", "Legendary Theater"],
        "reviews": [
            {"author_name": "Tarun Teja", "rating": 5, "text": "Screen 6 (PCX) is the premier movie-watching experience in India. Bass and clarity are out of this world.", "relative_time_description": "3 days ago"}
        ]
    },
    {
        "id": "place_theater_02",
        "name": "AMB Cinemas (Superplex)",
        "category": "theaters",
        "category_label": "Luxury Superplex by Mahesh Babu",
        "address": "Floor 5, Sarath City Capital Mall, Gachibowli - Miyapur Rd, Kondapur, Hyderabad",
        "locality": "Kondapur",
        "latitude": 17.4580,
        "longitude": 78.3640,
        "rating": 4.7,
        "user_ratings_total": 42100,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["8:00 AM - 1:30 AM"],
        "phone": "+91 40 6815 1111",
        "photos": [
            "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Laser Projection", "Dolby 3D", "VIP Lounge", "Recliner Loungers", "Super Luxury"],
        "reviews": [
            {"author_name": "Sai Krishna", "rating": 5, "text": "Pinnacle of cinema luxury in Hyderabad. Recliners with in-seat gourmet dining service.", "relative_time_description": "2 days ago"}
        ]
    },

    # HOSPITALS
    {
        "id": "place_hosp_01",
        "name": "Apollo Hospitals Jubilee Hills",
        "category": "hospitals",
        "category_label": "24/7 Multi-Specialty & Trauma",
        "address": "Road 72, Opposite Bharatiya Vidya Bhavan, Film Nagar, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4168,
        "longitude": 78.4116,
        "rating": 4.6,
        "user_ratings_total": 11300,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 40 2360 7777",
        "website": "https://hyderabad.apollohospitals.com",
        "photos": [
            "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["24/7 Emergency", "Trauma Center", "Cardiology", "Pharmacy"],
        "reviews": [
            {"author_name": "Raghavendra N.", "rating": 5, "text": "Rapid emergency response and courteous staff. Lifesaving cardiac care facility.", "relative_time_description": "a week ago"}
        ]
    },
    {
        "id": "place_hosp_02",
        "name": "AIG Hospitals Gachibowli",
        "category": "hospitals",
        "category_label": "Super Specialty & Research",
        "address": "1-66/AIG/1 to 5, Mindspace Road, Gachibowli, Hyderabad",
        "locality": "Gachibowli",
        "latitude": 17.4395,
        "longitude": 78.3680,
        "rating": 4.7,
        "user_ratings_total": 16400,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 40 4244 4222",
        "photos": [
            "https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Gastroenterology", "24/7 Emergency", "Cutting Edge Tech", "NABH Accredited"],
        "reviews": [
            {"author_name": "Suresh Babu", "rating": 5, "text": "World-class infrastructure and cleanest hospital environment.", "relative_time_description": "3 weeks ago"}
        ]
    },

    # PETROL PUMPS
    {
        "id": "place_petrol_01",
        "name": "Indian Oil Auto Care Centre",
        "category": "petrol_pumps",
        "category_label": "24/7 Fuel & EV Fast Charge",
        "address": "Road 36, Near Jubilee Hills Check Post, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4300,
        "longitude": 78.4170,
        "rating": 4.5,
        "user_ratings_total": 3100,
        "price_level": 2,
        "price_label": "₹₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 40 2354 0091",
        "photos": [
            "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["XP95 Petrol", "EV Charger", "Air & Nitrogen", "Digital Pay"],
        "reviews": [
            {"author_name": "Anand T.", "rating": 5, "text": "Prompt service, clean air-filling bay, and EV charging points always functional.", "relative_time_description": "5 days ago"}
        ]
    },

    # BUS STOPS
    {
        "id": "place_bus_01",
        "name": "Jubilee Hills Check Post Bus Station",
        "category": "bus_stops",
        "category_label": "Key Transit Hub & Metro Link",
        "address": "Road 36 & Road 1 Junction, Jubilee Hills Check Post, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4285,
        "longitude": 78.4192,
        "rating": 4.3,
        "user_ratings_total": 1820,
        "price_level": 1,
        "price_label": "₹",
        "open_now": True,
        "opening_hours": ["5:00 AM - Midnight"],
        "photos": [
            "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Metro Interchange", "Feeder Buses", "Covered Shelter"],
        "reviews": [
            {"author_name": "Mahesh P.", "rating": 4.5, "text": "Very convenient bus stop directly beneath the Blue Line metro stairs.", "relative_time_description": "yesterday"}
        ]
    },

    # GYMS (Jubilee Hills & Gachibowli)
    {
        "id": "place_jh_gym_01",
        "name": "Cult.fit Jubilee Hills",
        "category": "gyms",
        "category_label": "Workouts & Fitness",
        "address": "Road 36, Beside Peddamma Temple Metro, Jubilee Hills, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4335,
        "longitude": 78.4050,
        "rating": 4.8,
        "user_ratings_total": 4890,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["6:00 AM - 10:00 PM"],
        "website": "https://cult.fit",
        "photos": [
            "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["HRX Workout", "Boxing", "Strength & Conditioning", "Yoga"],
        "reviews": [
            {"author_name": "Siddharth N.", "rating": 5, "text": "World-class group workouts and high energy trainers. The best fitness experience in Jubilee Hills.", "relative_time_description": "2 days ago"}
        ]
    },
    {
        "id": "place_gb_gym_01",
        "name": "Cult.fit Gachibowli",
        "category": "gyms",
        "category_label": "Workouts & Fitness",
        "address": "Floor 3, SLN Terminus, Gachibowli, Hyderabad",
        "locality": "Gachibowli",
        "latitude": 17.4520,
        "longitude": 78.3645,
        "rating": 4.7,
        "user_ratings_total": 3890,
        "price_level": 3,
        "price_label": "₹₹₹",
        "open_now": True,
        "opening_hours": ["6:00 AM - 10:00 PM"],
        "website": "https://cult.fit",
        "photos": [
            "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["Crossfit", "Zumba", "Personal Trainers", "Locker & Shower"],
        "reviews": [
            {"author_name": "Harish P.", "rating": 5, "text": "High energy trainers, top cardio equipment and boxing ring.", "relative_time_description": "4 days ago"}
        ]
    },

    # PHARMACIES (Jubilee Hills & Banjara Hills)
    {
        "id": "place_jh_pharm_01",
        "name": "Apollo Pharmacy 24/7 Jubilee Hills",
        "category": "pharmacies",
        "category_label": "24/7 Medicine",
        "address": "Road 36, Near Jubilee Hills Check Post, Hyderabad",
        "locality": "Jubilee Hills",
        "latitude": 17.4300,
        "longitude": 78.4110,
        "rating": 4.7,
        "user_ratings_total": 3400,
        "price_level": 1,
        "price_label": "₹",
        "open_now": True,
        "opening_hours": ["Open 24 Hours"],
        "phone": "+91 40 2355 1100",
        "website": "https://apollopharmacy.in",
        "photos": [
            "https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=800&q=80"
        ],
        "tags": ["24 Hours Open", "Prescription Drugs", "Emergency Care", "Fast Billing"],
        "reviews": [
            {"author_name": "Karthik B.", "rating": 5, "text": "Every emergency medication available even at 2 AM. Very polite pharmacists.", "relative_time_description": "yesterday"}
        ]
    }
]

class PlacesService:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_PLACES_API_KEY", "")

    async def get_places_by_category(self, category: str, search_query: Optional[str] = None) -> List[Dict[str, Any]]:
        matched = [p for p in SEED_PLACES if p["category"] == category or category == "all"]
        
        if search_query:
            q = search_query.strip().lower()
            matched = [
                p for p in matched
                if q in p["name"].lower() or q in p["address"].lower() or q in p["locality"].lower() or any(q in t.lower() for t in p.get("tags", []))
            ]

        return matched

    async def get_place_by_id(self, place_id: str) -> Optional[Dict[str, Any]]:
        for p in SEED_PLACES:
            if p["id"] == place_id:
                return p
        return None
