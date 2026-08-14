import os
import google.generativeai as genai

from app.services.pipeline.analysis_pipeline import AnalysisPipeline
from app.services.analysis_cache import get_analysis

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

model = genai.GenerativeModel("gemini-2.5-flash")


def build_repository_prompt(result, question):
    return f"""
You are StackSense AI, an expert software architect and code reviewer.

Answer ONLY using the repository analysis below.
If the answer cannot be determined from the analysis, clearly say so.

=========================
Repository Analysis
=========================

Tech Stack:
{result["tech_stack"]}

Architecture:
{result["architecture"]}

Repository Features:
{result["repository_features"]}

Folders:
{result["folders"]}

Docker:
{result["docker"]}

CI/CD:
{result["cicd"]}

License:
{result["license"]}

Security:
{result["security"]}

Quality:
{result["quality"]}

AI Summary:
{result["ai_summary"]}

Recommendations:
{result["recommendations"]}

Evidence:
{result["evidence"]}

=========================
User Question
=========================

{question}

Provide:
1. A direct answer.
2. Technical explanation.
3. Improvement suggestions if relevant.
"""


def ask_repository(repo_path: str, question: str):
    
    
        print("Looking for cache with key:", repo_path)
        # Try to get cached analysis
        analysis = get_analysis(repo_path)

        # If not available, analyze once and use it
        if analysis is None:
            print("Running fresh repository analysis...")
            analysis = AnalysisPipeline(repo_path).run()
        else:
            print("Using cached repository analysis.")

        prompt = build_repository_prompt(
            analysis,
            question
        )

        response = model.generate_content(prompt)

        return response.text