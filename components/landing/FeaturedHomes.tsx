"use client";

import React, { useMemo, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Home } from "lucide-react";
import { motion, useScroll, useTransform } from "motion/react";
import { useAuth } from "@/components/AuthProvider";
import { seedListings, seedUsers } from "@/lib/seed";
import { EMPTY_FILTERS, rankListings } from "@/lib/search";
import { DEFAULT_QUIZ_ANSWERS } from "@/lib/quiz";
import { formatINR } from "@/lib/format";
import Reveal from "@/components/landing/Reveal";

function FeaturedPhoto({
  src,
  alt,
  enableParallax,
}: {
  src?: string;
  alt: string;
  enableParallax?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: boxRef,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-4%", "4%"]);

  return (
    <div
      ref={boxRef}
      className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[var(--surface-2)]"
      style={{
        outline: "var(--photo-outline)",
        outlineOffset: "-1px",
      }}
    >
      {src && !failed ? (
        enableParallax ? (
          <motion.div
            style={{ y }}
            className="relative h-full w-full scale-[1.08]"
          >
            <Image
              src={src}
              alt={alt}
              fill
              sizes="(max-width: 768px) 78vw, 25vw"
              onError={() => setFailed(true)}
              className="object-cover"
            />
          </motion.div>
        ) : (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 78vw, 25vw"
            onError={() => setFailed(true)}
            className="object-cover"
          />
        )
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-[var(--surface-2)] text-[var(--quiet)]">
          <Home className="h-6 w-6" strokeWidth={1.5} />
        </div>
      )}
    </div>
  );
}

export default function FeaturedHomes() {
  const { profile } = useAuth();
  const userAnswers = profile?.answers ?? DEFAULT_QUIZ_ANSWERS;

  const featuredHomes = useMemo(() => {
    const withPhotos = seedListings.filter((l) => Boolean(l.coverImage));
    const ranked = rankListings(
      withPhotos,
      EMPTY_FILTERS,
      userAnswers,
      seedUsers,
      withPhotos.length
    );

    return ranked
      .sort((a, b) => (b.residentCompat ?? 0) - (a.residentCompat ?? 0))
      .slice(0, 4);
  }, [userAnswers]);

  return (
    <section
      id="homes"
      className="scroll-mt-[72px] py-12 md:py-20"
    >
      <div className="mx-auto max-w-[1072px] px-5 md:px-8">
        <Reveal>
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--quiet)]">
                FEATURED HOMES
              </p>
              <h2 className="font-serif-display mt-3 text-[32px] leading-[36px] font-medium tracking-[-0.01em] text-[var(--cream)] md:text-[44px] md:leading-[48px]">
                Homes <span className="italic">worth</span> sharing.
              </h2>
              <p className="mt-3 max-w-[52ch] text-[15px] leading-[24px] text-[var(--muted)] md:text-base md:leading-[26px]">
                Open right now across five cities, each with a match score for
                the people already living there.
              </p>
            </div>

            <Link
              href="/explore"
              className="hidden shrink-0 items-center text-sm font-medium text-[var(--accent-text)] hover:underline md:inline-flex"
            >
              Browse all homes →
            </Link>
          </div>
        </Reveal>
      </div>

      {/* Phone horizontal snap strip */}
      <div className="mt-8 md:hidden">
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto no-scrollbar px-5">
          {featuredHomes.map((item, idx) => {
            const { listing, residentCompat } = item;
            return (
              <Reveal
                key={listing.id}
                index={idx}
                className="w-[78vw] max-w-[320px] shrink-0 snap-start"
              >
                <Link
                  href={`/explore/${listing.id}`}
                  className="card-surface block rounded-[16px] p-5 transition-transform duration-150 active:scale-[0.985]"
                >
                  <FeaturedPhoto
                    src={listing.coverImage}
                    alt={listing.title}
                  />
                  <div className="mt-3.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="num-lining text-[17px] font-semibold text-[var(--cream)]">
                        {formatINR(listing.askingRent)}{" "}
                        <span className="text-xs font-normal text-[var(--quiet)]">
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
                      <span className="num-lining">{residentCompat ?? item.fit}%</span>{" "}
                      match with housemates
                    </p>
                  </div>
                </Link>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-5 text-center">
          <Link
            href="/explore"
            className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--accent-text)]"
          >
            Browse all homes →
          </Link>
        </div>
      </div>

      {/* Desktop 4-col grid */}
      <div className="mx-auto mt-10 hidden max-w-[1072px] px-8 md:grid md:grid-cols-4 md:gap-5">
        {featuredHomes.map((item, idx) => {
          const { listing, residentCompat } = item;
          return (
            <Reveal key={listing.id} index={idx}>
              <Link
                href={`/explore/${listing.id}`}
                className="card-surface photo-zoom block rounded-[16px] p-4 transition-colors duration-150 hover:border-[var(--line-strong)]"
              >
                <FeaturedPhoto
                  src={listing.coverImage}
                  alt={listing.title}
                  enableParallax
                />
                <div className="mt-3.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="num-lining text-[17px] font-semibold text-[var(--cream)]">
                      {formatINR(listing.askingRent)}{" "}
                      <span className="text-xs font-normal text-[var(--quiet)]">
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
                    <span className="num-lining">{residentCompat ?? item.fit}%</span>{" "}
                    match with housemates
                  </p>
                </div>
              </Link>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
