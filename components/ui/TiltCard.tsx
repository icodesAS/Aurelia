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
      className={`relative overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--surface)] transition-colors duration-200 hover:border-white/15 ${
        onClick ? "cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
}
