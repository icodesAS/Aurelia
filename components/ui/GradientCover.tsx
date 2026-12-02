"use client";

import React, { useState } from "react";

interface GradientCoverProps {
  seed?: number;
  coverImage?: string;
  alt: string;
  className?: string;
}

export default function GradientCover({
  coverImage,
  alt,
  className = "h-48",
}: GradientCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-[var(--surface-2)] ${className}`}
      style={{
        background: "linear-gradient(145deg, #27221B 0%, #3A3227 100%)",
        outline: "var(--photo-outline)",
        outlineOffset: "-1px",
      }}
    >
      {coverImage && !imgFailed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={coverImage}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
