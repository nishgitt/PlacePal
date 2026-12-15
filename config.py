import os
from dotenv import load_dotenv

# Load variables from .env file if present
load_dotenv()

class Config:
    """Application configuration settings."""
    SECRET_KEY = os.getenv("SECRET_KEY", "placewise-super-secret-key-2026")
    
    # Google Places API Key (leave empty to use high-fidelity seeded dataset)
    GOOGLE_PLACES_API_KEY = os.getenv("GOOGLE_PLACES_API_KEY", "")
    
    # SQLite Database File Path
    if os.getenv("DATABASE_PATH"):
        DATABASE_PATH = os.environ["DATABASE_PATH"]
    elif os.getenv("VERCEL") == "1":
        DATABASE_PATH = os.path.join(os.getenv("TMPDIR", "/tmp"), "placepal.db")
    else:
        DATABASE_PATH = os.path.join(os.path.dirname(__file__), "database", "database.db")
    
    # Default city coordinates (Hyderabad City Center / Jubilee Hills)
    DEFAULT_LATITUDE = 17.4326
    DEFAULT_LONGITUDE = 78.4071
    DEFAULT_CITY = "Hyderabad"
