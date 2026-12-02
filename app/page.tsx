"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import LandingSections from "@/components/LandingSections";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
});

export default function LandingPage() {
  const { user, profile } = useAuth();
  const primaryHref = user ? (profile ? "/people" : "/onboarding") : "/login";

  return (
    <div className="relative">
      {/* Hero (no entrance animation delay) */}
      <section className="relative flex min-h-[76vh] flex-col items-center justify-center overflow-hidden px-5 py-16 text-center md:min-h-[82vh] md:px-6 md:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-[1072px] -translate-x-1/2 md:grid md:grid-cols-3 md:gap-6"
        >
          <div className="border-x border-[var(--line)] opacity-40" />
          <div className="border-r border-[var(--line)] opacity-40" />
          <div className="border-r border-[var(--line)] opacity-40" />
        </div>

        <div className="pointer-events-none absolute inset-0 opacity-70">
          <HeroScene />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              "radial-gradient(circle at center, transparent 0%, var(--ink) 88%)",
          }}
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <p className="text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--quiet)]">
            SHARED LIVING
          </p>

          <h1
            className="font-serif-display mt-4 text-[clamp(2.5rem,7vw,5rem)] font-normal text-[var(--cream)]"
            style={{ textWrap: "balance" }}
          >
            Find your{" "}
            <span className="italic text-[var(--accent-text)]">people.</span> Find
            your <span className="italic text-[var(--accent-text)]">place.</span>
          </h1>

          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[var(--muted)]">
            Finding a room is easy. Finding people you can actually live with is
            hard.
          </p>

          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Link
              href={primaryHref}
              className="inline-flex min-h-[48px] w-full max-w-[260px] items-center justify-center gap-2 rounded-[12px] bg-[var(--gold)] px-6 py-3 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] sm:w-auto"
            >
              <span>{user && profile ? "See your matches" : "Try Aurelia"}</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              href="/people"
              className="inline-flex min-h-[44px] items-center justify-center px-3 text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--cream)]"
            >
              See sample matches
            </Link>
          </div>

          <p className="mt-5 flex items-center justify-center gap-2.5 whitespace-nowrap text-[13px] text-[var(--quiet)]">
            <span>5 cities</span>
            <span aria-hidden="true" className="h-3 w-px bg-[var(--line-strong)]" />
            <span>7 lifestyle checks</span>
            <span aria-hidden="true" className="h-3 w-px bg-[var(--line-strong)]" />
            <span>Fair rent splits</span>
          </p>
        </div>
      </section>

      <LandingSections />
    </div>
  );
}
