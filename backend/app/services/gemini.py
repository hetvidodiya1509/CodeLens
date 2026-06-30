import json
import re
import google.generativeai as genai
from app.config import settings
from app.prompts import system_prompts

# Initialize Gemini SDK if not in mock mode
if not settings.MOCK_MODE and settings.GEMINI_API_KEY:
    genai.configure(api_key=settings.GEMINI_API_KEY)

def _clean_json_response(text: str) -> str:
    """Helper to clean markdown backticks from JSON responses if returned."""
    cleaned = text.strip()
    if cleaned.startswith("```json"):
        cleaned = cleaned[7:]
    elif cleaned.startswith("```"):
        cleaned = cleaned[3:]
    if cleaned.endswith("```"):
        cleaned = cleaned[:-3]
    return cleaned.strip()

def _call_gemini(system_prompt: str, prompt_content: str, model_name: str = "gemini-1.5-pro") -> str:
    """Invokes Gemini model with given instructions and user content."""
    if settings.MOCK_MODE:
        raise RuntimeError("Gemini called in mock mode")

    try:
        model = genai.GenerativeModel(
            model_name=model_name,
            system_instruction=system_prompt
        )
        # Configure model to return JSON if system instructions ask for it
        generation_config = {}
        if "JSON" in system_prompt:
            generation_config["response_mime_type"] = "application/json"

        response = model.generate_content(
            prompt_content,
            generation_config=generation_config
        )
        return response.text
    except Exception as e:
        print(f"[ERROR] Gemini API execution failed: {str(e)}")
        raise e

def generate_explanation(code: str, language: str) -> dict:
    """Generates code explanation summary, concepts, and line-by-line analysis."""
    if settings.MOCK_MODE:
        # High quality mock response
        return {
            "summary": f"This code implements a core routine in {language} focusing on data processing and logical operations. It establishes helper structures, loops through elements to aggregate values, and manages error scenarios effectively.",
            "lineByLine": [
                {
                    "lines": "1-3",
                    "explanation": f"Initializes the main modules and variables, setting up the basic context needed for the execution of the {language} program."
                },
                {
                    "lines": "4-10",
                    "explanation": "Executes the main loops and iterative structures, traversing through inputs and executing logical transformations."
                },
                {
                    "lines": "11-15",
                    "explanation": "Validates outputs and implements safety guards, return statements, or logging mechanisms to complete the lifecycle."
                }
            ],
            "concepts": ["Iterative loops", "Variable Initialization", "Conditional Logic", "Defensive Programming"]
        }

    system_prompt = system_prompts.EXPLANATION_PROMPT.format(language=language)
    response_text = _call_gemini(system_prompt, code)
    cleaned = _clean_json_response(response_text)
    return json.loads(cleaned)

def generate_bugs(code: str, language: str) -> list:
    """Identifies bug severity, issue, and remediation steps."""
    if settings.MOCK_MODE:
        return [
            {
                "issue": "Potential boundary condition error or index out of range.",
                "severity": "Medium",
                "line": 8,
                "remediation": "Validate input collections are not empty before fetching indexes, or use safe boundary guards."
            },
            {
                "issue": "Missing error handling blocks for dynamic external assets.",
                "severity": "Low",
                "line": 12,
                "remediation": "Wrap operations in standard try-catch/except exception handlers to log unexpected system states."
            }
        ]

    system_prompt = system_prompts.BUG_DETECTION_PROMPT.format(language=language)
    response_text = _call_gemini(system_prompt, code)
    cleaned = _clean_json_response(response_text)
    return json.loads(cleaned)

def generate_optimization(code: str, language: str) -> list:
    """Returns list of performance and style refactoring code snippets."""
    if settings.MOCK_MODE:
        return [
            {
                "description": "Cache repeated object/variable access to save execution overhead inside intense loops.",
                "original": "for item in items:\n    process(config.helper.factor * item)",
                "improved": "factor = config.helper.factor\nfor item in items:\n    process(factor * item)",
                "impact": "Low"
            },
            {
                "description": "Replace sequential queries with optimized vectorized calls or array lookups.",
                "original": "result = []\nfor x in data:\n    if x > 0:\n        result.append(x * 2)",
                "improved": "result = [x * 2 for x in data if x > 0]" if language.lower() == "python" else "const result = data.filter(x => x > 0).map(x => x * 2);",
                "impact": "Medium"
            }
        ]

    system_prompt = system_prompts.OPTIMIZATION_PROMPT.format(language=language)
    response_text = _call_gemini(system_prompt, code)
    cleaned = _clean_json_response(response_text)
    return json.loads(cleaned)

def generate_complexity(code: str, language: str) -> dict:
    """Computes time and space complexity models."""
    if settings.MOCK_MODE:
        return {
            "time": "O(N)",
            "space": "O(1)",
            "reasoning": f"The algorithm performs a single, sequential pass over the inputs of size N. Since it only retains a constant number of control variables regardless of N, space complexity is O(1)."
        }

    system_prompt = system_prompts.COMPLEXITY_PROMPT.format(language=language)
    response_text = _call_gemini(system_prompt, code)
    cleaned = _clean_json_response(response_text)
    return json.loads(cleaned)

def generate_documentation(code: str, language: str) -> str:
    """Generates standard documentation and comments added to code."""
    if settings.MOCK_MODE:
        # Return a simple mock documentation wrapper
        return f"""/**
 * AI Generated Documentation for {language} source
 *
 * Implements code flow with defensive routing.
 * @param data Input collections
 * @returns processed outputs
 */
{code}"""

    system_prompt = system_prompts.DOCUMENTATION_PROMPT.format(language=language)
    response_text = _call_gemini(system_prompt, code)
    return response_text
