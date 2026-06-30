import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.routes import analyze, bugs, optimize, complexity, documentation, upload, history

app = FastAPI(
    title="AI Code Explainer Pro API",
    description="FastAPI Backend for Gemini-powered code explanations and complexity metrics.",
    version="1.0.0"
)

# CORS configuration
# Allows cross-origin requests from frontend servers (such as local port 3000 and Vercel hosting)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust to specific domains in a production configuration
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Route Endpoints
app.include_router(analyze.router, prefix="/api")
app.include_router(bugs.router, prefix="/api")
app.include_router(optimize.router, prefix="/api")
app.include_router(complexity.router, prefix="/api")
app.include_router(documentation.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(history.router, prefix="/api")

@app.get("/")
async def root_health_check():
    """Returns application status metrics."""
    return {
        "status": "online",
        "application": "AI Code Explainer Pro Backend API",
        "mock_mode": settings.MOCK_MODE,
        "gemini_configured": bool(settings.GEMINI_API_KEY)
    }

if __name__ == "__main__":
    # Start the server (for execution direct run, though standard uvicorn is preferred)
    uvicorn.run("app.main:app", host="0.0.0.0", port=settings.PORT, reload=True)
