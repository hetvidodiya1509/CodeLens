import uuid
import time
from fastapi import APIRouter, Depends, HTTPException
from app.models.analysis import AnalysisRequest
from app.auth import get_current_user
from app.services import gemini, firebase

router = APIRouter()

@router.post("/bugs")
async def detect_bugs(request: AnalysisRequest, current_user: dict = Depends(get_current_user)):
    """
    POST /bugs
    Analyzes code for logic bugs, runtime errors, and security issues.
    Saves or updates the analysis record with a list of bugs.
    """
    try:
        # Generate bug analysis from Gemini
        bugs_data = gemini.generate_bugs(request.code, request.language)
        
        analysis_id = request.analysisId
        user_id = current_user["uid"]
        
        existing_data = {}
        if analysis_id:
            existing = firebase.get_analysis(analysis_id, user_id)
            if not existing:
                raise HTTPException(status_code=404, detail="Analysis ID not found or access denied")
            existing_data = existing
        else:
            analysis_id = str(uuid.uuid4())
            existing_data = {
                "userId": user_id,
                "language": request.language,
                "originalCode": request.code,
                "timestamp": int(time.time()),
                "fileName": "Pasted Code",
                "fileUrl": None
            }

        # Merge bugs list
        existing_data["bugs"] = bugs_data
        
        # Save to database
        saved_record = firebase.save_analysis(analysis_id, existing_data)
        return saved_record

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to analyze bugs: {str(e)}"
        )
