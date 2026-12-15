import sqlite3
import os
from config import Config

def get_db_connection():
    """Establish and return an SQLite database connection."""
    os.makedirs(os.path.dirname(Config.DATABASE_PATH), exist_ok=True)
    conn = sqlite3.connect(Config.DATABASE_PATH)
    conn.row_factory = sqlite3.Row  # Return rows as dictionary-like objects
    return conn

def init_db():
    """Create necessary database tables if they do not exist."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS favourites (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            place_id TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL,
            rating REAL,
            address TEXT,
            photo TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

def add_favourite(place):
    """Save a place to favourites."""
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('''
            INSERT OR REPLACE INTO favourites (place_id, name, category, rating, address, photo)
            VALUES (?, ?, ?, ?, ?, ?)
        ''', (
            place.get("id"),
            place.get("name"),
            place.get("category", "places"),
            place.get("rating", 4.0),
            place.get("address", ""),
            place.get("photos", [""])[0] if place.get("photos") else ""
        ))
        conn.commit()
        return True
    except Exception as e:
        print(f"Error adding favourite: {e}")
        return False
    finally:
        conn.close()

def remove_favourite(place_id):
    """Remove a place from favourites."""
    conn = get_db_connection()
    cursor = conn.cursor()
    try:
        cursor.execute('DELETE FROM favourites WHERE place_id = ?', (place_id,))
        conn.commit()
        return True
    except Exception as e:
        print(f"Error removing favourite: {e}")
        return False
    finally:
        conn.close()

def get_all_favourites():
    """Retrieve all saved favourite places."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM favourites ORDER BY created_at DESC')
    rows = cursor.fetchall()
    favourites = [dict(row) for row in rows]
    conn.close()
    return favourites

def check_is_favourite(place_id):
    """Check if a specific place is in favourites."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM favourites WHERE place_id = ?', (place_id,))
    row = cursor.fetchone()
    conn.close()
    return row is not None
