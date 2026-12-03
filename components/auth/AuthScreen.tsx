"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Home,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { UserRole } from "@/types";
import { APP_NAME, APP_TAGLINE } from "@/lib/config";
import { useAppStore } from "@/store/useAppStore";
import { Button, Card, Input, Tabs, useToast } from "@/components/ui";
import { cn } from "@/lib/utils";

export function AuthScreen() {
  const router = useRouter();
  const { toast } = useToast();
  const loginDemo = useAppStore((s) => s.loginDemo);
  const loginCustom = useAppStore((s) => s.loginCustom);

  const [mode, setMode] = useState<"login" | "signup">("login");
  const [role, setRole] = useState<UserRole>("buyer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loadingRole, setLoadingRole] = useState<UserRole | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleDemo = async (demoRole: UserRole) => {
    setLoadingRole(demoRole);
    await new Promise((r) => setTimeout(r, 320));
    loginDemo(demoRole);
    toast({
      title: `Signed in as Demo ${demoRole === "buyer" ? "Buyer" : "Seller"}`,
      description:
        demoRole === "buyer"
          ? "Showing your personalized property matches."
          : "Welcome to your Seller Dashboard.",
      variant: "success",
    });
    router.push(demoRole === "seller" ? "/seller" : "/");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 360));
    loginCustom({ name, email, phone, role });
    toast({
      title: mode === "signup" ? "Account created" : "Welcome back",
      description:
        role === "buyer"
          ? "Let's tune your match preferences."
          : "Opening your Seller Dashboard.",
      variant: "success",
    });
    setSubmitting(false);
    router.push(role === "seller" ? "/seller" : "/onboarding");
  };

  return (
    <div className="min-h-dvh bg-canvas flex flex-col lg:grid lg:grid-cols-12">
      {/* Left Hero Panel */}
      <section className="lg:col-span-6 bg-primary text-primary-fg px-6 py-10 sm:px-10 lg:px-14 lg:py-16 flex flex-col justify-between relative overflow-hidden">
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-accent/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-16 bottom-0 h-72 w-72 rounded-full bg-primary-fg/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10 flex items-center gap-3">
          <div className="h-11 w-11 rounded-2xl bg-primary-fg/15 border border-primary-fg/20 flex items-center justify-center">
            <Home className="h-6 w-6 text-accent" aria-hidden="true" />
          </div>
          <div>
            <span className="text-2xl font-extrabold tracking-tight">{APP_NAME}</span>
            <p className="text-xs text-primary-fg/75 font-medium">{APP_TAGLINE}</p>
          </div>
        </div>

        <div className="relative z-10 my-8 lg:my-0 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-fg/10 border border-primary-fg/20 px-3.5 py-1.5 text-xs font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
            Two-sided Indian Real Estate Matchmaking
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Stop scrolling 500 tabs. Meet homes matched to you.
          </h1>
          <p className="text-sm sm:text-base text-primary-fg/80 leading-relaxed">
            Buyers share budget, localities, and must-haves once. Sellers list verified homes and immediately see ranked, high-intent buyers with transparent match scores.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            {[
              { icon: Sparkles, title: "Match Score %", text: "Weighted across 6 criteria" },
              { icon: ShieldCheck, title: "Verified Homes", text: "RERA & title check badges" },
              { icon: Search, title: "Zero Noise", text: "Swipe or filter effortlessly" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-primary-fg/10 border border-primary-fg/15 p-3.5"
                >
                  <Icon className="h-4 w-4 text-accent mb-2" aria-hidden="true" />
                  <p className="text-xs font-bold">{item.title}</p>
                  <p className="text-[11px] text-primary-fg/75 mt-0.5">{item.text}</p>
                </div>
              );
            })}
          </div>
        </div>

        <p className="relative z-10 text-xs text-primary-fg/65 hidden lg:block">
          Interactive MVP prototype · Instant demo mode with persisted local data
        </p>
      </section>

      {/* Right Auth & Demo Card */}
      <section className="lg:col-span-6 flex items-center justify-center p-4 sm:p-8 lg:p-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-md space-y-5"
        >
          {/* Instant One-Click Demo Mode */}
          <Card className="p-4 sm:p-5 border-accent/40 bg-accent-soft/30">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-accent">
                  Instant Demo Mode
                </p>
                <p className="text-xs text-ink-secondary mt-0.5">
                  Explore pre-seeded data in one tap
                </p>
              </div>
              <Sparkles className="h-5 w-5 text-accent shrink-0" aria-hidden="true" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <Button
                variant="primary"
                isLoading={loadingRole === "buyer"}
                onClick={() => handleDemo("buyer")}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="w-full"
              >
                Demo Buyer
              </Button>
              <Button
                variant="accent"
                isLoading={loadingRole === "seller"}
                onClick={() => handleDemo("seller")}
                rightIcon={<ArrowRight className="h-4 w-4" />}
                className="w-full"
              >
                Demo Seller
              </Button>
            </div>
          </Card>

          {/* Standard Login / Signup Mock */}
          <Card elevated className="p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-5">
              <h2 className="text-xl font-bold text-ink">
                {mode === "login" ? "Sign in" : "Create account"}
              </h2>
              <Tabs
                layoutId="auth-mode-tabs"
                activeId={mode}
                onChange={(id) => setMode(id as "login" | "signup")}
                items={[
                  { id: "login", label: "Login" },
                  { id: "signup", label: "Sign up" },
                ]}
              />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Role Selection */}
              <div className="space-y-1.5">
                <span className="block text-sm font-medium text-ink">I am joining as</span>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        value: "buyer",
                        label: "Buyer",
                        desc: "Discover matched homes",
                        icon: Home,
                      },
                      {
                        value: "seller",
                        label: "Seller",
                        desc: "List & match buyers",
                        icon: Building2,
                      },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = role === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setRole(item.value)}
                        aria-pressed={active}
                        className={cn(
                          "relative flex flex-col items-start p-3 rounded-xl border text-left transition-all cursor-pointer min-h-[72px]",
                          active
                            ? "border-primary bg-primary-soft/60 ring-1 ring-primary"
                            : "border-border-strong bg-surface hover:bg-surface-muted"
                        )}
                      >
                        <div className="flex items-center justify-between w-full">
                          <Icon
                            className={cn(
                              "h-4 w-4",
                              active ? "text-primary" : "text-ink-muted"
                            )}
                          />
                          {active ? (
                            <CheckCircle2 className="h-4 w-4 text-primary" />
                          ) : null}
                        </div>
                        <span className="text-sm font-bold text-ink mt-1.5">
                          {item.label}
                        </span>
                        <span className="text-[11px] text-ink-muted">{item.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {mode === "signup" ? (
                <Input
                  label="Full Name"
                  placeholder="e.g., Aarav Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              ) : null}

              <Input
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              {mode === "signup" ? (
                <Input
                  label="Phone Number"
                  type="tel"
                  placeholder="+91 98450 00000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              ) : null}

              <Button
                type="submit"
                size="lg"
                isLoading={submitting}
                className="w-full"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                {mode === "login" ? "Continue" : "Create Account & Continue"}
              </Button>
            </form>
          </Card>
        </motion.div>
      </section>
    </div>
  );
}

