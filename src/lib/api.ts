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

  return response.json();
}

export async function askRepository(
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
    throw new Error("Chat request failed");
  }

  return response.json();
}