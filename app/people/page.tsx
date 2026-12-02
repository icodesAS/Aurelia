"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { seedUsers } from "@/lib/seed";
import { scoreMatch } from "@/lib/match";
import { DEFAULT_QUIZ_ANSWERS } from "@/lib/quiz";
import FitBadge from "@/components/ui/FitBadge";

export default function PeoplePage() {
  const { profile } = useAuth();
  const [selectedCity, setSelectedCity] = useState<string>("all");
  const [showAll, setShowAll] = useState(false);

  const activeAnswers = profile?.answers ?? DEFAULT_QUIZ_ANSWERS;

  const rankedPeople = useMemo(() => {
    return seedUsers
      .map((person) => {
        const result = scoreMatch(activeAnswers, person.answers);
        return { person, result };
      })
      .filter(({ person }) =>
        selectedCity === "all"
          ? true
          : person.city.toLowerCase() === selectedCity.toLowerCase()
      )
      .sort((a, b) => b.result.score - a.result.score);
  }, [activeAnswers, selectedCity]);

  const cities = ["all", "Rajpura", "Chandigarh", "Mohali", "Zirakpur"];
  const bestMatch = rankedPeople[0] ?? null;
  const otherMatches = rankedPeople.slice(1);
  const visibleOthers = showAll ? otherMatches : otherMatches.slice(0, 3);

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8 md:px-6 md:py-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-6 md:flex-row md:items-end">
        <div>
          <h1
            className="font-serif-display text-[32px] md:text-[42px] text-[var(--cream)]"
            style={{ textWrap: "balance" }}
          >
            People who match your{" "}
            <span className="italic text-[var(--accent-text)]">rhythm</span>
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Scored across sleep, cleanliness, food, guests, and noise.
          </p>
        </div>

        <Link
          href="/onboarding"
          className="card-surface inline-flex min-h-[44px] w-fit items-center rounded-[12px] px-4 text-xs font-medium text-[var(--cream)] transition-colors hover:border-[var(--line-strong)] whitespace-nowrap"
        >
          Update quiz
        </Link>
      </div>

      {/* City filter row */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {cities.map((c) => {
          const active = selectedCity === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => {
                setSelectedCity(c);
                setShowAll(false);
              }}
              className={`min-h-[38px] shrink-0 rounded-[12px] border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--on-accent)]"
                  : "border-transparent bg-transparent text-[var(--quiet)] hover:text-[var(--cream)]"
              }`}
            >
              {c === "all" ? "All cities" : c}
            </button>
          );
        })}
      </div>

      {/* Today's best match (Hinge style) */}
      {bestMatch && (
        <div className="mt-6">
          <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-[var(--accent-text)]">
            Today&apos;s best match
          </p>
          <Link
            href={`/people/${bestMatch.person.id}`}
            className="card-surface block rounded-[16px] border-[var(--gold)]/35 p-5 transition-colors hover:border-[var(--accent-text)] md:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white shadow-sm"
                  style={{
                    background: `linear-gradient(135deg, hsl(${bestMatch.person.hue} 48% 50%), hsl(${
                      (bestMatch.person.hue + 28) % 360
                    } 44% 38%))`,
                  }}
                >
                  {bestMatch.person.displayName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <h2 className="text-lg font-semibold leading-snug text-[var(--cream)]">
                    {bestMatch.person.displayName}
                  </h2>
                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {bestMatch.person.city} · {bestMatch.person.age}
                  </p>
                </div>
              </div>
              <FitBadge score={bestMatch.result.score} size={52} />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--muted)]">
              &ldquo;{bestMatch.person.bio}&rdquo;
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs">
              <span className="font-medium text-[var(--accent-text)]">
                {bestMatch.result.label}
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--muted)]">
                <span>See why you match</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        </div>
      )}

      {/* Other matches: clean 2-line cards */}
      {visibleOthers.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-5">
          {visibleOthers.map(({ person, result }) => {
            const initials = person.displayName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2);

            return (
              <Link
                key={person.id}
                href={`/people/${person.id}`}
                className="card-surface flex flex-col justify-between rounded-[16px] p-5 transition-colors hover:border-[var(--line-strong)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white shadow-sm"
                      style={{
                        background: `linear-gradient(135deg, hsl(${person.hue} 48% 50%), hsl(${
                          (person.hue + 28) % 360
                        } 44% 38%))`,
                      }}
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-[16px] font-semibold leading-snug text-[var(--cream)]">
                        {person.displayName}
                      </h3>
                      <p className="text-xs text-[var(--quiet)]">
                        {person.city}
                      </p>
                    </div>
                  </div>
                  <FitBadge score={result.score} size={46} />
                </div>

                <p className="mt-3.5 line-clamp-2 text-sm leading-relaxed text-[var(--muted)]">
                  &ldquo;{person.bio}&rdquo;
                </p>
              </Link>
            );
          })}
        </div>
      )}

      {!showAll && otherMatches.length > 3 && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="card-surface min-h-[44px] rounded-[12px] px-5 py-2.5 text-xs font-medium text-[var(--cream)] transition-colors hover:border-[var(--line-strong)]"
          >
            See more people ({otherMatches.length - 3} more)
          </button>
        </div>
      )}
    </div>
  );
}
