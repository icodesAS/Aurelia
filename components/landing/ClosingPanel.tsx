"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { useAuth } from "@/components/AuthProvider";
import { ease, dur } from "@/lib/motion";

export default function ClosingPanel() {
  const { user, profile } = useAuth();

  return (
    <section className="mx-auto max-w-[1072px] px-5 pb-12 pt-4 md:px-8 md:pb-20">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: dur.large, ease }}
        className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-2)] p-10 text-center md:p-[72px]"
      >
        <h2 className="font-serif-display text-[32px] leading-[36px] font-medium tracking-[-0.01em] text-[var(--cream)] md:text-[44px] md:leading-[48px]">
          Meet your <span className="italic">match</span>.
        </h2>
        <p className="mx-auto mt-3 max-w-[44ch] text-[15px] leading-[24px] text-[var(--muted)] md:text-base md:leading-[26px]">
          Answer nine questions and see who fits.
        </p>

        <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href={user && profile ? "/people" : "/onboarding"}
            className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--gold)] px-6 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] sm:w-auto"
          >
            <span>See your matches</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-[3px]" />
          </Link>
          <Link
            href="/explore"
            className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface)] px-6 text-sm font-medium text-[var(--cream)] transition-colors hover:border-[var(--accent-text)] sm:w-auto"
          >
            Browse homes
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
