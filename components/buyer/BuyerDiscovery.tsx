"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import {
  BellPlus,
  GitCompareArrows,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Wrench,
} from "lucide-react";
import type { PropertyFilters, PropertyWithMatch } from "@/types";
import { APP_NAME } from "@/lib/config";
import { useAppStore } from "@/store/useAppStore";
import { fetchFilteredProperties, fetchMatchedProperties } from "@/lib/api";
import { formatINR } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  Input,
  MatchCardSkeleton,
  Modal,
  PropertyCardSkeleton,
  Select,
  useToast,
} from "@/components/ui";
import { CategoryBar, type FeedCategory } from "./CategoryBar";
import { MatchCard } from "./MatchCard";
import { PropertyCard } from "./PropertyCard";
import { FilterPanel } from "./FilterPanel";

const DEFAULT_FILTERS: PropertyFilters = {
  query: "",
  category: "all",
  city: "all",
  locality: "all",
  minPrice: 0,
  maxPrice: 55000000,
  bhk: null,
  furnishing: "all",
  possession: "all",
  amenities: [],
  sortBy: "relevance",
};

export function BuyerDiscovery() {
  const router = useRouter();
  const { toast } = useToast();

  const session = useAppStore((s) => s.session);
  const buyerPreferences = useAppStore((s) => s.buyerPreferences);
  const savedIds = useAppStore((s) => s.savedIds);
  const compareIds = useAppStore((s) => s.compareIds);
  const dismissedIds = useAppStore((s) => s.dismissedIds);
  const sellerProfiles = useAppStore((s) => s.sellerProfiles);

  const toggleSaveProperty = useAppStore((s) => s.toggleSaveProperty);
  const dismissProperty = useAppStore((s) => s.dismissProperty);
  const resetDismissed = useAppStore((s) => s.resetDismissed);
  const toggleCompareProperty = useAppStore((s) => s.toggleCompareProperty);
  const addSavedSearch = useAppStore((s) => s.addSavedSearch);
  const sendMessage = useAppStore((s) => s.sendMessage);

  const [category, setCategory] = useState<FeedCategory>("matches");
  const [filters, setFilters] = useState<PropertyFilters>(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [matchesViewMode, setMatchesViewMode] = useState<"deck" | "grid">("deck");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);

  const [matchesData, setMatchesData] = useState<PropertyWithMatch[]>([]);
  const [allData, setAllData] = useState<PropertyWithMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (category === "matches") {
        const res = await fetchMatchedProperties(buyerPreferences, "all");
        setMatchesData(res);
      } else {
        const nextFilters: PropertyFilters = {
          ...filters,
          category: category === "all" ? "all" : category,
        };
        const res = await fetchFilteredProperties(nextFilters, buyerPreferences);
        setAllData(res);
      }
    } catch {
      setError("Could not load listings right now.");
    } finally {
      setLoading(false);
    }
  }, [category, buyerPreferences, filters]);

  useEffect(() => {
    loadFeed();
  }, [loadFeed]);

  // Buyer profile completeness calculation
  const completeness = useMemo(() => {
    let score = 20;
    if (buyerPreferences.cities.length > 0) score += 20;
    if (buyerPreferences.localities.length > 0) score += 15;
    if (buyerPreferences.propertyTypes.length > 0) score += 15;
    if (buyerPreferences.bhkOptions.length > 0) score += 15;
    if (buyerPreferences.amenities.length > 0) score += 15;
    return Math.min(100, score);
  }, [buyerPreferences]);

  const handleSave = (propertyId: string, title: string) => {
    const added = toggleSaveProperty(propertyId);
    toast({
      title: added ? "Saved to Shortlist" : "Removed from Shortlist",
      description: title,
      variant: added ? "success" : "info",
    });
  };

  const handleDismiss = (propertyId: string) => {
    dismissProperty(propertyId);
    setMatchesData((prev) => prev.filter((item) => item.property.id !== propertyId));
    toast({
      title: "Hidden from Matches",
      description: "We'll tune future recommendations accordingly.",
      variant: "info",
    });
  };

  const handleCompare = (propertyId: string, title: string) => {
    const res = toggleCompareProperty(propertyId);
    if (res.limitReached) {
      toast({
        title: "Compare limit reached (3 max)",
        description: "Remove one property on the Compare page before adding another.",
        variant: "error",
      });
      return;
    }
    toast({
      title: res.added ? "Added to Compare" : "Removed from Compare",
      description: title,
      variant: res.added ? "success" : "info",
    });
  };

  const handleChatSeller = (item: PropertyWithMatch) => {
    const seller = sellerProfiles.find((s) => s.id === item.property.sellerId);
    const threadId = sendMessage({
      propertyId: item.property.id,
      sellerId: item.property.sellerId,
      sellerName: seller?.name ?? "Verified Seller",
      text: `Hi! I matched ${item.match.score}% with "${item.property.title}" on ${APP_NAME} and would love to know more.`,
    });
    router.push(`/messages?thread=${threadId}`);
  };

  const handleSaveSearch = () => {
    const parts = [
      filters.city === "all" ? "All Cities" : filters.city,
      filters.bhk ? `${filters.bhk} BHK` : "Any BHK",
      `Up to ${formatINR(filters.maxPrice)}`,
    ];
    addSavedSearch(
      filters.query ? `"${filters.query}"` : `${parts[0]} ${parts[1]}`,
      parts.join(" · "),
      filters
    );
    toast({
      title: "Search alert saved!",
      description: "We'll notify you when matching properties drop or go live.",
      variant: "success",
    });
  };

  const activeFilterCount =
    (filters.city !== "all" ? 1 : 0) +
    (filters.locality !== "all" ? 1 : 0) +
    (filters.bhk !== null ? 1 : 0) +
    (filters.furnishing !== "all" ? 1 : 0) +
    (filters.possession !== "all" ? 1 : 0) +
    filters.amenities.length +
    (filters.maxPrice < 55000000 ? 1 : 0);

  return (
    <div className="space-y-5">
      {/* Welcome / Completeness Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-ink">
              {category === "matches"
                ? `Curated Matches for ${session?.name.split(" ")[0] ?? "You"}`
                : "Explore Verified Homes"}
            </h1>
            <Badge variant="accent" className="hidden sm:inline-flex">
              {completeness}% Profile
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
            Budget {formatINR(buyerPreferences.budgetMin)} –{" "}
            {formatINR(buyerPreferences.budgetMax)} ·{" "}
            {buyerPreferences.cities.join(", ") || "All India"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/profile">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Wrench className="h-3.5 w-3.5" />}
            >
              Tune Preferences
            </Button>
          </Link>
          {compareIds.length > 0 ? (
            <Link href="/compare">
              <Button
                variant="secondary"
                size="sm"
                leftIcon={<GitCompareArrows className="h-3.5 w-3.5" />}
              >
                Compare ({compareIds.length})
              </Button>
            </Link>
          ) : null}
        </div>
      </div>

      {/* Category Bar — Matches selected first */}
      <CategoryBar
        active={category}
        onSelect={(cat) => {
          setCategory(cat);
          if (cat !== "matches") {
            setFilters((prev) => ({
              ...prev,
              category: cat === "all" ? "all" : cat,
            }));
          }
        }}
        matchCount={matchesData.length}
      />

      {error ? (
        <ErrorState description={error} onAction={loadFeed} />
      ) : category === "matches" ? (
        /* MATCHES VIEW */
        <section aria-label="Matched properties" className="space-y-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs sm:text-sm text-ink-secondary">
              {matchesViewMode === "deck"
                ? "Swipe right to Save, swipe left to Pass — or browse all ranked matches."
                : `Showing ${matchesData.length} properties ranked by match score.`}
            </p>
            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-surface p-1">
              <button
                type="button"
                onClick={() => setMatchesViewMode("deck")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  matchesViewMode === "deck"
                    ? "bg-primary text-primary-fg"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                Swipe Deck
              </button>
              <button
                type="button"
                onClick={() => setMatchesViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  matchesViewMode === "grid"
                    ? "bg-primary text-primary-fg"
                    : "text-ink-secondary hover:text-ink"
                }`}
              >
                All Ranked
              </button>
            </div>
          </div>

          {loading ? (
            matchesViewMode === "deck" ? (
              <MatchCardSkeleton />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[1, 2, 3].map((i) => (
                  <PropertyCardSkeleton key={i} />
                ))}
              </div>
            )
          ) : matchesData.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-7 w-7" />}
              title="You've reviewed all current matches!"
              description={
                dismissedIds.length > 0
                  ? "You can restore skipped listings or adjust your budget/cities to discover more homes."
                  : "Try widening your budget or cities in Preferences."
              }
              actionLabel={dismissedIds.length > 0 ? "Restore Skipped" : "Edit Preferences"}
              onAction={() => {
                if (dismissedIds.length > 0) {
                  resetDismissed();
                  loadFeed();
                } else {
                  router.push("/profile");
                }
              }}
              secondaryActionLabel="Browse All Listings"
              onSecondaryAction={() => setCategory("all")}
            />
          ) : matchesViewMode === "deck" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Interactive Swipe Deck */}
              <div className="lg:col-span-6 space-y-3">
                <div className="relative max-w-xl mx-auto">
                  <AnimatePresence mode="popLayout">
                    {matchesData.slice(0, 1).map((topMatch) => (
                      <MatchCard
                        key={topMatch.property.id}
                        item={topMatch}
                        draggable
                        isSaved={savedIds.includes(topMatch.property.id)}
                        onSave={() =>
                          handleSave(topMatch.property.id, topMatch.property.title)
                        }
                        onDismiss={() => handleDismiss(topMatch.property.id)}
                        onChat={() => handleChatSeller(topMatch)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
                <p className="text-center text-xs text-ink-muted">
                  Tip: Drag card left to Pass or right to Save · {matchesData.length} matches remaining
                </p>
              </div>

              {/* Up Next Queue on Desktop / Below on Mobile */}
              <div className="lg:col-span-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-ink-muted">
                    Up Next in Your Matches
                  </h2>
                  {dismissedIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        resetDismissed();
                        loadFeed();
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Restore {dismissedIds.length} skipped
                    </button>
                  ) : null}
                </div>
                <div className="space-y-3">
                  {matchesData.slice(1, 5).map((item) => (
                    <PropertyCard
                      key={item.property.id}
                      item={item}
                      layout="list"
                      isSaved={savedIds.includes(item.property.id)}
                      isComparing={compareIds.includes(item.property.id)}
                      onToggleSave={() =>
                        handleSave(item.property.id, item.property.title)
                      }
                      onToggleCompare={() =>
                        handleCompare(item.property.id, item.property.title)
                      }
                    />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {matchesData.map((item) => (
                <MatchCard
                  key={item.property.id}
                  item={item}
                  isSaved={savedIds.includes(item.property.id)}
                  onSave={() => handleSave(item.property.id, item.property.title)}
                  onDismiss={() => handleDismiss(item.property.id)}
                  onChat={() => handleChatSeller(item)}
                />
              ))}
            </div>
          )}
        </section>
      ) : (
        /* ALL / CATEGORY BROWSING VIEW */
        <section aria-label="Browse all listings" className="space-y-4">
          {/* Search + Sort + Filter Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex-1">
              <Input
                placeholder="Search city, locality, project name..."
                value={filters.query}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, query: e.target.value }))
                }
                leftIcon={<Search className="h-4 w-4" />}
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <Button
                variant="outline"
                onClick={() => setFilterDrawerOpen(true)}
                className="lg:hidden"
                leftIcon={<SlidersHorizontal className="h-4 w-4" />}
              >
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </Button>

              <div className="w-44">
                <Select
                  aria-label="Sort listings"
                  value={filters.sortBy}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      sortBy: e.target.value as PropertyFilters["sortBy"],
                    }))
                  }
                  options={[
                    { value: "relevance", label: "Sort: Match Score" },
                    { value: "price_asc", label: "Price: Low to High" },
                    { value: "price_desc", label: "Price: High to Low" },
                    { value: "newest", label: "Newest Listed" },
                  ]}
                />
              </div>

              <div className="hidden sm:flex items-center rounded-xl border border-border bg-surface p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  className={`p-2 rounded-lg cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-primary text-primary-fg"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  className={`p-2 rounded-lg cursor-pointer ${
                    viewMode === "list"
                      ? "bg-primary text-primary-fg"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
              </div>

              <Button
                variant="secondary"
                onClick={handleSaveSearch}
                leftIcon={<BellPlus className="h-4 w-4" />}
              >
                Save Search
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Desktop Side Filter Panel */}
            <aside className="hidden lg:block lg:col-span-3 sticky top-20">
              <Card className="p-4">
                <FilterPanel
                  filters={filters}
                  onChange={setFilters}
                  onReset={() => setFilters(DEFAULT_FILTERS)}
                />
              </Card>
            </aside>

            {/* Results Area */}
            <div className="lg:col-span-9 space-y-4">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>
                  Showing <strong className="text-ink">{allData.length}</strong>{" "}
                  properties
                </span>
                {activeFilterCount > 0 ? (
                  <button
                    type="button"
                    onClick={() => setFilters(DEFAULT_FILTERS)}
                    className="font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Clear {activeFilterCount} filters
                  </button>
                ) : null}
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <PropertyCardSkeleton key={i} />
                  ))}
                </div>
              ) : allData.length === 0 ? (
                <EmptyState
                  title="No properties match those filters"
                  description="Try loosening your budget, city, or BHK filters to see more verified homes."
                  actionLabel="Reset All Filters"
                  onAction={() => {
                    setCategory("all");
                    setFilters(DEFAULT_FILTERS);
                  }}
                />
              ) : (
                <div
                  className={
                    viewMode === "list"
                      ? "space-y-4"
                      : "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
                  }
                >
                  {allData.map((item) => (
                    <PropertyCard
                      key={item.property.id}
                      item={item}
                      layout={viewMode}
                      isSaved={savedIds.includes(item.property.id)}
                      isComparing={compareIds.includes(item.property.id)}
                      onToggleSave={() =>
                        handleSave(item.property.id, item.property.title)
                      }
                      onToggleCompare={() =>
                        handleCompare(item.property.id, item.property.title)
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Filter Bottom Sheet */}
          <Modal
            open={filterDrawerOpen}
            onClose={() => setFilterDrawerOpen(false)}
            title="Filter Properties"
            subtitle="Match scores update dynamically"
            footer={
              <Button
                className="w-full"
                onClick={() => setFilterDrawerOpen(false)}
              >
                Show {allData.length} Results
              </Button>
            }
          >
            <FilterPanel
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />
          </Modal>
        </section>
      )}
    </div>
  );
}

