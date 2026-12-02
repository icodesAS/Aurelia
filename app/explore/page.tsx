"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Search, RotateCcw, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { seedListings, seedUsers } from "@/lib/seed";
import { subscribeUserListings } from "@/lib/store";
import { Listing } from "@/lib/types";
import { EMPTY_FILTERS, Filters, rankListings } from "@/lib/search";
import { DEFAULT_QUIZ_ANSWERS } from "@/lib/quiz";
import { formatINR } from "@/lib/format";
import { parseQueryFallback } from "@/lib/ai/fallbacks";
import GradientCover from "@/components/ui/GradientCover";

const EXAMPLE_QUERIES = [
  "Quiet 2BHK near campus under 18k",
  "Private room in Mohali under 13k",
  "Women-only in Chandigarh under 6k",
  "Lively 3BHK in Rajpura",
];

function formatActiveFilterLabels(f: Filters): string[] {
  const labels: string[] = [];
  if (f.bhk != null) labels.push(`${f.bhk}BHK`);
  if (f.nearLandmark) labels.push(`Near ${f.nearLandmark}`);
  for (const area of f.areaKeywords) {
    labels.push(area.charAt(0).toUpperCase() + area.slice(1));
  }
  if (f.maxRent != null) labels.push(`Under ${formatINR(f.maxRent)}`);
  if (f.vibe !== "unspecified") {
    labels.push(f.vibe.charAt(0).toUpperCase() + f.vibe.slice(1));
  }
  if (f.foodRule === "veg_only") labels.push("Veg-only");
  if (f.roomType !== "unspecified") {
    labels.push(
      f.roomType === "private_room"
        ? "Private room"
        : f.roomType === "shared_room"
        ? "Shared room"
        : "Entire flat"
    );
  }
  if (f.furnished != null) {
    labels.push(f.furnished ? "Furnished" : "Unfurnished");
  }
  if (f.suitableFor === "women_only") labels.push("Women only");
  if (f.suitableFor === "men_only") labels.push("Men only");
  return labels;
}

export default function ExplorePage() {
  const { profile } = useAuth();
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [queryText, setQueryText] = useState("");
  const [activeFilters, setActiveFilters] = useState<Filters | null>(null);
  const [assistantMessage, setAssistantMessage] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const unsub = subscribeUserListings((items) => {
      setUserListings(items);
    });
    return () => unsub();
  }, []);

  const allListings = useMemo(
    () => [...userListings, ...seedListings],
    [userListings]
  );

  const userAnswers = profile?.answers ?? DEFAULT_QUIZ_ANSWERS;

  const rankedConcierge = useMemo(() => {
    if (!activeFilters) return [];
    return rankListings(allListings, activeFilters, userAnswers, seedUsers, 10);
  }, [allListings, activeFilters, userAnswers]);

  const allRankedDefault = useMemo(() => {
    return rankListings(allListings, EMPTY_FILTERS, userAnswers, seedUsers, 10);
  }, [allListings, userAnswers]);

  const applyDefaultProfileFilters = (filters: Filters): Filters => {
    const hasAny =
      filters.areaKeywords.length > 0 ||
      filters.nearLandmark != null ||
      filters.maxRent != null ||
      filters.bhk != null ||
      filters.roomType !== "unspecified" ||
      filters.furnished != null ||
      filters.foodRule !== "unspecified" ||
      filters.vibe !== "unspecified" ||
      filters.suitableFor !== "unspecified";

    if (!hasAny && profile) {
      return {
        ...filters,
        maxRent: profile.budgetMax,
        areaKeywords: [profile.city.toLowerCase()],
      };
    }
    return filters;
  };

  const runConciergeSearch = async (qStr: string) => {
    const trimmed = qStr.trim();
    if (!trimmed) return;
    setQueryText(trimmed);
    setSearching(true);

    try {
      const res = await fetch("/api/ai/concierge", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      if (!res.ok) throw new Error("Concierge failed");
      const json = await res.json();
      const filters = applyDefaultProfileFilters(
        json?.data?.filters ?? { ...EMPTY_FILTERS }
      );
      setActiveFilters(filters);
      setAssistantMessage(
        json?.data?.assistantMessage || "Here is what I found for you."
      );
    } catch {
      const fb = parseQueryFallback(trimmed);
      setActiveFilters(applyDefaultProfileFilters(fb.filters));
      setAssistantMessage(fb.assistantMessage);
    } finally {
      setSearching(false);
    }
  };

  const handleReset = () => {
    setQueryText("");
    setActiveFilters(null);
    setAssistantMessage(null);
    setSearching(false);
  };

  const filterChips = activeFilters ? formatActiveFilterLabels(activeFilters) : [];
  const displayed = activeFilters ? rankedConcierge : allRankedDefault;

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8 md:px-6 md:py-12">
      {/* Search Header */}
      <div className="mx-auto max-w-[720px] md:text-center">
        <h1
          className="font-serif-display text-[32px] md:text-[42px] text-[var(--cream)]"
          style={{ textWrap: "balance" }}
        >
          Find a home in{" "}
          <span className="italic text-[var(--accent-text)]">plain words</span>
        </h1>
        <p className="mt-1.5 text-sm text-[var(--muted)]">
          Describe what you need and we&apos;ll rank homes by fit and housemates.
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runConciergeSearch(queryText);
          }}
          className="mt-5"
        >
          <div className="relative flex items-center rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] pr-1.5 transition-colors focus-within:border-[var(--line-strong)]">
            <Search className="ml-3.5 h-4 w-4 shrink-0 text-[var(--quiet)]" />
            <input
              type="text"
              value={queryText}
              onChange={(e) => setQueryText(e.target.value)}
              placeholder="Quiet 2BHK near campus under 18k"
              className="min-h-[48px] w-full bg-transparent px-3 py-2.5 text-base text-[var(--cream)] placeholder:text-[var(--quiet)] focus:outline-none md:text-sm"
            />
            {activeFilters && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear search"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] text-[var(--muted)] hover:text-[var(--cream)]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
            <button
              type="submit"
              disabled={searching}
              aria-label="Find homes"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[var(--gold)] text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Sideways scrolling chips on mobile, wrapped centered row on desktop */}
        <div className="mt-3 flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 md:flex-wrap md:justify-center md:overflow-visible">
          {EXAMPLE_QUERIES.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => runConciergeSearch(example)}
              className="min-h-[36px] shrink-0 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5 text-xs text-[var(--muted)] transition-colors hover:border-[var(--line-strong)] hover:text-[var(--cream)] whitespace-nowrap"
            >
              {example}
            </button>
          ))}
        </div>
      </div>

      {/* Active Search Summary */}
      {(searching || activeFilters) && (
        <div className="mx-auto mt-6 max-w-[720px] rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-4">
          {searching ? (
            <p className="text-xs text-[var(--muted)]">
              Reading your request and ranking homes…
            </p>
          ) : (
            <div className="space-y-2.5">
              {assistantMessage && (
                <p className="text-sm text-[var(--cream)]">{assistantMessage}</p>
              )}
              {filterChips.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {filterChips.map((chip) => (
                    <span
                      key={chip}
                      className="rounded-[10px] border border-[var(--line)] bg-[var(--surface-2)] px-2.5 py-1 text-xs text-[var(--muted)]"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Ranked Results */}
      <div className="mt-8">
        <div className="mb-5">
          <h2 className="font-serif-display text-2xl md:text-3xl text-[var(--cream)]">
            {activeFilters ? "Matching homes" : "Homes for you"}
          </h2>
          <p className="mt-1 text-xs text-[var(--quiet)]">
            Ranked by your criteria and housemate compatibility
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
          {displayed.map((item) => {
            const { listing, residentCompat } = item;
            const roomLabel =
              listing.roomType === "private_room"
                ? "Private room"
                : listing.roomType === "shared_room"
                ? "Shared room"
                : "Entire flat";

            return (
              <Link
                key={listing.id}
                href={`/explore/${listing.id}`}
                className="card-surface photo-zoom group overflow-hidden rounded-[16px] transition-colors hover:border-[var(--line-strong)] active:scale-[0.985]"
              >
                <GradientCover
                  seed={listing.gradientSeed}
                  coverImage={listing.coverImage}
                  alt={listing.title}
                  className="aspect-[16/10]"
                />

                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="num-lining text-base font-semibold text-[var(--cream)]">
                      {formatINR(listing.askingRent)}
                      <span className="text-xs font-normal text-[var(--quiet)]">
                        {" "}
                        / mo
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="rounded-[8px] bg-[var(--gold)]/12 px-2 py-0.5 text-[11px] font-medium capitalize text-[var(--accent-text)]">
                        {listing.foodRule === "veg_only" ? "Veg-only" : listing.vibe}
                      </span>
                      <span className="text-xs text-[var(--quiet)]">
                        {listing.bhk}BHK
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-1.5 text-[17px] font-semibold leading-snug text-[var(--cream)] group-hover:text-[var(--accent-text)]">
                    {listing.title}
                  </h3>

                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                    {listing.area}, {listing.city}
                  </p>

                  <p className="mt-2.5 text-xs text-[var(--quiet)]">
                    {residentCompat != null ? (
                      <>
                        <span
                          className={`num-lining font-semibold ${
                            residentCompat >= 75
                              ? "text-[var(--good)]"
                              : "text-[var(--accent-text)]"
                          }`}
                        >
                          {residentCompat}%
                        </span>{" "}
                        match with housemates
                      </>
                    ) : (
                      `${roomLabel} · Ready to move`
                    )}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
