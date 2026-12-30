"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageCircle, Send, X } from "lucide-react";

// Floating "Ask" button + chat panel. Visitors can ask about
// Rahad's skills, projects and contact info. Not shown in /admin.

type ChatMessage = { role: "user" | "bot"; text: string };

const SUGGESTIONS = [
  "What skills does Rahad have?",
  "What projects has Rahad built?",
  "How can I contact Rahad?",
];

export default function AskChat() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "bot",
      text: "Hi! Ami Rahad somporke bolte pari. Tar skill, project ba contact niye question koro.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  if (pathname?.startsWith("/admin")) return null;

  async function send(text: string) {
    const question = text.trim();
    if (!question || loading) return;
    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setLoading(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const data = (await response.json()) as { answer?: string };
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: data.answer || "Sorry, I can't answer right now.",
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", text: "Sorry, connection problem. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {open ? (
        <div className="fixed right-4 bottom-24 z-50 flex h-[28rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-3xl border border-white/10 bg-[#0b0f14] shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <div>
              <p className="font-semibold text-white">Ask</p>
              <p className="text-xs text-secondary">
                Ask about Rahad
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="rounded-full bg-white/5 p-2 text-white transition-colors hover:bg-white/10"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                  message.role === "user"
                    ? "ml-auto bg-neon text-black"
                    : "bg-white/5 text-white"
                }`}
              >
                {message.text}
              </div>
            ))}
            {loading ? (
              <div className="max-w-[85%] rounded-2xl bg-white/5 px-4 py-2.5 text-sm text-secondary">
                Typing...
              </div>
            ) : null}
            <div ref={bottomRef} />
          </div>

          <div className="flex flex-wrap gap-2 px-4 pb-2">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white transition-colors hover:bg-white/10"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <form
            className="flex items-center gap-2 border-t border-white/10 px-4 py-3"
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type your question..."
              maxLength={500}
              className="flex-1 rounded-full bg-white/5 px-4 py-2.5 text-sm text-white outline-none placeholder:text-secondary"
            />
            <button
              type="submit"
              aria-label="Send"
              className="rounded-full bg-neon p-2.5 text-black transition-transform hover:scale-105"
            >
              <Send className="size-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="fixed right-4 bottom-6 z-50 inline-flex items-center gap-2 rounded-full bg-neon px-5 py-3 text-sm font-semibold text-black shadow-lg transition-transform hover:scale-[1.03]"
      >
        <MessageCircle className="size-5" aria-hidden="true" />
        Ask
      </button>
    </>
  );
}
