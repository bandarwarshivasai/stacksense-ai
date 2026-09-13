import { supabase } from "@/lib/supabase";

const API_BASE = import.meta.env.VITE_API_URL;

async function getAuthHeaders(): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("You must be signed in to continue.");
  }

  return {
    Authorization: `Bearer ${session.access_token}`,
  };
}

export async function analyzeRepository(repoUrl: string) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(`${API_BASE}/analyze/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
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
  const authHeaders = await getAuthHeaders();

  const response = await fetch(`${API_BASE}/dashboard/`, {
    headers: {
      ...authHeaders,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to load dashboard data");
  }

  return await response.json();
}

export async function getAnalysisById(repoId: string) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(`${API_BASE}/dashboard/${repoId}`, {
    headers: {
      ...authHeaders,
    },
  });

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

export async function generateDocumentation(
  analysisId: string
) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/documentation/${analysisId}`,
    {
      headers: {
        ...authHeaders,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to generate documentation");
  }

  return response.json();
}

export async function askRepositoryAI(
  repoPath: string,
  repoUrl: string,
  question: string
)
{
  const authHeaders = await getAuthHeaders();

  const repositoryKey =
    repoPath.split(/[\\/]/).filter(Boolean).pop() ||
    "repository";

  const response = await fetch(`${API_BASE}/chat/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders,
    },
    body: JSON.stringify({
  repo_path: repoPath,
  repo_url: repoUrl,
  repository_key: repositoryKey,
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

export async function getConversations() {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/conversations/`,
    {
      headers: {
        ...authHeaders,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to load conversations");
  }

  return await response.json();
}

export async function pinConversation(
  conversationId: string,
  pinned: boolean
) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/conversations/${conversationId}/pin`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({
        pinned,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update conversation");
  }

  return await response.json();
}

export async function getConversation(
  conversationId: string
) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/conversations/${conversationId}`,
    {
      headers: {
        ...authHeaders,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to load conversation");
  }

  return await response.json();
}

export async function addConversationMessage(
  conversationId: string,
  role: "user" | "assistant",
  content: string
) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/conversations/${conversationId}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({
        role,
        content,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      "Failed to save conversation message"
    );
  }

  return await response.json();
}

export async function createConversation(
  repoPath: string,
  repositoryKey: string,
  title: string = "New chat"
) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/conversations/`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({
        repo_path: repoPath,
        repository_key: repositoryKey,
        title,
      }),
    }
  );

  if (!response.ok) {
    throw new Error("Failed to create conversation");
  }

  return await response.json();
}

export async function updateConversationTitle(
  conversationId: string,
  title: string
) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/conversations/${conversationId}/title`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
      },
      body: JSON.stringify({
        title,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      "Failed to update conversation title"
    );
  }

  return await response.json();
}

export async function deleteConversation(
  conversationId: string
) {
  const authHeaders = await getAuthHeaders();

  const response = await fetch(
    `${API_BASE}/conversations/${conversationId}`,
    {
      method: "DELETE",
      headers: {
        ...authHeaders,
      },
    }
  );

  if (!response.ok) {
    throw new Error("Failed to delete conversation");
  }

  return await response.json();
}