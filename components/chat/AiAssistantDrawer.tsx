"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bot, Send, Sparkles, X, ArrowUpRight } from "lucide-react";
import type { AiChatMessage } from "@/types";
import { APP_NAME } from "@/lib/config";
import { useAppStore } from "@/store/useAppStore";
import { createInitialAiGreeting, mockChatAssistant } from "@/lib/chat/engine";
import { formatINR } from "@/lib/utils";
import { PropertyImage } from "@/components/ui/PropertyImage";

export function AiAssistantDrawer() {
  const session = useAppStore((s) => s.session);
  const properties = useAppStore((s) => s.properties);
  const buyerPreferences = useAppStore((s) => s.buyerPreferences);

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [streamingId, setStreamingId] = useState<string | null>(null);
  const [streamedText, setStreamedText] = useState("");
  const [messages, setMessages] = useState<AiChatMessage[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const sessionRole = session?.role;
  const sessionName = session?.name;

  useEffect(() => {
    if (!sessionRole || !sessionName) return;
    setMessages([createInitialAiGreeting(sessionRole, sessionName)]);
  }, [sessionRole, sessionName]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, streamedText, open]);

  if (!session) return null;

  const sellerListingsCount = properties.filter(
    (p) => p.sellerId === session.id
  ).length;

  const handleSend = async (textOverride?: string) => {
    const query = (textOverride ?? input).trim();
    if (!query || isTyping) return;
    if (!textOverride) setInput("");

    const userMsg: AiChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: query,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    const response = await mockChatAssistant.sendMessage(query, {
      role: session.role,
      userName: session.name,
      properties,
      buyerPreferences,
      sellerListingsCount,
    });

    setIsTyping(false);
    const replyId = `ai-${Date.now()}`;
    const replyMsg: AiChatMessage = {
      id: replyId,
      role: "assistant",
      content: response.content,
      timestamp: new Date().toISOString(),
      quickReplies: response.quickReplies,
      suggestedPropertyIds: response.suggestedPropertyIds,
    };

    setMessages((prev) => [...prev, replyMsg]);
    setStreamingId(replyId);
    setStreamedText("");

    // Streaming-style progressive reveal
    const words = response.content.split(" ");
    let idx = 0;
    const interval = setInterval(() => {
      idx += 3;
      if (idx >= words.length) {
        setStreamedText(response.content);
        setStreamingId(null);
        clearInterval(interval);
      } else {
        setStreamedText(words.slice(0, idx).join(" "));
      }
    }, 28);
  };

  return (
    <>
      {/* Floating launcher */}
      <motion.button
        type="button"
        onClick={() => setOpen(true)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        aria-label={`Open ${APP_NAME} AI Assistant`}
        className="fixed right-4 bottom-24 md:bottom-6 z-40 inline-flex items-center gap-2 rounded-full bg-primary text-primary-fg px-4 min-h-[48px] shadow-elevated border border-primary-fg/15 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
        <span className="text-sm font-semibold">Ask AI</span>
      </motion.button>

      {/* Drawer */}
      <AnimatePresence>
        {open ? (
          <div
            className="fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={`${APP_NAME} AI Assistant`}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 bg-overlay backdrop-blur-xs"
              aria-hidden="true"
            />

            <motion.aside
              initial={{ y: "100%", opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: "100%", opacity: 0 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative z-10 w-full md:w-[420px] md:m-4 bg-surface text-ink border-t md:border border-border rounded-t-3xl md:rounded-2xl shadow-elevated flex flex-col max-h-[88dvh] md:max-h-none"
            >
              <div className="flex justify-center pt-2.5 pb-1 md:hidden" aria-hidden="true">
                <div className="h-1.5 w-10 rounded-full bg-border-strong" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-border bg-primary text-primary-fg rounded-t-3xl md:rounded-t-2xl">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-xl bg-primary-fg/15 flex items-center justify-center">
                    <Bot className="h-5 w-5 text-accent" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold leading-tight">{APP_NAME} AI Copilot</h2>
                    <p className="text-[11px] opacity-80">
                      {session.role === "seller"
                        ? "Seller Pricing & Quality Advisor"
                        : "Buyer Match & EMI Concierge"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close AI Assistant"
                  className="min-h-[44px] min-w-[44px] -mr-1 inline-flex items-center justify-center rounded-xl hover:bg-primary-fg/10 transition-colors cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Messages */}
              <div
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-4 space-y-3 bg-canvas/50"
              >
                {messages.map((msg) => {
                  const isUser = msg.role === "user";
                  const displayedText =
                    streamingId === msg.id ? streamedText : msg.content;
                  const suggested = (msg.suggestedPropertyIds ?? [])
                    .map((id) => properties.find((p) => p.id === id))
                    .filter((p): p is NonNullable<typeof p> => Boolean(p));

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm whitespace-pre-line leading-relaxed ${
                          isUser
                            ? "bg-primary text-primary-fg rounded-br-sm"
                            : "bg-surface border border-border text-ink rounded-bl-sm shadow-xs"
                        }`}
                      >
                        {displayedText}
                      </div>

                      {suggested.length > 0 && streamingId !== msg.id ? (
                        <div className="mt-2 space-y-2 w-full max-w-[92%]">
                          {suggested.map((prop) => (
                            <Link
                              key={prop.id}
                              href={`/properties/${prop.id}`}
                              onClick={() => setOpen(false)}
                              className="flex items-center gap-3 p-2 rounded-xl border border-border bg-surface hover:border-primary transition-colors shadow-xs"
                            >
                              <div className="relative h-14 w-16 rounded-lg overflow-hidden shrink-0">
                                <PropertyImage src={prop.images[0]} alt={prop.title} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-ink truncate">
                                  {prop.title}
                                </p>
                                <p className="text-[11px] text-ink-muted truncate">
                                  {prop.locality}, {prop.city}
                                </p>
                                <p className="text-xs font-extrabold text-primary mt-0.5">
                                  {formatINR(prop.priceInr, prop.intent)}
                                </p>
                              </div>
                              <ArrowUpRight className="h-4 w-4 text-ink-muted shrink-0" />
                            </Link>
                          ))}
                        </div>
                      ) : null}

                      {msg.quickReplies &&
                      msg.quickReplies.length > 0 &&
                      streamingId !== msg.id ? (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {msg.quickReplies.map((qr) => (
                            <button
                              key={qr}
                              type="button"
                              onClick={() => handleSend(qr)}
                              className="text-xs font-medium px-3 py-1.5 min-h-[34px] rounded-full border border-primary/30 bg-primary-soft text-primary hover:bg-primary hover:text-primary-fg transition-colors cursor-pointer"
                            >
                              {qr}
                            </button>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  );
                })}

                {isTyping ? (
                  <div className="flex items-start">
                    <div className="rounded-2xl rounded-bl-sm bg-surface border border-border px-3.5 py-2.5 flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-primary animate-bounce" />
                      <span
                        className="h-2 w-2 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: "120ms" }}
                      />
                      <span
                        className="h-2 w-2 rounded-full bg-primary animate-bounce"
                        style={{ animationDelay: "240ms" }}
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Input bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSend();
                }}
                className="p-3 border-t border-border bg-surface flex items-center gap-2 pb-safe rounded-b-2xl"
              >
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder={
                    session.role === "seller"
                      ? "Ask about pricing, photos, or analytics..."
                      : "Ask about matches, budget, or EMI..."
                  }
                  className="flex-1 min-h-[44px] rounded-xl border border-border-strong bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isTyping}
                  aria-label="Send message"
                  className="min-h-[44px] min-w-[44px] rounded-xl bg-primary text-primary-fg inline-flex items-center justify-center hover:bg-primary-hover disabled:opacity-40 cursor-pointer transition-colors"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
