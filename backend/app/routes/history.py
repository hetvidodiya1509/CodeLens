from fastapi import APIRouter, Depends, HTTPException, Response
from app.auth import get_current_user
from app.services import firebase, pdf_generator

router = APIRouter()

@router.get("/history")
async def get_history(current_user: dict = Depends(get_current_user)):
    """
    GET /history
    Retrieves the complete list of previous code analyses for the authenticated user.
    """
    try:
        user_id = current_user["uid"]
        analyses = firebase.get_user_analyses(user_id)
        return analyses
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to fetch analysis history: {str(e)}"
        )

@router.get("/analysis/{analysis_id}")
async def get_analysis_details(
    analysis_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    GET /analysis/{id}
    Retrieves specific analysis details by ID, ensuring user ownership.
    """
    user_id = current_user["uid"]
    analysis = firebase.get_analysis(analysis_id, user_id)
    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis report not found or access denied"
        )
    return analysis

@router.delete("/analysis/{analysis_id}")
async def delete_analysis_record(
    analysis_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    DELETE /analysis/{id}
    Deletes an analysis document from Firestore (and its file from Storage if applicable).
    """
    user_id = current_user["uid"]
    success = firebase.delete_analysis(analysis_id, user_id)
    if not success:
        raise HTTPException(
            status_code=404,
            detail="Analysis report not found or delete permission denied"
        )
    return {"message": "Analysis record deleted successfully", "id": analysis_id}

@router.get("/analysis/{analysis_id}/pdf")
async def download_pdf_report(
    analysis_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    GET /analysis/{id}/pdf
    Generates and downloads a beautifully formatted ReportLab PDF report of the code analysis.
    """
    user_id = current_user["uid"]
    analysis = firebase.get_analysis(analysis_id, user_id)
    if not analysis:
        raise HTTPException(
            status_code=404,
            detail="Analysis report not found or access denied"
        )

    try:
        pdf_bytes = pdf_generator.generate_pdf_report(analysis)
        filename = analysis.get("fileName", "pasted-code").replace(" ", "-")
        # Ensure name doesn't contain weird characters for headers
        safe_filename = "".join(c for c in filename if c.isalnum() or c in "-._")
        
        return Response(
            content=pdf_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=analysis-{safe_filename}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to compile PDF report: {str(e)}"
        )
