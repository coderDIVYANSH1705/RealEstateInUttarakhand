"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Bookmark, Clock, GitCompareArrows, Trash2 } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { scorePropertyForBuyer } from "@/lib/matching";
import { Badge, Button, Card, EmptyState, Tabs, useToast } from "@/components/ui";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { PropertyCard } from "./PropertyCard";

export function SavedView() {
  const router = useRouter();
  const { toast } = useToast();

  const properties = useAppStore((s) => s.properties);
  const buyerPreferences = useAppStore((s) => s.buyerPreferences);
  const savedIds = useAppStore((s) => s.savedIds);
  const recentlyViewedIds = useAppStore((s) => s.recentlyViewedIds);
  const savedSearches = useAppStore((s) => s.savedSearches);
  const compareIds = useAppStore((s) => s.compareIds);

  const toggleSaveProperty = useAppStore((s) => s.toggleSaveProperty);
  const toggleCompareProperty = useAppStore((s) => s.toggleCompareProperty);
  const removeSavedSearch = useAppStore((s) => s.removeSavedSearch);

  const [tab, setTab] = useState<"shortlist" | "recent" | "searches">("shortlist");

  const savedItems = useMemo(
    () =>
      savedIds
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((property) => ({
          property,
          match: scorePropertyForBuyer(property, buyerPreferences),
        })),
    [savedIds, properties, buyerPreferences]
  );

  const recentItems = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => properties.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .map((property) => ({
          property,
          match: scorePropertyForBuyer(property, buyerPreferences),
        })),
    [recentlyViewedIds, properties, buyerPreferences]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-ink">
            Saved & Activity
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Your shortlisted homes, recently viewed listings, and match alerts.
          </p>
        </div>
        {compareIds.length > 0 ? (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => router.push("/compare")}
            leftIcon={<GitCompareArrows className="h-4 w-4" />}
          >
            Compare ({compareIds.length}/3)
          </Button>
        ) : null}
      </div>

      <Tabs
        layoutId="saved-tabs"
        activeId={tab}
        onChange={(id) => setTab(id as typeof tab)}
        items={[
          {
            id: "shortlist",
            label: "Shortlist",
            badge: savedItems.length,
            icon: <Bookmark className="h-4 w-4" />,
          },
          {
            id: "recent",
            label: "Recently Viewed",
            badge: recentItems.length,
            icon: <Clock className="h-4 w-4" />,
          },
          {
            id: "searches",
            label: "Saved Searches",
            badge: savedSearches.length,
            icon: <Bell className="h-4 w-4" />,
          },
        ]}
      />

      {tab === "shortlist" ? (
        savedItems.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-7 w-7" />}
            title="No shortlisted properties yet"
            description="Swipe right or tap the heart icon on any home to save it here."
            actionLabel="Explore Matches"
            onAction={() => router.push("/")}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {savedItems.map((item) => (
              <PropertyCard
                key={item.property.id}
                item={item}
                isSaved
                isComparing={compareIds.includes(item.property.id)}
                onToggleSave={() => toggleSaveProperty(item.property.id)}
                onToggleCompare={() => toggleCompareProperty(item.property.id)}
              />
            ))}
          </div>
        )
      ) : null}

      {tab === "recent" ? (
        recentItems.length === 0 ? (
          <EmptyState
            icon={<Clock className="h-7 w-7" />}
            title="No recently viewed homes"
            description="Open any property detail page and it will appear here for quick reference."
            actionLabel="Discover Homes"
            onAction={() => router.push("/")}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentItems.map((item) => (
              <PropertyCard
                key={item.property.id}
                item={item}
                isSaved={savedIds.includes(item.property.id)}
                isComparing={compareIds.includes(item.property.id)}
                onToggleSave={() => toggleSaveProperty(item.property.id)}
                onToggleCompare={() => toggleCompareProperty(item.property.id)}
              />
            ))}
          </div>
        )
      ) : null}

      {tab === "searches" ? (
        savedSearches.length === 0 ? (
          <EmptyState
            icon={<Bell className="h-7 w-7" />}
            title="No saved searches"
            description="Save a filter combination on the All tab to get instant alerts when matching homes drop."
            actionLabel="Browse Listings"
            onAction={() => router.push("/")}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedSearches.map((search) => (
              <Card key={search.id} className="p-4 flex items-start justify-between gap-3">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-ink">{search.name}</h3>
                    {search.newMatchesCount > 0 ? (
                      <Badge variant="accent">
                        {search.newMatchesCount} New Match
                        {search.newMatchesCount > 1 ? "es" : ""}
                      </Badge>
                    ) : null}
                  </div>
                  <p className="text-xs text-ink-secondary">{search.summary}</p>
                  <p className="text-[11px] text-ink-muted">
                    Checked <RelativeTime isoDate={search.lastChecked} />
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => router.push("/")}
                  >
                    View
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Delete saved search"
                    onClick={() => {
                      removeSavedSearch(search.id);
                      toast({ title: "Saved search removed", variant: "info" });
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-danger" />
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )
      ) : null}
    </div>
  );
}

