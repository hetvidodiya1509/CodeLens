import os
import time
import uuid
import firebase_admin
from firebase_admin import credentials, firestore, storage
from app.config import settings

# Global references
db = None
bucket = None

# Local in-memory mock database for development
_mock_db = {
    "analyses": {},
    "users": {}
}

def init_firebase():
    """Initializes Firebase Admin SDK connection if not in mock mode."""
    global db, bucket
    if settings.MOCK_MODE:
        print("[INFO] Firebase initialization skipped (MOCK_MODE=true).")
        return

    if not settings.FIREBASE_CREDENTIALS:
        print("[WARNING] FIREBASE_CREDENTIALS not specified. Forcing fallback to mock mode.")
        settings.MOCK_MODE = True
        return

    try:
        if not firebase_admin._apps:
            cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS)
            firebase_admin.initialize_app(cred, {
                "storageBucket": settings.FIREBASE_STORAGE_BUCKET
            })
        db = firestore.client()
        bucket = storage.bucket()
        print("[INFO] Firebase Admin SDK initialized successfully.")
    except Exception as e:
        print(f"[ERROR] Failed to initialize Firebase: {str(e)}. Falling back to mock database.")
        settings.MOCK_MODE = True

# Call init immediately
init_firebase()

def save_analysis(analysis_id: str, data: dict) -> dict:
    """Saves analysis payload to Firestore analyses collection."""
    data["id"] = analysis_id
    if settings.MOCK_MODE or db is None:
        _mock_db["analyses"][analysis_id] = data
        return data

    db.collection("analyses").document(analysis_id).set(data)
    return data

def get_analysis(analysis_id: str, user_id: str) -> dict:
    """Retrieves a single analysis by ID from Firestore, securing user visibility."""
    if settings.MOCK_MODE or db is None:
        analysis = _mock_db["analyses"].get(analysis_id)
        if analysis and analysis.get("userId") == user_id:
            return analysis
        return None

    doc_ref = db.collection("analyses").document(analysis_id)
    doc = doc_ref.get()
    if doc.exists:
        analysis = doc.to_dict()
        if analysis.get("userId") == user_id:
            return analysis
    return None

def get_user_analyses(user_id: str) -> list:
    """Retrieves all analyses associated with a specific user ID, sorted by timestamp descending."""
    if settings.MOCK_MODE or db is None:
        user_list = [
            val for val in _mock_db["analyses"].values()
            if val.get("userId") == user_id
        ]
        return sorted(user_list, key=lambda x: x.get("timestamp", ""), reverse=True)

    try:
        docs = db.collection("analyses")\
                 .where("userId", "==", user_id)\
                 .order_by("timestamp", direction=firestore.Query.DESCENDING)\
                 .stream()
        return [doc.to_dict() for doc in docs]
    except Exception as e:
        print(f"[WARNING] Query index might not be built: {e}. Trying simple filtering.")
        # Fallback query without sorting (doesn't require Firestore index creation)
        docs = db.collection("analyses").where("userId", "==", user_id).stream()
        results = [doc.to_dict() for doc in docs]
        return sorted(results, key=lambda x: x.get("timestamp", ""), reverse=True)

def delete_analysis(analysis_id: str, user_id: str) -> bool:
    """Deletes an analysis document from Firestore, verifying ownership."""
    if settings.MOCK_MODE or db is None:
        analysis = _mock_db["analyses"].get(analysis_id)
        if analysis and analysis.get("userId") == user_id:
            del _mock_db["analyses"][analysis_id]
            return True
        return False

    doc_ref = db.collection("analyses").document(analysis_id)
    doc = doc_ref.get()
    if doc.exists:
        analysis = doc.to_dict()
        if analysis.get("userId") == user_id:
            # Also try to delete the file from Storage if it has one
            file_url = analysis.get("fileUrl")
            if file_url and bucket:
                try:
                    # Extract blob name from URL
                    blob_name = file_url.split(f"{settings.FIREBASE_STORAGE_BUCKET}/")[-1]
                    blob = bucket.blob(blob_name)
                    if blob.exists():
                        blob.delete()
                except Exception as ex:
                    print(f"[WARNING] Could not delete storage file: {ex}")
            
            doc_ref.delete()
            return True
    return False

def upload_file_to_storage(file_bytes: bytes, filename: str, user_id: str) -> str:
    """Uploads user source code to Firebase Storage and returns the public download URL."""
    unique_name = f"uploads/{user_id}/{int(time.time())}_{filename}"
    
    if settings.MOCK_MODE or bucket is None:
        # Generate mock URL
        return f"https://firebasestorage.googleapis.com/v0/b/mock-bucket/o/{unique_name}?alt=media"

    try:
        blob = bucket.blob(unique_name)
        # Determine content type
        content_type = "text/plain"
        if filename.endswith(".py"):
            content_type = "text/x-python"
        elif filename.endswith(".java"):
            content_type = "text/x-java-source"
        elif filename.endswith(".cpp") or filename.endswith(".c"):
            content_type = "text/x-c"
        elif filename.endswith(".js"):
            content_type = "text/javascript"
        elif filename.endswith(".kt"):
            content_type = "text/x-kotlin"

        blob.upload_from_string(file_bytes, content_type=content_type)
        # Make the URL public or return signed URL (public access is easier for demo)
        blob.make_public()
        return blob.public_url
    except Exception as e:
        print(f"[ERROR] Failed uploading to Firebase Storage: {str(e)}")
        # Fallback to local pseudo-URL
        return f"https://storage.googleapis.com/{settings.FIREBASE_STORAGE_BUCKET}/{unique_name}"
