"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImagePlus,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import type { Property } from "@/types";
import {
  AMENITIES_LIST,
  CITY_LOCALITIES,
  PROPERTY_TYPES,
  SUPPORTED_CITIES,
} from "@/lib/config";
import { formatArea, formatINR } from "@/lib/utils";
import { useAppStore } from "@/store/useAppStore";
import {
  Badge,
  Button,
  Card,
  Chip,
  Input,
  Select,
  Textarea,
  useToast,
} from "@/components/ui";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { evaluateListingQuality } from "./ListingQualityCard";

const SAMPLE_GALLERY_IMAGES = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&auto=format&fit=crop&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80",
];

const listingSchema = z.object({
  type: z.enum(["apartment", "villa", "plot", "independent_house", "commercial"]),
  intent: z.enum(["sale", "rent"]),
  title: z.string().min(8, "Title should be at least 8 characters"),
  city: z.string().min(2, "Select a city"),
  locality: z.string().min(2, "Enter or select a locality"),
  address: z.string().min(6, "Enter complete street/area address"),
  bhk: z.number().min(0).max(10),
  areaSqFt: z.number().min(200, "Area must be at least 200 sq.ft"),
  floor: z.number().min(0).max(99),
  totalFloors: z.number().min(0).max(99),
  ageYears: z.number().min(0).max(60),
  furnishing: z.enum(["unfurnished", "semi_furnished", "furnished"]),
  facing: z.string().min(2),
  possession: z.enum(["ready", "under_construction"]),
  possessionDate: z.string().optional(),
  priceInr: z.number().min(10000, "Enter expected price"),
  negotiable: z.boolean(),
  maintenanceMonthly: z.number().min(0),
  amenities: z.array(z.string()),
  images: z.array(z.string()).min(1, "Add at least 1 photo"),
  description: z.string().min(20, "Description should be at least 20 characters"),
  highlightsRaw: z.string().optional(),
});

type ListingFormData = z.infer<typeof listingSchema>;

const STEPS = [
  "Basics",
  "Location",
  "Details",
  "Pricing",
  "Amenities",
  "Photos",
  "Preview & Publish",
];

export function ListingWizard({ editingProperty }: { editingProperty?: Property }) {
  const router = useRouter();
  const { toast } = useToast();

  const sellerDraft = useAppStore((s) => s.sellerDraft);
  const saveSellerDraft = useAppStore((s) => s.saveSellerDraft);
  const publishListing = useAppStore((s) => s.publishListing);

  const [step, setStep] = useState(0);
  const [autosaveNote, setAutosaveNote] = useState<string | null>(null);

  const initialValues: ListingFormData = editingProperty
    ? {
        type: editingProperty.type,
        intent: editingProperty.intent,
        title: editingProperty.title,
        city: editingProperty.city,
        locality: editingProperty.locality,
        address: editingProperty.address,
        bhk: editingProperty.bhk,
        areaSqFt: editingProperty.areaSqFt,
        floor: editingProperty.floor,
        totalFloors: editingProperty.totalFloors,
        ageYears: editingProperty.ageYears,
        furnishing: editingProperty.furnishing,
        facing: editingProperty.facing,
        possession: editingProperty.possession,
        possessionDate: editingProperty.possessionDate ?? "",
        priceInr: editingProperty.priceInr,
        negotiable: editingProperty.negotiable,
        maintenanceMonthly: editingProperty.maintenanceMonthly,
        amenities: editingProperty.amenities,
        images: editingProperty.images,
        description: editingProperty.description,
        highlightsRaw: editingProperty.highlights.join("\n"),
      }
    : {
        type: sellerDraft?.type ?? "apartment",
        intent: sellerDraft?.intent ?? "sale",
        title: sellerDraft?.title ?? "",
        city: sellerDraft?.city ?? "Bengaluru",
        locality: sellerDraft?.locality ?? "Indiranagar",
        address: sellerDraft?.address ?? "",
        bhk: sellerDraft?.bhk ?? 3,
        areaSqFt: sellerDraft?.areaSqFt ?? 1650,
        floor: sellerDraft?.floor ?? 4,
        totalFloors: sellerDraft?.totalFloors ?? 12,
        ageYears: sellerDraft?.ageYears ?? 1,
        furnishing: sellerDraft?.furnishing ?? "semi_furnished",
        facing: sellerDraft?.facing ?? "East",
        possession: sellerDraft?.possession ?? "ready",
        possessionDate: sellerDraft?.possessionDate ?? "",
        priceInr: sellerDraft?.priceInr ?? 14500000,
        negotiable: sellerDraft?.negotiable ?? true,
        maintenanceMonthly: sellerDraft?.maintenanceMonthly ?? 4500,
        amenities: sellerDraft?.amenities ?? [
          "24x7 Security",
          "Covered Parking",
          "Power Backup",
        ],
        images: sellerDraft?.images ?? SAMPLE_GALLERY_IMAGES.slice(0, 2),
        description: sellerDraft?.description ?? "",
        highlightsRaw:
          sellerDraft?.highlights?.join("\n") ??
          "5 mins to Metro Station\nCorner sunlit balcony",
      };

  const {
    register,
    watch,
    setValue,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: initialValues,
    mode: "onChange",
  });

  const values = watch();

  // Autosave draft whenever values change (only for new listings)
  useEffect(() => {
    if (editingProperty) return;
    const timer = setTimeout(() => {
      saveSellerDraft({
        ...values,
        highlights: (values.highlightsRaw ?? "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setAutosaveNote("Draft autosaved");
    }, 500);
    return () => clearTimeout(timer);
  }, [values, editingProperty, saveSellerDraft]);

  const validateCurrentStep = async (): Promise<boolean> => {
    const fieldsByStep: (keyof ListingFormData)[][] = [
      ["type", "intent", "title"],
      ["city", "locality", "address"],
      ["bhk", "areaSqFt", "floor", "totalFloors", "ageYears", "furnishing", "facing", "possession"],
      ["priceInr", "maintenanceMonthly"],
      ["amenities"],
      ["images"],
      ["description"],
    ];
    return trigger(fieldsByStep[step]);
  };

  const handleNext = async () => {
    const ok = await validateCurrentStep();
    if (!ok) {
      toast({
        title: "Please fix highlighted fields",
        variant: "error",
      });
      return;
    }
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
  };

  const handleMockUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    const newUrls = files.map((file, i) => {
      // Create preview URL or fallback to curated architecture image
      try {
        return URL.createObjectURL(file);
      } catch {
        return SAMPLE_GALLERY_IMAGES[i % SAMPLE_GALLERY_IMAGES.length];
      }
    });
    setValue("images", [...values.images, ...newUrls], { shouldValidate: true });
    toast({
      title: `${files.length} photo${files.length > 1 ? "s" : ""} added`,
      variant: "success",
    });
  };

  const addSamplePhoto = (url: string) => {
    if (values.images.includes(url)) return;
    setValue("images", [...values.images, url], { shouldValidate: true });
  };

  const movePhoto = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= values.images.length) return;
    const next = [...values.images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setValue("images", next, { shouldValidate: true });
  };

  const removePhoto = (idx: number) => {
    const next = values.images.filter((_, i) => i !== idx);
    setValue("images", next, { shouldValidate: true });
  };

  const toggleAmenity = (amenity: string) => {
    const next = values.amenities.includes(amenity)
      ? values.amenities.filter((a) => a !== amenity)
      : [...values.amenities, amenity];
    setValue("amenities", next);
  };

  const submitWithStatus = (targetStatus: "live" | "draft") =>
    handleSubmit((data) => {
      const highlights = (data.highlightsRaw ?? "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);
      const pricePerSqFt = Math.round(data.priceInr / Math.max(1, data.areaSqFt));

      const saved = publishListing(
        {
          title: data.title,
          type: data.type,
          intent: data.intent,
          status: targetStatus,
          city: data.city,
          locality: data.locality,
          address: data.address,
          bhk: data.type === "plot" || data.type === "commercial" ? 0 : data.bhk,
          areaSqFt: data.areaSqFt,
          priceInr: data.priceInr,
          pricePerSqFt,
          negotiable: data.negotiable,
          maintenanceMonthly: data.maintenanceMonthly,
          floor: data.floor,
          totalFloors: data.totalFloors,
          ageYears: data.ageYears,
          furnishing: data.furnishing,
          facing: data.facing,
          possession: data.possession,
          possessionDate: data.possessionDate || undefined,
          amenities: data.amenities,
          images: data.images,
          description: data.description,
          highlights:
            highlights.length > 0
              ? highlights
              : ["Verified Seller Listing", `${data.locality} prime location`],
          coordinates: { lat: 12.9716, lng: 77.5946 },
        },
        editingProperty?.id
      );

      toast({
        title:
          targetStatus === "live"
            ? editingProperty
              ? "Listing Updated!"
              : "Listing Published Live!"
            : "Saved to Drafts",
        description: saved.title,
        variant: "success",
      });
      router.push("/seller");
    });

  const localitySuggestions = CITY_LOCALITIES[values.city] ?? [];
  const highlightsList = (values.highlightsRaw ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
  const quality = evaluateListingQuality({
    imagesCount: values.images.length,
    amenitiesCount: values.amenities.length,
    descriptionLength: values.description.length,
    highlightsCount: highlightsList.length,
    verified: true,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => router.push("/seller")}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Dashboard
          </Button>
          <h1 className="text-lg sm:text-xl font-extrabold text-ink">
            {editingProperty ? "Edit Property" : "List Your Property"}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {autosaveNote ? (
            <span className="text-xs text-ink-muted hidden sm:inline">
              ✓ {autosaveNote}
            </span>
          ) : null}
          <Badge variant="primary">Quality: {quality.score}/100</Badge>
        </div>
      </div>

      {/* Stepper Progress */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-primary">
            Step {step + 1} of {STEPS.length}: {STEPS[step]}
          </span>
          <span className="text-ink-muted">
            {Math.round(((step + 1) / STEPS.length) * 100)}%
          </span>
        </div>
        <div className="h-2 w-full rounded-full bg-surface-muted overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pt-1">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                idx === step
                  ? "bg-primary text-primary-fg"
                  : idx < step
                    ? "bg-primary-soft text-primary"
                    : "bg-surface-muted text-ink-muted"
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>
      </Card>

      {/* Form Card */}
      <Card elevated className="p-5 sm:p-6 space-y-5">
        {step === 0 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-ink">Basic Information</h2>
            <div className="grid grid-cols-2 gap-3">
              {(["sale", "rent"] as const).map((intentOpt) => (
                <button
                  key={intentOpt}
                  type="button"
                  onClick={() => setValue("intent", intentOpt)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-all ${
                    values.intent === intentOpt
                      ? "border-primary bg-primary-soft/60 ring-1 ring-primary"
                      : "border-border-strong bg-surface"
                  }`}
                >
                  <p className="text-sm font-bold text-ink capitalize">
                    For {intentOpt}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {intentOpt === "sale" ? "Outright ownership" : "Monthly lease"}
                  </p>
                </button>
              ))}
            </div>

            <Select
              label="Property Type"
              value={values.type}
              onChange={(e) =>
                setValue("type", e.target.value as ListingFormData["type"])
              }
              options={PROPERTY_TYPES.map((pt) => ({
                value: pt.value,
                label: pt.label,
              }))}
            />

            <Input
              label="Listing Headline"
              placeholder="e.g., Sunlit 3 BHK Corner Sky Apartment near Metro"
              error={errors.title?.message}
              {...register("title")}
            />
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-ink">Location Details</h2>
            <Select
              label="City"
              value={values.city}
              onChange={(e) => {
                const nextCity = e.target.value;
                setValue("city", nextCity);
                const firstLoc = CITY_LOCALITIES[nextCity]?.[0] ?? "";
                if (firstLoc) setValue("locality", firstLoc);
              }}
              options={SUPPORTED_CITIES.map((c) => ({ value: c, label: c }))}
              error={errors.city?.message}
            />

            <div className="space-y-2">
              <Input
                label="Locality / Neighborhood"
                placeholder="e.g., Indiranagar"
                error={errors.locality?.message}
                {...register("locality")}
              />
              {localitySuggestions.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {localitySuggestions.map((loc) => (
                    <Chip
                      key={loc}
                      compact
                      selected={values.locality === loc}
                      onClick={() =>
                        setValue("locality", loc, { shouldValidate: true })
                      }
                    >
                      {loc}
                    </Chip>
                  ))}
                </div>
              ) : null}
            </div>

            <Input
              label="Full Street / Project Address"
              placeholder="e.g., 12th Main, HAL 2nd Stage, Indiranagar"
              error={errors.address?.message}
              {...register("address")}
            />
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-ink">Specifications & Layout</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {values.type !== "plot" && values.type !== "commercial" ? (
                <Input
                  label="BHK"
                  type="number"
                  min={1}
                  max={8}
                  error={errors.bhk?.message}
                  {...register("bhk", { valueAsNumber: true })}
                />
              ) : null}
              <Input
                label="Area (sq.ft)"
                type="number"
                min={200}
                error={errors.areaSqFt?.message}
                {...register("areaSqFt", { valueAsNumber: true })}
              />
              <Input
                label="Floor Number"
                type="number"
                min={0}
                {...register("floor", { valueAsNumber: true })}
              />
              <Input
                label="Total Floors"
                type="number"
                min={0}
                {...register("totalFloors", { valueAsNumber: true })}
              />
              <Input
                label="Property Age (Years)"
                type="number"
                min={0}
                {...register("ageYears", { valueAsNumber: true })}
              />
              <Select
                label="Facing"
                value={values.facing}
                onChange={(e) => setValue("facing", e.target.value)}
                options={[
                  { value: "East", label: "East" },
                  { value: "North", label: "North" },
                  { value: "North-East", label: "North-East" },
                  { value: "West", label: "West" },
                  { value: "South-East", label: "South-East" },
                ]}
              />
              <Select
                label="Furnishing"
                value={values.furnishing}
                onChange={(e) =>
                  setValue(
                    "furnishing",
                    e.target.value as ListingFormData["furnishing"]
                  )
                }
                options={[
                  { value: "unfurnished", label: "Unfurnished" },
                  { value: "semi_furnished", label: "Semi-Furnished" },
                  { value: "furnished", label: "Fully Furnished" },
                ]}
              />
              <Select
                label="Possession Status"
                value={values.possession}
                onChange={(e) =>
                  setValue(
                    "possession",
                    e.target.value as ListingFormData["possession"]
                  )
                }
                options={[
                  { value: "ready", label: "Ready to Move" },
                  { value: "under_construction", label: "Under Construction" },
                ]}
              />
            </div>
            {values.possession === "under_construction" ? (
              <Input
                label="Expected Possession Date"
                placeholder="e.g., Dec 2027"
                {...register("possessionDate")}
              />
            ) : null}
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-ink">Pricing & Charges</h2>
            <Input
              label={
                values.intent === "rent"
                  ? "Monthly Rent (INR)"
                  : "Expected Total Price (INR)"
              }
              type="number"
              step={100000}
              error={errors.priceInr?.message}
              hint={`Formatted: ${formatINR(values.priceInr || 0, values.intent)} · ₹${Math.round((values.priceInr || 0) / Math.max(1, values.areaSqFt || 1)).toLocaleString("en-IN")}/sq.ft`}
              {...register("priceInr", { valueAsNumber: true })}
            />

            <Input
              label="Monthly Maintenance (INR)"
              type="number"
              min={0}
              {...register("maintenanceMonthly", { valueAsNumber: true })}
            />

            <label className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-surface-muted/40 cursor-pointer">
              <div>
                <span className="text-sm font-semibold text-ink block">
                  Price Negotiable
                </span>
                <span className="text-xs text-ink-muted">
                  Show a Negotiable tag to attract serious offers
                </span>
              </div>
              <input
                type="checkbox"
                checked={values.negotiable}
                onChange={(e) => setValue("negotiable", e.target.checked)}
                className="h-5 w-5 accent-primary cursor-pointer"
              />
            </label>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Amenities</h2>
              <Badge variant="primary">{values.amenities.length} selected</Badge>
            </div>
            <p className="text-xs text-ink-secondary">
              Select 5+ amenities to maximize match score with buyer wishlists.
            </p>
            <div className="flex flex-wrap gap-2">
              {AMENITIES_LIST.map((amenity) => (
                <Chip
                  key={amenity}
                  showCheck
                  selected={values.amenities.includes(amenity)}
                  onClick={() => toggleAmenity(amenity)}
                >
                  {amenity}
                </Chip>
              ))}
            </div>
          </div>
        ) : null}

        {step === 5 ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-ink">Property Photos</h2>
              <Badge variant={values.images.length >= 4 ? "success" : "warning"}>
                {values.images.length} added
              </Badge>
            </div>

            <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border-strong bg-surface-muted/40 p-6 text-center cursor-pointer hover:border-primary transition-colors">
              <Upload className="h-7 w-7 text-primary mb-2" />
              <span className="text-sm font-bold text-ink">
                Click to upload photos (mock preview)
              </span>
              <span className="text-xs text-ink-muted mt-0.5">
                PNG, JPG supported · Reorder photos below (first photo is cover)
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleMockUpload}
                className="hidden"
              />
            </label>

            {errors.images?.message ? (
              <p className="text-xs font-medium text-danger">{errors.images.message}</p>
            ) : null}

            {/* Current photos with reorder controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {values.images.map((img, idx) => (
                <div
                  key={`${img}-${idx}`}
                  className="rounded-xl border border-border overflow-hidden bg-surface"
                >
                  <div className="relative h-36 w-full bg-surface-muted">
                    <PropertyImage src={img} alt={`Listing photo ${idx + 1}`} />
                    {idx === 0 ? (
                      <Badge variant="accent" className="absolute top-2 left-2">
                        Cover Photo
                      </Badge>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between px-2.5 py-2">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePhoto(idx, -1)}
                        aria-label="Move photo left"
                        className="p-1.5 rounded-lg border border-border hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === values.images.length - 1}
                        onClick={() => movePhoto(idx, 1)}
                        aria-label="Move photo right"
                        className="p-1.5 rounded-lg border border-border hover:bg-surface-muted disabled:opacity-40 cursor-pointer"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePhoto(idx)}
                      aria-label="Remove photo"
                      className="p-1.5 rounded-lg text-danger hover:bg-danger-soft/40 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick sample photo library for instant demo */}
            <div className="space-y-2 pt-2">
              <span className="text-xs font-semibold text-ink-muted flex items-center gap-1.5">
                <ImagePlus className="h-3.5 w-3.5" />
                Or add sample architectural photos:
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1">
                {SAMPLE_GALLERY_IMAGES.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => addSamplePhoto(url)}
                    className="relative h-14 w-20 rounded-lg overflow-hidden border border-border hover:border-primary shrink-0 cursor-pointer"
                  >
                    <PropertyImage src={url} alt={`Sample ${idx + 1}`} sizes="80px" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {step === 6 ? (
          <div className="space-y-5">
            <h2 className="text-lg font-bold text-ink flex items-center gap-2">
              <Eye className="h-5 w-5 text-primary" />
              Description & Final Preview
            </h2>

            <Textarea
              label="Property Description"
              placeholder="Highlight natural light, society culture, floor plan, and nearby landmarks..."
              error={errors.description?.message}
              {...register("description")}
            />

            <Textarea
              label="Key Locality Highlights (one per line)"
              placeholder="5 mins to Metro&#10;Adjacent to park"
              {...register("highlightsRaw")}
            />

            {/* Preview Card */}
            <div className="rounded-2xl border border-primary/30 bg-primary-soft/20 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-primary">
                  Buyer Card Preview
                </span>
                <Badge variant="success">Quality {quality.score}/100</Badge>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 rounded-xl bg-surface p-3 border border-border">
                <div className="relative h-32 sm:w-44 rounded-lg overflow-hidden bg-surface-muted shrink-0">
                  <PropertyImage
                    src={values.images[0]}
                    alt={values.title || "Preview"}
                    sizes="200px"
                  />
                </div>
                <div className="space-y-1 min-w-0">
                  <p className="text-lg font-extrabold text-ink">
                    {formatINR(values.priceInr || 0, values.intent)}
                  </p>
                  <p className="text-sm font-bold text-ink line-clamp-1">
                    {values.title || "Your Property Headline"}
                  </p>
                  <p className="text-xs text-ink-secondary">
                    {values.locality}, {values.city} ·{" "}
                    {values.bhk > 0 ? `${values.bhk} BHK · ` : ""}
                    {formatArea(values.areaSqFt || 0)}
                  </p>
                  <div className="flex flex-wrap gap-1 pt-1">
                    {values.amenities.slice(0, 4).map((a) => (
                      <Badge key={a} variant="default" className="text-[10px]">
                        {a}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {/* Wizard Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-border">
          <Button
            variant="outline"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            leftIcon={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>

          <div className="flex items-center gap-2">
            {step === STEPS.length - 1 ? (
              <>
                <Button
                  variant="secondary"
                  onClick={submitWithStatus("draft")}
                  leftIcon={<Save className="h-4 w-4" />}
                >
                  Save Draft
                </Button>
                <Button
                  variant="accent"
                  onClick={submitWithStatus("live")}
                  leftIcon={<Check className="h-4 w-4" />}
                >
                  {editingProperty ? "Save & Publish" : "Publish Live"}
                </Button>
              </>
            ) : (
              <Button
                onClick={handleNext}
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Continue
              </Button>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}

