"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ExternalLink, MessageSquare, Send } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn, formatINR } from "@/lib/utils";
import { Badge, Button, Card, EmptyState } from "@/components/ui";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { PropertyImage } from "@/components/ui/PropertyImage";

export function DirectMessagesView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialThreadId = searchParams.get("thread");

  const session = useAppStore((s) => s.session);
  const threads = useAppStore((s) => s.threads);
  const properties = useAppStore((s) => s.properties);
  const sendMessage = useAppStore((s) => s.sendMessage);
  const markThreadRead = useAppStore((s) => s.markThreadRead);

  const [activeThreadId, setActiveThreadId] = useState<string | null>(
    initialThreadId ?? threads[0]?.id ?? null
  );
  const [mobileShowingThread, setMobileShowingThread] = useState(
    Boolean(initialThreadId)
  );
  const [draft, setDraft] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? threads[0] ?? null,
    [threads, activeThreadId]
  );

  useEffect(() => {
    if (initialThreadId) {
      setActiveThreadId(initialThreadId);
      setMobileShowingThread(true);
    }
  }, [initialThreadId]);

  useEffect(() => {
    if (activeThread && activeThread.unreadCount > 0) {
      markThreadRead(activeThread.id);
    }
  }, [activeThread, markThreadRead]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeThread?.messages.length]);

  if (threads.length === 0) {
    return (
      <EmptyState
        icon={<MessageSquare className="h-7 w-7" />}
        title="No conversations yet"
        description="Start a chat from any property card or seller dashboard to discuss floor plans, offers, and visits."
        actionLabel="Explore Properties"
        onAction={() => router.push("/")}
      />
    );
  }

  const activeProperty = activeThread
    ? properties.find((p) => p.id === activeThread.propertyId)
    : undefined;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || !activeThread) return;
    sendMessage({
      threadId: activeThread.id,
      propertyId: activeThread.propertyId,
      sellerId: activeThread.sellerId,
      sellerName: activeThread.sellerName,
      text: draft.trim(),
    });
    setDraft("");
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-ink">Messages</h1>
        <p className="text-xs sm:text-sm text-ink-secondary">
          Direct buyer-seller conversations with property context.
        </p>
      </div>

      <Card className="overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[540px] max-h-[75dvh]">
        {/* Thread List */}
        <aside
          className={cn(
            "lg:col-span-4 border-r border-border overflow-y-auto divide-y divide-border",
            mobileShowingThread ? "hidden lg:block" : "block"
          )}
        >
          {threads.map((thread) => {
            const prop = properties.find((p) => p.id === thread.propertyId);
            const lastMsg = thread.messages[thread.messages.length - 1];
            const isActive = activeThread?.id === thread.id;
            const counterpart =
              session?.role === "seller" ? thread.buyerName : thread.sellerName;

            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  setActiveThreadId(thread.id);
                  setMobileShowingThread(true);
                  markThreadRead(thread.id);
                }}
                className={cn(
                  "w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer",
                  isActive ? "bg-primary-soft/60" : "hover:bg-surface-muted/60"
                )}
              >
                <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-surface-muted shrink-0">
                  <PropertyImage
                    src={prop?.images[0]}
                    alt={prop?.title ?? "Listing"}
                    sizes="64px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-bold text-ink truncate">{counterpart}</p>
                    <span className="text-[11px] text-ink-muted shrink-0">
                      <RelativeTime isoDate={thread.lastMessageAt} />
                    </span>
                  </div>
                  <p className="text-xs font-medium text-primary truncate">
                    {prop?.title ?? "Property Discussion"}
                  </p>
                  <div className="flex items-center justify-between gap-2 mt-1">
                    <p className="text-xs text-ink-secondary truncate">
                      {lastMsg?.text ?? "Start messaging"}
                    </p>
                    {thread.unreadCount > 0 ? (
                      <Badge variant="accent">{thread.unreadCount}</Badge>
                    ) : null}
                  </div>
                </div>
              </button>
            );
          })}
        </aside>

        {/* Active Conversation */}
        <section
          className={cn(
            "lg:col-span-8 flex flex-col bg-canvas/40",
            mobileShowingThread ? "flex" : "hidden lg:flex"
          )}
        >
          {activeThread ? (
            <>
              {/* Thread Header */}
              <div className="p-3.5 sm:p-4 border-b border-border bg-surface flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="lg:hidden"
                    aria-label="Back to conversations"
                    onClick={() => setMobileShowingThread(false)}
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-ink truncate">
                      {session?.role === "seller"
                        ? activeThread.buyerName
                        : activeThread.sellerName}
                    </p>
                    {activeProperty ? (
                      <p className="text-xs text-ink-secondary truncate">
                        {activeProperty.title} ·{" "}
                        {formatINR(activeProperty.priceInr, activeProperty.intent)}
                      </p>
                    ) : null}
                  </div>
                </div>

                {activeProperty ? (
                  <Link href={`/properties/${activeProperty.id}`}>
                    <Button
                      size="sm"
                      variant="outline"
                      rightIcon={<ExternalLink className="h-3.5 w-3.5" />}
                    >
                      Listing
                    </Button>
                  </Link>
                ) : null}
              </div>

              {/* Message Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {activeThread.messages.map((msg) => {
                  const isMine = msg.senderRole === (session?.role ?? "buyer");
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={cn(
                          "max-w-[85%] sm:max-w-[72%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                          isMine
                            ? "bg-primary text-primary-fg rounded-br-sm"
                            : "bg-surface border border-border text-ink rounded-bl-sm shadow-xs"
                        )}
                      >
                        {msg.text}
                      </div>
                      <span className="text-[10px] text-ink-muted mt-1 px-1">
                        <RelativeTime isoDate={msg.createdAt} />
                      </span>
                    </div>
                  );
                })}
                <div ref={endRef} />
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSend}
                className="p-3 border-t border-border bg-surface flex items-center gap-2"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 min-h-[44px] rounded-xl border border-border-strong bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <Button
                  type="submit"
                  disabled={!draft.trim()}
                  aria-label="Send message"
                  leftIcon={<Send className="h-4 w-4" />}
                >
                  Send
                </Button>
              </form>
            </>
          ) : null}
        </section>
      </Card>
    </div>
  );
}

