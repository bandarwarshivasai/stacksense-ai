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