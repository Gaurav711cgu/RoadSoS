import googlemaps
import math
from typing import List, Dict
from app.core.config import settings

# Service type mapping for Google Places API
SERVICE_TYPES = {
    "trauma_centre": {"type": "hospital", "keyword": "trauma emergency", "icon": "🏥"},
    "ambulance":     {"type": "hospital", "keyword": "ambulance 108",    "icon": "🚑"},
    "police":        {"type": "police",   "keyword": "police station",   "icon": "👮"},
    "rescue":        {"type": "car_repair","keyword": "vehicle towing rescue", "icon": "🔧"},
}

def haversine_km(lat1, lng1, lat2, lng2) -> float:
    """Calculate straight-line distance in km between two GPS coordinates."""
    R = 6371
    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlng/2)**2
    return R * 2 * math.asin(math.sqrt(a))

def find_nearby_services(lat: float, lng: float, radius_km: int = 10) -> Dict:
    """
    Query Google Maps Places API for all emergency service types near the given location.
    Returns top 3 results per category, sorted by distance.
    Falls back to mock data if API key is not configured.
    """
    if not settings.GOOGLE_MAPS_API_KEY:
        return _mock_services(lat, lng)

    gmaps = googlemaps.Client(key=settings.GOOGLE_MAPS_API_KEY)
    results = {}

    for service_key, meta in SERVICE_TYPES.items():
        try:
            response = gmaps.places_nearby(
                location=(lat, lng),
                radius=radius_km * 1000,
                type=meta["type"],
                keyword=meta["keyword"],
            )
            places = response.get("results", [])

            enriched = []
            for place in places[:5]:
                place_lat = place["geometry"]["location"]["lat"]
                place_lng = place["geometry"]["location"]["lng"]
                dist = haversine_km(lat, lng, place_lat, place_lng)
                enriched.append({
                    "name": place.get("name", "Unknown"),
                    "address": place.get("vicinity", ""),
                    "lat": place_lat,
                    "lng": place_lng,
                    "distance_km": round(dist, 2),
                    "estimated_eta_min": round(dist / 0.5),  # Rough: 30 km/h in traffic
                    "rating": place.get("rating", None),
                    "open_now": place.get("opening_hours", {}).get("open_now", True),
                    "place_id": place.get("place_id", ""),
                    "icon": meta["icon"],
                    "type": service_key,
                })

            results[service_key] = sorted(enriched, key=lambda x: x["distance_km"])[:3]

        except Exception as e:
            results[service_key] = []

    return results


def _mock_services(lat: float, lng: float) -> Dict:
    """Return realistic mock data when API key is not available (demo mode)."""
    return {
        "trauma_centre": [
            {"name": "Government General Hospital", "address": "Near Bus Stand", "lat": lat+0.015, "lng": lng+0.010, "distance_km": 1.8, "estimated_eta_min": 4, "icon": "🏥", "type": "trauma_centre", "open_now": True},
            {"name": "Apollo Emergency Care", "address": "Main Road", "lat": lat-0.022, "lng": lng+0.018, "distance_km": 2.9, "estimated_eta_min": 6, "icon": "🏥", "type": "trauma_centre", "open_now": True},
            {"name": "District Hospital", "address": "Hospital Road", "lat": lat+0.031, "lng": lng-0.012, "distance_km": 4.1, "estimated_eta_min": 9, "icon": "🏥", "type": "trauma_centre", "open_now": True},
        ],
        "ambulance": [
            {"name": "108 Ambulance Base", "address": "Central Station", "lat": lat+0.008, "lng": lng-0.006, "distance_km": 1.1, "estimated_eta_min": 3, "icon": "🚑", "type": "ambulance", "open_now": True},
            {"name": "EMRI Ambulance Hub", "address": "Ring Road", "lat": lat-0.018, "lng": lng+0.024, "distance_km": 3.2, "estimated_eta_min": 7, "icon": "🚑", "type": "ambulance", "open_now": True},
        ],
        "police": [
            {"name": "Traffic Police Station", "address": "Highway Junction", "lat": lat+0.005, "lng": lng+0.005, "distance_km": 0.7, "estimated_eta_min": 2, "icon": "👮", "type": "police", "open_now": True},
            {"name": "City Police Station", "address": "Old Town", "lat": lat-0.014, "lng": lng-0.009, "distance_km": 2.0, "estimated_eta_min": 5, "icon": "👮", "type": "police", "open_now": True},
        ],
        "rescue": [
            {"name": "Highway Rescue Service", "address": "NH Checkpoint", "lat": lat+0.021, "lng": lng+0.015, "distance_km": 2.8, "estimated_eta_min": 7, "icon": "🔧", "type": "rescue", "open_now": True},
        ],
    }
