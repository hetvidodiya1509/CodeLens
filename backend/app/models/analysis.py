from pydantic import BaseModel
from typing import List, Optional

class AnalysisRequest(BaseModel):
    code: str
    language: str
    analysisId: Optional[str] = None

class LineExplanation(BaseModel):
    lines: str
    explanation: str

class CodeExplanationResponse(BaseModel):
    summary: str
    lineByLine: List[LineExplanation]
    concepts: List[str]

class BugItem(BaseModel):
    issue: str
    severity: str
    line: Optional[int] = None
    remediation: str

class OptimizationItem(BaseModel):
    description: str
    original: str
    improved: str
    impact: str

class ComplexityResponse(BaseModel):
    time: str
    space: str
    reasoning: str

class DocumentationResponse(BaseModel):
    documentedCode: str
