"use client";

import React, { use } from "react";
import { PropertyDetailView } from "@/components/buyer/PropertyDetailView";

export default function PropertyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <PropertyDetailView id={id} />;
}

