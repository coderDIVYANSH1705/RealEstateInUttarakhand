import React, { Suspense } from "react";
import { PropertyDetailView } from "@/components/buyer/PropertyDetailView";
import { Skeleton } from "@/components/ui";

async function PropertyDetailAsync({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PropertyDetailView id={id} />;
}

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="space-y-6">
          <Skeleton className="h-9 w-36" />
          <Skeleton className="h-72 sm:h-96 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      }
    >
      <PropertyDetailAsync params={params} />
    </Suspense>
  );
}
