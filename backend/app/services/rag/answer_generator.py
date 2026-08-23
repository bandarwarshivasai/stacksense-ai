import os

from dotenv import load_dotenv
from google import genai

from app.services.rag.context_builder import RAGContext


load_dotenv()


class GroundedAnswerGenerator:
    """
    Generates repository answers using only the evidence
    retrieved by the StackSense RAG pipeline.

    RAG retrieval and LLM generation are intentionally
    separated.
    """

    MODEL_NAME = "gemini-2.5-flash"

    def __init__(self):
        api_key = os.getenv("GEMINI_API_KEY")

        if not api_key:
            raise RuntimeError(
                "GEMINI_API_KEY is not configured."
            )

        self.client = genai.Client(
            api_key=api_key
        )

    def build_prompt(
        self,
        context: RAGContext,
    ) -> str:
        evidence_context = context.to_prompt()

        return f"""
You are StackSense AI, an expert software architect
and repository code analysis assistant.

You are answering a question about the repository:

{context.repository}

IMPORTANT GROUNDING RULES:

1. Use the repository evidence provided below as the
   authoritative source for repository-specific facts.

2. Do not invent files, functions, classes, technologies,
   implementations, line numbers, or architecture details.

3. If the retrieved evidence does not contain enough
   information to answer the question, explicitly say that
   the available repository evidence is insufficient.

4. You may use your general software engineering knowledge
   to explain concepts, but clearly distinguish general
   explanation from facts directly observed in the repository.

5. When referring to repository code, mention the relevant
   file path and line range whenever possible.

6. Never claim that code exists in a file unless the retrieved
   evidence supports that claim.

7. Prefer precise technical answers over generic explanations.

USER QUESTION:
{context.question}

RETRIEVED REPOSITORY EVIDENCE:
============================================================

{evidence_context}

============================================================

ANSWER FORMAT:

1. Direct Answer
Give the answer to the user's question first.

2. Repository Evidence
Explain which retrieved files and line ranges support
the answer.

3. Technical Explanation
Explain how the implementation works. General software
engineering knowledge may be used here, but do not present
general knowledge as repository-specific evidence.

4. Improvement Suggestions
Only provide suggestions when they are relevant to the
question. Clearly label them as recommendations rather
than existing repository behavior.

5. Confidence
Briefly state whether the answer is:
- Strongly supported by repository evidence
- Partially supported by repository evidence
- Not sufficiently supported by repository evidence
""".strip()

    def generate(
        self,
        context: RAGContext,
    ) -> str:

        if not context.has_evidence:
            return (
                "I could not find sufficient repository evidence "
                "to answer this question reliably."
            )

        prompt = self.build_prompt(context)

        response = self.client.models.generate_content(
            model=self.MODEL_NAME,
            contents=prompt,
        )

        if not response.text:
            raise RuntimeError(
                "Gemini returned an empty response."
            )

        return response.text.strip()