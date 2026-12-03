"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  CheckCircle2,
  Edit3,
  Eye,
  MessageSquare,
  PauseCircle,
  PlayCircle,
  PlusCircle,
  Trash2,
  Users,
} from "lucide-react";
import type { ListingStatus, Property } from "@/types";
import { useAppStore } from "@/store/useAppStore";
import { rankBuyersForProperty } from "@/lib/matching";
import { formatArea, formatINR } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Tabs,
  useToast,
} from "@/components/ui";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ListingQualityCard } from "./ListingQualityCard";
import { MatchedBuyersModal } from "./MatchedBuyersModal";

const STATUS_BADGE: Record<
  ListingStatus,
  { label: string; variant: "success" | "warning" | "default" | "info" }
> = {
  live: { label: "Live", variant: "success" },
  under_review: { label: "Under Review", variant: "warning" },
  draft: { label: "Draft", variant: "default" },
  sold: { label: "Sold", variant: "info" },
};

export function SellerDashboard() {
  const router = useRouter();
  const { toast } = useToast();

  const session = useAppStore((s) => s.session);
  const properties = useAppStore((s) => s.properties);
  const buyerProfiles = useAppStore((s) => s.buyerProfiles);
  const threads = useAppStore((s) => s.threads);
  const siteVisits = useAppStore((s) => s.siteVisits);

  const updateListingStatus = useAppStore((s) => s.updateListingStatus);
  const deleteListing = useAppStore((s) => s.deleteListing);

  const [statusFilter, setStatusFilter] = useState<"all" | ListingStatus>("all");
  const [selectedForBuyers, setSelectedForBuyers] = useState<Property | null>(null);

  const sellerId = session?.id ?? "seller-1";
  const myListings = useMemo(
    () => properties.filter((p) => p.sellerId === sellerId),
    [properties, sellerId]
  );

  const filteredListings = useMemo(
    () =>
      statusFilter === "all"
        ? myListings
        : myListings.filter((p) => p.status === statusFilter),
    [myListings, statusFilter]
  );

  const analytics = useMemo(() => {
    const views = myListings.reduce((a, p) => a + p.views, 0);
    const saves = myListings.reduce((a, p) => a + p.saves, 0);
    const inquiries = myListings.reduce((a, p) => a + p.inquiriesCount, 0);
    const matchedBuyers = myListings
      .filter((p) => p.status === "live")
      .reduce(
        (acc, p) =>
          acc +
          rankBuyersForProperty(buyerProfiles, p).filter((m) => m.match.score >= 65)
            .length,
        0
      );
    return { views, saves, inquiries, matchedBuyers };
  }, [myListings, buyerProfiles]);

  const sellerThreads = useMemo(
    () => threads.filter((t) => t.sellerId === sellerId),
    [threads, sellerId]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
            Seller Studio · {session?.name ?? "Vikramaditya Mehta"}
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Track listing performance, match with high-intent buyers, and manage inquiries.
          </p>
        </div>
        <Link href="/seller/new">
          <Button
            variant="accent"
            leftIcon={<PlusCircle className="h-4 w-4" />}
          >
            List New Property
          </Button>
        </Link>
      </div>

      {/* Analytics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Total Views", value: analytics.views, icon: Eye, tone: "text-primary bg-primary-soft" },
          { label: "Shortlists", value: analytics.saves, icon: Bookmark, tone: "text-accent bg-accent-soft" },
          { label: "Inquiries", value: analytics.inquiries, icon: MessageSquare, tone: "text-info bg-info-soft" },
          {
            label: "Matched Buyers (65%+)",
            value: analytics.matchedBuyers,
            icon: Users,
            tone: "text-success bg-success-soft",
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-4 flex items-center gap-3">
              <div
                className={`h-11 w-11 rounded-2xl flex items-center justify-center shrink-0 ${stat.tone}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-ink-muted truncate">{stat.label}</p>
                <p className="text-xl sm:text-2xl font-extrabold text-ink">
                  {stat.value.toLocaleString("en-IN")}
                </p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Status Filter Tabs */}
      <Tabs
        layoutId="seller-status-tabs"
        activeId={statusFilter}
        onChange={(id) => setStatusFilter(id as typeof statusFilter)}
        items={[
          { id: "all", label: "All Listings", badge: myListings.length },
          {
            id: "live",
            label: "Live",
            badge: myListings.filter((p) => p.status === "live").length,
          },
          {
            id: "under_review",
            label: "Under Review",
            badge: myListings.filter((p) => p.status === "under_review").length,
          },
          {
            id: "draft",
            label: "Drafts",
            badge: myListings.filter((p) => p.status === "draft").length,
          },
          {
            id: "sold",
            label: "Sold",
            badge: myListings.filter((p) => p.status === "sold").length,
          },
        ]}
      />

      {/* Listings + Inquiries Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          {filteredListings.length === 0 ? (
            <EmptyState
              title="No listings in this status"
              description="Create a new property listing in under 2 minutes with our guided wizard."
              actionLabel="List Property"
              onAction={() => router.push("/seller/new")}
            />
          ) : (
            filteredListings.map((prop) => {
              const badgeInfo = STATUS_BADGE[prop.status];
              const buyerMatches = rankBuyersForProperty(buyerProfiles, prop).filter(
                (b) => b.match.score >= 60
              );

              return (
                <Card key={prop.id} className="p-4 sm:p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative h-40 sm:h-32 sm:w-48 rounded-2xl overflow-hidden bg-surface-muted shrink-0">
                      <PropertyImage src={prop.images[0]} alt={prop.title} sizes="240px" />
                      <Badge
                        variant={badgeInfo.variant}
                        className="absolute top-2.5 left-2.5 shadow-xs"
                      >
                        {badgeInfo.label}
                      </Badge>
                    </div>

                    <div className="flex-1 min-w-0 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <Link
                            href={`/properties/${prop.id}`}
                            className="text-base font-bold text-ink hover:text-primary line-clamp-1"
                          >
                            {prop.title}
                          </Link>
                          <p className="text-xs text-ink-secondary">
                            {prop.locality}, {prop.city} ·{" "}
                            {prop.bhk > 0 ? `${prop.bhk} BHK · ` : ""}
                            {formatArea(prop.areaSqFt)}
                          </p>
                        </div>
                        <p className="text-base font-extrabold text-primary shrink-0">
                          {formatINR(prop.priceInr, prop.intent)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                        <span>{prop.views} views</span>
                        <span>·</span>
                        <span>{prop.saves} saves</span>
                        <span>·</span>
                        <span>{prop.inquiriesCount} inquiries</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => setSelectedForBuyers(prop)}
                          leftIcon={<Users className="h-3.5 w-3.5" />}
                        >
                          Matched Buyers ({buyerMatches.length})
                        </Button>
                        <Link href={`/seller/edit/${prop.id}`}>
                          <Button
                            size="sm"
                            variant="outline"
                            leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                          >
                            Edit
                          </Button>
                        </Link>
                        {prop.status === "live" ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              updateListingStatus(prop.id, "under_review");
                              toast({ title: "Listing paused", variant: "info" });
                            }}
                            leftIcon={<PauseCircle className="h-3.5 w-3.5" />}
                          >
                            Pause
                          </Button>
                        ) : prop.status !== "sold" ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              updateListingStatus(prop.id, "live");
                              toast({ title: "Listing is now Live!", variant: "success" });
                            }}
                            leftIcon={<PlayCircle className="h-3.5 w-3.5 text-success" />}
                          >
                            Publish Live
                          </Button>
                        ) : null}
                        {prop.status !== "sold" ? (
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              updateListingStatus(prop.id, "sold");
                              toast({ title: "Marked as Sold", variant: "success" });
                            }}
                            leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          >
                            Mark Sold
                          </Button>
                        ) : null}
                        <Button
                          size="sm"
                          variant="ghost"
                          aria-label="Delete listing"
                          onClick={() => {
                            deleteListing(prop.id);
                            toast({ title: "Listing deleted", variant: "info" });
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-danger" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {prop.status !== "sold" ? <ListingQualityCard property={prop} /> : null}
                </Card>
              );
            })
          )}
        </div>

        {/* Inquiries & Visits Sidebar */}
        <aside className="lg:col-span-4 space-y-4">
          <Card className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
                Buyer Inquiries Inbox
              </h2>
              <Link href="/messages" className="text-xs font-semibold text-primary hover:underline">
                Open Inbox
              </Link>
            </div>
            {sellerThreads.length === 0 ? (
              <p className="text-xs text-ink-muted py-3">
                No buyer messages yet. Publish a listing to start receiving inquiries.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {sellerThreads.map((t) => {
                  const lastMsg = t.messages[t.messages.length - 1];
                  return (
                    <Link
                      key={t.id}
                      href={`/messages?thread=${t.id}`}
                      className="block py-3 hover:bg-surface-muted/40 rounded-lg px-1.5 -mx-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-ink">{t.buyerName}</span>
                        <span className="text-[11px] text-ink-muted">
                          <RelativeTime isoDate={t.lastMessageAt} />
                        </span>
                      </div>
                      <p className="text-xs text-ink-secondary line-clamp-2 mt-0.5">
                        {lastMsg?.text}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-4 space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
              Upcoming Site Visits
            </h2>
            {siteVisits.length === 0 ? (
              <p className="text-xs text-ink-muted">No visits scheduled.</p>
            ) : (
              <div className="space-y-2.5">
                {siteVisits.slice(0, 4).map((v) => {
                  const prop = properties.find((p) => p.id === v.propertyId);
                  return (
                    <div
                      key={v.id}
                      className="rounded-xl bg-surface-muted/60 p-3 border border-border text-xs"
                    >
                      <p className="font-bold text-ink truncate">
                        {prop?.title ?? "Listing"}
                      </p>
                      <p className="text-ink-secondary mt-0.5">
                        {v.date} · {v.timeSlot}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </aside>
      </div>

      <MatchedBuyersModal
        property={selectedForBuyers}
        onClose={() => setSelectedForBuyers(null)}
      />
    </div>
  );
}

