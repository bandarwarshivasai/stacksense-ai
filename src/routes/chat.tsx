import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Send, Sparkles, Plus, MessageSquare } from "lucide-react";
import { AppShell } from "@/components/stacksense/AppShell";
import { Button } from "@/components/ui/button";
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

type Msg = { role: "user" | "assistant"; content: string };

const seedMessages: Msg[] = [
  { role: "user", content: "Explain the overall architecture of this repo" },
  { role: "assistant", content: "Next.js follows a modular monorepo architecture with three primary packages:\n\n1. **next** — the framework runtime, routing, and rendering.\n2. **@next/swc** — Rust-based compiler for JS/TS transformation.\n3. **create-next-app** — scaffolding CLI.\n\nRequests flow through the Router → Renderer → RSC boundary → Client. Both Turbopack and Webpack are supported as bundlers." },
];

const history = [
  { id: "1", title: "Explain architecture", when: "2m ago" },
  { id: "2", title: "Where is auth handled?", when: "1h ago" },
  { id: "3", title: "List security concerns", when: "yesterday" },
  { id: "4", title: "How does routing work?", when: "2d ago" },
];

function Chat() {
  const [messages, setMessages] = useState<Msg[]>(seedMessages);
  const [input, setInput] = useState("");

  const send = (text: string) => {
    if (!text.trim()) return;
    setMessages((m) => [...m, { role: "user", content: text }, {
      role: "assistant",
      content: "Great question — let me look through the codebase and get back to you with a grounded answer with file citations…",
    }]);
    setInput("");
  };

  return (
    <AppShell>
      <div className="grid gap-6 lg:grid-cols-[260px_1fr] h-[calc(100vh-8rem)]">
        {/* History */}
        <aside className="glass rounded-2xl p-4 hidden lg:flex flex-col">
          <Button className="gradient-primary text-white border-0 mb-4"><Plus className="w-4 h-4 mr-1" /> New chat</Button>
          <div className="text-xs text-muted-foreground uppercase tracking-wide mb-2">History</div>
          <div className="space-y-1 overflow-auto">
            {history.map((h) => (
              <button key={h.id} className="w-full text-left rounded-lg px-3 py-2 hover:bg-white/5 transition-colors">
                <div className="flex items-center gap-2 text-sm truncate"><MessageSquare className="w-3.5 h-3.5 shrink-0" />{h.title}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{h.when}</div>
              </button>
            ))}
          </div>
        </aside>

        {/* Chat */}
        <section className="glass-strong rounded-2xl flex flex-col overflow-hidden">
          <div className="border-b border-border/60 p-4 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center"><Sparkles className="w-4 h-4 text-white" /></div>
            <div>
              <div className="font-medium text-sm">vercel/next.js</div>
              <div className="text-xs text-muted-foreground">Powered by StackSense AI</div>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 space-y-6">
            {messages.map((m, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
                {m.role === "assistant" && (
                  <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                )}
                <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm whitespace-pre-wrap ${
                  m.role === "user" ? "gradient-primary text-white" : "glass"
                }`}>{m.content}</div>
              </motion.div>
            ))}

            {messages.length <= 2 && (
              <div className="pt-4">
                <div className="text-xs text-muted-foreground mb-3">Suggested questions</div>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((q) => (
                    <button key={q} onClick={() => send(q)}
                      className="text-sm glass rounded-xl px-3 py-2 hover:border-primary/40 transition-all">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border/60 p-4">
            <form onSubmit={(e) => { e.preventDefault(); send(input); }}
              className="glass rounded-xl flex items-center gap-2 p-2 focus-within:border-primary/40 transition-colors">
              <input value={input} onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about the codebase…"
                className="flex-1 bg-transparent outline-none px-3 text-sm" />
              <Button type="submit" size="sm" className="gradient-primary text-white border-0">
                <Send className="w-4 h-4" />
              </Button>
            </form>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
