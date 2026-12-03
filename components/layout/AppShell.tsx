"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Bookmark,
  Building2,
  GitCompareArrows,
  Home,
  LayoutDashboard,
  MessageSquare,
  Moon,
  PlusCircle,
  Sparkles,
  Sun,
  User,
} from "lucide-react";
import { APP_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import { Badge } from "@/components/ui/Badge";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { AiAssistantDrawer } from "@/components/chat/AiAssistantDrawer";

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

function AppShellContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);

  const session = useAppStore((s) => s.session);
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const switchRole = useAppStore((s) => s.switchRole);
  const savedIds = useAppStore((s) => s.savedIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const notifications = useAppStore((s) => s.notifications);
  const threads = useAppStore((s) => s.threads);
  const markNotificationRead = useAppStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  const isAuthScreen = pathname === "/auth" || (!session && pathname === "/");
  if (isAuthScreen) {
    return <main className="min-h-dvh">{children}</main>;
  }

  const unreadNotifs = notifications.filter((n) => !n.read).length;
  const unreadMessages = threads.reduce((acc, t) => acc + t.unreadCount, 0);

  const buyerNav: NavItem[] = [
    { href: "/", label: "Matches", icon: Sparkles },
    { href: "/saved", label: "Saved", icon: Bookmark, badge: savedIds.length },
    { href: "/compare", label: "Compare", icon: GitCompareArrows, badge: compareIds.length },
    { href: "/messages", label: "Messages", icon: MessageSquare, badge: unreadMessages },
    { href: "/profile", label: "Profile", icon: User },
  ];

  const sellerNav: NavItem[] = [
    { href: "/seller", label: "Dashboard", icon: LayoutDashboard },
    { href: "/seller/new", label: "List Home", icon: PlusCircle },
    { href: "/messages", label: "Inbox", icon: MessageSquare, badge: unreadMessages },
    { href: "/profile", label: "Profile", icon: User },
  ];

  const navItems = session?.role === "seller" ? sellerNav : buyerNav;

  const handleRoleToggle = () => {
    const nextRole = session?.role === "seller" ? "buyer" : "seller";
    switchRole(nextRole);
    router.push(nextRole === "seller" ? "/seller" : "/");
  };

  return (
    <div className="min-h-dvh flex flex-col bg-canvas text-ink">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-border bg-surface/90 backdrop-blur-md pt-safe">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <Link
            href={session?.role === "seller" ? "/seller" : "/"}
            className="flex items-center gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl"
          >
            <div className="h-9 w-9 rounded-xl bg-primary text-primary-fg flex items-center justify-center shadow-xs">
              <Home className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-1.5">
              <span className="text-lg font-extrabold tracking-tight text-ink">
                {APP_NAME}
              </span>
              <span className="hidden sm:inline-block text-[11px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-accent-soft text-accent">
                {session?.role === "seller" ? "Seller" : "Match"}
              </span>
            </div>
          </Link>

          {/* Desktop/Tablet Nav */}
          {session ? (
            <nav
              aria-label="Primary navigation"
              className="hidden md:flex items-center gap-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-2 px-3.5 min-h-[40px] rounded-xl text-sm font-semibold transition-colors",
                      active
                        ? "bg-primary-soft text-primary"
                        : "text-ink-secondary hover:bg-surface-muted hover:text-ink"
                    )}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                    {item.badge && item.badge > 0 ? (
                      <span className="px-1.5 py-0.5 text-[11px] rounded-full bg-primary text-primary-fg leading-none">
                        {item.badge}
                      </span>
                    ) : null}
                  </Link>
                );
              })}
            </nav>
          ) : null}

          {/* Right Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-2 relative">
            {session ? (
              <button
                type="button"
                onClick={handleRoleToggle}
                className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 min-h-[38px] rounded-full border border-border-strong bg-surface-muted/70 hover:bg-surface-muted text-xs font-semibold text-ink transition-colors cursor-pointer"
                title="Switch between Buyer and Seller demo view"
              >
                <Building2 className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                <span className="hidden sm:inline">Switch to</span>
                <span>{session.role === "seller" ? "Buyer" : "Seller"}</span>
              </button>
            ) : null}

            {/* Notification Bell */}
            {session ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Notifications"
                  aria-expanded={notifOpen}
                  className="relative min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors cursor-pointer"
                >
                  <Bell className="h-5 w-5" />
                  {unreadNotifs > 0 ? (
                    <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-surface" />
                  ) : null}
                </button>

                {notifOpen ? (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setNotifOpen(false)}
                      aria-hidden="true"
                    />
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 z-40 rounded-2xl border border-border bg-surface shadow-elevated overflow-hidden">
                      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-ink">Notifications</span>
                          {unreadNotifs > 0 ? (
                            <Badge variant="accent">{unreadNotifs} new</Badge>
                          ) : null}
                        </div>
                        {unreadNotifs > 0 ? (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                          >
                            Mark all read
                          </button>
                        ) : null}
                      </div>
                      <div className="max-h-80 overflow-y-auto divide-y divide-border">
                        {notifications.length === 0 ? (
                          <p className="p-6 text-center text-sm text-ink-muted">
                            You&apos;re all caught up!
                          </p>
                        ) : (
                          notifications.map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => {
                                markNotificationRead(n.id);
                                setNotifOpen(false);
                                if (n.link) router.push(n.link);
                              }}
                              className={cn(
                                "w-full text-left px-4 py-3 hover:bg-surface-muted/70 transition-colors flex items-start gap-2.5 cursor-pointer",
                                !n.read && "bg-primary-soft/40"
                              )}
                            >
                              <span
                                className={cn(
                                  "mt-1.5 h-2 w-2 rounded-full shrink-0",
                                  n.read ? "bg-border-strong" : "bg-accent"
                                )}
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-ink">{n.title}</p>
                                <p className="text-xs text-ink-secondary mt-0.5 line-clamp-2">
                                  {n.message}
                                </p>
                                <p className="text-[11px] text-ink-muted mt-1">
                                  <RelativeTime isoDate={n.createdAt} />
                                </p>
                              </div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}

            {/* Theme toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-xl text-ink-secondary hover:bg-surface-muted hover:text-ink transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5 text-accent" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 w-full mx-auto max-w-7xl px-3 sm:px-6 py-4 sm:py-6 pb-24 md:pb-8">
        {children}
      </main>

      {/* Mobile Bottom Tab Navigation */}
      {session ? (
        <nav
          aria-label="Mobile bottom navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 border-t border-border bg-surface/95 backdrop-blur-md pb-safe"
        >
          <div className="grid grid-cols-5 items-center h-16 px-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "relative flex flex-col items-center justify-center min-h-[48px] rounded-xl gap-0.5 transition-colors",
                    active ? "text-primary" : "text-ink-muted hover:text-ink"
                  )}
                >
                  <div className="relative">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                    {item.badge && item.badge > 0 ? (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-accent text-accent-fg text-[10px] font-bold flex items-center justify-center">
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                  <span className="text-[11px] font-semibold leading-none">
                    {item.label}
                  </span>
                </Link>
              );
            })}
            {navItems.length === 4 ? (
              <button
                type="button"
                onClick={handleRoleToggle}
                className="flex flex-col items-center justify-center min-h-[48px] rounded-xl gap-0.5 text-ink-muted hover:text-ink cursor-pointer"
              >
                <Sparkles className="h-5 w-5 text-accent" aria-hidden="true" />
                <span className="text-[11px] font-semibold leading-none">Buyer</span>
              </button>
            ) : null}
          </div>
        </nav>
      ) : null}

      <AiAssistantDrawer />
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-canvas">{children}</div>}>
      <AppShellContent>{children}</AppShellContent>
    </Suspense>
  );
}
