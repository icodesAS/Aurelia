"use client";

import React, { useState } from "react";
import Link from "next/link";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SiteFooter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle"
  );

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!EMAIL_RE.test(cleaned)) {
      setStatus("error");
      return;
    }

    setStatus("loading");
    try {
      await addDoc(collection(db, "newsletter"), {
        email: cleaned,
        createdAt: serverTimestamp(),
        source: "landing",
      });
      setStatus("success");
      setEmail("");
    } catch {
      setStatus("error");
    }
  };

  const companyLinks = [
    { label: "Our story", href: "/#story" },
    { label: "How it works", href: "/#how-it-works" },
    { label: "Resident stories", href: "/#stories" },
    ...(CONTACT_EMAIL
      ? [{ label: "Contact", href: `mailto:${CONTACT_EMAIL}` }]
      : []),
  ];

  return (
    <footer
      id="contact"
      className="scroll-mt-[72px] border-t border-[var(--line)] bg-[var(--sunken)] pb-[calc(56px+env(safe-area-inset-bottom)+24px)] pt-12 md:pb-12 md:pt-16"
    >
      <div className="mx-auto max-w-[1072px] px-5 md:px-8">
        {/* Newsletter bar */}
        <div className="flex flex-col justify-between gap-4 border-b border-[var(--line)] pb-10 md:flex-row md:items-center">
          <p className="text-base font-medium text-[var(--cream)]">
            New homes, in your inbox.
          </p>

          {status === "success" ? (
            <p className="text-sm font-medium text-[var(--good)]">
              Thanks. We&apos;ll be in touch.
            </p>
          ) : (
            <div className="w-full md:w-auto">
              <form
                onSubmit={handleSubscribe}
                className="flex flex-col gap-2.5 sm:flex-row sm:items-center"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (status === "error") setStatus("idle");
                  }}
                  placeholder="Your email"
                  aria-label="Your email"
                  className="h-12 w-full rounded-[12px] border border-[var(--line-input)] bg-[var(--surface)] px-4 text-base text-[var(--cream)] placeholder:text-[var(--quiet)] focus:border-[var(--accent-text)] focus:outline-none sm:w-[320px] sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="h-12 w-full shrink-0 rounded-[12px] border border-[var(--line-strong)] bg-transparent px-5 text-sm font-medium text-[var(--cream)] transition-colors hover:bg-[var(--surface)] disabled:opacity-60 sm:w-auto"
                >
                  {status === "loading" ? "Subscribing…" : "Subscribe"}
                </button>
              </form>
              {status === "error" && (
                <p className="mt-2 text-xs text-[var(--bad)]">
                  Something went wrong. Please try again.
                </p>
              )}
            </div>
          )}
        </div>

        {/* 4 Footer Columns */}
        <div className="grid grid-cols-2 gap-8 py-10 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <span className="font-serif-display text-lg tracking-[0.14em] text-[var(--cream)]">
              <span className="text-[var(--accent-text)]">AU</span>RELIA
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
              {companyLinks.map((link) => (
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
  );
}
