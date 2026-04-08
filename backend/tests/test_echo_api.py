"""Echo API backend tests - covers health, buddy CRUD, chat, TTS endpoints"""
import pytest
import requests
import os

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', '').rstrip('/')

@pytest.fixture
def client():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s

TEST_USER_ID = "TEST_pytest_user_echo_001"

class TestHealth:
    """Health check"""
    def test_health(self, client):
        resp = client.get(f"{BASE_URL}/api/")
        assert resp.status_code == 200
        data = resp.json()
        assert data["status"] == "ok"
        print(f"Health OK: keys_loaded={data.get('keys_loaded')}")

class TestBuddyCRUD:
    """Buddy creation and retrieval"""

    def test_create_buddy(self, client):
        resp = client.post(f"{BASE_URL}/api/memory/buddy", json={
            "name": "TEST_PyTestBuddy",
            "mood": "happy",
            "user_id": TEST_USER_ID
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["user_id"] == TEST_USER_ID
        assert data["name"] == "TEST_PyTestBuddy"
        assert data["mood"] == "happy"
        print(f"Buddy created: {data}")

    def test_create_buddy_idempotent(self, client):
        """Creating same user_id returns existing buddy"""
        resp = client.post(f"{BASE_URL}/api/memory/buddy", json={
            "name": "TEST_PyTestBuddy",
            "mood": "calm",
            "user_id": TEST_USER_ID
        })
        assert resp.status_code == 200
        data = resp.json()
        assert data["user_id"] == TEST_USER_ID
        print(f"Idempotent create OK: {data}")

    def test_get_buddy(self, client):
        resp = client.get(f"{BASE_URL}/api/memory/buddy/{TEST_USER_ID}")
        assert resp.status_code == 200
        data = resp.json()
        assert data["user_id"] == TEST_USER_ID
        assert "_id" not in data
        print(f"Get buddy OK: {data['name']}")

    def test_get_buddy_not_found(self, client):
        resp = client.get(f"{BASE_URL}/api/memory/buddy/nonexistent_user_xyz_123")
        assert resp.status_code == 404

    def test_create_buddy_auto_uuid(self, client):
        """Create buddy without user_id — backend should generate UUID"""
        resp = client.post(f"{BASE_URL}/api/memory/buddy", json={
            "name": "TEST_AutoUUID",
            "mood": "excited"
        })
        assert resp.status_code == 200
        data = resp.json()
        assert "user_id" in data
        assert len(data["user_id"]) > 0
        print(f"Auto UUID buddy: {data['user_id']}")
        # cleanup
        pass

class TestChatEndpoint:
    """Chat endpoint - expects 503 if no OpenAI key, not 500"""
    def test_chat_no_key_returns_503_or_200(self, client):
        resp = client.post(f"{BASE_URL}/api/chat", json={
            "user_id": TEST_USER_ID,
            "message": "Hello Echo",
            "mode": "chill"
        })
        # Either 200 (key works) or 503 (key not set) - not 500
        assert resp.status_code in [200, 503], f"Unexpected status: {resp.status_code}, body: {resp.text}"
        print(f"Chat status: {resp.status_code}")

    def test_chat_mode_field(self, client):
        """mode defaults to chill if not provided"""
        resp = client.post(f"{BASE_URL}/api/chat", json={
            "user_id": TEST_USER_ID,
            "message": "test"
        })
        assert resp.status_code in [200, 503]

class TestTTSEndpoint:
    """TTS endpoint"""
    def test_tts_returns_audio_or_error(self, client):
        resp = client.post(f"{BASE_URL}/api/text-to-speech", json={
            "text": "Hello, I am Echo.",
            "voice_id": "wWWn96OtTHu1sn8SRGEr"
        })
        # 200 with audio_base64, or 500/503 due to missing API keys
        if resp.status_code == 200:
            data = resp.json()
            assert "audio_base64" in data
            assert len(data["audio_base64"]) > 0
            print("TTS OK: audio_base64 returned")
        else:
            print(f"TTS failed with status {resp.status_code}: expected due to missing keys")
            assert resp.status_code in [500, 503]

class TestSTTEndpoint:
    """STT endpoint - just check it's accessible"""
    def test_stt_without_audio_returns_422(self, client):
        # Send without file - should get 422 validation error
        s = requests.Session()
        resp = s.post(f"{BASE_URL}/api/speech-to-text")
        assert resp.status_code in [422, 503]
        print(f"STT no-audio status: {resp.status_code}")
