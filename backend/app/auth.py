from fastapi import HTTPException, Security, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from app.config import settings
import firebase_admin
from firebase_admin import auth

security = HTTPBearer(auto_error=False)

def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """
    FastAPI dependency to verify the Firebase JWT token from the Authorization header.
    Returns user details (uid, email) if valid.
    Supports a mock user when MOCK_MODE is enabled.
    """
    if settings.MOCK_MODE:
        # Return a local mock user for testing without Firebase Auth configuration
        if credentials and credentials.credentials:
            token = credentials.credentials
            if token == "invalid-token":
                raise HTTPException(status_code=401, detail="Invalid authorization token")
            return {"uid": "mock-user-123", "email": "mock-developer@example.com"}
        return {"uid": "mock-user-123", "email": "mock-developer@example.com"}

    if not credentials:
        raise HTTPException(
            status_code=401,
            detail="Missing Authorization Header. Scheme must be 'Bearer <token>'"
        )

    token = credentials.credentials
    try:
        # Verify Firebase Auth ID Token
        decoded_token = auth.verify_id_token(token)
        return {
            "uid": decoded_token.get("uid"),
            "email": decoded_token.get("email"),
            "name": decoded_token.get("name", "")
        }
    except Exception as e:
        raise HTTPException(
            status_code=401,
            detail=f"Invalid or expired authentication token: {str(e)}"
        )
