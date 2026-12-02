"use client";

import React from "react";

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  glowGold?: boolean;
  onClick?: () => void;
}

export default function TiltCard({
  children,
  className = "",
  onClick,
}: TiltCardProps) {
  return (
    <div
      onClick={onClick}
      className={`card-surface relative overflow-hidden rounded-[16px] transition-colors duration-200 hover:border-[var(--line-strong)] ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
