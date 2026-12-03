"use client";

import React, { Suspense, use } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { ListingWizard } from "@/components/seller/ListingWizard";
import { EmptyState, Skeleton } from "@/components/ui";

function EditListingContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const properties = useAppStore((s) => s.properties);
  const property = properties.find((p) => p.id === id);

  if (!property) {
    return (
      <EmptyState
        title="Listing not found"
        description="The property you tried to edit could not be found."
        actionLabel="Back to Seller Dashboard"
        onAction={() => router.push("/seller")}
      />
    );
  }

  return <ListingWizard editingProperty={property} />;
}

export default function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full rounded-2xl" />}>
      <EditListingContent params={params} />
    </Suspense>
  );
}
