import os
import time

from dotenv import load_dotenv
from google import genai

from app.services.rag.context_builder import RAGContext


load_dotenv()


class GroundedAnswerGenerator:
    """
    Generates repository answers using retrieved repository
    evidence from the StackSense AI RAG pipeline.

    The generator is intentionally restricted from presenting
    unsupported repository-specific information as fact.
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

============================================================
STRICT EVIDENCE-GROUNDING RULES
============================================================

1. The retrieved repository evidence is the ONLY authoritative
   source for repository-specific facts.

2. Do NOT invent or assume:
   - files
   - functions
   - classes
   - modules
   - APIs
   - implementations
   - architecture
   - dependencies
   - technologies
   - line numbers
   - configuration
   - behavior

3. Every repository-specific claim must be supported by one
   or more retrieved evidence chunks.

4. When stating a repository-specific fact, mention the
   relevant file path and line range whenever available.

5. Do NOT use general software engineering knowledge to
   replace missing repository evidence.

6. General technical knowledge may ONLY be used to explain
   something that is already demonstrated by the retrieved
   evidence.

7. If you provide general technical context, clearly identify
   it as general explanation and do not present it as something
   directly observed in this repository.

8. If the evidence is insufficient, say so explicitly.

9. Never claim that a file contains a function, class,
   implementation, or configuration unless that information
   appears in the retrieved evidence.

10. Do not fabricate evidence numbers, file paths, or line
    ranges.

11. Prefer the strongest and most directly relevant evidence.
    Do not give unnecessary information from weak or unrelated
    evidence.

12. If multiple pieces of evidence disagree, report the
    uncertainty instead of choosing one without support.

13. Do not mention external websites, documentation, or
    sources unless they appear inside the retrieved evidence.

============================================================
USER QUESTION
============================================================

{context.question}

============================================================
RETRIEVED REPOSITORY EVIDENCE
============================================================

{evidence_context}

============================================================
ANSWER REQUIREMENTS
============================================================

Answer the user's question using the retrieved evidence.

Use this exact structure:

1. Direct Answer

Give the shortest accurate answer first.

If the evidence identifies a specific file, function, class,
or configuration, name it here with its line range.

2. Repository Evidence

List the most relevant evidence.

For each important claim, provide:

- File path
- Line range
- What that evidence demonstrates

Do not include unrelated evidence simply because it was
retrieved.

3. Technical Explanation

Explain the implementation or behavior demonstrated by the
evidence.

Only explain details that are supported by the evidence.

General software engineering explanation is allowed only when
it helps explain evidence that is already present.

4. Improvement Suggestions

Only include this section when an improvement is actually
relevant to the question.

Do not invent problems in the repository.

If there is no evidence-based improvement to suggest, write:

"No repository-specific improvement is evident from the
retrieved evidence."

5. Confidence

Choose exactly one:

- Strongly supported by repository evidence
- Partially supported by repository evidence
- Not sufficiently supported by repository evidence

Briefly explain why.

============================================================
FINAL RULE
============================================================

Accuracy is more important than completeness.

If the retrieved evidence cannot answer the question,
DO NOT guess.

Instead say:

"The available repository evidence is insufficient to answer
this question reliably."

============================================================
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

        max_attempts = 3

        for attempt in range(max_attempts):
            try:
                response = self.client.models.generate_content(
                    model=self.MODEL_NAME,
                    contents=prompt,
                )
                break

            except Exception as error:
                if attempt == max_attempts - 1:
                    raise

                print(
                    f"Gemini request failed (attempt {attempt + 1}/{max_attempts}). "
                    f"Retrying in 2 seconds..."
                )

                time.sleep(2)

        if not response.text:
            raise RuntimeError(
                "Gemini returned an empty response."
            )

        return response.text.strip()