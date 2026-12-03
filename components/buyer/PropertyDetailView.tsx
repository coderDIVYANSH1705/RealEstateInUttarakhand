"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck2,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  GitCompareArrows,
  Heart,
  Layers,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShieldCheck,
  Sparkles,
  TrendingDown,
} from "lucide-react";
import type { PropertyWithMatch } from "@/types";
import { APP_NAME } from "@/lib/config";
import { useAppStore } from "@/store/useAppStore";
import { fetchPropertyById } from "@/lib/api";
import { scorePropertyForBuyer } from "@/lib/matching";
import { cn, formatArea, formatINR } from "@/lib/utils";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  ScoreRing,
  Skeleton,
  useToast,
} from "@/components/ui";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { EmiCalculator } from "./EmiCalculator";
import { ScheduleVisitModal } from "./ScheduleVisitModal";
import { PropertyCard } from "./PropertyCard";

export function PropertyDetailView({ id }: { id: string }) {
  const router = useRouter();
  const { toast } = useToast();

  const buyerPreferences = useAppStore((s) => s.buyerPreferences);
  const properties = useAppStore((s) => s.properties);
  const sellerProfiles = useAppStore((s) => s.sellerProfiles);
  const savedIds = useAppStore((s) => s.savedIds);
  const compareIds = useAppStore((s) => s.compareIds);

  const recordPropertyView = useAppStore((s) => s.recordPropertyView);
  const toggleSaveProperty = useAppStore((s) => s.toggleSaveProperty);
  const toggleCompareProperty = useAppStore((s) => s.toggleCompareProperty);
  const sendMessage = useAppStore((s) => s.sendMessage);

  const [item, setItem] = useState<PropertyWithMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [visitModalOpen, setVisitModalOpen] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetchPropertyById(id, buyerPreferences);
        if (!active) return;
        setItem(res);
        if (res) recordPropertyView(res.property.id);
      } catch {
        if (active) setError("Could not load property details.");
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, buyerPreferences, recordPropertyView]);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-9 w-36" />
        <Skeleton className="h-72 sm:h-96 w-full rounded-3xl" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-56 w-full" />
          </div>
          <div className="lg:col-span-4">
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState description={error} onAction={() => router.refresh()} />;
  }

  if (!item) {
    return (
      <EmptyState
        title="Property not found"
        description="This listing may have been removed or sold."
        actionLabel="Back to Matches"
        onAction={() => router.push("/")}
      />
    );
  }

  const { property, match } = item;
  const seller = sellerProfiles.find((s) => s.id === property.sellerId);
  const isSaved = savedIds.includes(property.id);
  const isComparing = compareIds.includes(property.id);
  const images =
    property.images.length > 0
      ? property.images
      : ["https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop&q=80"];

  const similar = properties
    .filter(
      (p) =>
        p.id !== property.id &&
        p.status === "live" &&
        (p.city === property.city || p.type === property.type)
    )
    .slice(0, 3)
    .map((p) => ({
      property: p,
      match: scorePropertyForBuyer(p, buyerPreferences),
    }));

  const handleChat = () => {
    const threadId = sendMessage({
      propertyId: property.id,
      sellerId: property.sellerId,
      sellerName: seller?.name ?? "Verified Seller",
      text: `Hi ${seller?.name.split(" ")[0] ?? "there"}, I'm interested in "${property.title}" (${formatINR(property.priceInr, property.intent)}). Could you share floor plans and availability?`,
    });
    router.push(`/messages?thread=${threadId}`);
  };

  const handleSave = () => {
    const added = toggleSaveProperty(property.id);
    toast({
      title: added ? "Saved to Shortlist" : "Removed from Shortlist",
      variant: added ? "success" : "info",
    });
  };

  const handleCompare = () => {
    const res = toggleCompareProperty(property.id);
    if (res.limitReached) {
      toast({
        title: "Compare limit reached (3 max)",
        description: "Remove one property from Compare first.",
        variant: "error",
      });
      return;
    }
    toast({
      title: res.added ? "Added to Compare" : "Removed from Compare",
      variant: res.added ? "success" : "info",
    });
  };

  const furnishingLabel =
    property.furnishing === "semi_furnished"
      ? "Semi-Furnished"
      : property.furnishing === "furnished"
        ? "Fully Furnished"
        : "Unfurnished";

  return (
    <div className="space-y-6 pb-20 lg:pb-6">
      {/* Top Breadcrumb + Quick Actions */}
      <div className="flex items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          leftIcon={<ArrowLeft className="h-4 w-4" />}
        >
          Back
        </Button>

        <div className="flex items-center gap-2">
          <Button
            variant={isComparing ? "accent" : "outline"}
            size="sm"
            onClick={handleCompare}
            leftIcon={<GitCompareArrows className="h-4 w-4" />}
          >
            {isComparing ? "Comparing" : "Compare"}
          </Button>
          <Button
            variant={isSaved ? "accent" : "outline"}
            size="sm"
            onClick={handleSave}
            leftIcon={<Heart className={cn("h-4 w-4", isSaved && "fill-current")} />}
          >
            {isSaved ? "Saved" : "Save"}
          </Button>
        </div>
      </div>

      {/* Image Carousel */}
      <div className="space-y-2.5">
        <div className="relative h-64 sm:h-96 lg:h-[440px] w-full rounded-3xl overflow-hidden bg-surface-muted border border-border shadow-card">
          <PropertyImage
            src={images[activeImageIdx]}
            alt={`${property.title} photo ${activeImageIdx + 1}`}
            sizes="(max-width: 768px) 100vw, 1200px"
            priority
          />
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            {property.verified ? (
              <Badge variant="success">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified Listing
              </Badge>
            ) : null}
            {property.priceDropPercent ? (
              <Badge variant="accent">
                <TrendingDown className="h-3.5 w-3.5" />
                {property.priceDropPercent}% Price Drop
              </Badge>
            ) : null}
            <Badge variant="primary">
              {property.possession === "ready" ? "Ready to Move" : `Possession ${property.possessionDate ?? "Upcoming"}`}
            </Badge>
          </div>

          {images.length > 1 ? (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setActiveImageIdx((i) => (i - 1 + images.length) % images.length)
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-black/50 text-white hover:bg-black/75 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                className="absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] rounded-full bg-black/50 text-white hover:bg-black/75 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <span className="absolute bottom-3 right-4 rounded-full bg-black/60 text-white text-xs font-semibold px-3 py-1">
                {activeImageIdx + 1} / {images.length}
              </span>
            </>
          ) : null}
        </div>

        {images.length > 1 ? (
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={cn(
                  "relative h-16 w-24 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-all",
                  idx === activeImageIdx
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                <PropertyImage src={img} alt={`Thumbnail ${idx + 1}`} sizes="100px" />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-6">
          {/* Title + Price + Match Score */}
          <Card className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-baseline flex-wrap gap-2.5">
                  <span className="text-2xl sm:text-3xl font-extrabold text-ink">
                    {formatINR(property.priceInr, property.intent)}
                  </span>
                  <span className="text-sm font-semibold text-ink-muted">
                    ₹{property.pricePerSqFt.toLocaleString("en-IN")}/sq.ft
                  </span>
                  {property.negotiable ? (
                    <Badge variant="outline">Negotiable</Badge>
                  ) : null}
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-ink">
                  {property.title}
                </h1>
                <p className="flex items-center gap-1.5 text-sm text-ink-secondary">
                  <MapPin className="h-4 w-4 text-primary shrink-0" />
                  {property.address}
                </p>
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-primary-soft/50 border border-primary/20 px-3.5 py-2.5 shrink-0">
                <ScoreRing score={match.score} size={58} />
                <div>
                  <p className="text-xs font-bold text-primary flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-accent" />
                    {match.label}
                  </p>
                  <p className="text-[11px] text-ink-secondary">For your profile</p>
                </div>
              </div>
            </div>

            {match.reasons.length > 0 ? (
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-border">
                {match.reasons.map((reason) => (
                  <Badge key={reason} variant="primary">
                    ✓ {reason}
                  </Badge>
                ))}
              </div>
            ) : null}
          </Card>

          {/* Key Facts */}
          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold text-ink">Property Overview</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                {
                  label: "Configuration",
                  value: property.bhk > 0 ? `${property.bhk} BHK` : property.type.toUpperCase(),
                },
                { label: "Carpet / Super Area", value: formatArea(property.areaSqFt) },
                { label: "Furnishing", value: furnishingLabel },
                {
                  label: "Floor",
                  value:
                    property.totalFloors > 0
                      ? `${property.floor === 0 ? "Ground" : property.floor} of ${property.totalFloors}`
                      : "Independent Plot",
                },
                { label: "Facing", value: property.facing, icon: Compass },
                {
                  label: "Age",
                  value: property.ageYears === 0 ? "New Launch" : `${property.ageYears} yrs old`,
                },
                {
                  label: "Maintenance",
                  value:
                    property.maintenanceMonthly > 0
                      ? `₹${property.maintenanceMonthly.toLocaleString("en-IN")}/mo`
                      : "None",
                },
                {
                  label: "Possession",
                  value:
                    property.possession === "ready"
                      ? "Ready Now"
                      : property.possessionDate ?? "Under Construction",
                  icon: Layers,
                },
              ].map((fact) => (
                <div
                  key={fact.label}
                  className="rounded-xl bg-surface-muted/60 p-3 border border-border"
                >
                  <p className="text-[11px] font-medium text-ink-muted">{fact.label}</p>
                  <p className="text-sm font-bold text-ink mt-0.5">{fact.value}</p>
                </div>
              ))}
            </div>
            <p className="text-sm text-ink-secondary leading-relaxed pt-2">
              {property.description}
            </p>
          </Card>

          {/* Locality Highlights & Map Placeholder */}
          <Card className="p-5 space-y-4">
            <h2 className="text-base font-bold text-ink">Locality Highlights & Map</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {property.highlights.map((h) => (
                <div
                  key={h}
                  className="flex items-start gap-2 rounded-xl bg-primary-soft/40 px-3 py-2.5 text-xs font-medium text-ink"
                >
                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  <span>{h}</span>
                </div>
              ))}
            </div>

            {/* Interactive Map Placeholder */}
            <div className="relative h-52 rounded-2xl border border-border overflow-hidden bg-gradient-to-br from-primary-soft via-surface-muted to-accent-soft/50 flex flex-col items-center justify-center p-4 text-center">
              <div
                className="absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
                  backgroundSize: "24px 24px",
                }}
                aria-hidden="true"
              />
              <div className="relative z-10 flex flex-col items-center">
                <div className="h-12 w-12 rounded-2xl bg-primary text-primary-fg flex items-center justify-center shadow-md mb-2">
                  <Navigation className="h-5 w-5" />
                </div>
                <p className="text-sm font-bold text-ink">
                  {property.locality}, {property.city}
                </p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Coordinates: {property.coordinates.lat.toFixed(4)}° N,{" "}
                  {property.coordinates.lng.toFixed(4)}° E
                </p>
                <Badge variant="outline" className="mt-2 bg-surface">
                  Interactive Map Pin Ready (Leaflet / Google Maps pluggable)
                </Badge>
              </div>
            </div>
          </Card>

          {/* Amenities */}
          <Card className="p-5 space-y-3">
            <h2 className="text-base font-bold text-ink">
              Amenities ({property.amenities.length})
            </h2>
            <div className="flex flex-wrap gap-2">
              {property.amenities.map((amenity) => (
                <Badge key={amenity} variant="default" className="px-3 py-1.5 text-xs">
                  <Check className="h-3.5 w-3.5 text-success" />
                  {amenity}
                </Badge>
              ))}
            </div>
          </Card>

          {/* EMI Calculator */}
          <EmiCalculator propertyPrice={property.priceInr} />
        </div>

        {/* Desktop Sticky Seller & Action Sidebar */}
        <aside className="lg:col-span-4 space-y-4 lg:sticky lg:top-20">
          <Card elevated className="p-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 rounded-full overflow-hidden bg-surface-muted shrink-0">
                <PropertyImage src={seller?.avatar} alt={seller?.name ?? "Seller"} sizes="64px" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-bold text-ink truncate">
                    {seller?.name ?? "Verified Owner"}
                  </h3>
                  {seller?.verified ? (
                    <ShieldCheck className="h-4 w-4 text-success shrink-0" />
                  ) : null}
                </div>
                <p className="text-xs text-ink-muted truncate">
                  {seller?.agencyName ?? "Direct Seller"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-surface-muted/70 p-2.5">
                <span className="text-ink-muted block">Response Rate</span>
                <strong className="text-ink">{seller?.responseRate ?? 95}%</strong>
              </div>
              <div className="rounded-xl bg-surface-muted/70 p-2.5">
                <span className="text-ink-muted block">Avg. Reply</span>
                <strong className="text-ink">{seller?.responseTime ?? "Under 20m"}</strong>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <Button
                className="w-full"
                size="lg"
                onClick={handleChat}
                leftIcon={<MessageCircle className="h-4 w-4" />}
              >
                Chat with Seller
              </Button>
              <Button
                variant="accent"
                className="w-full"
                size="lg"
                onClick={() => setVisitModalOpen(true)}
                leftIcon={<CalendarCheck2 className="h-4 w-4" />}
              >
                Schedule Site Visit
              </Button>
              <a
                href={`tel:${seller?.phone ?? "+919845021490"}`}
                className="w-full min-h-[44px] rounded-xl border border-border-strong bg-surface hover:bg-surface-muted text-sm font-semibold text-ink inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Phone className="h-4 w-4 text-primary" />
                {seller?.phone ?? "+91 98450 21490"}
              </a>
            </div>
          </Card>

          <Card className="p-4 text-xs text-ink-secondary space-y-1.5">
            <p className="font-bold text-ink flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-success" />
              {APP_NAME} Trust Protection
            </p>
            <p>
              Title documents, RERA registration, and seller identity have been reviewed for demo authenticity.
            </p>
          </Card>
        </aside>
      </div>

      {/* Similar Properties */}
      {similar.length > 0 ? (
        <section className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-ink">Similar Homes You May Like</h2>
            <Link href="/" className="text-xs font-semibold text-primary hover:underline">
              Explore all
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {similar.map((sim) => (
              <PropertyCard
                key={sim.property.id}
                item={sim}
                isSaved={savedIds.includes(sim.property.id)}
                isComparing={compareIds.includes(sim.property.id)}
                onToggleSave={() => toggleSaveProperty(sim.property.id)}
                onToggleCompare={() => toggleCompareProperty(sim.property.id)}
              />
            ))}
          </div>
        </section>
      ) : null}

      {/* Mobile Sticky Action Bar */}
      <div className="lg:hidden fixed bottom-16 left-0 right-0 z-20 border-t border-border bg-surface/95 backdrop-blur-md px-3 py-2.5 flex items-center gap-2.5">
        <Button
          variant="outline"
          onClick={handleChat}
          className="flex-1"
          leftIcon={<MessageCircle className="h-4 w-4" />}
        >
          Chat Seller
        </Button>
        <Button
          variant="accent"
          onClick={() => setVisitModalOpen(true)}
          className="flex-1"
          leftIcon={<CalendarCheck2 className="h-4 w-4" />}
        >
          Schedule Visit
        </Button>
      </div>

      <ScheduleVisitModal
        open={visitModalOpen}
        onClose={() => setVisitModalOpen(false)}
        property={property}
      />
    </div>
  );
}

