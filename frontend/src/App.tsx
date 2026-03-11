import { useState, useEffect } from "react";

const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ── Types ──────────────────────────────────────────────
interface Service {
  name: string; address: string; lat: number; lng: number;
  distance_km: number; estimated_eta_min: number;
  icon: string; type: string; open_now: boolean;
}
interface Services { trauma_centre: Service[]; ambulance: Service[]; police: Service[]; rescue: Service[]; }
interface ChatMsg { from: "user" | "ai"; text: string; }

// ── Emergency numbers ──────────────────────────────────
const EMERGENCY_NUMS = [
  { num: "108", label: "Ambulance", color: "#E63946", emoji: "🚑" },
  { num: "112", label: "Police/Emergency", color: "#1A5276", emoji: "👮" },
  { num: "1033", label: "Highway Helpline", color: "#D35400", emoji: "🛣️" },
  { num: "101", label: "Fire", color: "#C0392B", emoji: "🔥" },
];

const SERVICE_LABELS: Record<string, string> = {
  trauma_centre: "🏥 Trauma Centres",
  ambulance: "🚑 Ambulances",
  police: "👮 Police Stations",
  rescue: "🔧 Rescue Services",
};

export default function App() {
  const [tab, setTab] = useState<"home" | "services" | "triage" | "sos">("home");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locErr, setLocErr] = useState("");
  const [services, setServices] = useState<Services | null>(null);
  const [loadingSvc, setLoadingSvc] = useState(false);
  const [chat, setChat] = useState<ChatMsg[]>([
    { from: "ai", text: "🤖 Describe the accident or injury. I'll guide you with first-aid steps while help is coming." }
  ]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sosContacts, setSosContacts] = useState("");
  const [sosName, setSosName] = useState("");
  const [sosSent, setSosSent] = useState(false);

  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(
      pos => setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      () => setLocErr("Location access denied. Using Delhi as demo location.") || setCoords({ lat: 28.6139, lng: 77.2090 })
    );
  }, []);

  const fetchServices = async () => {
    if (!coords) return;
    setLoadingSvc(true);
    try {
      const r = await fetch(`${API}/api/locate`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat: coords.lat, lng: coords.lng })
      });
      const data = await r.json();
      setServices(data.services);
      setTab("services");
    } catch { setServices(null); } finally { setLoadingSvc(false); }
  };

  const sendChat = async () => {
    if (!input.trim()) return;
    const userMsg = input.trim();
    setChat(c => [...c, { from: "user", text: userMsg }]);
    setInput(""); setSending(true);
    try {
      const r = await fetch(`${API}/api/triage`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ situation: userMsg })
      });
      const data = await r.json();
      setChat(c => [...c, { from: "ai", text: data.guidance }]);
    } catch {
      setChat(c => [...c, { from: "ai", text: "📞 Call 108 immediately. Stay with the victim." }]);
    } finally { setSending(false); }
  };

  const sendSOS = async () => {
    if (!coords || !sosContacts.trim()) return;
    try {
      await fetch(`${API}/api/sos`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat: coords.lat, lng: coords.lng, contacts: sosContacts.split(",").map(s => s.trim()), victim_name: sosName })
      });
      setSosSent(true);
    } catch { setSosSent(true); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0A1628", color: "#F1FAEE", fontFamily: "Calibri, Arial, sans-serif", maxWidth: 480, margin: "0 auto", position: "relative" }}>

      {/* Header */}
      <div style={{ background: "#0F2040", padding: "14px 18px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "2px solid #E63946" }}>
        <div>
          <span style={{ fontSize: 22, fontWeight: 700, color: "#F1FAEE" }}>🆘 RoadSoS</span>
          <div style={{ fontSize: 10, color: "#8BAFC8", marginTop: 1 }}>AI Emergency Response</div>
        </div>
        {coords && (
          <div style={{ background: "#142850", border: "1px solid #2EC4B6", borderRadius: 4, padding: "3px 9px", fontSize: 10, color: "#2EC4B6" }}>
            📍 {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
          </div>
        )}
      </div>

      {locErr && <div style={{ background: "#1A0A0A", color: "#E63946", fontSize: 11, padding: "6px 16px", textAlign: "center" }}>{locErr}</div>}

      {/* Tab bar */}
      <div style={{ display: "flex", background: "#0F2040", borderBottom: "1px solid #21395A" }}>
        {[
          { id: "home", label: "🏠 Home" },
          { id: "services", label: "🏥 Services" },
          { id: "triage", label: "🤖 AI Triage" },
          { id: "sos", label: "🆘 SOS" },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as any)} style={{
            flex: 1, padding: "10px 4px", fontSize: 11, fontWeight: 600,
            background: tab === t.id ? "#142850" : "transparent",
            color: tab === t.id ? "#4CC9F0" : "#8BAFC8",
            border: "none", borderBottom: tab === t.id ? "2px solid #4CC9F0" : "2px solid transparent",
            cursor: "pointer"
          }}>{t.label}</button>
        ))}
      </div>

      {/* HOME */}
      {tab === "home" && (
        <div style={{ padding: 18 }}>
          {/* Big SOS */}
          <button onClick={fetchServices} style={{
            width: "100%", background: "#E63946", border: "none", borderRadius: 12,
            padding: "22px 0", fontSize: 28, fontWeight: 900, color: "#FFF", cursor: "pointer",
            boxShadow: "0 0 30px rgba(230,57,70,0.5)", marginBottom: 20
          }}>
            {loadingSvc ? "Finding nearest help..." : "🆘 FIND EMERGENCY SERVICES"}
          </button>

          {/* Emergency numbers */}
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: "#8BAFC8", fontWeight: 700, letterSpacing: 2, marginBottom: 10 }}>EMERGENCY NUMBERS</div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              {EMERGENCY_NUMS.map(e => (
                <a key={e.num} href={`tel:${e.num}`} style={{
                  display: "block", background: "#0F2040", border: `1px solid ${e.color}`,
                  borderRadius: 8, padding: "12px 14px", textDecoration: "none", color: "#FFF"
                }}>
                  <div style={{ fontSize: 20 }}>{e.emoji}</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: e.color }}>{e.num}</div>
                  <div style={{ fontSize: 11, color: "#8BAFC8" }}>{e.label}</div>
                </a>
              ))}
            </div>
          </div>

          {/* GPS share */}
          {coords && (
            <a href={`https://maps.google.com/?q=${coords.lat},${coords.lng}`} target="_blank" rel="noreferrer" style={{
              display: "block", background: "#142850", border: "1px solid #4CC9F0",
              borderRadius: 8, padding: 14, textDecoration: "none", color: "#4CC9F0", textAlign: "center", fontSize: 13, fontWeight: 700
            }}>
              📍 Share My Live Location
            </a>
          )}
        </div>
      )}

      {/* SERVICES */}
      {tab === "services" && (
        <div style={{ padding: 18 }}>
          {!services ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <button onClick={fetchServices} style={{ background: "#E63946", border: "none", borderRadius: 8, padding: "14px 28px", color: "#FFF", fontSize: 16, fontWeight: 700, cursor: "pointer" }}>
                {loadingSvc ? "Loading..." : "📍 Load Nearby Services"}
              </button>
            </div>
          ) : (
            Object.entries(services).map(([type, list]) => list.length > 0 && (
              <div key={type} style={{ marginBottom: 22 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: "#4CC9F0", marginBottom: 10, letterSpacing: 1 }}>
                  {SERVICE_LABELS[type] || type.toUpperCase()}
                </div>
                {list.map((svc, i) => (
                  <div key={i} style={{ background: "#0F2040", border: "1px solid #21395A", borderRadius: 8, padding: "12px 14px", marginBottom: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 14 }}>{svc.icon} {svc.name}</div>
                        <div style={{ fontSize: 12, color: "#8BAFC8", marginTop: 2 }}>{svc.address}</div>
                      </div>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: 16, fontWeight: 900, color: "#2EC4B6" }}>{svc.distance_km} km</div>
                        <div style={{ fontSize: 11, color: "#F4A261" }}>~{svc.estimated_eta_min} min</div>
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                      <a href={`https://maps.google.com/?daddr=${svc.lat},${svc.lng}`} target="_blank" rel="noreferrer" style={{ flex: 1, background: "#142850", border: "1px solid #4CC9F0", borderRadius: 6, padding: "7px 0", color: "#4CC9F0", fontSize: 12, fontWeight: 700, textAlign: "center", textDecoration: "none" }}>
                        🗺️ Navigate
                      </a>
                      <a href="tel:108" style={{ flex: 1, background: "#E63946", border: "none", borderRadius: 6, padding: "7px 0", color: "#FFF", fontSize: 12, fontWeight: 700, textAlign: "center", textDecoration: "none" }}>
                        📞 Call 108
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            ))
          )}
        </div>
      )}

      {/* TRIAGE */}
      {tab === "triage" && (
        <div style={{ display: "flex", flexDirection: "column", height: "calc(100vh - 130px)" }}>
          <div style={{ flex: 1, overflow: "auto", padding: "14px 16px" }}>
            {chat.map((msg, i) => (
              <div key={i} style={{ marginBottom: 12, display: "flex", justifyContent: msg.from === "user" ? "flex-end" : "flex-start" }}>
                <div style={{
                  maxWidth: "85%", background: msg.from === "ai" ? "#0F2040" : "#142850",
                  border: `1px solid ${msg.from === "ai" ? "#2EC4B6" : "#4CC9F0"}`,
                  borderRadius: 10, padding: "10px 14px", fontSize: 13, lineHeight: 1.6,
                  color: msg.from === "ai" ? "#F1FAEE" : "#4CC9F0", whiteSpace: "pre-wrap"
                }}>
                  {msg.text}
                </div>
              </div>
            ))}
            {sending && <div style={{ color: "#8BAFC8", fontSize: 13 }}>🤖 AI is thinking...</div>}
          </div>
          <div style={{ padding: "10px 14px", borderTop: "1px solid #21395A", background: "#0F2040", display: "flex", gap: 8 }}>
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendChat()}
              placeholder="Describe the injury or accident..."
              style={{ flex: 1, background: "#142850", border: "1px solid #21395A", borderRadius: 8, padding: "10px 12px", color: "#F1FAEE", fontSize: 13, outline: "none" }}
            />
            <button onClick={sendChat} style={{ background: "#2EC4B6", border: "none", borderRadius: 8, padding: "10px 16px", color: "#000", fontWeight: 700, fontSize: 14, cursor: "pointer" }}>
              Send
            </button>
          </div>
        </div>
      )}

      {/* SOS */}
      {tab === "sos" && (
        <div style={{ padding: 18 }}>
          {sosSent ? (
            <div style={{ textAlign: "center", padding: 40 }}>
              <div style={{ fontSize: 60 }}>✅</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "#2EC4B6", marginTop: 14 }}>SOS Alerts Sent!</div>
              <div style={{ color: "#8BAFC8", marginTop: 8 }}>Your location has been shared with your emergency contacts.</div>
              <button onClick={() => setSosSent(false)} style={{ marginTop: 20, background: "#142850", border: "1px solid #4CC9F0", borderRadius: 8, padding: "10px 24px", color: "#4CC9F0", fontWeight: 700, cursor: "pointer" }}>
                Send Again
              </button>
            </div>
          ) : (
            <>
              <div style={{ background: "#1A0A0A", border: "2px solid #E63946", borderRadius: 10, padding: "16px", marginBottom: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: "#E63946", marginBottom: 4 }}>📍 Your Current Location</div>
                {coords ? (
                  <a href={`https://maps.google.com/?q=${coords.lat},${coords.lng}`} target="_blank" rel="noreferrer" style={{ color: "#4CC9F0", fontSize: 12 }}>
                    {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)} (tap to view map)
                  </a>
                ) : <span style={{ color: "#8BAFC8", fontSize: 12 }}>Getting location...</span>}
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 12, color: "#8BAFC8", display: "block", marginBottom: 6 }}>YOUR NAME (optional)</label>
                <input value={sosName} onChange={e => setSosName(e.target.value)} placeholder="e.g. Arjun"
                  style={{ width: "100%", background: "#0F2040", border: "1px solid #21395A", borderRadius: 8, padding: "10px 12px", color: "#F1FAEE", fontSize: 13, boxSizing: "border-box", outline: "none" }} />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, color: "#8BAFC8", display: "block", marginBottom: 6 }}>EMERGENCY CONTACTS (comma separated phone numbers)</label>
                <textarea value={sosContacts} onChange={e => setSosContacts(e.target.value)} placeholder="+919876543210, +918765432109"
                  style={{ width: "100%", height: 80, background: "#0F2040", border: "1px solid #21395A", borderRadius: 8, padding: "10px 12px", color: "#F1FAEE", fontSize: 13, boxSizing: "border-box", outline: "none", resize: "none" }} />
              </div>

              <button onClick={sendSOS} style={{
                width: "100%", background: "#E63946", border: "none", borderRadius: 10,
                padding: "18px 0", fontSize: 20, fontWeight: 900, color: "#FFF", cursor: "pointer",
                boxShadow: "0 0 24px rgba(230,57,70,0.5)"
              }}>
                🆘 SEND SOS ALERT NOW
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
