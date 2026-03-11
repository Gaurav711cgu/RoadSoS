from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import emergency
from app.core.config import settings

app = FastAPI(title="RoadSoS API", description="AI-Powered Emergency Response for Road Accidents", version="1.0.0")

app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.include_router(emergency.router, prefix="/api", tags=["emergency"])

@app.get("/")
def root():
    return {"app": "RoadSoS", "status": "running", "version": "1.0.0"}
