"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { seedListings, seedUsers } from "@/lib/seed";
import { subscribeUserListings, createHouseholdDoc } from "@/lib/store";
import { Listing, HouseholdMember, Chore } from "@/lib/types";
import { scoreMatch } from "@/lib/match";
import { DEFAULT_QUIZ_ANSWERS } from "@/lib/quiz";
import { formatINR } from "@/lib/format";
import GradientCover from "@/components/ui/GradientCover";
import FitBadge from "@/components/ui/FitBadge";

export default function ListingDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, profile, signInGuest } = useAuth();
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [movingIn, setMovingIn] = useState(false);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    const unsub = subscribeUserListings((items) => setUserListings(items));
    return () => unsub();
  }, []);

  const listing = useMemo(() => {
    const all = [...userListings, ...seedListings];
    return all.find((l) => l.id === params.id) ?? seedListings[0];
  }, [userListings, params.id]);

  const gallery = useMemo(() => {
    if (listing.photos && listing.photos.length > 0) return listing.photos;
    if (listing.coverImage) return [listing.coverImage];
    return [];
  }, [listing.photos, listing.coverImage]);

  const youAnswers = profile?.answers ?? DEFAULT_QUIZ_ANSWERS;

  const residents = useMemo(() => {
    return listing.residentIds
      .map((id) => seedUsers.find((u) => u.id === id))
      .filter((u): u is (typeof seedUsers)[number] => Boolean(u))
      .map((u) => ({
        user: u,
        match: scoreMatch(youAnswers, u.answers),
      }));
  }, [listing.residentIds, youAnswers]);

  const handleMoveInDemo = async () => {
    if (movingIn) return;
    setMovingIn(true);
    try {
      let activeProfile = profile;
      let activeUid = user?.uid || activeProfile?.uid;
      if (!activeUid) {
        const guestProf = await signInGuest(true);
        activeProfile = guestProf;
        activeUid = guestProf?.uid || "guest-demo-user";
      }

      const youName = activeProfile?.displayName || "Guest User";

      let housemateSeeds = listing.residentIds
        .map((id) => seedUsers.find((u) => u.id === id))
        .filter((u): u is (typeof seedUsers)[number] => Boolean(u))
        .slice(0, 2);

      if (housemateSeeds.length === 0) {
        housemateSeeds = [...seedUsers]
          .sort(
            (a, b) =>
              scoreMatch(youAnswers, b.answers).score -
              scoreMatch(youAnswers, a.answers).score
          )
          .slice(0, 2);
      }

      const members: HouseholdMember[] = [
        {
          id: activeUid,
          name: youName,
          hue: 40,
          areaSqft: 150,
          attachedBath: true,
          balcony: false,
          ac: false,
        },
        ...housemateSeeds.map((hm, idx) => ({
          id: hm.id,
          name: hm.displayName,
          hue: hm.hue,
          areaSqft: idx === 0 ? 120 : 100,
          attachedBath: false,
          balcony: false,
          ac: false,
        })),
      ];

      const totalRent =
        listing.roomType === "entire_flat"
          ? listing.askingRent
          : listing.askingRent * members.length;

      const starterChores: Chore[] = [
        {
          id: "c1",
          title: "Take out the trash",
          assignedTo: members[0].id,
          frequency: "daily",
          done: false,
        },
        {
          id: "c2",
          title: "Clean the kitchen",
          assignedTo: members[1 % members.length].id,
          frequency: "weekly",
          done: false,
        },
        {
          id: "c3",
          title: "Buy shared groceries",
          assignedTo: members[2 % members.length].id,
          frequency: "weekly",
          done: false,
        },
        {
          id: "c4",
          title: "Clean the bathroom",
          assignedTo: members[0].id,
          frequency: "weekly",
          done: false,
        },
      ];

      await createHouseholdDoc({
        ownerUid: activeUid,
        listingId: listing.id,
        name: listing.title,
        totalRent,
        members,
        expenses: [
          {
            id: "exp_demo_1",
            title: "High-speed Fiber Wi-Fi & Router",
            amount: 3000,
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
      setMovingIn(false);
    }
  };

  const roomTypeLabel =
    listing.roomType === "private_room"
      ? "Private room"
      : listing.roomType === "shared_room"
      ? "Shared room"
      : "Entire flat";

  return (
    <div className="mx-auto max-w-[1120px] px-5 pb-28 pt-5 md:px-6 md:py-10">
      <Link
        href="/explore"
        className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--cream)]"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Explore</span>
      </Link>

      {/* Mobile Photo Carousel */}
      <div className="relative mt-2 overflow-hidden rounded-[16px] md:hidden">
        <GradientCover
          seed={listing.gradientSeed}
          coverImage={gallery[photoIdx] ?? listing.coverImage}
          alt={listing.title}
          className="aspect-[16/10]"
        />
        {gallery.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous photo"
              onClick={() =>
                setPhotoIdx((i) => (i - 1 + gallery.length) % gallery.length)
              }
              className="absolute left-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#0B0B0C]/70 text-[var(--cream)] backdrop-blur-sm"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={() => setPhotoIdx((i) => (i + 1) % gallery.length)}
              className="absolute right-2.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-[#0B0B0C]/70 text-[var(--cream)] backdrop-blur-sm"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-[#0B0B0C]/60 px-2.5 py-1 backdrop-blur-sm">
              {gallery.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Photo ${idx + 1}`}
                  onClick={() => setPhotoIdx(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    photoIdx === idx ? "w-4 bg-[var(--cream)]" : "w-1.5 bg-white/40"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Desktop Airbnb-style Photo Grid */}
      <div className="mt-4 hidden gap-2 md:grid md:grid-cols-3">
        <div className="col-span-2 overflow-hidden rounded-[12px]">
          <GradientCover
            seed={listing.gradientSeed}
            coverImage={gallery[0] ?? listing.coverImage}
            alt={listing.title}
            className="h-[380px]"
          />
        </div>
        <div className="grid grid-rows-2 gap-2">
          <div className="overflow-hidden rounded-[12px]">
            <GradientCover
              seed={listing.gradientSeed}
              coverImage={gallery[1] ?? gallery[0] ?? listing.coverImage}
              alt={`${listing.title} view 2`}
              className="h-[186px]"
            />
          </div>
          <div className="overflow-hidden rounded-[12px]">
            <GradientCover
              seed={listing.gradientSeed}
              coverImage={gallery[2] ?? gallery[0] ?? listing.coverImage}
              alt={`${listing.title} view 3`}
              className="h-[186px]"
            />
          </div>
        </div>
      </div>

      {/* Main Details + Desktop Sticky Booking Card */}
      <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-12">
        <div className="space-y-6 md:col-span-8">
          <div className="border-b border-[var(--line)] pb-6">
            <p className="text-xs text-[var(--muted)]">
              {listing.area}, {listing.city} · {listing.bhk}BHK · {roomTypeLabel}
            </p>
            <h1 className="font-serif-display mt-2 text-[30px] md:text-[38px] text-[var(--cream)]">
              {listing.title}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--muted)]">
              {listing.tagline}
            </p>
          </div>

          <div>
            <h2 className="text-base font-semibold text-[var(--cream)]">
              About this home
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--muted)] whitespace-pre-line">
              {listing.description}
            </p>
            <p className="mt-4 text-xs text-[var(--quiet)]">
              {listing.foodRule === "veg_only"
                ? "Vegetarian kitchen"
                : "All food welcome"}{" "}
              · <span className="capitalize">{listing.vibe}</span> home ·{" "}
              {listing.furnished ? "Furnished" : "Unfurnished"}
            </p>
          </div>

          <div className="border-t border-[var(--line)] pt-6">
            <h2 className="text-base font-semibold text-[var(--cream)]">
              Included
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {listing.amenities.map((am) => (
                <div
                  key={am}
                  className="flex items-center gap-2 text-sm text-[var(--muted)]"
                >
                  <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent-text)]" />
                  <span>{am}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Housemates */}
          <div className="border-t border-[var(--line)] pt-6">
            <h2 className="text-base font-semibold text-[var(--cream)]">
              Your future housemates
            </h2>

            {residents.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                {residents.map(({ user: resUser, match }) => (
                  <Link
                    key={resUser.id}
                    href={`/people/${resUser.id}`}
                    className="card-surface flex min-h-[64px] items-center justify-between gap-3 rounded-[16px] px-4 py-3 transition-colors hover:border-[var(--line-strong)]"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--cream)]">
                        {resUser.displayName[0]}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--cream)]">
                          {resUser.displayName}
                        </p>
                        <p className="truncate text-xs text-[var(--quiet)]">
                          {resUser.age} · {resUser.city}
                        </p>
                      </div>
                    </div>
                    <FitBadge score={match.score} size={46} />
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-sm text-[var(--muted)]">
                No current residents yet. Move in to pair this home with your top matches.
              </p>
            )}
          </div>
        </div>

        {/* Desktop Sticky Action Card */}
        <div className="hidden md:block md:col-span-4">
          <div className="sticky top-20 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6">
            <p className="num-lining text-2xl font-semibold text-[var(--cream)]">
              {formatINR(listing.askingRent)}
              <span className="text-sm font-normal text-[var(--muted)]">
                {" "}
                / month
              </span>
            </p>
            <p className="mt-1 text-xs text-[var(--quiet)]">
              Includes instant household rent split &amp; chore setup
            </p>

            <button
              type="button"
              disabled={movingIn}
              onClick={handleMoveInDemo}
              className="mt-5 flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[var(--gold)] px-5 py-3 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
            >
              {movingIn ? "Setting up home…" : "Move in"}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-between gap-4 border-t border-[var(--line)] bg-[var(--ink)]/95 px-5 pt-3 pb-[calc(12px+env(safe-area-inset-bottom))] backdrop-blur-xl md:hidden">
        <div>
          <p className="num-lining text-lg font-semibold text-[var(--cream)]">
            {formatINR(listing.askingRent)}
            <span className="text-xs font-normal text-[var(--muted)]"> / mo</span>
          </p>
          <p className="text-[11px] text-[var(--quiet)]">{roomTypeLabel}</p>
        </div>

        <button
          type="button"
          disabled={movingIn}
          onClick={handleMoveInDemo}
          className="min-h-[46px] rounded-[12px] bg-[var(--gold)] px-6 py-2.5 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
        >
          {movingIn ? "Setting up…" : "Move in"}
        </button>
      </div>
    </div>
  );
}
