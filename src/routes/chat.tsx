import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, Plus, MessageSquare, Copy, RotateCcw, Trash2, Check } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/stacksense/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { suggestedQuestions } from "@/lib/mock-data";

export const Route = createFileRoute("/chat")({
  head: () => ({ meta: [
    { title: "AI Chat — StackSense AI" },
    { name: "description", content: "Chat with your repository. Ask anything about code, architecture, or security." },
    { property: "og:title", content: "AI Chat — StackSense AI" },
    { property: "og:description", content: "Chat with any GitHub repository." },
  ]}),
  component: Chat,
});

type Msg = { id: string; role: "user" | "assistant"; content: string };

const seed: Msg[] = [
  { id: "m1", role: "user", content: "Explain the overall architecture of this repo" },
  { id: "m2", role: "assistant", content: "Next.js follows a modular monorepo architecture with three primary packages:\n\n1. **next** — the framework runtime, routing, and rendering.\n2. **@next/swc** — Rust-based compiler for JS/TS transformation.\n3. **create-next-app** — scaffolding CLI.\n\nRequests flow through the Router → Renderer → RSC boundary → Client. Both Turbopack and Webpack are supported as bundlers." },
];

const history = [
  { id: "1", title: "Explain architecture", when: "2m ago" },
  { id: "2", title: "Where is auth handled?", when: "1h ago" },
  { id: "3", title: "List security concerns", when: "yesterday" },
  { id: "4", title: "How does routing work?", when: "2d ago" },
];

const uid = () => Math.random().toString(36).slice(2, 10);

function Chat() {
  const [messages, setMessages] = useState<Msg[]>(seed);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typing]);

  const respondTo = (text: string, replaceLastAssistant = false) => {
    setTyping(true);
    setTimeout(() => {
      const reply: Msg = {
        id: uid(),
        role: "assistant",
        content: `Great question about "${text.slice(0, 60)}" — here's a grounded answer with citations from the repo…`,
      };
      setMessages((m) => {
        if (replaceLastAssistant) {
          const idx = [...m].reverse().findIndex((x) => x.role === "assistant");
          if (idx !== -1) {
            const abs = m.length - 1 - idx;
            const copy = m.slice();
            copy[abs] = { ...reply, id: m[abs].id };
            return copy;
          }
        }
        return [...m, reply];
      });
      setTyping(false);
    }, 1000);
  };

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages((m) => [...m, { id: uid(), role: "user", content: trimmed }]);
    setInput("");
    respondTo(trimmed);
  };

  const copy = async (m: Msg) => {
    try {
      await navigator.clipboard.writeText(m.content);
      setCopiedId(m.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      toast.error("Couldn't copy to clipboard");
    }
  };

  const regenerate = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (!lastUser) return;
    respondTo(lastUser.content, true);
  };

  const clearChat = () => {
    setMessages([]);
    toast.success("Chat cleared");
  };

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr] h-[calc(100dvh-8rem)]">
        {/* History */}
        <aside className="glass rounded-2xl p-4 hidden lg:flex flex-col">
          <Button onClick={() => setMessages([])} className="gradient-primary text-white border-0 mb-4">
            <Plus className="w-4 h-4 mr-1" /> New chat
          </Button>
          <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">History</div>
          <div className="space-y-1 overflow-auto">
            {history.map((h) => (
              <button
                key={h.id}
                onClick={() => toast(`Loading "${h.title}"`)}
                className="w-full text-left rounded-lg px-3 py-2 hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                <div className="flex items-center gap-2 text-sm truncate"><MessageSquare className="w-3.5 h-3.5 shrink-0" />{h.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{h.when}</div>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat */}
        <section className="glass-strong rounded-2xl flex flex-col overflow-hidden min-h-0">
          <div className="border-b border-border/60 p-4 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center"><Sparkles className="w-4 h-4 text-white" /></div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-sm truncate">vercel/next.js</div>
              <div className="text-xs text-muted-foreground">Powered by StackSense AI</div>
            </div>
            <Button size="sm" variant="ghost" onClick={regenerate} disabled={typing || !messages.some(m => m.role === "user")} title="Regenerate last response">
              <RotateCcw className="w-4 h-4" />
            </Button>
            <Button size="sm" variant="ghost" onClick={clearChat} disabled={messages.length === 0} title="Clear chat">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>

          <div ref={scrollRef} className="flex-1 overflow-auto p-6 space-y-6">
            {messages.length === 0 && !typing && (
              <div className="text-center text-sm text-muted-foreground py-12">
                <Sparkles className="w-6 h-6 mx-auto mb-2 text-accent" />
                Start a new conversation with the repo.
              </div>
            )}
            {messages.map((m) => (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 group ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "assistant" && (
                  <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className="max-w-[75%]">
                  <div className={`rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                    m.role === "user" ? "gradient-primary text-white" : "glass"
                  }`}>{m.content}</div>
                  {m.role === "assistant" && (
                    <button
                      onClick={() => copy(m)}
                      aria-label="Copy response"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      {copiedId === m.id ? <><Check className="w-3 h-3" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
                    </button>
                  )}
                </div>
              </motion.div>
            ))}

            {typing && (
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="glass rounded-2xl px-4 py-3 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 rounded-full bg-muted-foreground animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            )}

            {messages.length <= 2 && !typing && (
              <div className="pt-4">
                <div className="text-xs text-muted-foreground mb-3">Suggested questions</div>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((q) => (
                    <button key={q} onClick={() => send(q)}
                      className="text-sm glass rounded-xl px-3 py-2 hover:border-primary/40 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border/60 p-4">
            <form onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="glass rounded-xl flex items-end gap-2 p-2 focus-within:border-primary/40 transition-colors">
              <Textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Ask about the codebase… (Enter to send, Shift+Enter for new line)"
                rows={1}
                className="flex-1 bg-transparent border-0 resize-none min-h-[40px] max-h-40 text-sm focus-visible:ring-0 shadow-none"
              />
              <Button type="submit" size="sm" disabled={!input.trim() || typing} className="gradient-primary text-white border-0">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
