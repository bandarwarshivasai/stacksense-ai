const API_BASE = "http://127.0.0.1:8000";

export async function analyzeRepository(repoUrl: string) {
  const response = await fetch(`${API_BASE}/analyze/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repo_url: repoUrl,
    }),
  });

  if (!response.ok) {
    throw new Error("Repository analysis failed");
  }

  return await response.json();
}
export async function getDashboardData() {
  const response = await fetch(`${API_BASE}/dashboard/`);

  if (!response.ok) {
    throw new Error("Failed to load dashboard data");
  }

  return await response.json();
}
export async function getAnalysisById(repoId: string) {
  const response = await fetch(`${API_BASE}/dashboard/${repoId}`);

  if (!response.ok) {
    if (response.status === 404) {
      return null;
    }

    throw new Error("Failed to load repository analysis");
  }

  const data = await response.json();

  console.log("Repository analysis response:", data);

  const fullAnalysis = data?.analysis?.full_analysis;

  console.log("Selected full analysis:", fullAnalysis);

  return fullAnalysis ?? null;
}
export async function generateDocumentation(analysisId: string) {
  const response = await fetch(
    `http://127.0.0.1:8000/documentation/${analysisId}`
  );

  if (!response.ok) {
    throw new Error("Failed to generate documentation");
  }

  return response.json();
}
export async function askRepositoryAI(
  repoPath: string,
  question: string
) {
  const response = await fetch(`${API_BASE}/chat/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      repo_path: repoPath,
      question,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      errorText || "Failed to get AI response"
    );
  }

  return await response.json();
}