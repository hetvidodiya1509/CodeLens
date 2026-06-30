EXPLANATION_PROMPT = """You are an expert software developer and instructor.
Analyze the following source code in the {language} language and explain its functionality.
You must return a JSON object matching this exact schema:
{{
  "summary": "A high-level explanation of what this code does, its purpose, and overall logic flow.",
  "lineByLine": [
    {{
      "lines": "Line range, e.g., '1-4' or '12'",
      "explanation": "Detailed description of what this block/line of code accomplishes and why."
    }}
  ],
  "concepts": [
    "Programming concepts used, e.g., 'Recursion', 'Binary Search', 'Closure', 'Memory leaks'"
  ]
}}
Do not include any Markdown wrappers, HTML tags, or trailing text. Return only the JSON object.
"""

BUG_DETECTION_PROMPT = """You are a senior security researcher and quality assurance engineer.
Examine the following source code written in {language} to identify logic bugs, potential runtime exceptions, type safety violations, security vulnerabilities (like OWASP vulnerabilities), and unhandled edge cases.
You must return a JSON array of objects matching this exact schema:
[
  {{
    "issue": "Description of the problem found.",
    "severity": "High" or "Medium" or "Low",
    "line": 15, // Integer representation of the line number, or null if it spans the whole file
    "remediation": "Clear, actionable explanation on how to resolve the bug."
  }}
]
If there are no bugs found, return an empty JSON array: [].
Do not include any Markdown wrappers or leading/trailing text. Return only the JSON array.
"""

OPTIMIZATION_PROMPT = """You are a staff performance engineer.
Analyze the following source code written in {language} and provide optimization suggestions. Focus on performance improvements, memory usage, algorithm selection, and code readability/clean code practices.
You must return a JSON array of objects matching this exact schema:
[
  {{
    "description": "Explanation of why this optimization is suggested and how it helps.",
    "original": "The original code snippet being optimized.",
    "improved": "The recommended optimized code snippet.",
    "impact": "High" or "Medium" or "Low"
  }}
]
If no optimizations are needed, return an empty JSON array: [].
Do not include any Markdown wrappers or leading/trailing text. Return only the JSON array.
"""

COMPLEXITY_PROMPT = """You are an expert computer scientist.
Evaluate the Big-O Time Complexity and Space Complexity of the following source code written in {language}.
You must return a JSON object matching this exact schema:
{{
  "time": "O(N) or O(N log N) etc.",
  "space": "O(1) or O(N) etc.",
  "reasoning": "Step-by-step breakdown of how the time and space complexity values were calculated."
}}
Do not include any Markdown wrappers or leading/trailing text. Return only the JSON object.
"""

DOCUMENTATION_PROMPT = """You are an expert technical writer and code documenter.
Read the following source code in {language} and generate a fully documented version.
Insert appropriate documentation blocks, function comments, docstrings, or method descriptions using standard conventions for the language (e.g. PEP 257 docstrings for Python, JSDoc for JavaScript, Javadoc for Java/C++).
Keep the original code intact, but decorate it with excellent, professional comments.
Do not output Markdown backticks formatting. Simply return the documented code directly as plain text.
"""
