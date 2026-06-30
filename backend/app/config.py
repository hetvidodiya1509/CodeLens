import os
from pydantic_settings import BaseSettings
from dotenv import load_dotenv

# Load .env file if it exists
load_dotenv()

class Settings(BaseSettings):
    PORT: int = 8000
    GEMINI_API_KEY: str = ""
    FIREBASE_CREDENTIALS: str = ""
    FIREBASE_STORAGE_BUCKET: str = ""
    MOCK_MODE: bool = False

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()

# Validate configuration warnings
if not settings.MOCK_MODE:
    if not settings.GEMINI_API_KEY:
        print("[WARNING] GEMINI_API_KEY is not set. AI features will fail unless MOCK_MODE is enabled.")
    if not settings.FIREBASE_CREDENTIALS:
        print("[WARNING] FIREBASE_CREDENTIALS is not set. Database features will fail unless MOCK_MODE is enabled.")
else:
    print("[INFO] Application running in MOCK_MODE. External API integrations are mocked.")
