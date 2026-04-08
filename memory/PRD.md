# Echo – AI Voice Companion PRD

## Problem Statement
Build "Echo" — a voice-first AI companion mobile app (Expo React Native) that feels like a real phone call. No login — UUID buddy system. Full voice pipeline: Record → Whisper STT → GPT-4o-mini → ElevenLabs TTS → Playback. Dark minimalist UI with animated wavy waveform.

## Architecture
- **Frontend**: React Native (Expo SDK 54, Expo Router)
- **Backend**: Python FastAPI + MongoDB
- **AI**: OpenAI Whisper (STT) + GPT-4o-mini (Chat) + ElevenLabs (TTS)

## What's Been Implemented (2026-04-01)

### Backend (/app/backend/server.py)
- `POST /api/memory/buddy` — Create buddy (UUID, name, mood)
- `GET /api/memory/buddy/{user_id}` — Fetch buddy + conversation history
- `POST /api/speech-to-text` — Whisper-1 STT with audio size validation
- `POST /api/text-to-speech` — ElevenLabs TTS with OpenAI TTS fallback
- `POST /api/chat` — GPT-4o-mini chat with memory (last 8 messages)
- Safety detection for crisis messages (redirect to helpline)
- Proper auth error handling (401 responses for invalid API keys)
- httpx-based async ElevenLabs direct API call

### Frontend
- **Onboarding** (`app/onboarding.tsx`): "Hey, have we met before?" with two buttons
- **Buddy Create** (`app/buddy-create.tsx`): Name + mood 2-step form → MongoDB
- **Call Screen** (`app/(tabs)/call.tsx`):
  - Dark navy background with LinearGradient
  - Animated SVG oval waveform with 7 sine wave lines
  - Sparkle particles (14 animated) around the waveform
  - Language toggle (EN/HI) with Voice IDs
  - Mode selector (Chill/Vent/Guided)
  - Single recording instance management (expo-av)
  - Silence detection (metering -45dB threshold, 2s)
  - 30-second max recording safety timer
  - Interrupt: tap waveform while AI speaks
- **Games Screen** (`app/(tabs)/games.tsx`): 3 voice game cards (dark theme)
- **Premium Screen** (`app/(tabs)/premium.tsx`): Echo Pro + 4 therapist cards
- **Tab Layout** (`app/(tabs)/_layout.tsx`): Dark tab bar (#0A1628)

## Current Status
- ✅ All UI flows working (100% frontend tests pass)
- ✅ Backend CRUD endpoints working
- ✅ Voice pipeline code correct and ready
- ❌ OpenAI API key invalid/truncated (401 errors) — USER ACTION REQUIRED
- ⚠️ ElevenLabs free tier blocked by proxy IP (fallback to OpenAI TTS implemented)

## API Keys Required
Edit `/app/backend/.env`:
```
OPENAI_API_KEY="sk-proj-YOUR-VALID-KEY-HERE"
ELEVENLABS_API_KEY="your-elevenlabs-key"
```

## Voice IDs
- English: wWWn96OtTHu1sn8SRGEr
- Hindi: zT03pEAEi0VHKciJODfn

## P0 Backlog (Remaining)
- [ ] Fix OpenAI API key (user must provide valid key)
- [ ] Migrate expo-av → expo-audio/expo-video (SDK 54 deprecation)

## P1 Backlog
- [ ] Waveform amplitude response to actual audio metering levels
- [ ] Call history view
- [ ] Buddy profile screen

## P2 Backlog
- [ ] Real therapist booking integration
- [ ] Push notifications
- [ ] Conversation export
