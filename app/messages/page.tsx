import React, { Suspense } from "react";
import type { Metadata } from "next";
import { DirectMessagesView } from "@/components/chat/DirectMessagesView";
import { Skeleton } from "@/components/ui";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-4">
          <Skeleton className="h-9 w-40" />
          <Skeleton className="h-[520px] w-full rounded-2xl" />
        </div>
      }
    >
      <DirectMessagesView />
    </Suspense>
  );
}

