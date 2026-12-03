"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { BuyerDiscovery } from "@/components/buyer/BuyerDiscovery";
import { MatchCardSkeleton, Skeleton } from "@/components/ui";

export default function HomePage() {
  const router = useRouter();
  const hasHydrated = useAppStore((s) => s._hasHydrated);
  const session = useAppStore((s) => s.session);

  useEffect(() => {
    if (hasHydrated && session?.role === "seller") {
      router.replace("/seller");
    }
  }, [hasHydrated, session, router]);

  if (!hasHydrated) {
    return (
      <div className="max-w-5xl mx-auto p-4 sm:p-8 space-y-6">
        <Skeleton className="h-12 w-64" />
        <MatchCardSkeleton />
      </div>
    );
  }

  if (!session) {
    return <AuthScreen />;
  }

  if (session.role === "seller") {
    return null;
  }

  return <BuyerDiscovery />;
}
