"use client";

import React from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { seedUsers } from "@/lib/seed";
import { scoreMatch } from "@/lib/match";
import { DEFAULT_QUIZ_ANSWERS } from "@/lib/quiz";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
});

export default function LandingPage() {
  const { user, profile } = useAuth();

  const topPreview = seedUsers.slice(0, 2).map((u) => ({
    user: u,
    match: scoreMatch(profile?.answers ?? DEFAULT_QUIZ_ANSWERS, u.answers),
  }));

  const primaryHref = user ? (profile ? "/people" : "/onboarding") : "/login";

  return (
    <div className="relative">
      {/* Hero */}
      <section className="relative flex min-h-[76vh] flex-col items-center justify-center overflow-hidden px-5 py-16 text-center md:min-h-[82vh] md:px-6 md:py-24">
        {/* Faint architectural column lines on desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-[1120px] -translate-x-1/2 md:grid md:grid-cols-3 md:gap-6"
        >
          <div className="border-x border-white/[0.03]" />
          <div className="border-r border-white/[0.03]" />
          <div className="border-r border-white/[0.03]" />
        </div>

        <div className="pointer-events-none absolute inset-0 opacity-40">
          <HeroScene />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(circle_at_center,rgba(11,11,12,0.52)_0%,rgba(11,11,12,0.94)_100%)]"
        />

        <div className="relative z-10 mx-auto max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="text-[11px] font-medium tracking-[0.2em] uppercase text-[var(--quiet)]"
          >
            SHARED LIVING
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.05, ease: "easeOut" }}
            className="font-serif-display mt-4 text-[clamp(2.5rem,7vw,5rem)] font-normal text-[var(--cream)]"
            style={{ textWrap: "balance" }}
          >
            Find your <span className="italic text-[var(--gold-soft)]">people.</span>{" "}
            Find your <span className="italic text-[var(--gold-soft)]">place.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
            className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[var(--muted)]"
          >
            Finding a room is easy. Finding people you can actually live with is hard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15, ease: "easeOut" }}
            className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
            <Link
              href={primaryHref}
              className="inline-flex min-h-[48px] w-full max-w-[260px] items-center justify-center gap-2 rounded-[12px] bg-[var(--gold)] px-6 py-3 text-sm font-medium text-[#0B0B0C] transition-colors hover:bg-[var(--gold-soft)] sm:w-auto"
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
          </motion.div>
        </div>
      </section>

      {/* Three simple cards */}
      <section className="mx-auto max-w-[1120px] px-5 pb-16 pt-4 md:px-6 md:pb-24">
        <div className="mb-8 max-w-lg">
          <h2 className="font-serif-display text-2xl md:text-3xl text-[var(--cream)]">
            Smart matching you can see inside.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            One profile across roommate matching, home search, and monthly rent splits.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-6">
          <Link
            href="/people"
            className="group flex flex-col justify-between rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-colors hover:border-white/15"
          >
            <div>
              <h3 className="text-lg font-semibold text-[var(--cream)]">
                Find people
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                See how your sleep, cleanliness, and guest habits line up before you move in.
              </p>
            </div>
            <div className="mt-5 space-y-2 border-t border-[var(--line)] pt-4">
              {topPreview.map(({ user: u, match }) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-[var(--cream)]">{u.displayName}</span>
                  <span className="num-lining font-semibold text-[var(--gold)]">
                    {match.score}%
                  </span>
                </div>
              ))}
            </div>
          </Link>

          <Link
            href="/explore"
            className="group flex flex-col justify-between rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-colors hover:border-white/15"
          >
            <div>
              <h3 className="text-lg font-semibold text-[var(--cream)]">
                Find a home
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                Search in plain words like &ldquo;quiet 2BHK near campus under 18k&rdquo;.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4 text-xs text-[var(--muted)]">
              <span>Browse homes</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>

          <Link
            href="/home"
            className="group flex flex-col justify-between rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 transition-colors hover:border-white/15"
          >
            <div>
              <h3 className="text-lg font-semibold text-[var(--cream)]">
                Live together
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--muted)]">
                Split rent fairly by room size, track shared bills, and settle up in one tap.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4 text-xs text-[var(--muted)]">
              <span>Open household</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </div>
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--line)] py-8">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-5 text-xs text-[var(--quiet)] md:px-6">
          <span className="font-serif-display text-base tracking-[0.14em] text-[var(--cream)]">
            AURELIA
          </span>
          <span>Find your people. Find your place.</span>
        </div>
      </footer>
    </div>
  );
}
