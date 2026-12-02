"use client";

import React, { useRef, useState } from "react";
import { Check } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { ease, dur } from "@/lib/motion";
import Reveal from "@/components/landing/Reveal";

const STEPS = [
  {
    num: "01",
    title: "Tell us how you live",
    text: "Nine quick questions about sleep, cleanliness, food, guests and noise. There are no right answers.",
  },
  {
    num: "02",
    title: "Meet people who fit",
    text: "Every person and home gets a match score. You see why you click and what to talk through first.",
  },
  {
    num: "03",
    title: "Share the home fairly",
    text: "Split rent by room size, track shared bills, settle up in one tap, and rotate chores.",
  },
];

const QUESTION_ROWS = [
  {
    label: "Sleep",
    options: ["Early bird", "Night owl", "Flexible"],
    selected: "Early bird",
  },
  {
    label: "Tidiness",
    options: ["Relaxed", "Tidy", "Spotless"],
    selected: "Tidy",
  },
  {
    label: "Noise",
    options: ["Quiet home", "Some noise", "Lively"],
    selected: "Quiet home",
  },
];

const SPLIT_ROWS = [
  { name: "You", amount: "₹10,548", pct: 44, color: "var(--person-1)" },
  { name: "Simran", amount: "₹7,337", pct: 31, color: "var(--person-2)" },
  { name: "Ananya", amount: "₹6,115", pct: 25, color: "var(--person-3)" },
];

function StaticMiniVisual({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div
        aria-hidden="true"
        className="card-surface space-y-2.5 rounded-[16px] p-4"
      >
        {QUESTION_ROWS.map((row) => (
          <div key={row.label} className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--quiet)]">{row.label}</span>
            <div className="flex flex-wrap justify-end gap-1.5">
              {row.options.map((opt) => {
                const isSel = opt === row.selected;
                return (
                  <span
                    key={opt}
                    className={`inline-flex items-center gap-1 rounded-[8px] border px-2 py-1 text-[11px] font-medium ${
                      isSel
                        ? "border-[var(--accent-text)] bg-[var(--surface-2)] text-[var(--cream)]"
                        : "border-[var(--line)] text-[var(--muted)]"
                    }`}
                  >
                    {isSel && <Check className="h-2.5 w-2.5 text-[var(--accent-text)]" />}
                    {opt}
                  </span>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (step === 1) {
    const r = 24;
    const c = 2 * Math.PI * r;
    const offset = c - 0.83 * c;
    return (
      <div
        aria-hidden="true"
        className="card-surface space-y-3 rounded-[16px] p-4"
      >
        <div className="flex items-center gap-3.5">
          <div className="relative flex h-14 w-14 shrink-0 items-center justify-center">
            <svg width={56} height={56} viewBox="0 0 56 56" className="-rotate-90">
              <circle
                cx={28}
                cy={28}
                r={r}
                fill="none"
                stroke="var(--ring-track)"
                strokeWidth={3.5}
              />
              <motion.circle
                cx={28}
                cy={28}
                r={r}
                fill="none"
                stroke="var(--accent-text)"
                strokeWidth={3.5}
                strokeDasharray={c}
                initial={{ strokeDashoffset: c }}
                whileInView={{ strokeDashoffset: offset }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.6, ease }}
                strokeLinecap="round"
              />
            </svg>
            <span className="num-lining absolute text-xs font-semibold text-[var(--cream)]">
              83%
            </span>
          </div>
          <div>
            <p className="text-xs font-semibold text-[var(--cream)]">Strong match</p>
            <p className="text-xs text-[var(--muted)]">
              Likely to get along with ease
            </p>
          </div>
        </div>
        <div className="space-y-1.5 border-t border-[var(--line)] pt-2.5 text-xs text-[var(--muted)]">
          <p>• You are both early birds</p>
          <p>• You are both quiet-home people</p>
          <p>• You are both vegetarian</p>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="card-surface space-y-3 rounded-[16px] p-4"
    >
      {SPLIT_ROWS.map((row) => (
        <div key={row.name} className="flex items-center gap-3">
          <span className="w-14 text-xs text-[var(--muted)]">{row.name}</span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--ring-track)]">
            <motion.div
              className="h-full rounded-full"
              style={{ backgroundColor: row.color }}
              initial={{ width: "0%" }}
              whileInView={{ width: `${row.pct * 1.8}%` }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.6, ease }}
            />
          </div>
          <span className="num-lining w-16 text-right text-xs font-medium text-[var(--cream)]">
            {row.amount}
          </span>
        </div>
      ))}
      <div className="flex items-center justify-between border-t border-[var(--line)] pt-2.5 text-xs">
        <span className="flex items-center gap-2 text-[var(--quiet)] line-through">
          <span className="flex h-4 w-4 items-center justify-center rounded bg-[var(--good)] text-white">
            <Check className="h-2.5 w-2.5" />
          </span>
          Clean the bathroom
        </span>
        <span className="text-[11px] text-[var(--quiet)]">Done</span>
      </div>
    </div>
  );
}

function PinnedDesktopScene() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  const [activeStep, setActiveStep] = useState<0 | 1 | 2>(0);
  const [pillCount, setPillCount] = useState(1);
  const [choreTicked, setChoreTicked] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    const nextStep: 0 | 1 | 2 = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
    if (nextStep !== activeStep) setActiveStep(nextStep);

    const nextPills = p >= 0.22 ? 3 : p >= 0.12 ? 2 : 1;
    if (nextPills !== pillCount) setPillCount(nextPills);

    const nextTick = p >= 0.85;
    if (nextTick !== choreTicked) setChoreTicked(nextTick);
  });

  const ringR = 38;
  const ringC = 2 * Math.PI * ringR;
  const donutR = 54;
  const donutC = 2 * Math.PI * donutR;

  return (
    <div ref={sectionRef} className="relative h-[210svh]">
      <div className="sticky top-14 flex h-[calc(100svh-56px)] items-center">
        <div className="mx-auto grid w-full max-w-[1072px] grid-cols-12 items-center gap-10 px-8">
          {/* Left 5 columns: Eyebrow, Heading, Steps */}
          <div className="col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
              HOW IT WORKS
            </p>
            <h2 className="font-serif-display mt-3 text-[44px] leading-[48px] font-medium tracking-[-0.01em] text-[var(--cream)]">
              Three steps to a <span className="italic">calmer</span> home.
            </h2>

            <div className="relative mt-10 space-y-6">
              <div
                aria-hidden="true"
                className="absolute bottom-4 left-[13.5px] top-4 w-px bg-[var(--line)]"
              />
              <motion.div
                aria-hidden="true"
                style={{ scaleY: scrollYProgress, transformOrigin: "top" }}
                className="absolute bottom-4 left-[13.5px] top-4 w-px bg-[var(--accent-text)]"
              />

              {STEPS.map((step, idx) => {
                const isActive = activeStep === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => {
                      setActiveStep(idx as 0 | 1 | 2);
                      if (idx === 0) setPillCount(3);
                      if (idx === 2) setChoreTicked(true);
                    }}
                    className={`relative flex w-full items-start gap-4 text-left transition-opacity duration-200 ${
                      isActive ? "opacity-100" : "opacity-40 hover:opacity-75"
                    }`}
                  >
                    <span
                      className={`num-lining relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors ${
                        isActive
                          ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--on-accent)]"
                          : "border-[var(--line-strong)] bg-[var(--ink)] text-[var(--cream)]"
                      }`}
                    >
                      {step.num}
                    </span>
                    <div>
                      <h3 className="text-[17px] font-semibold text-[var(--cream)]">
                        {step.title}
                      </h3>
                      <p className="mt-1 text-[14px] leading-[22px] text-[var(--muted)]">
                        {step.text}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right 7 columns: Single Stage Card with exclusive AnimatePresence */}
          <div className="col-span-7">
            <div className="card-surface relative flex h-[460px] max-h-[520px] w-full flex-col justify-center overflow-hidden rounded-[24px] p-8">
              <AnimatePresence mode="wait">
                {activeStep === 0 && (
                  <motion.div
                    key="stage-0"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease }}
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
                      Step 01 · Your daily rhythm
                    </p>
                    <div className="mt-5 space-y-3.5">
                      {QUESTION_ROWS.map((row, rowIdx) => (
                        <div
                          key={row.label}
                          className="rounded-[16px] border border-[var(--line)] bg-[var(--surface-2)]/60 p-4"
                        >
                          <p className="mb-2.5 text-xs font-medium text-[var(--muted)]">
                            {row.label}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {row.options.map((opt) => {
                              const isSelected =
                                opt === row.selected && pillCount > rowIdx;
                              return (
                                <motion.span
                                  key={opt}
                                  animate={isSelected ? { scale: [1, 1.04, 1] } : {}}
                                  transition={{ duration: dur.quick, ease }}
                                  className={`inline-flex items-center gap-1.5 rounded-[10px] border px-3.5 py-2 text-xs font-medium transition-colors ${
                                    isSelected
                                      ? "border-[var(--accent-text)] bg-[var(--surface)] text-[var(--cream)]"
                                      : "border-[var(--line)] bg-[var(--surface)]/50 text-[var(--muted)]"
                                  }`}
                                >
                                  {isSelected && (
                                    <Check className="h-3.5 w-3.5 text-[var(--accent-text)]" />
                                  )}
                                  <span>{opt}</span>
                                </motion.span>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {activeStep === 1 && (
                  <motion.div
                    key="stage-1"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease }}
                  >
                    <div className="flex items-center gap-5">
                      <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
                        <svg width={96} height={96} viewBox="0 0 96 96" className="-rotate-90">
                          <circle
                            cx={48}
                            cy={48}
                            r={ringR}
                            fill="none"
                            stroke="var(--ring-track)"
                            strokeWidth={5}
                          />
                          <motion.circle
                            cx={48}
                            cy={48}
                            r={ringR}
                            fill="none"
                            stroke="var(--accent-text)"
                            strokeWidth={5}
                            strokeDasharray={ringC}
                            initial={{ strokeDashoffset: ringC }}
                            animate={{ strokeDashoffset: ringC * 0.17 }}
                            transition={{ duration: 0.5, ease }}
                            strokeLinecap="round"
                          />
                        </svg>
                        <span className="num-lining absolute text-xl font-semibold text-[var(--cream)]">
                          83%
                        </span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[var(--accent-text)]">
                          Strong match
                        </p>
                        <h3 className="font-serif-display mt-1 text-2xl text-[var(--cream)]">
                          Likely to get along with ease
                        </h3>
                      </div>
                    </div>

                    <div className="mt-6 space-y-2.5 border-t border-[var(--line)] pt-5 text-sm text-[var(--muted)]">
                      <p className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--good)]" />
                        <span>You are both early birds</span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--good)]" />
                        <span>You are both quiet-home people</span>
                      </p>
                      <p className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--good)]" />
                        <span>You are both vegetarian</span>
                      </p>
                    </div>

                    <div className="mt-4 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-xs text-[var(--muted)]">
                      <span className="font-semibold text-[var(--cream)]">
                        One thing to talk through:{" "}
                      </span>
                      you are tidy, Ananya is spotless.
                    </div>
                  </motion.div>
                )}

                {activeStep === 2 && (
                  <motion.div
                    key="stage-2"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2, ease }}
                  >
                    <div className="grid grid-cols-12 items-center gap-6">
                      <div className="col-span-5 flex justify-center">
                        <div className="relative flex h-36 w-36 items-center justify-center">
                          <svg width={144} height={144} viewBox="0 0 144 144" className="-rotate-90">
                            <circle
                              cx={72}
                              cy={72}
                              r={donutR}
                              fill="none"
                              stroke="var(--ring-track)"
                              strokeWidth={14}
                            />
                            {[
                              { pct: 0.44, offset: 0, color: "var(--person-1)" },
                              { pct: 0.31, offset: 0.44, color: "var(--person-2)" },
                              { pct: 0.25, offset: 0.75, color: "var(--person-3)" },
                            ].map((seg, i) => (
                              <motion.circle
                                key={i}
                                cx={72}
                                cy={72}
                                r={donutR}
                                fill="none"
                                stroke={seg.color}
                                strokeWidth={14}
                                strokeDasharray={`${Math.max(0, seg.pct * donutC - 3)} ${donutC}`}
                                strokeDashoffset={-seg.offset * donutC}
                                initial={{ pathLength: 0 }}
                                animate={{ pathLength: 1 }}
                                transition={{ duration: 0.5, delay: i * 0.08, ease }}
                              />
                            ))}
                          </svg>
                          <div className="absolute text-center">
                            <p className="text-[11px] text-[var(--quiet)]">Fair split</p>
                            <p className="num-lining text-sm font-semibold text-[var(--cream)]">
                              ₹24,000
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="col-span-7 space-y-2.5">
                        {SPLIT_ROWS.map((row) => (
                          <div
                            key={row.name}
                            className="flex items-center justify-between rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-4 py-2.5 text-sm"
                          >
                            <span className="flex items-center gap-2.5 text-[var(--cream)]">
                              <span
                                className="h-2.5 w-2.5 rounded-full"
                                style={{ backgroundColor: row.color }}
                              />
                              {row.name}
                            </span>
                            <span className="num-lining font-semibold text-[var(--cream)]">
                              {row.amount}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 space-y-2 border-t border-[var(--line)] pt-4 text-xs">
                      <div className="flex items-center justify-between text-[var(--muted)]">
                        <span>Take out the trash</span>
                        <span className="text-[var(--quiet)]">Daily</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span
                          className={`flex items-center gap-2 transition-colors ${
                            choreTicked
                              ? "line-through text-[var(--quiet)]"
                              : "text-[var(--cream)]"
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded border transition-colors ${
                              choreTicked
                                ? "border-[var(--good)] bg-[var(--good)] text-white"
                                : "border-[var(--line-strong)]"
                            }`}
                          >
                            {choreTicked && <Check className="h-2.5 w-2.5" />}
                          </span>
                          Clean the bathroom
                        </span>
                        <span className="text-[var(--quiet)]">Weekly</span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HowItWorks() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <section
      id="how-it-works"
      className="scroll-mt-[72px] py-12 md:py-16"
    >
      {/* Desktop pinned scene (1024px+ and reduced motion off) */}
      {!prefersReducedMotion && (
        <div className="hidden lg:block">
          <PinnedDesktopScene />
        </div>
      )}

      {/* Phone, tablet, and reduced-motion stacked layout */}
      <div
        className={`mx-auto max-w-[1072px] px-5 md:px-8 ${
          prefersReducedMotion ? "block" : "lg:hidden"
        }`}
      >
        <Reveal>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
            HOW IT WORKS
          </p>
          <h2 className="font-serif-display mt-3 text-[32px] leading-[36px] font-medium tracking-[-0.01em] text-[var(--cream)] md:text-[44px] md:leading-[48px]">
            Three steps to a <span className="italic">calmer</span> home.
          </h2>
        </Reveal>

        <div className="relative mt-10 space-y-10">
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease }}
            style={{ transformOrigin: "top" }}
            className="absolute bottom-6 left-[13.5px] top-3 w-px bg-[var(--line)]"
          />

          {STEPS.map((step, idx) => (
            <Reveal
              key={step.num}
              index={idx}
              className="relative flex items-start gap-4"
            >
              <span className="num-lining relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--ink)] text-xs font-medium text-[var(--cream)]">
                {step.num}
              </span>
              <div className="flex-1 min-w-0">
                <StaticMiniVisual step={idx} />
                <h3 className="mt-4 text-[17px] font-semibold text-[var(--cream)]">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-[24px] text-[var(--muted)]">
                  {step.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
