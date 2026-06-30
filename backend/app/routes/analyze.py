import uuid
import time
from fastapi import APIRouter, Depends, HTTPException
from app.models.analysis import AnalysisRequest
from app.auth import get_current_user
from app.services import gemini, firebase

router = APIRouter()

@router.post("/analyze")
async def analyze_code(request: AnalysisRequest, current_user: dict = Depends(get_current_user)):
    """
    POST /analyze
    Generates high-level explanation, line-by-line breakdown, and concepts used.
    Creates or updates the Firestore analysis record.
    """
    try:
        # Generate the explanation from Gemini
        explanation_data = gemini.generate_explanation(request.code, request.language)
        
        analysis_id = request.analysisId
        user_id = current_user["uid"]
        
        # If updating an existing analysis, verify ownership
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

        # Merge new explanation details
        existing_data["explanation"] = explanation_data
        
        # Save to database
        saved_record = firebase.save_analysis(analysis_id, existing_data)
        return saved_record

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate code explanation: {str(e)}"
        )
