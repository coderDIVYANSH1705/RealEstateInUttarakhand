"use client";

import React, { useEffect, useState } from "react";
import { formatRelativeTime } from "@/lib/utils";

export function RelativeTime({ isoDate }: { isoDate: string }) {
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    setNowMs(Date.now());
  }, []);

  if (nowMs === null) {
    return (
      <span>
        {new Date(isoDate).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        })}
      </span>
    );
  }

  return <span>{formatRelativeTime(isoDate, nowMs)}</span>;
}

