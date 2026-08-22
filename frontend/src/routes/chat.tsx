import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Send, Sparkles, Copy, RefreshCw, Plus, Search, Pin, MessageSquare, User as UserIcon,
  Check, PanelLeftClose, PanelLeftOpen,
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
import { conversations, suggestedQuestions, analyzedRepos } from "@/lib/analysis-data";
import { askRepositoryAI, getDashboardData } from "@/api/repository";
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

type Msg = { id: string; role: "user" | "assistant"; content: string };

const seedAnswer = (q: string) => `Here's what I found in the repository for **${q.toLowerCase().replace(/\?$/, "")}**.

The relevant logic lives in \`packages/next/src/server/\`, which is wired up during the request lifecycle. Composition follows the framework's layered structure, so the entry point delegates to a resolver before hitting the runtime.

\`\`\`ts
// packages/next/src/server/resolve-route.ts
export async function resolveRoute(req: Request) {
  const match = router.match(new URL(req.url).pathname)
  if (!match) return notFound()
  return match.handler(req)
}
\`\`\`

Follow \`resolveRoute\` upward to see how middleware composes around it, then read the runtime adapter for the deployment target you care about.`;

function Chat() {
  const [activeId, setActiveId] = useState(conversations[0].id);
  const [repo, setRepo] = useState("");
  const [realRepos, setRealRepos] = useState<any[]>([]);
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conversations.filter((c) => !q || c.title.toLowerCase().includes(q) || c.repo.toLowerCase().includes(q));
  }, [query]);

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

      setInput("");
      setSending(true);

      try {
        const result = await askRepositoryAI(repo, value);

        setMessages((m) => [
          ...m,
          {
            id: crypto.randomUUID(),
            role: "assistant",
            content:
              result?.answer ||
              "I couldn't generate an answer for this question.",
          },
        ]);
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
                  onClick={() => {
                    setMessages([{ id: crypto.randomUUID(), role: "assistant", content: `New session on **${repo}**. What would you like to know?` }]);
                    toast.success("Started a new conversation");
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
                      onSelect={setActiveId}
                    />
                  )}
                  {filtered.some((c) => !c.pinned) && (
                    <ConversationGroup
                      label="Recent"
                      items={filtered.filter((c) => !c.pinned)}
                      activeId={activeId}
                      onSelect={setActiveId}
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
            {messages.map((m) => <Bubble key={m.id} msg={m} />)}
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

function ConversationGroup({
  label, items, activeId, onSelect,
}: {
  label: string;
  items: typeof conversations;
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div>
      <div className="text-[11px] uppercase tracking-wide text-muted-foreground px-2 mb-2">{label}</div>
      <ul className="space-y-1">
        {items.map((c) => (
          <li key={c.id}>
            <button
              onClick={() => onSelect(c.id)}
              className={cn(
                "w-full text-left rounded-xl px-3 py-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                activeId === c.id ? "bg-primary/10 border border-primary/30" : "hover:bg-white/5 border border-transparent",
              )}
            >
              <div className="flex items-center gap-2">
                {c.pinned && <Pin className="w-3 h-3 text-accent shrink-0" />}
                <span className="text-sm truncate">{c.title}</span>
              </div>
              <div className="text-[11px] text-muted-foreground truncate mt-0.5">{c.repo} · {c.when}</div>
            </button>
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

function Bubble({ msg }: { msg: Msg }) {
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
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex gap-3 group min-w-0">
      <Avatar role="assistant" />
      <div className="min-w-0 flex-1">
        <MessageBody text={msg.content} />
        <div className="flex items-center gap-2 mt-2 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
          <button onClick={copy} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1" aria-label="Copy answer">
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />} Copy
          </button>
          <button onClick={() => toast("Regenerating answer…")} className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1" aria-label="Regenerate answer">
            <RefreshCw className="w-3.5 h-3.5" /> Regenerate
          </button>
          <Chip className="ml-auto hidden sm:inline-flex">grounded answer</Chip>
        </div>
      </div>
    </motion.div>
  );
}

/** Lightweight markdown: paragraphs, **bold**, `inline code` and fenced code blocks. */
function MessageBody({ text }: { text: string }) {
  const blocks = text.split(/```/);
  return (
    <div className="space-y-3 text-sm leading-relaxed min-w-0">
      {blocks.map((block, i) =>
        i % 2 === 1 ? <CodeBlock key={i} raw={block} /> : (
          <div key={i} className="space-y-3">
            {block.split("\n\n").filter(Boolean).map((para, j) => (
              <p key={j} className="text-muted-foreground wrap-break-word">
                {para.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, k) => {
                  if (part.startsWith("**") && part.endsWith("**"))
                    return <strong key={k} className="text-foreground font-semibold">{part.slice(2, -2)}</strong>;
                  if (part.startsWith("`") && part.endsWith("`"))
                    return <code key={k} className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-xs text-accent">{part.slice(1, -1)}</code>;
                  return part;
                })}
              </p>
            ))}
          </div>
        ),
      )}
    </div>
  );
}

const KEYWORDS = /\b(export|async|function|const|let|return|if|new|await|import|from)\b/g;

function CodeBlock({ raw }: { raw: string }) {
  const [lang, ...rest] = raw.replace(/^\n/, "").split("\n");
  const code = rest.join("\n").replace(/\n$/, "");
  const copy = () => { navigator.clipboard.writeText(code); toast.success("Code copied"); };
  return (
    <div className="rounded-xl border border-border bg-background/60 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-border/60">
        <span className="text-[11px] font-mono text-muted-foreground">{lang || "code"}</span>
        <button onClick={copy} className="text-[11px] text-muted-foreground hover:text-foreground flex items-center gap-1" aria-label="Copy code">
          <Copy className="w-3 h-3" /> Copy
        </button>
      </div>
      <pre className="p-3 overflow-x-auto text-xs font-mono leading-relaxed">
        <code>
          {code.split("\n").map((line, i) => (
            <div key={i}>
              {line.split(KEYWORDS).map((part, j) =>
                KEYWORDS.test(part) ? (
                  <span key={j} className="text-primary">{part}</span>
                ) : part.trim().startsWith("//") ? (
                  <span key={j} className="text-muted-foreground">{part}</span>
                ) : (
                  <span key={j}>{part}</span>
                ),
              )}
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
