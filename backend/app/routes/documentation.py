import uuid
import time
from fastapi import APIRouter, Depends, HTTPException
from app.models.analysis import AnalysisRequest
from app.auth import get_current_user
from app.services import gemini, firebase

router = APIRouter()

@router.post("/documentation")
async def generate_doc(request: AnalysisRequest, current_user: dict = Depends(get_current_user)):
    """
    POST /documentation
    Generates inline docstrings, comments, and standard documentations.
    Saves or updates the analysis record with documentation code.
    """
    try:
        # Generate documented code from Gemini
        documentation_code = gemini.generate_documentation(request.code, request.language)
        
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

        # Merge documentation code
        existing_data["documentation"] = documentation_code
        
        # Save to database
        saved_record = firebase.save_analysis(analysis_id, existing_data)
        return saved_record

    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate code documentation: {str(e)}"
        )
