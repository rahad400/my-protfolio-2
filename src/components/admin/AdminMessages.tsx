"use client";

import { useState } from "react";
import { Mail, Reply, Trash2 } from "lucide-react";
import type { PortfolioMessage } from "@/lib/messages-db";

// Contact form inbox inside the admin dashboard.

export default function AdminMessages({
  initialMessages,
}: {
  initialMessages: PortfolioMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);

  async function removeMessage(message: PortfolioMessage) {
    if (!window.confirm(`Delete message from ${message.name}?`)) return;
    const previous = messages;
    setMessages((current) => current.filter((item) => item.id !== message.id));
    const response = await fetch(`/api/admin/messages?id=${message.id}`, {
      method: "DELETE",
    }).catch(() => null);
    if (!response?.ok) setMessages(previous);
  }

  return (
    <div className="mt-14">
      <h2 className="flex items-center gap-2 text-lg font-bold text-white">
        <Mail className="size-5" aria-hidden="true" />
        Contact messages ({messages.length})
      </h2>
      <p className="mt-1 text-sm text-secondary">
        Keu contact form theke mail korle ekhane asbe, ar Gmail-eo jabe
        (GMAIL_APP_PASSWORD set thakle).
      </p>

      {messages.length === 0 ? (
        <p className="mt-4 text-sm text-secondary">Ekhono kono message ashe nai.</p>
      ) : (
        <div className="mt-5 flex flex-col gap-4">
          {messages.map((message) => (
            <article
              key={message.id}
              className="rounded-3xl border border-border bg-card/60 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="font-bold text-white">{message.subject}</h3>
                  <p className="mt-0.5 text-sm text-secondary">
                    {message.name} · {message.email} ·{" "}
                    {new Date(message.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <a
                    href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 text-sm font-semibold text-white hover:border-neon/60"
                  >
                    <Reply className="size-4" aria-hidden="true" /> Reply
                  </a>
                  <button
                    type="button"
                    onClick={() => removeMessage(message)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-300 hover:border-red-400"
                  >
                    <Trash2 className="size-4" aria-hidden="true" /> Delete
                  </button>
                </div>
              </div>
              <p className="mt-3 text-sm whitespace-pre-wrap text-secondary">
                {message.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
