# AI Code Explainer Pro - CodeLens

**AI Code Explainer Pro** is a full-stack, portfolio-worthy web application that leverages the power of Google Gemini and Firebase to provide developer-friendly, multi-faceted code diagnostics. Users can paste code snippets or upload files to receive line-by-line explanations, static bug audits, refactoring suggestions, algorithmic complexity estimations, and downloadable PDF reports.

---

## 1. System Architecture

```mermaid
graph TD
    subgraph Frontend [React Single Page Application]
        A[Vite/React UI] --> B[Firebase Auth SDK]
        A --> C[Axios Client Interceptors]
    end
    
    subgraph Backend [FastAPI Service Layer]
        C -- Bearer ID Token --> D[FastAPI Routers]
        D --> E[Firebase ID Token Middleware]
        D --> F[Gemini Service Core]
        D --> G[Firebase DB / Storage Client]
        D --> H[ReportLab PDF Engine]
    end
    
    subgraph Database [Firebase Cloud Services]
        G --> I[Cloud Firestore Collections]
        G --> J[Cloud Storage Buckets]
    end
    
    subgraph External [AI Models]
        F -- Generates Prompts --> K[Google Gemini 1.5 Pro / Flash]
    end
```

---

## 2. Database & Firestore Schema

### Analyses Collection (`analyses`)
Each analysis document represents a single run of code evaluation.
```json
{
  "id": "uuid-string-identifier",
  "userId": "firebase-auth-uid-string",
  "language": "python | javascript | java | cpp | c | kotlin",
  "originalCode": "string containing original source code",
  "fileName": "script.py | Pasted Code",
  "fileUrl": "https://storage.googleapis.com/... (if uploaded)",
  "timestamp": 1782347289,
  "explanation": {
    "summary": "High-level summary text...",
    "lineByLine": [
      {
        "lines": "1-3",
        "explanation": "Explanation content..."
      }
    ],
    "concepts": ["Recursion", "Variable initialization"]
  },
  "bugs": [
    {
      "issue": "Detailed bug description...",
      "severity": "High | Medium | Low",
      "line": 15,
      "remediation": "Remediation description..."
    }
  ],
  "optimizations": [
    {
      "description": "Refactoring description...",
      "original": "original snippet",
      "improved": "improved snippet",
      "impact": "High | Medium | Low"
    }
  ],
  "complexity": {
    "time": "O(N)",
    "space": "O(1)",
    "reasoning": "Big-O calculation reasoning..."
  },
  "documentation": "string containing fully commented source code version"
}
```

---

## 3. API Specifications

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | API health check and active configuration info | No |
| `POST` | `/api/analyze` | Generates summary explanation, line-by-line, and concepts | Yes |
| `POST` | `/api/bugs` | Identifies runtime, logic, and security bugs with severity levels | Yes |
| `POST` | `/api/optimize` | Provides code refactoring and memory improvements | Yes |
| `POST` | `/api/complexity` | Estimates Big-O runtime and space complexity | Yes |
| `POST` | `/api/documentation` | Generates language-specific docstrings and inline comments | Yes |
| `POST` | `/api/upload` | Uploads code file to storage and initiates core explanation | Yes |
| `GET` | `/api/history` | Retrieves all past analyses for the signed-in user | Yes |
| `GET` | `/api/analysis/{id}` | Retrieves details of a specific analysis record | Yes |
| `DELETE` | `/api/analysis/{id}` | Deletes analysis records and storage back-ups | Yes |
| `GET` | `/api/analysis/{id}/pdf` | Downloads ReportLab compiled PDF report sheet | Yes |

---

## 4. Environment Setup & Configuration

### Backend Setup (`backend/.env`)
Create a `.env` file in the `/backend` folder:
```ini
PORT=8000
GEMINI_API_KEY=AIzaSy...
FIREBASE_CREDENTIALS=C:/keys/firebase-service-account.json
FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
MOCK_MODE=false
```

### Frontend Setup (`frontend/.env.local`)
Create a `.env.local` file in the `/frontend` folder:
```ini
VITE_API_URL=http://localhost:8000
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=000000000000
VITE_FIREBASE_APP_ID=1:0000:web:0000
VITE_MOCK_MODE=false
```

---

## 5. Local Development Guide

Verify you have **Python 3.9+** and **Node.js 18+** installed.

### Step 1: Run the Backend API
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # On Windows (PowerShell):
   .\venv\Scripts\activate
   # On macOS/Linux:
   source venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Launch the FastAPI Uvicorn dev server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The backend will be running at `http://localhost:8000`. You can view interactive Swagger docs at `http://localhost:8000/docs`.*

### Step 2: Run the React Web App
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm dependencies:
   ```bash
   npm install
   ```
3. Boot the Vite development server:
   ```bash
   npm run dev
   ```
   *Open `http://localhost:3000` in your web browser.*

---

## 6. Deployment Guide

### Backend: Deploying to Render
1. Create a Web Service on Render.
2. Select **Python** as the runtime.
3. Set the Build Command:
   ```bash
   pip install -r backend/requirements.txt
   ```
4. Set the Start Command:
   ```bash
   python -m uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT
   ```
5. Set environment variables under the "Environment" tab matching your local `.env`.

### Frontend: Deploying to Vercel
1. Install Vercel CLI or import your repository to Vercel dashboard.
2. Set Framework Preset to **Vite**.
3. Set output directory to **dist**.
4. Set Vercel environment variables under Project Settings matching your local `.env.local` (ensuring `VITE_API_URL` points to your active Render backend host).
5. Deploy.
