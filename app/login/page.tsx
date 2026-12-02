"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Chrome } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export default function LoginPage() {
  const router = useRouter();
  const { signInGuest, signInGoogle } = useAuth();
  const [busy, setBusy] = useState<"instant" | "google" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    setBusy("google");
    setErrorMsg(null);
    try {
      const existingProfile = await signInGoogle();
      if (existingProfile) {
        router.push("/people");
      } else {
        router.push("/onboarding");
      }
    } catch (err) {
      setBusy(null);
      const errObj = err as { code?: string };
      if (errObj?.code === "auth/popup-closed-by-user") {
        setErrorMsg("Sign-in window was closed. Try again or use the demo below.");
      } else if (errObj?.code === "auth/unauthorized-domain") {
        const hostname =
          typeof window !== "undefined" ? window.location.hostname : "this domain";
        setErrorMsg(
          `Domain "${hostname}" is not authorized in Firebase Console. Use Try the demo below.`
        );
      } else {
        setErrorMsg("Google sign-in could not complete. Try the demo below.");
      }
    }
  };

  const handleDemoStart = async () => {
    setBusy("instant");
    setErrorMsg(null);
    try {
      await signInGuest(true);
      router.push("/people");
    } catch {
      router.push("/people");
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-5 py-12">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-6 inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--cream)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back</span>
        </Link>

        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 md:p-8">
          <h1 className="font-serif-display text-3xl text-[var(--cream)]">
            Find your people.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
            Take a quick 7-question quiz to match with compatible roommates and homes.
          </p>

          <div className="mt-6 space-y-3">
            <button
              type="button"
              disabled={busy !== null}
              onClick={handleGoogleSignIn}
              className="flex min-h-[48px] w-full items-center justify-between rounded-[12px] bg-[var(--gold)] px-4 py-3 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
            >
              <span className="inline-flex items-center gap-2.5">
                <Chrome className="h-4 w-4" />
                <span>
                  {busy === "google" ? "Connecting…" : "Continue with Google"}
                </span>
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <div className="pt-2">
              <button
                type="button"
                disabled={busy !== null}
                onClick={handleDemoStart}
                className="flex min-h-[48px] w-full items-center justify-between rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3 text-sm font-medium text-[var(--cream)] transition-colors hover:border-white/20 disabled:opacity-60"
              >
                <span>{busy === "instant" ? "Opening demo…" : "Try the demo"}</span>
                <ArrowRight className="h-4 w-4 text-[var(--muted)]" />
              </button>
              <p className="mt-2 text-center text-xs text-[var(--quiet)]">
                No sign-up needed
              </p>
            </div>
          </div>

          {errorMsg && (
            <p className="mt-4 rounded-[12px] border border-[var(--bad)]/40 bg-[var(--bad)]/10 px-3.5 py-2.5 text-xs text-[var(--bad)]">
              {errorMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
