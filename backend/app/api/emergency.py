from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from app.services.locator import find_nearby_services
from app.services.triage import get_triage_guidance
from app.services.alerts import send_sos_sms

router = APIRouter()


class LocationRequest(BaseModel):
    lat: float
    lng: float
    radius_km: int = 10


class TriageRequest(BaseModel):
    situation: str


class SOSRequest(BaseModel):
    lat: float
    lng: float
    contacts: List[str]           # Phone numbers
    victim_name: Optional[str] = ""


@router.post("/locate")
def locate_services(req: LocationRequest):
    """Find nearest emergency services for given GPS coordinates."""
    if not (-90 <= req.lat <= 90) or not (-180 <= req.lng <= 180):
        raise HTTPException(status_code=400, detail="Invalid coordinates")
    services = find_nearby_services(req.lat, req.lng, req.radius_km)
    total = sum(len(v) for v in services.values())
    return {"status": "ok", "services": services, "total_found": total, "location": {"lat": req.lat, "lng": req.lng}}


@router.post("/triage")
def triage(req: TriageRequest):
    """Get AI-powered first-aid guidance for a described accident situation."""
    if not req.situation.strip():
        raise HTTPException(status_code=400, detail="Describe the situation")
    guidance = get_triage_guidance(req.situation)
    return {"status": "ok", "guidance": guidance}


@router.post("/sos")
def send_sos(req: SOSRequest):
    """Send SOS alert with live location to emergency contacts via SMS."""
    if not req.contacts:
        raise HTTPException(status_code=400, detail="Provide at least one contact number")
    results = []
    for contact in req.contacts:
        success = send_sos_sms(contact, req.victim_name, req.lat, req.lng)
        results.append({"contact": contact, "sent": success})
    return {"status": "ok", "alerts_sent": results, "maps_link": f"https://maps.google.com/?q={req.lat},{req.lng}"}


@router.get("/emergency-numbers")
def emergency_numbers():
    """Return India's national emergency contact numbers."""
    return {
        "ambulance":       {"number": "108", "description": "National Ambulance Service (Free, 24x7)"},
        "police":          {"number": "112", "description": "National Emergency (Police + Ambulance + Fire)"},
        "highway_helpline":{"number": "1033", "description": "National Highways Authority of India Helpline"},
        "women_helpline":  {"number": "181", "description": "Women in distress"},
        "fire":            {"number": "101", "description": "Fire emergency"},
        "disaster_mgmt":   {"number": "1078", "description": "National Disaster Management"},
    }
