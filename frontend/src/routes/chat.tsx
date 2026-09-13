import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send,
  Sparkles,
  Copy,
  RefreshCw,
  Plus,
  Search,
  Pin,
  MessageSquare,
  User as UserIcon,
  Check,
  PanelLeftClose,
  PanelLeftOpen,
  FileCode2,
  FileText,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/stacksense/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Panel, Chip, EmptyState } from "@/components/stacksense/ui-kit";
import { suggestedQuestions } from "@/lib/analysis-data";
import {
  askRepositoryAI,
  getDashboardData,
  getConversations,
  getConversation,
  addConversationMessage,
  createConversation,
  updateConversationTitle,
  pinConversation,
  deleteConversation,
} from "@/api/repository";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [
    { title: "AI Repository Chat — StackSense AI" },
    { name: "description", content: "Ask questions about any analyzed repository and get grounded answers with code references." },
    { property: "og:title", content: "AI Repository Chat — StackSense AI" },
    { property: "og:description", content: "Chat with your codebase — architecture, auth, tests and more." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ]}),
  component: Chat,
});

type Msg = {
  id: string;
  role: "user" | "assistant";
  content: string;
  evidence?: {
    relative_path: string;
    start_line: number;
    end_line: number;
    language: string;
    chunk_type: string;
    final_score: number;
    semantic_similarity: number;
    keyword_score: number;
    type_score: number;
    intent_score: number;
  }[];
};
type Conversation = {
  id: string;
  repository_key: string;
  repo_path: string;
  title: string;
  pinned: boolean;
  created_at: string;
  updated_at: string;
};


function Chat() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [repo, setRepo] = useState("");
  const [realRepos, setRealRepos] = useState<any[]>([]);
  const [realConversations, setRealConversations] = useState<Conversation[]>([]);
  const [query, setQuery] = useState("");
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    async function loadRepositories() {
      try {
        const data = await getDashboardData();
        const repositories = Array.isArray(data?.analyses)
          ? data.analyses
          : [];

        setRealRepos(repositories);

        if (repositories.length > 0) {
          const firstRepo = repositories[0];

          setRepo(firstRepo.path);

          setMessages([
            {
              id: crypto.randomUUID(),
              role: "assistant",
              content: `I've indexed **${firstRepo.repository}** — ${firstRepo.total_files ?? 0} files across ${firstRepo.total_folders ?? 0} folders.\n\nAsk me about the architecture, security posture, testing strategy or repository quality.`,
            },
          ]);
        }
      } catch (error) {
        console.error("Failed to load repositories:", error);
        toast.error("Failed to load analyzed repositories");
      }
    }

    loadRepositories();
  }, []);

  useEffect(() => {
    async function loadConversations() {
      try {
        const data = await getConversations();

        const items = Array.isArray(data?.conversations)
          ? data.conversations
          : [];

        setRealConversations(items);

        
      } catch (error) {
        console.error("Failed to load conversations:", error);
        toast.error("Failed to load conversations");
      }
    }

    loadConversations();
  }, []);

  useEffect(() => {
    if (!activeId) return;

    const conversationId = activeId;

    async function loadConversation() {
      try {
        const data = await getConversation(conversationId);

        const conversation = data?.conversation;

        if (!conversation) return;

        const loadedMessages: Msg[] = (conversation.messages ?? [])
          .filter(
            (message: any) =>
              message.role === "user" ||
              message.role === "assistant"
          )
          .map((message: any) => ({
            id: message.id,
            role: message.role,
            content: message.content,
          }));

        setMessages(loadedMessages);

        setRepo(conversation.repo_path);
      } catch (error) {
        console.error("Failed to load conversation:", error);
        toast.error("Failed to load conversation");
      }
    }

    loadConversation();
  }, [activeId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return realConversations.filter(
      (c) =>
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.repository_key.toLowerCase().includes(q)
    );
  }, [realConversations, query]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const send = async (text: string) => {
      const value = text.trim();

      if (!value || sending) return;

      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: "user",
          content: value,
        },
      ]);

      if (activeId) {
        await addConversationMessage(
          activeId,
          "user",
          value
        );
      }

      if (activeId) {
        const currentConversation = realConversations.find(
          (conversation) => conversation.id === activeId
        );

        if (
          currentConversation &&
          currentConversation.title === "New chat"
        ) {
          const newTitle = value.slice(0, 60);

          await updateConversationTitle(
            activeId,
            newTitle
          );

          setRealConversations((conversations) =>
            conversations.map((conversation) =>
              conversation.id === activeId
                ? {
                    ...conversation,
                    title: newTitle,
                  }
                : conversation
            )
          );
        }
      }

      setInput("");
      setSending(true);

      try {
        const selectedRepo = realRepos.find(
            (r) => r.path === repo
          );

          if (!selectedRepo) {
            throw new Error(
              "Selected repository could not be found."
            );
          }

          const result = await askRepositoryAI(
          repo,
          selectedRepo.url,
          value
        );

        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              result?.answer ||
              "I couldn't generate an answer for this question.",
            evidence: result?.evidence ?? [],
          },
        ]);

        if (activeId) {
        await addConversationMessage(
          activeId,
          "assistant",
          result?.answer ||
            "I couldn't generate an answer for this question."
        );
      }
      } catch (error) {
        console.error("AI chat error:", error);

        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              "Sorry, I couldn't connect to the repository AI service. Please make sure the backend is running and try again.",
          },
        ]);

        toast.error("Failed to get AI response");
      } finally {
        setSending(false);
      }
    };
      const regenerate = async (
    messageId: string,
    question: string,
  ) => {
    if (sending) return;

    const value = question.trim();

    if (!value) {
      toast.error("Cannot regenerate without a question.");
      return;
    }

    setSending(true);

    try {
      const selectedRepo = realRepos.find(
        (r) => r.path === repo,
      );

      if (!selectedRepo) {
        throw new Error(
          "Selected repository could not be found.",
        );
      }

      const result = await askRepositoryAI(
      repo,
      selectedRepo.url,
      value,
    );

      setMessages((messages) =>
        messages.map((message) =>
          message.id === messageId
            ? {
                ...message,
                content:
                  result?.answer ||
                  "I couldn't generate an answer for this question.",
                evidence:
                  result?.evidence ?? [],
              }
            : message,
        ),
      );

      if (activeId) {
        await addConversationMessage(
          activeId,
          "assistant",
          result?.answer ||
            "I couldn't generate an answer for this question.",
        );
      }

      toast.success("Answer regenerated");
    } catch (error) {
      console.error(
        "Regenerate error:",
        error,
      );

      toast.error(
        "Failed to regenerate answer",
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <AppShell>
      <div className="flex gap-4 min-w-0 h-[calc(100vh-9rem)]">
        {/* Conversation rail */}
        <AnimatePresence initial={false}>
          {sidebarOpen && (
            <motion.aside
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 280, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="hidden xl:flex shrink-0 overflow-hidden"
            >
              <Panel className="w-70 p-3 flex flex-col h-full">
                <Button
                  className="w-full gradient-primary text-primary-foreground border-0 mb-3"
                  onClick={async () => {
                    try {
                      const repositoryKey =
                        repo.split(/[\\/]/).filter(Boolean).pop() || "repository";

                      const result = await createConversation(
                        repo,
                        repositoryKey,
                        "New chat"
                      );

                      const conversation = result.conversation;

                      setActiveId(conversation.id);

                      setMessages([
                        {
                          id: crypto.randomUUID(),
                          role: "assistant",
                          content: `New session on **${repo}**. What would you like to know?`,
                        },
                      ]);

                      const conversationsResult = await getConversations();

                      setRealConversations(
                        conversationsResult.conversations ?? []
                      );

                      toast.success("Started a new conversation");
                    } catch (error) {
                      console.error("Failed to create conversation:", error);
                      toast.error("Failed to start a new conversation");
                    }
                  }}
                >
                  <Plus className="w-4 h-4 mr-1.5" /> New chat
                </Button>
                <div className="relative mb-3">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search conversations…"
                    aria-label="Search conversations"
                    className="h-9 pl-9 bg-white/5"
                  />
                </div>

                <div className="flex-1 overflow-y-auto space-y-4 pr-1">
                  {filtered.some((c) => c.pinned) && (
                    <ConversationGroup
                      label="Pinned"
                      items={filtered.filter((c) => c.pinned)}
                      activeId={activeId}
                      onSelect={(id) => {
                      console.log("Selected conversation:", id);
                      setActiveId(id);
                    }}
                    onPin={async (id, pinned) => {
                    try {
                      await pinConversation(id, pinned);

                      const data = await getConversations();

                      setRealConversations(
                        data.conversations ?? []
                      );
                    } catch (error) {
                      console.error("Failed to update pin:", error);
                      toast.error("Failed to update pin");
                    }
                  }}
                  onDelete={async (id) => {
                      try {
                        await deleteConversation(id);

                        if (activeId === id) {
                          setActiveId(null);
                          setMessages([]);
                        }

                        const data = await getConversations();

                        setRealConversations(
                          data.conversations ?? []
                        );

                        toast.success("Conversation deleted");
                      } catch (error) {
                        console.error("Failed to delete conversation:", error);
                        toast.error("Failed to delete conversation");
                      }
                    }}
                    />
                  )}
                  {filtered.some((c) => !c.pinned) && (
                    <ConversationGroup
                      label="Recent"
                      items={filtered.filter((c) => !c.pinned)}
                      activeId={activeId}
                      onSelect={(id) => {
                      console.log("Selected conversation:", id);
                      setActiveId(id);
                    }}
                    onPin={async (id, pinned) => {
                    try {
                      await pinConversation(id, pinned);

                      const data = await getConversations();

                      setRealConversations(
                        data.conversations ?? []
                      );
                    } catch (error) {
                      console.error("Failed to update pin:", error);
                      toast.error("Failed to update pin");
                    }
                  }}
                  onDelete={async (id) => {
                    try {
                      await deleteConversation(id);

                      if (activeId === id) {
                        setActiveId(null);
                        setMessages([]);
                      }

                      const data = await getConversations();

                      setRealConversations(
                        data.conversations ?? []
                      );

                      toast.success("Conversation deleted");
                    } catch (error) {
                      console.error("Failed to delete conversation:", error);
                      toast.error("Failed to delete conversation");
                    }
                  }}
                  />
                  )}
                  {filtered.length === 0 && (
                    <EmptyState icon={MessageSquare} title="No conversations" description="Nothing matches that search yet." />
                  )}
                </div>
              </Panel>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Main chat */}
        <Panel strong className="flex-1 min-w-0 flex flex-col h-full overflow-hidden">
          <header className="flex flex-wrap items-center gap-3 p-3 sm:p-4 border-b border-border/60">
            <button
              onClick={() => setSidebarOpen((s) => !s)}
              aria-label={sidebarOpen ? "Hide conversation list" : "Show conversation list"}
              className="hidden xl:flex w-9 h-9 rounded-lg glass items-center justify-center hover:border-primary/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
            >
              {sidebarOpen ? <PanelLeftClose className="w-4 h-4" /> : <PanelLeftOpen className="w-4 h-4" />}
            </button>
            <div className="min-w-0">
              <div className="text-xs text-muted-foreground">Repository context</div>
              <div className="text-sm font-medium truncate">{repo}</div>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Select
                  value={repo}
                  onValueChange={(value) => {
                    setRepo(value);

                    const selected = realRepos.find((r) => r.path === value);

                    if (selected) {
                      setMessages([
                        {
                          id: crypto.randomUUID(),
                          role: "assistant",
                          content: `I've indexed **${selected.repository}** — ${selected.total_files ?? 0} files across ${selected.total_folders ?? 0} folders.\n\nAsk me about the architecture, security posture, testing strategy or repository quality.`,
                        },
                      ]);
                    }
                  }}
                >
                  <SelectTrigger
                    className="h-9 w-42.5 sm:w-52.5"
                    aria-label="Select repository"
                  >
                    <SelectValue placeholder="Select repository" />
                  </SelectTrigger>

                  <SelectContent>
                    {realRepos.map((r) => (
                      <SelectItem key={r.id} value={r.path}>
                        {r.repository}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-3 sm:p-6 space-y-6">
            {messages.map((m, index) => (
              <Bubble
                key={m.id}
                msg={m}
                onRegenerate={regenerate}
                previousUserMessage={
                  messages
                    .slice(0, index)
                    .reverse()
                    .find((message) => message.role === "user")
                    ?.content
                }
              />
            ))}

            {sending && <Typing />}

            <div ref={endRef} />
          </div>

          {messages.length <= 1 && (
            <div className="px-3 sm:px-6 pb-3 flex flex-wrap gap-2">
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="text-xs glass rounded-full px-3 py-1.5 text-muted-foreground hover:text-foreground hover:border-primary/40 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          <form
            className="p-3 sm:p-4 border-t border-border/60"
            onSubmit={(e) => { e.preventDefault(); send(input); }}
          >
            <div className="glass rounded-2xl p-2 flex items-end gap-2">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }
                }}
                aria-label="Message the repository assistant"
                placeholder={`Ask anything about ${repo}…`}
                rows={1}
                className="min-h-11 max-h-40 resize-none border-0 bg-transparent focus-visible:ring-0 shadow-none text-sm"
              />
              <Button
                type="submit"
                size="icon"
                disabled={!input.trim() || sending}
                aria-label="Send message"
                className="gradient-primary text-primary-foreground border-0 shrink-0 min-h-11 min-w-11 rounded-xl disabled:opacity-40"
              >
                <Send className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground mt-2 px-1">
              Enter to send · Shift + Enter for a new line · Answers are grounded in the analyzed repository.
            </p>
          </form>
        </Panel>
      </div>
    </AppShell>
  );
}

function formatConversationDate(date: string) {
  return new Date(date).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
  });
}

function ConversationGroup({
  label,
  items,
  activeId,
  onSelect,
  onPin,
  onDelete,
}: {
  label: string;
  items: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onPin: (id: string, pinned: boolean) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground px-2 mb-2">
        {label}
      </div>

      <ul className="space-y-1">
        {items.map((c) => (
          <li key={c.id}>
            <div
              className={cn(
                "w-full rounded-xl px-3 py-2 transition flex items-center gap-2",
                activeId === c.id
                  ? "bg-primary/10 border border-primary/30"
                  : "hover:bg-white/10 border border-transparent",
              )}
            >
              {/* Conversation */}
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                className="min-w-0 flex-1 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  {c.pinned && (
                    <Pin className="w-3 h-3 text-accent shrink-0" />
                  )}

                  <span className="text-sm truncate">
                    {c.title}
                  </span>
                </div>

                <div className="text-[11px] text-muted-foreground truncate mt-0.5">
                  {c.repository_key} · {formatConversationDate(c.updated_at)}
                </div>
              </button>

              {/* Pin / Unpin */}
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onPin(c.id, !c.pinned);
                }}
                className="shrink-0 p-1.5 rounded-md text-muted-foreground hover:text-accent hover:bg-white/10 transition"
                aria-label={
                  c.pinned
                    ? "Unpin conversation"
                    : "Pin conversation"
                }
                title={
                  c.pinned
                    ? "Unpin conversation"
                    : "Pin conversation"
                }
              >
                <Pin
                  className={cn(
                    "w-3.5 h-3.5",
                    c.pinned && "fill-current text-accent",
                  )}
                />
              </button>

              {/* Delete */}
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(c.id);
                }}
                className="shrink-0 p-1.5 rounded-md text-muted-foreground hover:text-destructive hover:bg-white/10 transition"
                aria-label="Delete conversation"
                title="Delete conversation"
              >
                ×
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
function Typing() {
  return (
    <div className="flex gap-3">
      <Avatar role="assistant" />
      <div className="flex items-center gap-1.5 h-9">
        {[0, 1, 2].map((i) => (
          <motion.span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-muted-foreground"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.18 }}
          />
        ))}
        <span className="text-xs text-muted-foreground ml-2">Thinking…</span>
      </div>
    </div>
  );
}

function Avatar({ role }: { role: "user" | "assistant" }) {
  return (
    <div
      className={cn(
        "w-8 h-8 shrink-0 rounded-lg flex items-center justify-center",
        role === "assistant" ? "gradient-primary text-primary-foreground" : "bg-white/5 text-muted-foreground",
      )}
      aria-hidden
    >
      {role === "assistant" ? <Sparkles className="w-4 h-4" /> : <UserIcon className="w-4 h-4" />}
    </div>
  );
}

function EvidenceList({
  evidence,
}: {
  evidence: {
    relative_path: string;
    start_line: number;
    end_line: number;
    language: string;
    chunk_type: string;
    final_score: number;
    semantic_similarity: number;
    keyword_score: number;
    type_score: number;
    intent_score: number;
  }[];
}) {
  const [expanded, setExpanded] = useState(false);

  const visibleEvidence = expanded
    ? evidence
    : evidence.slice(0, 3);

  return (
    <div className="mt-4 rounded-xl border border-border/60 bg-muted/20 p-4">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-foreground">
            Repository Evidence
          </div>

          <div className="text-xs text-muted-foreground">
            {evidence.length} evidence chunks retrieved
          </div>
        </div>

        {evidence.length > 3 && (
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
          >
            {expanded ? "Show less" : "Show all"}

            {expanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        )}
      </div>

      <div className="space-y-2">
        {visibleEvidence.map((item, index) => {
          const score = Math.round(item.final_score * 100);

          return (
            <div
              key={`${item.relative_path}-${item.start_line}-${index}`}
              className="rounded-lg border border-border/60 bg-background/60 p-3"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-md bg-primary/10 p-2">
                  {item.chunk_type === "documentation" ? (
                    <FileText className="w-4 h-4 text-primary" />
                  ) : (
                    <FileCode2 className="w-4 h-4 text-primary" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="break-all text-sm font-medium text-foreground">
                    {item.relative_path}
                  </div>

                  <div className="mt-1 text-xs text-muted-foreground">
                    Lines {item.start_line}–{item.end_line}
                    {" · "}
                    {item.language}
                    {" · "}
                    {item.chunk_type}
                  </div>
                </div>

                <div className="shrink-0 rounded-full bg-primary/10 px-2 py-1 text-xs font-medium text-primary">
                  {score}%
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Bubble({
    msg,
    onRegenerate,
    previousUserMessage,
  }: {
    msg: Msg;
    onRegenerate: (
      messageId: string,
      question: string,
    ) => void;
    previousUserMessage?: string;
  }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(msg.content);
    setCopied(true);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopied(false), 1500);
  };

  if (msg.role === "user") {
    return (
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 justify-end">
        <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-primary text-primary-foreground px-4 py-2.5 text-sm wrap-break-word">
          {msg.content}
        </div>
        <Avatar role="user" />
      </motion.div>
    );
  }
  return (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    className="flex gap-3 group min-w-0"
  >
    <Avatar role="assistant" />

    <div className="min-w-0 flex-1">
      <MessageBody text={msg.content} />

      {msg.evidence && msg.evidence.length > 0 && (
        <EvidenceList evidence={msg.evidence} />
      )}

      <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
        <button
          onClick={copy}
          className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
          aria-label="Copy answer"
        >
          {copied ? (
            <Check className="w-3.5 h-3.5" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          Copy
        </button>

        <button
          onClick={() => {
            if (previousUserMessage) {
              onRegenerate(
                msg.id,
                previousUserMessage,
              );
            } else {
              toast.error(
                "Could not find the original question.",
              );
            }
          }}
          disabled={!previousUserMessage}
          className="text-xs text-muted-foreground hover:text-foreground disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
          aria-label="Regenerate answer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Regenerate
        </button>

        <Chip className="ml-auto hidden sm:inline-flex">
          grounded answer
        </Chip>
      </div>
    </div>
  </motion.div>
);
}
/** Lightweight Markdown renderer for grounded repository answers. */
function MessageBody({ text }: { text: string }) {
  const blocks = text.split(/```/);

  return (
    <div className="space-y-4 text-sm leading-relaxed min-w-0">
      {blocks.map((block, i) => {
        if (i % 2 === 1) {
          return <CodeBlock key={i} raw={block} />;
        }

        return (
          <MarkdownText key={i} text={block} />
        );
      })}
    </div>
  );
}

function MarkdownText({ text }: { text: string }) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];

  let listItems: string[] = [];
  let orderedItems: string[] = [];

  const flushLists = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul
          key={`ul-${elements.length}`}
          className="list-disc pl-5 space-y-1.5 text-muted-foreground"
        >
          {listItems.map((item, index) => (
            <li key={index}>
              <InlineMarkdown text={item} />
            </li>
          ))}
        </ul>
      );

      listItems = [];
    }

    if (orderedItems.length > 0) {
      elements.push(
        <ol
          key={`ol-${elements.length}`}
          className="list-decimal pl-5 space-y-2 text-muted-foreground"
        >
          {orderedItems.map((item, index) => (
            <li key={index}>
              <InlineMarkdown text={item} />
            </li>
          ))}
        </ol>
      );

      orderedItems = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmed = line.trim();

    if (!trimmed) {
      flushLists();
      return;
    }

    // Markdown heading: ## Heading
    const headingMatch = trimmed.match(/^#{1,6}\s+(.+)$/);

    if (headingMatch) {
      flushLists();

      elements.push(
        <h3
          key={`heading-${index}`}
          className="text-base font-semibold text-foreground mt-2"
        >
          <InlineMarkdown text={headingMatch[1]} />
        </h3>
      );

      return;
    }

    // Numbered list: 1. item
    const orderedMatch = trimmed.match(/^\d+\.\s+(.+)$/);

    if (orderedMatch) {
      listItems = [];
      orderedItems.push(orderedMatch[1]);
      return;
    }

    // Bullet list: * item / - item
    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);

    if (bulletMatch) {
      orderedItems = [];
      listItems.push(bulletMatch[1]);
      return;
    }

    flushLists();

    elements.push(
      <p
        key={`paragraph-${index}`}
        className="text-muted-foreground wrap-break-word"
      >
        <InlineMarkdown text={trimmed} />
      </p>
    );
  });

  flushLists();

  return <div className="space-y-3">{elements}</div>;
}

function InlineMarkdown({ text }: { text: string }) {
  const parts = text.split(
    /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g
  );

  return (
    <>
      {parts.map((part, index) => {
        // Bold
        if (
          part.startsWith("**") &&
          part.endsWith("**")
        ) {
          return (
            <strong
              key={index}
              className="text-foreground font-semibold"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }

        // Inline code
        if (
          part.startsWith("`") &&
          part.endsWith("`")
        ) {
          return (
            <code
              key={index}
              className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-accent"
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        // Italic
        if (
          part.startsWith("*") &&
          part.endsWith("*")
        ) {
          return (
            <em key={index}>
              {part.slice(1, -1)}
            </em>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </>
  );
}

const KEYWORD_PATTERN =
  /\b(export|async|function|const|let|return|if|new|await|import|from)\b/g;

function CodeBlock({ raw }: { raw: string }) {
  const lines = raw.replace(/^\n/, "").split("\n");

  const language =
    lines[0]?.trim() || "code";

  const codeLines = lines
    .slice(1)
    .join("\n")
    .replace(/\n$/, "");

  const copy = () => {
    navigator.clipboard.writeText(codeLines);
    toast.success("Code copied");
  };

  const highlightLine = (line: string) => {
    const parts = line.split(KEYWORD_PATTERN);

    return parts.map((part, index) => {
      if (
        KEYWORD_PATTERN.test(part)
      ) {
        KEYWORD_PATTERN.lastIndex = 0;

        return (
          <span
            key={index}
            className="text-primary"
          >
            {part}
          </span>
        );
      }

      KEYWORD_PATTERN.lastIndex = 0;

      if (part.trim().startsWith("//")) {
        return (
          <span
            key={index}
            className="text-muted-foreground"
          >
            {part}
          </span>
        );
      }

      return (
        <span key={index}>
          {part}
        </span>
      );
    });
  };

  return (
    <div className="rounded-xl border border-border bg-background/60 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border/60">
        <span className="text-[11px] font-mono text-muted-foreground">
          {language}
        </span>

        <button
          onClick={copy}
          className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1"
          aria-label="Copy code"
        >
          <Copy className="w-3 h-3" />
          Copy
        </button>
      </div>

      <pre className="p-3 overflow-x-auto text-xs font-mono leading-relaxed">
        <code>
          {codeLines.split("\n").map((line, index) => (
            <div key={index}>
              {highlightLine(line)}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}