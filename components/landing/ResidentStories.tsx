"use client";

import React from "react";
import { motion } from "motion/react";
import { ease, dur } from "@/lib/motion";
import Reveal from "@/components/landing/Reveal";

const RESIDENT_STORIES = [
  {
    quote:
      "The match told us to agree on cleaning early. We did it in week one, and nobody ever had to nag.",
    name: "Aarav S.",
    meta: "21, Rajpura",
    initials: "AS",
  },
  {
    quote:
      "I stopped doing rent maths in my head. It showed me why my room costs a little more, so nobody argued.",
    name: "Meher K.",
    meta: "24, Mohali",
    initials: "MK",
  },
  {
    quote:
      "I typed 'quiet 2BHK near campus under 18k' and the homes actually fit. It felt like asking a person.",
    name: "Tanvir G.",
    meta: "22, Rajpura",
    initials: "TG",
  },
];

export default function ResidentStories() {
  return (
    <section
      id="stories"
      className="mx-auto max-w-[1072px] scroll-mt-[72px] px-5 py-12 md:px-8 md:py-20"
    >
      <Reveal>
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
          RESIDENT STORIES
        </p>
        <h2 className="font-serif-display mt-3 text-[32px] leading-[36px] font-medium tracking-[-0.01em] text-[var(--cream)] md:text-[44px] md:leading-[48px]">
          Small things, <span className="italic">done right</span>.
        </h2>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-[24px] text-[var(--muted)] md:text-base md:leading-[26px]">
          What housemates say once the moving boxes are gone.
        </p>
      </Reveal>

      <div className="mt-8 divide-y divide-[var(--line)] md:mt-10 md:grid md:grid-cols-3 md:divide-x md:divide-y-0">
        {RESIDENT_STORIES.map((story, idx) => (
          <Reveal
            key={story.name}
            index={idx}
            className="py-7 first:pt-2 last:pb-2 md:px-8 md:py-2 md:first:pl-0 md:last:pr-0"
          >
            <p className="text-base leading-[26px] text-[var(--cream)]">
              &ldquo;{story.quote}&rdquo;
            </p>
            <div className="mt-5 flex items-center gap-3">
              <motion.span
                initial={{ scale: 0.8, opacity: 0 }}
                whileInView={{ scale: 1, opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: dur.standard,
                  delay: 0.12 + idx * 0.06,
                  ease,
                }}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--cream)]"
              >
                {story.initials}
              </motion.span>
              <div>
                <p className="text-sm font-medium text-[var(--cream)]">
                  {story.name}
                </p>
                <p className="text-xs text-[var(--quiet)]">{story.meta}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <p className="mt-6 text-xs text-[var(--quiet)]">
        Sample stories shown for this demo.
      </p>
    </section>
  );
}
