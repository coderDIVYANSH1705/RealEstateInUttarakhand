"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface PropertyImageProps {
  src?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export function PropertyImage({
  src,
  alt,
  className,
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
}: PropertyImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center bg-gradient-to-br from-primary/20 via-primary-soft to-accent-soft text-primary",
          className
        )}
        role="img"
        aria-label={alt}
      >
        <Building2 className="h-10 w-10 opacity-70" aria-hidden="true" />
        <span className="text-[11px] font-medium mt-1.5 opacity-80 px-3 text-center line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      onError={() => setHasError(true)}
      className={cn("object-cover", className)}
    />
  );
}

