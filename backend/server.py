from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import base64
import uuid
import httpx
from datetime import datetime, timezone
from pathlib import Path
from pydantic import BaseModel
from typing import Optional
import google.generativeai as genai

# ── Load ENV ───────────────────────────────────────────────────────
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY", "")

# Gemini setup
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-2.5-flash")

app = FastAPI(title="Echo AI")
api_router = APIRouter(prefix="/api")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)
UTC = timezone.utc

# ── Models ─────────────────────────────────────────────────────────

class CreateBuddyRequest(BaseModel):
    name: str
    mood: str
    user_id: Optional[str] = None

class ChatRequest(BaseModel):
    user_id: str
    message: str
    mode: str = "chill"

class TTSRequest(BaseModel):
    text: str
    voice_id: str = "wWWn96OtTHu1sn8SRGEr"

# ── Safety ─────────────────────────────────────────────────────────

CRISIS_KW = [
    "want to die", "kill myself", "end my life",
    "feel hopeless", "suicidal", "harm myself"
]

SAFETY_MSG = (
    "I hear you, and I'm really glad you're talking to me. You're not alone. "
    "Please reach out to a helpline. I'm here with you."
)

def is_crisis(text: str) -> bool:
    return any(k in text.lower() for k in CRISIS_KW)

# ── Prompt ─────────────────────────────────────────────────────────

def build_prompt(name: str, mode: str, context: str = "") -> str:
    base = f"You are Echo, a caring AI talking to {name}. Keep responses short."
    return base + f" Mode: {mode}. Context: {context}"

# ── Routes ─────────────────────────────────────────────────────────

@api_router.get("/")
async def root():
    return {"status": "ok"}

@api_router.post("/memory/buddy")
async def create_buddy(req: CreateBuddyRequest):
    uid = req.user_id or str(uuid.uuid4())
    doc = {
        "user_id": uid,
        "name": req.name,
        "mood": req.mood,
        "messages": []
    }
    await db.buddies.insert_one(doc)
    return {"user_id": uid}

@api_router.get("/memory/buddy/{user_id}")
async def get_buddy(user_id: str):
    buddy = await db.buddies.find_one({"user_id": user_id}, {"_id": 0})
    if not buddy:
        raise HTTPException(404, "Not found")
    return buddy

# ── CHAT FIXED ─────────────────────────────────────────────────────

@api_router.post("/chat")
async def chat(req: ChatRequest):
    if not GEMINI_API_KEY:
        raise HTTPException(503, "Gemini API key missing")

    try:
        buddy = await db.buddies.find_one({"user_id": req.user_id}, {"_id": 0})
        name = (buddy or {}).get("name", "friend")
        context = ""

        system_prompt = build_prompt(name, req.mode, context)

        if is_crisis(req.message):
            return {"response": SAFETY_MSG}

        prompt = f"{system_prompt}\nUser: {req.message}"

        response = model.generate_content(contents=prompt)

        reply = getattr(response, "text", None)
        if not reply:
            try:
                reply = response.candidates[0].content.parts[0].text
            except:
                reply = "I'm here with you 😊"

        reply = reply.strip()

        await db.buddies.update_one(
            {"user_id": req.user_id},
            {"$push": {"messages": {
                "$each": [
                    {"role": "user", "content": req.message},
                    {"role": "assistant", "content": reply}
                ]
            }}},
            upsert=True
        )

        return {"response": reply}

    except Exception as e:
        logger.error(e)
        raise HTTPException(500, f"Chat failed: {str(e)}")

# ── TTS ───────────────────────────────────────────────────────────

@api_router.post("/text-to-speech")
async def text_to_speech(req: TTSRequest):
    if not ELEVENLABS_API_KEY:
        raise HTTPException(503, "ElevenLabs key missing")

    url = f"https://api.elevenlabs.io/v1/text-to-speech/{req.voice_id}"
    headers = {
        "xi-api-key": ELEVENLABS_API_KEY,
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient() as client_http:
        res = await client_http.post(url, json={"text": req.text}, headers=headers)

    return {"audio": base64.b64encode(res.content).decode()}

# ── Final ─────────────────────────────────────────────────────────

app.include_router(api_router)

@app.on_event("shutdown")
async def shutdown():
    client.close()