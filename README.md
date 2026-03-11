# 🆘 RoadSoS

> **AI-Powered Emergency Response for Road Accident Victims**

[![Python](https://img.shields.io/badge/Python-3.11+-blue?style=flat-square)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.110-green?style=flat-square)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square)](https://reactjs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)
[![Hackathon](https://img.shields.io/badge/National%20Road%20Safety%20Hackathon%202026-IIT%20Madras-red?style=flat-square)]()

One tap. Your location. Nearest help. Instantly.

---

## 🚨 The Problem

India records **4.8 lakh road accident deaths annually** — 68% caused by delayed emergency response, not injury severity. The critical 6-minute golden window is missed because victims and bystanders don't know where the nearest trauma centre or ambulance is.

## ✅ The Solution

RoadSoS surfaces the **nearest trauma centres, ambulances, police stations, and rescue services** using real-time GPS, ranks them by distance and ETA, and provides AI-powered first-aid guidance while help is en route.

```
GPS Location → Service Discovery → AI Ranking → One-Tap Call + Navigate + SOS Alert
```

---

## 🚀 Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/roadsos.git
cd roadsos
cp .env.example .env   # Add your API keys
docker-compose up --build
```
Visit: **http://localhost:3000**

---

## 🏗️ Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + TailwindCSS |
| Backend | FastAPI (Python) |
| Maps | Leaflet.js + Google Maps Places API |
| AI Triage | Google Gemini 1.5 Flash |
| Alerts | Twilio SMS + WhatsApp API |
| Offline | PWA + IndexedDB |

---

## 📱 Features

- 📍 **Real-time GPS location** — no manual input needed
- 🏥 **4 service categories** — Trauma, Ambulance, Police, Rescue
- 🤖 **AI Triage Assistant** — Gemini-powered first-aid guidance in regional languages
- 📞 **One-tap emergency calls** — 108, 112, 1033 pre-loaded
- 🆘 **SOS Alert** — SMS + location to saved contacts
- 📵 **Offline mode** — works on 2G or no-network

---

## 🏆 National Road Safety Hackathon 2026

**Topic 3: RoadSoS** | CoERS, RBG Labs, IIT Madras

---

## 📄 License

MIT
