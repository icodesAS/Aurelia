"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { useAuth } from "@/components/AuthProvider";
import { seedListings, seedUsers } from "@/lib/seed";
import { EMPTY_FILTERS, rankListings } from "@/lib/search";
import { DEFAULT_QUIZ_ANSWERS } from "@/lib/quiz";
import { formatINR } from "@/lib/format";

const FEATURED_IDS = ["l7", "l6", "l10", "l2"];

const REVEAL_PROPS = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const },
};

function FeaturedPhoto({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[var(--surface-2)]"
      style={{
        background: "linear-gradient(145deg, #27221B 0%, #3A3227 100%)",
        outline: "var(--photo-outline)",
        outlineOffset: "-1px",
      }}
    >
      {src && !failed && (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(max-width: 768px) 78vw, 25vw"
          onError={() => setFailed(true)}
          className="object-cover"
        />
      )}
    </div>
  );
}

function StepPeek({ step }: { step: number }) {
  if (step === 0) {
    return (
      <div
        aria-hidden="true"
        className="card-surface flex h-[160px] w-full flex-col justify-center gap-2.5 rounded-[16px] p-5 md:h-[180px]"
      >
        <p className="text-[11px] font-medium text-[var(--quiet)]">
          Your daily rhythm
        </p>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-[10px] border border-[var(--accent-text)] bg-[var(--surface-2)] px-3 py-1.5 text-xs font-medium text-[var(--cream)]">
            Early bird
          </span>
          <span className="rounded-[10px] border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--muted)]">
            Tidy
          </span>
          <span className="rounded-[10px] border border-[var(--line)] px-3 py-1.5 text-xs text-[var(--muted)]">
            Quiet home
          </span>
        </div>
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
        className="card-surface flex h-[160px] w-full items-center gap-4 rounded-[16px] p-5 md:h-[180px]"
      >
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
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          <span className="num-lining absolute text-xs font-semibold text-[var(--cream)]">
            83%
          </span>
        </div>
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--cream)]">Strong match</p>
          <p className="mt-1 text-xs leading-snug text-[var(--muted)]">
            You both prefer a quiet home
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="card-surface flex h-[160px] w-full flex-col justify-center gap-3 rounded-[16px] p-5 md:h-[180px]"
    >
      {[
        { amount: "₹10,548", pct: "84%", color: "var(--person-1)" },
        { amount: "₹7,337", pct: "60%", color: "var(--person-2)" },
        { amount: "₹6,115", pct: "48%", color: "var(--person-3)" },
      ].map((row) => (
        <div key={row.amount} className="flex items-center gap-3">
          <span className="num-lining w-16 shrink-0 text-xs font-medium text-[var(--cream)]">
            {row.amount}
          </span>
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--ring-track)]">
            <div
              className="h-full rounded-full"
              style={{ width: row.pct, backgroundColor: row.color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

const HOW_IT_WORKS_STEPS = [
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

const STORY_FACTS = [
  {
    num: "5",
    label: "cities: Rajpura, Chandigarh, Mohali, Zirakpur, Panchkula",
  },
  { num: "7", label: "lifestyle areas compared" },
  { num: "2", label: "ways to split rent: fair or equal" },
  { num: "1", label: "tap to settle up" },
];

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

export default function LandingSections() {
  const { user, profile } = useAuth();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const userAnswers = profile?.answers ?? DEFAULT_QUIZ_ANSWERS;

  const featuredHomes = useMemo(() => {
    const picked = FEATURED_IDS.map((id) =>
      seedListings.find((l) => l.id === id)
    ).filter((l): l is (typeof seedListings)[number] => Boolean(l));

    const ranked = rankListings(picked, EMPTY_FILTERS, userAnswers, seedUsers, 4);
    const byId = new Map(ranked.map((r) => [r.listing.id, r]));
    return picked.map((l) => byId.get(l.id)).filter(Boolean);
  }, [userAnswers]);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <>
      {/* SECTION A: FEATURED HOMES */}
      <section
        id="featured"
        className="scroll-mt-[72px] py-16 md:py-28"
      >
        <div className="mx-auto max-w-[1072px] px-5 md:px-6">
          <motion.div
            {...REVEAL_PROPS}
            className="flex flex-col justify-between gap-4 md:flex-row md:items-end"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
                FEATURED HOMES
              </p>
              <h2 className="font-serif-display mt-2 text-[32px] leading-[36px] font-medium text-[var(--cream)] md:text-[44px] md:leading-[48px]">
                Homes <span className="italic">worth</span> sharing.
              </h2>
              <p className="mt-3 max-w-[52ch] text-[15px] leading-[24px] text-[var(--muted)] md:text-base md:leading-[26px]">
                Open right now across five cities, each with a match score for the
                people already living there.
              </p>
            </div>

            <Link
              href="/explore"
              className="hidden shrink-0 items-center text-sm font-medium text-[var(--accent-text)] hover:underline md:inline-flex"
            >
              Browse all homes →
            </Link>
          </motion.div>
        </div>

        {/* Mobile horizontal snap strip / Desktop 4-col grid */}
        <div className="mx-auto mt-8 max-w-[1072px] md:px-6">
          <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto no-scrollbar px-5 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0">
            {featuredHomes.map((item, idx) => {
              if (!item) return null;
              const { listing, residentCompat } = item;
              return (
                <motion.div
                  key={listing.id}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-[78vw] max-w-[304px] shrink-0 snap-start md:w-auto md:max-w-none"
                >
                  <Link
                    href={`/explore/${listing.id}`}
                    className="card-surface photo-zoom block rounded-[16px] p-3 transition-colors hover:border-[var(--line-strong)] active:scale-[0.985]"
                  >
                    <FeaturedPhoto
                      src={listing.coverImage}
                      alt={listing.title}
                    />
                    <div className="mt-3 px-1 pb-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="num-lining text-[17px] font-semibold text-[var(--cream)]">
                          {formatINR(listing.askingRent)}
                          <span className="text-xs font-normal text-[var(--quiet)]">
                            {" "}
                            / mo
                          </span>
                        </span>
                        <span className="num-lining text-[13px] text-[var(--quiet)]">
                          {listing.bhk}BHK
                        </span>
                      </div>
                      <h3 className="mt-1 truncate text-[15px] font-medium text-[var(--cream)]">
                        {listing.title}
                      </h3>
                      <p className="mt-0.5 truncate text-[13px] text-[var(--muted)]">
                        {listing.area}, {listing.city}
                      </p>
                      <p className="mt-2 text-[13px] font-medium text-[var(--accent-text)]">
                        <span className="num-lining">{residentCompat ?? 78}%</span>{" "}
                        match with housemates
                      </p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          <div className="mt-5 text-center md:hidden">
            <Link
              href="/explore"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent-text)]"
            >
              Browse all homes →
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION B: HOW IT WORKS */}
      <section
        id="how-it-works"
        className="mx-auto max-w-[1072px] scroll-mt-[72px] px-5 py-16 md:px-6 md:py-28"
      >
        <motion.div {...REVEAL_PROPS}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
            HOW IT WORKS
          </p>
          <h2 className="font-serif-display mt-2 text-[32px] leading-[36px] font-medium text-[var(--cream)] md:text-[44px] md:leading-[48px]">
            Three steps to a <span className="italic">calmer</span> home.
          </h2>
        </motion.div>

        {/* Mobile timeline */}
        <div className="relative mt-10 space-y-10 md:hidden">
          <motion.div
            aria-hidden="true"
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top" }}
            className="absolute bottom-6 left-[13.5px] top-3 w-px bg-[var(--line)]"
          />

          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative flex items-start gap-4"
            >
              <span className="num-lining relative z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--ink)] text-xs font-medium text-[var(--cream)]">
                {item.num}
              </span>
              <div className="flex-1 min-w-0">
                <StepPeek step={idx} />
                <h3 className="mt-4 text-[17px] font-semibold text-[var(--cream)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-[24px] text-[var(--muted)]">
                  {item.text}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Desktop 3 columns */}
        <div className="relative mt-12 hidden md:grid md:grid-cols-3 md:gap-6">
          <motion.div
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "left" }}
            className="absolute left-4 right-4 top-[13.5px] h-px bg-[var(--line)]"
          />

          {HOW_IT_WORKS_STEPS.map((item, idx) => (
            <motion.div
              key={item.num}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.12,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative"
            >
              <span className="num-lining relative z-10 inline-flex h-7 w-7 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--ink)] text-xs font-medium text-[var(--cream)]">
                {item.num}
              </span>
              <div className="mt-5">
                <StepPeek step={idx} />
                <h3 className="mt-5 text-[17px] font-semibold text-[var(--cream)]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-[15px] leading-[24px] text-[var(--muted)]">
                  {item.text}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION C: OUR STORY + TRUST STRIP */}
      <section
        id="story"
        className="mx-auto max-w-[1072px] scroll-mt-[72px] px-5 py-16 md:px-6 md:py-28"
      >
        <motion.div
          {...REVEAL_PROPS}
          className="grid grid-cols-1 gap-6 md:grid-cols-12 md:gap-10"
        >
          <div className="md:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
              OUR STORY
            </p>
            <h2 className="font-serif-display mt-2 text-[32px] leading-[36px] font-medium text-[var(--cream)] md:text-[44px] md:leading-[48px]">
              We started with the <span className="italic">people</span>, not the
              listing.
            </h2>
          </div>

          <div className="space-y-4 text-[15px] leading-[24px] text-[var(--muted)] md:col-span-7 md:pt-6 md:text-base md:leading-[26px]">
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
        </motion.div>

        <div className="mt-10 grid grid-cols-2 gap-x-5 gap-y-0 md:mt-14 md:grid-cols-4 md:gap-x-6">
          {STORY_FACTS.map((fact, idx) => (
            <motion.div
              key={fact.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="border-t border-[var(--line)] py-5 md:py-8"
            >
              <p className="num-lining text-[44px] leading-[48px] font-medium tracking-[-0.02em] text-[var(--cream)]">
                {fact.num}
              </p>
              <p className="mt-2 text-[13px] leading-[20px] text-[var(--muted)]">
                {fact.label}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION D: RESIDENT STORIES */}
      <section
        id="stories"
        className="mx-auto max-w-[1072px] scroll-mt-[72px] px-5 py-16 md:px-6 md:py-28"
      >
        <motion.div {...REVEAL_PROPS}>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
            RESIDENT STORIES
          </p>
          <h2 className="font-serif-display mt-2 text-[32px] leading-[36px] font-medium text-[var(--cream)] md:text-[44px] md:leading-[48px]">
            Small things, <span className="italic">done right</span>.
          </h2>
          <p className="mt-3 max-w-[52ch] text-[15px] leading-[24px] text-[var(--muted)] md:text-base md:leading-[26px]">
            What housemates say once the moving boxes are gone.
          </p>
        </motion.div>

        <div className="mt-8 divide-y divide-[var(--line)] md:mt-10 md:grid md:grid-cols-3 md:divide-x md:divide-y-0">
          {RESIDENT_STORIES.map((story, idx) => (
            <motion.div
              key={story.name}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.4,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="py-7 first:pt-2 last:pb-2 md:px-8 md:py-2 md:first:pl-0 md:last:pr-0"
            >
              <p className="text-base leading-[26px] text-[var(--cream)]">
                &ldquo;{story.quote}&rdquo;
              </p>
              <div className="mt-5 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--cream)]">
                  {story.initials}
                </span>
                <div>
                  <p className="text-sm font-medium text-[var(--cream)]">
                    {story.name}
                  </p>
                  <p className="text-xs text-[var(--quiet)]">{story.meta}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <p className="mt-6 text-xs text-[var(--quiet)]">
          Sample stories shown for this demo.
        </p>
      </section>

      {/* SECTION E: CLOSING CTA */}
      <section className="mx-auto max-w-[1072px] px-5 pb-16 pt-4 md:px-6 md:pb-28">
        <motion.div
          {...REVEAL_PROPS}
          className="rounded-[24px] border border-[var(--line)] bg-[var(--surface-2)] px-6 py-10 text-center md:px-12 md:py-[72px]"
        >
          <h2 className="font-serif-display text-[32px] leading-[36px] font-medium text-[var(--cream)] md:text-[44px] md:leading-[48px]">
            Meet your <span className="italic">match</span>.
          </h2>
          <p className="mx-auto mt-3 max-w-[44ch] text-[15px] leading-[24px] text-[var(--muted)] md:text-base md:leading-[26px]">
            Answer nine questions and see who fits.
          </p>

          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href={user && profile ? "/people" : "/onboarding"}
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[var(--gold)] px-6 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] sm:w-auto"
            >
              See your matches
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

      {/* STUDIO FOOTER */}
      <footer className="border-t border-[var(--line)] bg-[var(--sunken)] pb-[calc(56px+env(safe-area-inset-bottom)+24px)] pt-12 md:pb-12 md:pt-16">
        <div className="mx-auto max-w-[1072px] px-5 md:px-6">
          {/* Newsletter bar */}
          <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-10 md:flex-row md:items-center">
            <p className="text-base font-medium text-[var(--cream)]">
              New homes, in your inbox.
            </p>

            {subscribed ? (
              <p className="text-sm font-medium text-[var(--good)]">
                Thanks. We&apos;ll be in touch.
              </p>
            ) : (
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  aria-label="Your email"
                  className="h-12 w-full rounded-[12px] border border-[var(--line-input)] bg-[var(--surface)] px-4 text-base text-[var(--cream)] placeholder:text-[var(--quiet)] focus:border-[var(--accent-text)] focus:outline-none sm:w-[320px] sm:text-sm"
                />
                <button
                  type="submit"
                  className="h-12 w-full shrink-0 rounded-[12px] border border-[var(--line-strong)] bg-transparent px-5 text-sm font-medium text-[var(--cream)] transition-colors hover:bg-[var(--surface)] sm:w-auto"
                >
                  Subscribe
                </button>
              </form>
            )}
          </div>

          {/* 4 Footer Columns */}
          <div className="grid grid-cols-2 gap-8 py-10 md:grid-cols-12">
            <div className="col-span-2 md:col-span-5">
              <span className="font-serif-display text-lg tracking-[0.14em] text-[var(--cream)]">
                AURELIA
              </span>
              <p className="mt-3 max-w-xs text-[13px] leading-[20px] text-[var(--muted)]">
                Shared living, made fair and friendly. Roommate matching, home
                search and rent splits for five cities around Chandigarh.
              </p>
            </div>

            <div className="md:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
                Product
              </p>
              <ul className="mt-2">
                {[
                  { label: "People", href: "/people" },
                  { label: "Explore", href: "/explore" },
                  { label: "List a room", href: "/list" },
                  { label: "My Home", href: "/home" },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex min-h-[44px] items-center text-sm text-[var(--muted)] transition-colors hover:text-[var(--cream)] md:min-h-[34px]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-2">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
                Company
              </p>
              <ul className="mt-2">
                {[
                  { label: "Our story", href: "/#story" },
                  { label: "How it works", href: "/#how-it-works" },
                  { label: "Resident stories", href: "/#stories" },
                  { label: "Contact", href: "mailto:hello@aurelia.living" },
                ].map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="flex min-h-[44px] items-center text-sm text-[var(--muted)] transition-colors hover:text-[var(--cream)] md:min-h-[34px]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="col-span-2 md:col-span-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
                Cities
              </p>
              <ul className="mt-2 grid grid-cols-2 md:block">
                {["Rajpura", "Chandigarh", "Mohali", "Zirakpur", "Panchkula"].map(
                  (city) => (
                    <li key={city}>
                      <Link
                        href="/explore"
                        className="flex min-h-[44px] items-center text-sm text-[var(--muted)] transition-colors hover:text-[var(--cream)] md:min-h-[34px]"
                      >
                        {city}
                      </Link>
                    </li>
                  )
                )}
              </ul>
            </div>
          </div>

          {/* Bottom row */}
          <div className="flex flex-col items-center justify-between gap-2 border-t border-[var(--line)] pt-6 text-xs text-[var(--quiet)] md:flex-row">
            <span>© 2026 Aurelia</span>
            <span>Find your people. Find your place.</span>
          </div>
        </div>
      </footer>
    </>
  );
}
