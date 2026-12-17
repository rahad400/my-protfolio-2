"use client";

import { useState } from "react";
import { CheckCircle2, Inbox, Mail, Pencil, PenLine, Reply, Search, Send, Trash2, X } from "lucide-react";
import type { PortfolioMessage } from "@/lib/db/messages";

// Contact form inbox inside the admin dashboard, with a reply form.
// Replies go from Rahad's Gmail to the sender.

export default function AdminMessages({
  initialMessages,
}: {
  initialMessages: PortfolioMessage[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [tab, setTab] = useState<"inbox" | "sent" | "replied">("inbox");
  const [search, setSearch] = useState("");
  // Inbox: reply baki mail. Sent: notun mail pathanor box.
  // Replied: reply kora sob mail ekhane thake.
  const inboxMessages = messages.filter((message) => !message.repliedAt);
  const repliedMessages = messages.filter((message) => message.repliedAt);
  const tabMessages = tab === "inbox" ? inboxMessages : repliedMessages;
  const query = search.trim().toLowerCase();
  const visibleMessages = query
    ? tabMessages.filter((message) =>
        [message.name, message.email, message.subject, message.message, message.lastReply ?? ""]
          .join(" ")
          .toLowerCase()
          .includes(query),
      )
    : tabMessages;
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  // Sent box: write a new mail to anyone.
  const [newTo, setNewTo] = useState("");
  const [newSubject, setNewSubject] = useState("");
  const [newMessage, setNewMessage] = useState("");
  const [sendingNew, setSendingNew] = useState(false);

  async function sendNewMail() {
    if (sendingNew) return;
    setSendingNew(true);
    setNotice("");
    setError("");
    try {
      const response = await fetch("/api/admin/messages/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: newTo.trim(),
          subject: newSubject.trim(),
          message: newMessage.trim(),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: PortfolioMessage | null;
      };
      if (!response.ok) {
        throw new Error(data.error ?? "Mail could not be sent.");
      }
      if (data.message) {
        setMessages((current) => [data.message as PortfolioMessage, ...current]);
      }
      setNotice(`Mail sent to ${newTo.trim()}. Replied box-e save hoise.`);
      setNewTo("");
      setNewSubject("");
      setNewMessage("");
      setTab("replied");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Mail could not be sent.");
    } finally {
      setSendingNew(false);
    }
  }

  async function removeMessage(message: PortfolioMessage) {
    if (!window.confirm(`Delete message from ${message.name}?`)) return;
    const previous = messages;
    setMessages((current) => current.filter((item) => item.id !== message.id));
    const response = await fetch(`/api/admin/messages?id=${message.id}`, {
      method: "DELETE",
    }).catch(() => null);
    if (!response?.ok) setMessages(previous);
  }

  function openReply(message: PortfolioMessage) {
    setReplyingId(message.id);
    // Editing a sent reply starts from the previous reply text.
    setReplyText(
      message.lastReply ??
        `Hi ${message.name},\n\nThank you for your message.\n\n`,
    );
    setNotice("");
    setError("");
  }

  async function sendReply(message: PortfolioMessage) {
    if (!replyText.trim() || sending) return;
    // Show success instantly, send in the background (database +
    // Gmail take a few seconds on the server).
    const text = replyText.trim();
    const previous = messages;
    setMessages((current) =>
      current.map((item) =>
        item.id === message.id
          ? { ...item, repliedAt: new Date().toISOString(), lastReply: text }
          : item,
      ),
    );
    setReplyingId(null);
    setReplyText("");
    setNotice(`Reply sent to ${message.email}.`);
    // Auto move to the Sent box so he sees the sent reply there.
    setTab("replied");
    setSearch("");
    setError("");
    setSending(true);
    try {
      const response = await fetch("/api/admin/messages/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: message.id, message: text }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(data.error ?? "Reply could not be sent.");
      }
    } catch (err) {
      setMessages(previous);
      setTab("inbox");
      setNotice("");
      setError(
        err instanceof Error
          ? err.message
          : "Reply could not be sent. Please try again.",
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="mt-8">
      <h2 className="flex items-center gap-2 text-lg font-bold text-white">
        <Mail className="size-5" aria-hidden="true" />
        Contact messages ({messages.length})
      </h2>
      <p className="mt-1 text-sm text-secondary">
        Keu contact form theke mail korle ekhane asbe, ar Gmail-eo jabe.
        Reply button-e click kore ekhan thekei reply pathate parba.
      </p>

      {/* Inbox / Sent toggle + search */}
      <div className="mt-5 flex flex-wrap items-center gap-3">
      <div
        role="tablist"
        aria-label="Mailbox folders"
        className="inline-flex rounded-full border border-border bg-card/60 p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === "inbox"}
          onClick={() => setTab("inbox")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
            tab === "inbox"
              ? "bg-neon text-black"
              : "text-secondary hover:text-white"
          }`}
        >
          <Inbox className="size-4" aria-hidden="true" />
          Inbox
          <span
            className={`inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
              tab === "inbox" ? "bg-black text-neon" : "bg-card text-secondary"
            }`}
          >
            {inboxMessages.length}
          </span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "sent"}
          onClick={() => setTab("sent")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
            tab === "sent"
              ? "bg-neon text-black"
              : "text-secondary hover:text-white"
          }`}
        >
          <PenLine className="size-4" aria-hidden="true" />
          Sent
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "replied"}
          onClick={() => setTab("replied")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors ${
            tab === "replied"
              ? "bg-neon text-black"
              : "text-secondary hover:text-white"
          }`}
        >
          <Send className="size-4" aria-hidden="true" />
          Replied
          <span
            className={`inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-bold ${
              tab === "replied" ? "bg-black text-neon" : "bg-card text-secondary"
            }`}
          >
            {repliedMessages.length}
          </span>
        </button>
      </div>

      {tab !== "sent" ? (
      <label className="relative min-w-56 flex-1 sm:max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-secondary"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name, email, subject..."
          aria-label="Search messages"
          className="w-full rounded-full border border-border bg-card/60 py-2.5 pr-10 pl-11 text-sm text-white placeholder:text-secondary focus:border-neon/60 focus:outline-none"
        />
        {search ? (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="Clear search"
            className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-secondary hover:text-white"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        ) : null}
      </label>
      ) : null}
      </div>

      {notice ? (
        <p
          role="status"
          className="mt-4 flex items-center gap-2 rounded-2xl border border-neon/40 bg-neon/10 px-5 py-3 text-sm text-white"
        >
          <CheckCircle2 className="size-4 text-neon" aria-hidden="true" />
          {notice}
        </p>
      ) : null}
      {error ? (
        <p
          role="alert"
          className="mt-4 rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-3 text-sm text-red-200"
        >
          {error}
        </p>
      ) : null}

      {tab === "sent" ? (
        <div className="mt-5 rounded-3xl border border-border bg-card/60 p-5">
          <h3 className="flex items-center gap-2 font-bold text-white">
            <PenLine className="size-4 text-neon" aria-hidden="true" />
            Notun mail pathao
          </h3>
          <div className="mt-4 flex flex-col gap-3">
            <input
              type="email"
              value={newTo}
              onChange={(event) => setNewTo(event.target.value)}
              placeholder="To: kar email-e pathaba"
              aria-label="Recipient email"
              className="w-full rounded-2xl border border-border bg-background/60 px-4 py-3 text-sm text-white placeholder:text-secondary focus:border-neon/60 focus:outline-none"
            />
            <input
              type="text"
              value={newSubject}
              onChange={(event) => setNewSubject(event.target.value)}
              placeholder="Subject"
              aria-label="Subject"
              className="w-full rounded-2xl border border-border bg-background/60 px-4 py-3 text-sm text-white placeholder:text-secondary focus:border-neon/60 focus:outline-none"
            />
            <textarea
              value={newMessage}
              onChange={(event) => setNewMessage(event.target.value)}
              rows={7}
              placeholder="Message likho..."
              aria-label="Message"
              className="w-full resize-y rounded-2xl border border-border bg-background/60 px-4 py-3 text-sm text-white placeholder:text-secondary focus:border-neon/60 focus:outline-none"
            />
            <div>
              <button
                type="button"
                onClick={sendNewMail}
                disabled={sendingNew || !newTo.trim() || !newSubject.trim() || !newMessage.trim()}
                className="inline-flex items-center gap-2 rounded-full bg-neon px-6 py-3 text-sm font-bold text-black transition-opacity disabled:opacity-50"
              >
                <Send className="size-4" aria-hidden="true" />
                {sendingNew ? "Sending..." : "Send mail"}
              </button>
            </div>
          </div>
        </div>
      ) : visibleMessages.length === 0 ? (
        <p className="mt-4 text-sm text-secondary">
          {query
            ? `"${search.trim()}" diye kono message paoa jay nai.`
            : tab === "inbox"
              ? messages.length > 0
                ? "Inbox khali — sob message-er reply hoye geche, Replied box-e ache."
                : "Ekhono kono message ashe nai."
              : "Ekhono kono reply pathao nai. Inbox theke Reply kore pathale ekhane dekhabe."}
        </p>
      ) : (
        <div className="mt-5 flex flex-col gap-4">
          {visibleMessages.map((message) => (
            <article
              key={message.id}
              className="rounded-3xl border border-border bg-card/60 p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="flex flex-wrap items-center gap-2 font-bold text-white">
                    {message.subject}
                    {message.repliedAt ? (
                      <span className="rounded-full bg-neon px-2.5 py-0.5 text-[11px] font-bold text-black uppercase">
                        Replied
                      </span>
                    ) : null}
                  </h3>
                  <p className="mt-0.5 text-sm text-secondary">
                    {message.name} · {message.email} ·{" "}
                    {new Date(message.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      replyingId === message.id
                        ? setReplyingId(null)
                        : openReply(message)
                    }
                    className="inline-flex items-center gap-1.5 rounded-full border border-neon/60 px-4 py-2 text-sm font-semibold text-neon transition-colors hover:bg-neon hover:text-black"
                  >
                    {tab === "replied" ? (
                      <>
                        <Pencil className="size-4" aria-hidden="true" /> Edit
                      </>
                    ) : (
                      <>
                        <Reply className="size-4" aria-hidden="true" /> Reply
                      </>
                    )}
                  </button>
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

              {message.lastReply && replyingId !== message.id ? (
                <div className="mt-4 rounded-2xl border border-border bg-background/60 p-4">
                  <p className="text-xs font-semibold tracking-wide text-neon uppercase">
                    Your reply
                  </p>
                  <p className="mt-1 text-sm whitespace-pre-wrap text-secondary">
                    {message.lastReply}
                  </p>
                </div>
              ) : null}

              {replyingId === message.id ? (
                <form
                  className="mt-4 rounded-2xl border border-neon/40 bg-background/60 p-4"
                  onSubmit={(event) => {
                    event.preventDefault();
                    sendReply(message);
                  }}
                >
                  <label
                    htmlFor={`reply-${message.id}`}
                    className="text-sm font-semibold text-white"
                  >
                    Reply to {message.name} ({message.email})
                  </label>
                  <textarea
                    id={`reply-${message.id}`}
                    value={replyText}
                    onChange={(event) => setReplyText(event.target.value)}
                    rows={6}
                    autoFocus
                    placeholder="Write your reply..."
                    className="mt-2 w-full rounded-xl border border-border bg-background/80 px-4 py-3 text-sm text-white placeholder:text-secondary focus:border-neon/60 focus:outline-none"
                  />
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="submit"
                      disabled={sending || !replyText.trim()}
                      className="inline-flex items-center gap-1.5 rounded-full bg-neon px-5 py-2.5 text-sm font-semibold text-black transition-transform hover:scale-[1.03] disabled:opacity-60"
                    >
                      <Send className="size-4" aria-hidden="true" />
                      {sending
                        ? "Sending..."
                         : tab === "replied"
                          ? "Update reply"
                          : "Send reply"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyingId(null)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-white hover:border-neon/60"
                    >
                      <X className="size-4" aria-hidden="true" /> Cancel
                    </button>
                  </div>
                </form>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
