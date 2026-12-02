"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, Search } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import { ease, dur } from "@/lib/motion";
import { splitRent } from "@/lib/household";
import { HouseholdMember } from "@/lib/types";
import { formatINR } from "@/lib/format";

const TILE_A_AREAS = [
  { area: "Sleep rhythm", score: 100, detail: "You: Early bird · Ananya: Early bird" },
  { area: "Cleanliness", score: 50, detail: "You: Tidy · Ananya: Spotless" },
  { area: "Food habits", score: 100, detail: "You: Vegetarian · Ananya: Vegetarian" },
  { area: "Guests", score: 50, detail: "You: Sometimes · Ananya: Rarely" },
  { area: "Noise level", score: 100, detail: "You: Quiet home · Ananya: Quiet home" },
  {
    area: "Togetherness",
    score: 100,
    detail: "You: Occasional hangouts · Ananya: Occasional hangouts",
  },
  { area: "Smoking and drinking", score: 100, detail: "You: Neither · Ananya: Neither" },
];

const TILE_B_SAMPLES = [
  {
    query: "quiet 2BHK near campus under 18k",
    result: "Quiet Study Nest · ₹8,500 / mo · 75% match",
  },
  {
    query: "women-only room in Chandigarh",
    result: "Women-Only Shared Room · ₹5,500 / mo · 88% match",
  },
  {
    query: "veg family home in Rajpura",
    result: "Family-Style Veg Home · ₹8,000 / mo · 77% match",
  },
];

const TILE_C_MEMBERS: HouseholdMember[] = [
  {
    id: "you",
    name: "You",
    hue: 40,
    areaSqft: 150,
    attachedBath: true,
    balcony: false,
    ac: false,
  },
  {
    id: "simran",
    name: "Simran",
    hue: 215,
    areaSqft: 120,
    attachedBath: false,
    balcony: false,
    ac: false,
  },
  {
    id: "ananya",
    name: "Ananya",
    hue: 145,
    areaSqft: 100,
    attachedBath: false,
    balcony: false,
    ac: false,
  },
];

const TILE_C_COLORS = ["var(--person-1)", "var(--person-2)", "var(--person-3)"];

function TweenNumber({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const prevRef = useRef(value);

  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = value;
    const controls = animate(from, value, {
      duration: 0.4,
      ease: "easeOut",
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [value]);

  return <span className="num-lining">{formatINR(display)}</span>;
}

function TileHeader({
  title,
  subtitle,
  href,
  label,
}: {
  title: string;
  subtitle: string;
  href: string;
  label: string;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <h3 className="text-[17px] font-semibold text-[var(--cream)]">{title}</h3>
        <p className="mt-1 text-[13px] leading-[19px] text-[var(--muted)]">
          {subtitle}
        </p>
      </div>
      <Link
        href={href}
        aria-label={label}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--cream)]"
      >
        <ArrowUpRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function SeeItWork() {
  const prefersReducedMotion = useReducedMotion();

  // Tile A state
  const [openArea, setOpenArea] = useState<string | null>("Cleanliness");

  // Tile B state (paused when off screen)
  const tileBRef = useRef<HTMLDivElement>(null);
  const [tileBInView, setTileBInView] = useState(false);
  const [sampleIdx, setSampleIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(
    prefersReducedMotion ? TILE_B_SAMPLES[0].query.length : 0
  );
  const [showResult, setShowResult] = useState(Boolean(prefersReducedMotion));

  useEffect(() => {
    const el = tileBRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      ([entry]) => setTileBInView(entry.isIntersecting),
      { threshold: 0.2 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      setSampleIdx(0);
      setTypedLen(TILE_B_SAMPLES[0].query.length);
      setShowResult(true);
      return;
    }
    if (!tileBInView) return;

    const currentQuery = TILE_B_SAMPLES[sampleIdx].query;
    let cancelled = false;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;
    let nextTimer: ReturnType<typeof setTimeout> | null = null;

    setTypedLen(0);
    setShowResult(false);

    let i = 0;
    const typeInterval = setInterval(() => {
      if (cancelled) return;
      i += 1;
      setTypedLen(i);
      if (i >= currentQuery.length) {
        clearInterval(typeInterval);
        setShowResult(true);
        holdTimer = setTimeout(() => {
          if (cancelled) return;
          setShowResult(false);
          setTypedLen(0);
          nextTimer = setTimeout(() => {
            if (!cancelled) {
              setSampleIdx((s) => (s + 1) % TILE_B_SAMPLES.length);
            }
          }, 350);
        }, 2500);
      }
    }, 25);

    return () => {
      cancelled = true;
      clearInterval(typeInterval);
      if (holdTimer) clearTimeout(holdTimer);
      if (nextTimer) clearTimeout(nextTimer);
    };
  }, [sampleIdx, tileBInView, prefersReducedMotion]);

  // Tile C state
  const [rentTotal, setRentTotal] = useState(24000);
  const [splitMode, setSplitMode] = useState<"fair" | "equal">("fair");

  const shares = useMemo(
    () => splitRent(rentTotal, TILE_C_MEMBERS, splitMode),
    [rentTotal, splitMode]
  );

  // Tile D state
  const [settled, setSettled] = useState(false);
  const [chores, setChores] = useState([
    { title: "Take out the trash", freq: "daily", done: false },
    { title: "Clean the kitchen", freq: "weekly", done: false },
    { title: "Buy shared groceries", freq: "weekly", done: true },
  ]);

  const donutR = 70;
  const donutC = 2 * Math.PI * donutR;
  let cumFrac = 0;

  return (
    <section
      id="see-it-work"
      className="mx-auto max-w-[1072px] scroll-mt-[72px] px-5 py-12 md:px-8 md:py-20"
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.05 }}
        transition={{ duration: dur.standard, ease }}
      >
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
          SEE IT WORK
        </p>
        <h2 className="font-serif-display mt-3 text-[32px] leading-[36px] font-medium tracking-[-0.01em] text-[var(--cream)] md:text-[44px] md:leading-[48px]">
          Try it. <span className="italic">Right here.</span>
        </h2>
        <p className="mt-3 max-w-[52ch] text-[15px] leading-[24px] text-[var(--muted)] md:text-base md:leading-[26px]">
          These are real pieces of Aurelia with sample housemates. Tap and drag.
        </p>
      </motion.div>

      <div className="mt-10 grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* TILE A: See why you match */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: dur.standard, delay: 0, ease }}
          className="card-surface relative min-h-[380px] overflow-hidden rounded-[16px] p-5 md:p-6 lg:col-span-7"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 opacity-100"
            style={{
              background:
                "radial-gradient(circle, rgba(201,169,106,0.10) 0%, transparent 70%)",
            }}
          />

          <TileHeader
            title="See why you match"
            subtitle="Seven everyday areas, scored and explained."
            href="/people"
            label="Open People"
          />

          <div className="mt-5 flex items-baseline justify-between border-b border-[var(--line)] pb-3">
            <span className="text-xs font-medium text-[var(--muted)]">
              You × Ananya Sharma
            </span>
            <div className="flex items-baseline gap-2">
              <span className="num-lining text-xl font-semibold text-[var(--accent-text)]">
                83%
              </span>
              <span className="text-xs text-[var(--muted)]">Strong match</span>
            </div>
          </div>

          <div className="mt-3 space-y-1">
            {TILE_A_AREAS.map((row, idx) => {
              const isOpen = openArea === row.area;
              return (
                <button
                  key={row.area}
                  type="button"
                  onClick={() => setOpenArea(isOpen ? null : row.area)}
                  className="w-full rounded-[10px] px-2.5 py-2 text-left transition-colors hover:bg-[var(--surface-2)]"
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="w-36 shrink-0 font-medium text-[var(--cream)]">
                      {row.area}
                    </span>
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--ring-track)]">
                      <motion.div
                        className="h-full rounded-full"
                        style={{
                          backgroundColor:
                            row.score >= 70
                              ? "var(--accent-text)"
                              : "var(--rose)",
                        }}
                        initial={{ width: "0%" }}
                        whileInView={{ width: `${row.score}%` }}
                        viewport={{ once: true, amount: 0.2 }}
                        transition={{
                          duration: 0.6,
                          delay: idx * 0.06,
                          ease,
                        }}
                      />
                    </div>
                    <span className="num-lining w-9 text-right text-[var(--muted)]">
                      {row.score}%
                    </span>
                  </div>
                  {isOpen && (
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: dur.quick }}
                      className="mt-1.5 text-[11px] text-[var(--muted)]"
                    >
                      {row.detail}
                    </motion.p>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* TILE B: Search in plain words */}
        <motion.div
          ref={tileBRef}
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: dur.standard, delay: 0.3, ease }}
          className="card-surface flex min-h-[380px] flex-col justify-between rounded-[16px] p-5 md:p-6 lg:col-span-5"
        >
          <div>
            <TileHeader
              title="Search in plain words"
              subtitle="Describe what you need. We rank homes by fit."
              href="/explore"
              label="Open Explore"
            />

            <div className="mt-6 flex min-h-[48px] items-center gap-2.5 rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3.5 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--quiet)]" />
              <p className="truncate text-sm text-[var(--cream)]">
                {TILE_B_SAMPLES[sampleIdx].query.slice(0, typedLen)}
                {!prefersReducedMotion && (
                  <span className="ml-0.5 inline-block h-4 w-[1.5px] align-middle bg-[var(--accent-text)]" />
                )}
              </p>
            </div>

            <div className="mt-4 min-h-[84px]">
              {showResult && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: dur.quick, ease }}
                  className="rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)]/70 p-4"
                >
                  <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--quiet)]">
                    Top match
                  </p>
                  <p className="num-lining mt-1.5 text-sm font-medium text-[var(--cream)]">
                    {TILE_B_SAMPLES[sampleIdx].result}
                  </p>
                </motion.div>
              )}
            </div>
          </div>

          <p className="text-xs text-[var(--quiet)]">
            Try your own sentence on{" "}
            <Link href="/explore" className="text-[var(--accent-text)] hover:underline">
              Explore →
            </Link>
          </p>
        </motion.div>

        {/* TILE C: Split rent fairly */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: dur.standard, delay: 0.6, ease }}
          className="card-surface relative min-h-[380px] overflow-hidden rounded-[16px] p-5 md:p-6 lg:col-span-7"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 opacity-100"
            style={{
              background:
                "radial-gradient(circle, rgba(201,169,106,0.10) 0%, transparent 70%)",
            }}
          />

          <TileHeader
            title="Split rent fairly"
            subtitle="Drag the rent. Switch between fair and equal."
            href="/home"
            label="Open My Home"
          />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs text-[var(--muted)]">Monthly rent</span>
              <span className="num-lining text-base font-semibold text-[var(--cream)]">
                {formatINR(rentTotal)}
              </span>
            </div>

            <div className="flex items-center gap-1 rounded-[10px] border border-[var(--line)] bg-[var(--surface-2)] p-1">
              {(["fair", "equal"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setSplitMode(m)}
                  className={`min-h-[32px] rounded-[8px] px-3 text-xs font-medium capitalize transition-colors ${
                    splitMode === m
                      ? "bg-[var(--gold)] text-[var(--on-accent)]"
                      : "text-[var(--muted)] hover:text-[var(--cream)]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <input
            type="range"
            min={12000}
            max={48000}
            step={500}
            value={rentTotal}
            onChange={(e) => setRentTotal(Number(e.target.value))}
            aria-label="Monthly rent"
            className="mt-3 w-full accent-[var(--gold)]"
          />

          <div className="mt-5 grid grid-cols-1 items-center gap-5 sm:grid-cols-12">
            <div className="flex justify-center sm:col-span-5">
              <div className="relative flex h-[164px] w-[164px] items-center justify-center">
                <svg width={164} height={164} viewBox="0 0 164 164" className="-rotate-90">
                  {TILE_C_MEMBERS.map((member, i) => {
                    const s = shares.find((r) => r.id === member.id);
                    const frac = rentTotal > 0 ? (s?.share ?? 0) / rentTotal : 0;
                    const arcLen = frac * donutC;
                    const dashArray = `${Math.max(0, arcLen - 3)} ${donutC}`;
                    const dashOffset = -cumFrac * donutC;
                    cumFrac += frac;
                    return (
                      <circle
                        key={member.id}
                        cx={82}
                        cy={82}
                        r={donutR}
                        fill="none"
                        stroke={TILE_C_COLORS[i]}
                        strokeWidth={18}
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-400 ease-out"
                      />
                    );
                  })}
                </svg>
                <div className="absolute text-center">
                  <p className="text-[11px] capitalize text-[var(--quiet)]">
                    {splitMode}
                  </p>
                  <p className="num-lining text-sm font-semibold text-[var(--cream)]">
                    {formatINR(rentTotal)}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2 sm:col-span-7">
              {TILE_C_MEMBERS.map((member, i) => {
                const s = shares.find((r) => r.id === member.id);
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5 text-xs"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: TILE_C_COLORS[i] }}
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-[var(--cream)]">
                          {member.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--quiet)]">
                          {member.areaSqft} sq ft
                          {member.attachedBath ? " · Attached bath" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 pl-2">
                      <p className="num-lining font-semibold text-[var(--cream)]">
                        <TweenNumber value={s?.share ?? 0} />
                      </p>
                      <p className="num-lining text-[11px] text-[var(--quiet)]">
                        {s?.pct ?? 0}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs">
            <span className="text-[var(--quiet)]">
              Demo with sample housemates
            </span>
            <Link
              href="/home"
              className="font-medium text-[var(--accent-text)] hover:underline"
            >
              Why this split? →
            </Link>
          </div>
        </motion.div>

        {/* TILE D: Settle up in one tap */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: dur.standard, delay: 0.9, ease }}
          className="card-surface flex min-h-[380px] flex-col justify-between rounded-[16px] p-5 md:p-6 lg:col-span-5"
        >
          <div>
            <TileHeader
              title="Settle up in one tap"
              subtitle="Shared bills and chores, without the awkward chat."
              href="/home"
              label="Open Household"
            />

            <div className="mt-5 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-[var(--cream)]">
                  Ananya owes You{" "}
                  <span
                    className={`num-lining font-semibold ${
                      settled
                        ? "line-through text-[var(--quiet)]"
                        : "text-[var(--accent-text)]"
                    }`}
                  >
                    ₹1,000
                  </span>
                </p>

                <button
                  type="button"
                  onClick={() => !settled && setSettled(true)}
                  className={`min-h-[36px] shrink-0 rounded-[10px] px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    settled
                      ? "bg-[var(--good)]/15 text-[var(--good)]"
                      : "bg-[var(--gold)] text-[var(--on-accent)] hover:bg-[var(--gold-soft)]"
                  }`}
                >
                  {settled ? "Settled ✓" : "Settle up"}
                </button>
              </div>

              {settled && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: dur.quick }}
                  className="mt-2.5 flex items-center justify-between border-t border-[var(--line)] pt-2 text-xs"
                >
                  <span className="text-[var(--good)]">All settled up</span>
                  <button
                    type="button"
                    onClick={() => setSettled(false)}
                    className="text-[var(--quiet)] underline hover:text-[var(--cream)]"
                  >
                    Reset
                  </button>
                </motion.div>
              )}
            </div>

            <div className="mt-4 divide-y divide-[var(--line)]">
              {chores.map((chore, idx) => (
                <button
                  key={chore.title}
                  type="button"
                  onClick={() =>
                    setChores((prev) =>
                      prev.map((c, i) =>
                        i === idx ? { ...c, done: !c.done } : c
                      )
                    )
                  }
                  className="flex min-h-[46px] w-full items-center justify-between gap-3 py-2 text-left"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <motion.span
                      animate={chore.done ? { scale: [1, 1.15, 1] } : {}}
                      transition={{ duration: dur.quick }}
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[5px] border ${
                        chore.done
                          ? "border-[var(--good)] bg-[var(--good)] text-white"
                          : "border-[var(--line-strong)]"
                      }`}
                    >
                      {chore.done && <Check className="h-3 w-3" />}
                    </motion.span>
                    <span
                      className={`truncate text-xs ${
                        chore.done
                          ? "line-through text-[var(--quiet)]"
                          : "text-[var(--cream)]"
                      }`}
                    >
                      {chore.title}
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] text-[var(--quiet)]">
                    {chore.freq}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <p className="mt-5 text-xs text-[var(--quiet)]">
        Sample housemates and homes shown for this demo.
      </p>
    </section>
  );
}
