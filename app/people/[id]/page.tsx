"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { animate, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { seedUsers, seedListings } from "@/lib/seed";
import { scoreMatch } from "@/lib/match";
import { DEFAULT_QUIZ_ANSWERS } from "@/lib/quiz";
import { createHouseholdDoc } from "@/lib/store";
import { HouseholdMember, Chore } from "@/lib/types";
import { matchExplainFallback, MatchExplanation } from "@/lib/ai/fallbacks";

export default function MatchRevealPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const { user, profile, signInGuest } = useAuth();
  const [formingHousehold, setFormingHousehold] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  const person = useMemo(
    () => seedUsers.find((u) => u.id === params.id) ?? seedUsers[0],
    [params.id]
  );

  const youAnswers = profile?.answers ?? DEFAULT_QUIZ_ANSWERS;
  const youName = profile?.displayName ?? "You";
  const otherFirstName = person.displayName.split(" ")[0] || "them";

  const matchResult = useMemo(
    () => scoreMatch(youAnswers, person.answers),
    [youAnswers, person.answers]
  );

  const localFallback = useMemo(
    () => matchExplainFallback(matchResult, otherFirstName),
    [matchResult, otherFirstName]
  );

  const [displayScore, setDisplayScore] = useState(
    prefersReducedMotion ? matchResult.score : 0
  );
  const [explanation, setExplanation] = useState<MatchExplanation>(localFallback);

  const personListing = useMemo(
    () => seedListings.find((l) => l.residentIds.includes(person.id)) ?? null,
    [person.id]
  );

  // Fast 600ms count-up animation (no artificial wait)
  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayScore(matchResult.score);
      return;
    }

    const controls = animate(0, matchResult.score, {
      duration: 0.6,
      ease: "easeOut",
      onUpdate: (v) => setDisplayScore(Math.round(v)),
    });

    return () => controls.stop();
  }, [matchResult.score, prefersReducedMotion]);

  // Background AI refinement (starts with instant local synthesis)
  useEffect(() => {
    let cancelled = false;
    setExplanation(localFallback);

    fetch("/api/ai/match-explain", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        youName,
        otherName: person.displayName,
        you: youAnswers,
        other: person.answers,
      }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json?.data?.explanation) return;
        setExplanation(json.data.explanation);
      })
      .catch(() => {
        // Keep instant local synthesis
      });

    return () => {
      cancelled = true;
    };
  }, [youName, person.displayName, youAnswers, person.answers, localFallback]);

  const handleFormHousehold = async () => {
    if (formingHousehold) return;
    setFormingHousehold(true);
    try {
      let activeProfile = profile;
      let activeUid = user?.uid || activeProfile?.uid;
      if (!activeUid) {
        const guestProf = await signInGuest(true);
        activeProfile = guestProf;
        activeUid = guestProf?.uid || "guest-demo-user";
      }

      const activeYouName = activeProfile?.displayName || "Guest User";

      const members: HouseholdMember[] = [
        {
          id: activeUid,
          name: activeYouName,
          hue: 40,
          areaSqft: 150,
          attachedBath: true,
          balcony: false,
          ac: false,
        },
        {
          id: person.id,
          name: person.displayName,
          hue: person.hue,
          areaSqft: 135,
          attachedBath: false,
          balcony: true,
          ac: false,
        },
      ];

      const rentPerPerson = person.numericTraits?.budget || 12000;
      const totalRent = rentPerPerson * 2;

      const starterChores: Chore[] = [
        {
          id: "c1",
          title: "Kitchen wipe-down & dish rack",
          assignedTo: members[0].id,
          frequency: "daily",
          done: false,
        },
        {
          id: "c2",
          title: "Trash & recycling disposal",
          assignedTo: members[1].id,
          frequency: "daily",
          done: false,
        },
        {
          id: "c3",
          title: "Shared supplies & groceries run",
          assignedTo: members[0].id,
          frequency: "weekly",
          done: false,
        },
        {
          id: "c4",
          title: "Common area vacuuming",
          assignedTo: members[1].id,
          frequency: "weekly",
          done: false,
        },
      ];

      await createHouseholdDoc({
        ownerUid: activeUid,
        listingId: personListing?.id,
        name: `${activeYouName} & ${otherFirstName}'s Home`,
        totalRent,
        members,
        expenses: [
          {
            id: `exp_${Date.now()}_1`,
            title: "High-Speed Wi-Fi Setup",
            amount: 2400,
            paidBy: members[0].id,
            splitBetween: members.map((m) => m.id),
            createdAt: Date.now(),
          },
        ],
        chores: starterChores,
        createdAt: Date.now(),
      });

      router.push("/home");
    } catch {
      setFormingHousehold(false);
    }
  };

  return (
    <div className="mx-auto max-w-[760px] px-5 pb-28 pt-6 md:px-6 md:py-12">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <Link
          href="/people"
          className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--cream)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>People</span>
        </Link>

        {personListing && (
          <Link
            href={`/explore/${personListing.id}`}
            className="inline-flex min-h-[44px] items-center text-xs font-medium text-[var(--accent-text)] hover:underline"
          >
            View flat
          </Link>
        )}
      </div>

      {/* Hero Score Moment */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
        className="mt-4 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] px-6 py-8 text-center md:py-10"
      >
        <p className="text-xs font-medium text-[var(--quiet)]">
          {youName} × {person.displayName}
        </p>

        <div className="num-lining mt-3 text-[64px] font-semibold leading-none text-[var(--cream)]">
          {displayScore}%
        </div>

        <p className="mt-2 text-sm font-medium text-[var(--accent-text)]">
          {matchResult.label}
        </p>

        <h1 className="font-serif-display mx-auto mt-4 max-w-md text-2xl md:text-3xl text-[var(--cream)]">
          {explanation.headline}
        </h1>

        <p className="mx-auto mt-2.5 max-w-md text-xs text-[var(--muted)]">
          {person.age} · {person.city} — &ldquo;{person.bio}&rdquo;
        </p>
      </motion.div>

      {/* Reasons & Watch-out */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, delay: 0.08 }}
        className="mt-4 space-y-3"
      >
        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold text-[var(--cream)]">
            Why you click
          </h2>
          <ul className="mt-3 space-y-2.5">
            {explanation.whyYouClick.slice(0, 3).map((bullet, i) => (
              <li
                key={i}
                className="flex items-start gap-2.5 text-sm leading-relaxed text-[var(--muted)]"
              >
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--good)]" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold text-[var(--cream)]">
            One thing to talk through
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            {explanation.watchOuts[0]}
          </p>
        </div>

        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5">
          <h2 className="text-sm font-semibold text-[var(--cream)]">
            Suggested house rule
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            &ldquo;{explanation.houseRule}&rdquo;
          </p>
        </div>

        {/* Collapsible 7-Dimension Breakdown */}
        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)]">
          <button
            type="button"
            onClick={() => setShowBreakdown((prev) => !prev)}
            className="flex min-h-[48px] w-full items-center justify-between px-5 py-3 text-left text-sm font-medium text-[var(--cream)]"
          >
            <span>See full breakdown</span>
            {showBreakdown ? (
              <ChevronUp className="h-4 w-4 text-[var(--muted)]" />
            ) : (
              <ChevronDown className="h-4 w-4 text-[var(--muted)]" />
            )}
          </button>

          {showBreakdown && (
            <div className="divide-y divide-[var(--line)] border-t border-[var(--line)] px-5 py-2">
              {matchResult.dimensions.map((dim) => {
                const simPct = Math.round(dim.similarity * 100);
                return (
                  <div key={dim.key} className="py-3.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[var(--cream)]">
                        {dim.label}
                      </span>
                      <span className="num-lining text-[var(--muted)]">
                        {simPct}%
                      </span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--ring-track)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${simPct}%`,
                          backgroundColor:
                            simPct >= 70
                              ? "var(--accent-text)"
                              : simPct >= 50
                              ? "var(--muted)"
                              : "var(--rose)",
                        }}
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] text-[var(--quiet)]">
                      You: {dim.aLabel} · {otherFirstName}: {dim.bLabel}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Desktop primary action */}
        <div className="hidden pt-2 md:flex md:justify-end">
          <button
            type="button"
            disabled={formingHousehold}
            onClick={handleFormHousehold}
            className="min-h-[48px] rounded-[12px] bg-[var(--gold)] px-6 py-3 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
          >
            {formingHousehold
              ? "Setting up home…"
              : `Move in with ${otherFirstName}`}
          </button>
        </div>
      </motion.div>

      {/* Mobile sticky bottom action bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-[var(--line)] bg-[var(--ink)]/95 px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
        <button
          type="button"
          disabled={formingHousehold}
          onClick={handleFormHousehold}
          className="flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[var(--gold)] px-5 py-3 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
        >
          {formingHousehold
            ? "Setting up home…"
            : `Move in with ${otherFirstName}`}
        </button>
      </div>
    </div>
  );
}
