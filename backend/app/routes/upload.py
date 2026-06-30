import uuid
import time
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from app.auth import get_current_user
from app.services import gemini, firebase

router = APIRouter()

ALLOWED_EXTENSIONS = {
    ".py": "python",
    ".java": "java",
    ".cpp": "cpp",
    ".c": "c",
    ".js": "javascript",
    ".kt": "kotlin"
}

@router.post("/upload")
async def upload_code_file(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """
    POST /upload
    Uploads a code file (.py, .java, .cpp, .c, .js, .kt),
    saves it to Firebase Storage, extracts text content,
    and runs the initial code explanation analysis, creating a new Firestore document.
    """
    import os
    filename = file.filename
    _, ext = os.path.splitext(filename.lower())
    
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file extension. Allowed formats: {list(ALLOWED_EXTENSIONS.keys())}"
        )

    language = ALLOWED_EXTENSIONS[ext]
    user_id = current_user["uid"]

    try:
        # Read file contents
        content_bytes = await file.read()
        try:
            code_text = content_bytes.decode("utf-8")
        except UnicodeDecodeError:
            try:
                code_text = content_bytes.decode("latin-1")
            except Exception:
                raise HTTPException(status_code=400, detail="Could not decode code file text. Ensure it is UTF-8 encoded.")

        if not code_text.strip():
            raise HTTPException(status_code=400, detail="Uploaded code file is empty.")

        # Upload file to Firebase Storage
        file_url = firebase.upload_file_to_storage(content_bytes, filename, user_id)

        # Trigger initial explanation analysis
        explanation_data = gemini.generate_explanation(code_text, language)

        # Build Firestore analysis document
        analysis_id = str(uuid.uuid4())
        analysis_record = {
            "userId": user_id,
            "language": language,
            "originalCode": code_text,
            "timestamp": int(time.time()),
            "fileName": filename,
            "fileUrl": file_url,
            "explanation": explanation_data
        }

        # Save record
        saved_record = firebase.save_analysis(analysis_id, analysis_record)
        return saved_record

    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to process and analyze uploaded file: {str(e)}"
        )
