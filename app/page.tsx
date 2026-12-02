"use client";

import React, { useRef } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useAuth } from "@/components/AuthProvider";
import { ease, dur } from "@/lib/motion";
import FeaturedHomes from "@/components/landing/FeaturedHomes";
import HowItWorks from "@/components/landing/HowItWorks";
import SeeItWork from "@/components/landing/SeeItWork";
import OurStory from "@/components/landing/OurStory";
import ResidentStories from "@/components/landing/ResidentStories";
import ClosingPanel from "@/components/landing/ClosingPanel";
import SiteFooter from "@/components/layout/SiteFooter";

const HeroScene = dynamic(() => import("@/components/three/HeroScene"), {
  ssr: false,
});

export default function LandingPage() {
  const { user, profile } = useAuth();
  const primaryHref = user ? (profile ? "/people" : "/onboarding") : "/login";

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  // Ring group moves down 15% of hero distance and fades to 40% opacity
  const canvasY = useTransform(scrollYProgress, [0, 1], ["0%", "15%"]);
  const canvasOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.4]);

  return (
    <div className="relative">
      {/* 1. HERO #top */}
      <section
        id="top"
        ref={heroRef}
        className="relative flex min-h-[78vh] flex-col items-center justify-center overflow-hidden px-5 py-16 text-center md:min-h-[84vh] md:px-8 md:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-full max-w-[1072px] -translate-x-1/2 md:grid md:grid-cols-3 md:gap-6"
        >
          <div className="border-x border-[var(--line)] opacity-40" />
          <div className="border-r border-[var(--line)] opacity-40" />
          <div className="border-r border-[var(--line)] opacity-40" />
        </div>

        <motion.div
          style={{ y: canvasY, opacity: canvasOpacity }}
          className="pointer-events-none absolute inset-0"
        >
          <HeroScene />
        </motion.div>

        {/* Soft readability fade between canvas and text */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1] opacity-70"
          style={{
            background:
              "radial-gradient(ellipse 55% 45% at 50% 50%, var(--ink) 0%, transparent 70%)",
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
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: dur.large, ease }}
                className="block"
              >
                Find your{" "}
                <span className="italic text-[var(--accent-text)]">people.</span>
              </motion.span>
            </span>
            <span className="block overflow-hidden">
              <motion.span
                initial={{ y: "100%" }}
                animate={{ y: "0%" }}
                transition={{ duration: dur.large, delay: 0.08, ease }}
                className="block"
              >
                Find your{" "}
                <span className="italic text-[var(--accent-text)]">place.</span>
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: dur.standard, delay: 0.3, ease }}
            className="mx-auto mt-5 max-w-md text-base leading-relaxed text-[var(--muted)]"
          >
            Finding a room is easy. Finding people you can actually live with is
            hard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: dur.standard, delay: 0.36, ease }}
            className="mt-8 flex flex-col items-center gap-4 sm:flex-row sm:justify-center"
          >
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
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: dur.standard, delay: 0.42, ease }}
            className="mt-5 flex items-center justify-center gap-2.5 whitespace-nowrap text-[13px] text-[var(--quiet)]"
          >
            <span>5 cities</span>
            <span aria-hidden="true" className="h-3 w-px bg-[var(--line-strong)]" />
            <span>7 lifestyle checks</span>
            <span aria-hidden="true" className="h-3 w-px bg-[var(--line-strong)]" />
            <span>Fair rent splits</span>
          </motion.p>
        </div>
      </section>

      {/* 2. FEATURED HOMES #homes */}
      <FeaturedHomes />

      {/* 3. HOW IT WORKS #how-it-works */}
      <HowItWorks />

      {/* 4. SEE IT WORK #see-it-work */}
      <SeeItWork />

      {/* 5. OUR STORY + TRUST NUMBERS #story */}
      <OurStory />

      {/* 6. RESIDENT STORIES #stories */}
      <ResidentStories />

      {/* 7. CLOSING PANEL */}
      <ClosingPanel />

      {/* 8. STUDIO FOOTER #contact */}
      <SiteFooter />
    </div>
  );
}
