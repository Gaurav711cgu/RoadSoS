from twilio.rest import Client
from app.core.config import settings


def send_sos_sms(contact_number: str, victim_name: str, lat: float, lng: float) -> bool:
    """Send SMS SOS alert with live location to an emergency contact."""
    if not settings.TWILIO_ACCOUNT_SID:
        print(f"[DEMO] SOS alert to {contact_number}: lat={lat}, lng={lng}")
        return True
    try:
        maps_url = f"https://maps.google.com/?q={lat},{lng}"
        message = (
            f"🆘 SOS ALERT from RoadSoS\n"
            f"{'Person' if not victim_name else victim_name} needs emergency help!\n"
            f"📍 Location: {maps_url}\n"
            f"Please call 108 or go to this location immediately."
        )
        client = Client(settings.TWILIO_ACCOUNT_SID, settings.TWILIO_AUTH_TOKEN)
        client.messages.create(body=message, from_=settings.TWILIO_NUMBER, to=contact_number)
        return True
    except Exception as e:
        print(f"SMS failed: {e}")
        return False
