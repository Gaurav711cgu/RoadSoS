import google.generativeai as genai
from app.core.config import settings

TRIAGE_SYSTEM = """You are an emergency medical assistant at a road accident site in India.
Your role is to provide calm, numbered first-aid guidance while professional help is on the way.

Rules:
- ALWAYS recommend calling 108 (ambulance) or 112 (police) as the FIRST instruction
- Provide numbered, specific steps — not generic advice
- Keep responses concise — max 150 words
- Respond in the same language as the user's message
- NEVER advise procedures beyond basic first-aid scope (no surgery, no medication dosing)
- If victim is unconscious and not breathing, immediately prioritise CPR instructions
- Always end with: "Stay with the victim. Help is coming."
"""

def get_triage_guidance(situation: str) -> str:
    """
    Use Gemini to generate first-aid guidance for the described accident situation.
    Falls back to static guidance if API key is not configured.
    """
    if not settings.GEMINI_API_KEY:
        return _static_fallback(situation)

    try:
        genai.configure(api_key=settings.GEMINI_API_KEY)
        model = genai.GenerativeModel("gemini-1.5-flash")
        response = model.generate_content(f"{TRIAGE_SYSTEM}\n\nSituation: {situation}")
        return response.text
    except Exception:
        return _static_fallback(situation)


def _static_fallback(situation: str) -> str:
    """Offline fallback triage guidance for common scenarios."""
    s = situation.lower()

    if any(w in s for w in ["bleeding", "blood", "cut", "wound"]):
        return ("📞 Call 108 immediately.\n\n"
                "1. Apply firm, direct pressure with any clean cloth\n"
                "2. Do NOT remove the cloth — add more on top if soaked\n"
                "3. If on a limb, raise the limb above heart level\n"
                "4. Keep the victim still and calm\n"
                "5. Do NOT apply tourniquet unless bleeding is severe and uncontrollable\n\n"
                "Stay with the victim. Help is coming.")

    if any(w in s for w in ["unconscious", "not breathing", "no pulse", "cpr"]):
        return ("📞 Call 108 NOW — shout for help.\n\n"
                "1. Tilt head back gently, lift chin to open airway\n"
                "2. Check for breathing for 10 seconds\n"
                "3. If not breathing: Start CPR — 30 hard chest compressions\n"
                "4. Press down 5–6 cm at centre of chest, 100 times per minute\n"
                "5. Give 2 rescue breaths after every 30 compressions\n"
                "6. Continue until ambulance arrives\n\n"
                "Stay with the victim. Help is coming.")

    if any(w in s for w in ["fracture", "broken", "bone", "leg", "arm"]):
        return ("📞 Call 108 immediately.\n\n"
                "1. Do NOT try to straighten the injured limb\n"
                "2. Immobilise using sticks, rolled newspaper, or clothing\n"
                "3. Tie loosely above and below the fracture — not on it\n"
                "4. Elevate the limb if possible\n"
                "5. Apply ice wrapped in cloth if available\n"
                "6. Keep victim still — do NOT move unless in immediate danger\n\n"
                "Stay with the victim. Help is coming.")

    # Generic
    return ("📞 Call 108 (Ambulance) and 112 (Police) immediately.\n\n"
            "1. Keep the victim as still as possible\n"
            "2. Do NOT move if you suspect spinal injury (neck/back pain)\n"
            "3. Keep the victim warm and conscious — talk to them\n"
            "4. Stop any visible bleeding with direct pressure\n"
            "5. Share your location: maps.google.com will show your GPS coordinates\n\n"
            "Stay with the victim. Help is coming.")
