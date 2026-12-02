"use client";

import React from "react";
import { motion } from "motion/react";
import { ease, dur } from "@/lib/motion";
import Reveal from "@/components/landing/Reveal";

const STORY_FACTS = [
  {
    num: "5",
    label: "cities: Rajpura, Chandigarh, Mohali, Zirakpur, Panchkula",
  },
  { num: "7", label: "lifestyle areas compared" },
  { num: "2", label: "ways to split rent: fair or equal" },
  { num: "1", label: "tap to settle up" },
];

export default function OurStory() {
  return (
    <section
      id="story"
      className="mx-auto max-w-[1072px] scroll-mt-[72px] px-5 py-12 md:px-8 md:py-20"
    >
      <Reveal className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10">
        <div className="md:col-span-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
            OUR STORY
          </p>
          <h2 className="font-serif-display mt-3 text-[32px] leading-[36px] font-medium tracking-[-0.01em] text-[var(--cream)] md:text-[44px] md:leading-[48px]">
            We started with the <span className="italic">people</span>, not the
            listing.
          </h2>
        </div>

        <div className="space-y-4 text-[15px] leading-[24px] text-[var(--muted)] md:col-span-7 md:pt-7 md:text-base md:leading-[26px]">
          <p className="max-w-[52ch]">
            Most room-hunting apps stop at the photo and the price. Then you are
            left guessing who you will share a kitchen with.
          </p>
          <p className="max-w-[52ch]">
            Aurelia starts with the people. We compare how you sleep, clean, eat,
            host guests and handle noise. Then we put the home, the rent split
            and the chores in one place.
          </p>
        </div>
      </Reveal>

      <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-0 md:mt-14 md:grid-cols-4 md:gap-x-6">
        {STORY_FACTS.map((fact, idx) => (
          <div key={fact.label} className="relative py-5 md:py-8">
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: dur.standard,
                delay: idx * 0.06,
                ease,
              }}
              style={{ transformOrigin: "left" }}
              className="absolute left-0 right-0 top-0 h-px bg-[var(--line)]"
            />
            <Reveal index={idx}>
              <p className="num-lining text-[44px] leading-[48px] font-medium tracking-[-0.02em] text-[var(--cream)]">
                {fact.num}
              </p>
              <p className="mt-2 text-[13px] leading-[20px] text-[var(--muted)]">
                {fact.label}
              </p>
            </Reveal>
          </div>
        ))}
      </div>
    </section>
  );
}
