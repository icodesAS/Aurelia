"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  QUIZ_QUESTIONS,
  DEFAULT_QUIZ_ANSWERS,
  answersToNumericTraits,
  getOptionDisplayLabel,
  DIMENSION_LABELS,
} from "@/lib/quiz";
import { QuizAnswers, Profile } from "@/lib/types";
import { personaFallback } from "@/lib/ai/fallbacks";

const BUDGET_PRESETS = [
  { label: "Under ₹5k", min: 0, max: 5000 },
  { label: "₹5k – ₹8k", min: 5000, max: 8000 },
  { label: "₹8k – ₹12k", min: 8000, max: 12000 },
  { label: "₹12k – ₹18k", min: 12000, max: 18000 },
  { label: "₹18k+", min: 18000, max: 40000 },
];

const CITIES = ["Rajpura", "Zirakpur", "Mohali", "Chandigarh", "Panchkula"];

export default function OnboardingPage() {
  const router = useRouter();
  const { user, profile, saveProfile, signInGuest } = useAuth();

  // Steps: 0 = About you, 1..7 = 7 Questions, 8 = Budget & City, 9 = Loading, 10 = Summary
  const [step, setStep] = useState<number>(0);
  const [displayName, setDisplayName] = useState<string>(
    profile?.displayName || user?.displayName || ""
  );
  const [occupation, setOccupation] = useState<string>(
    profile?.occupation || "B.Tech student"
  );
  const [intent, setIntent] = useState<"find" | "host" | "both">(
    profile?.intent || "both"
  );
  const [answers, setAnswers] = useState<QuizAnswers>(
    profile?.answers || { ...DEFAULT_QUIZ_ANSWERS }
  );
  const [budgetPresetIdx, setBudgetPresetIdx] = useState<number>(3);
  const [city, setCity] = useState<string>(profile?.city || "Rajpura");
  const [persona, setPersona] = useState<{ name: string; tagline: string } | null>(
    profile?.persona || null
  );
  const [advancing, setAdvancing] = useState(false);

  const totalSteps = 9; // 0..8
  const progressPct = Math.min(100, Math.round(((step + 1) / totalSteps) * 100));

  const handleSelectQuizOption = <K extends keyof QuizAnswers>(
    key: K,
    val: QuizAnswers[K]
  ) => {
    if (advancing) return;
    setAdvancing(true);
    setAnswers((prev) => ({ ...prev, [key]: val }));
    setTimeout(() => {
      setStep((s) => Math.min(8, s + 1));
      setAdvancing(false);
    }, 120);
  };

  const handleFinishQuiz = async () => {
    setStep(9);
    const startTime = Date.now();

    let activeUid = user?.uid;
    if (!activeUid) {
      const guestProf = await signInGuest(false);
      activeUid = guestProf?.uid || "guest-demo-user";
    }

    let generatedPersona = personaFallback(answers);

    try {
      const res = await fetch("/api/ai/persona", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });
      if (res.ok) {
        const json = await res.json();
        if (json?.data?.name) {
          generatedPersona = json.data;
        }
      }
    } catch {
      // use fallback
    }

    const elapsed = Date.now() - startTime;
    if (elapsed < 700) {
      await new Promise((r) => setTimeout(r, 700 - elapsed));
    }

    const chosenBudget = BUDGET_PRESETS[budgetPresetIdx] || BUDGET_PRESETS[3];
    const finalName = displayName.trim() || user?.displayName || "Guest User";

    const newProfile: Profile = {
      uid: activeUid || "guest-demo-user",
      displayName: finalName,
      occupation: occupation.trim() || "Student",
      city,
      budgetMin: chosenBudget.min,
      budgetMax: chosenBudget.max,
      intent,
      answers,
      numericTraits: answersToNumericTraits(answers, chosenBudget.max, "hybrid"),
      persona: generatedPersona,
      createdAt: Date.now(),
    };

    await saveProfile(newProfile);
    setPersona(generatedPersona);
    setStep(10);
  };

  return (
    <div className="flex min-h-screen flex-col justify-between px-5 py-8 md:px-6">
      {/* Top thin progress bar */}
      {step <= 8 && (
        <div className="fixed top-0 left-0 right-0 z-50 h-[2px] bg-white/5">
          <div
            className="h-full bg-[var(--gold)] transition-all duration-200 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      )}

      {/* Top row */}
      <div className="mx-auto flex w-full max-w-xl items-center justify-between">
        {step > 0 && step <= 8 ? (
          <button
            type="button"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--cream)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => router.push("/")}
            className="inline-flex min-h-[44px] items-center gap-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--cream)]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Home</span>
          </button>
        )}

        {step <= 8 && (
          <span className="num-lining text-xs text-[var(--quiet)]">
            Step {step + 1} of {totalSteps}
          </span>
        )}
      </div>

      {/* Main Stage */}
      <div className="mx-auto my-auto w-full max-w-xl py-8">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key="step-0"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h1 className="font-serif-display text-3xl md:text-4xl text-[var(--cream)]">
                  Tell us a little about you
                </h1>
                <p className="mt-1.5 text-sm text-[var(--muted)]">
                  One profile works whether you are looking for a room or offering one.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="onboard-name"
                    className="mb-1.5 block text-xs text-[var(--muted)]"
                  >
                    First name
                  </label>
                  <input
                    id="onboard-name"
                    type="text"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Aman, Priya"
                    className="min-h-[46px] w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base text-[var(--cream)] placeholder:text-[var(--quiet)] focus:border-white/30 focus:outline-none md:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="onboard-occ"
                    className="mb-1.5 block text-xs text-[var(--muted)]"
                  >
                    What do you do?
                  </label>
                  <input
                    id="onboard-occ"
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Student, designer"
                    className="min-h-[46px] w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base text-[var(--cream)] placeholder:text-[var(--quiet)] focus:border-white/30 focus:outline-none md:text-sm"
                  />
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs text-[var(--muted)]">
                  What brings you here?
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {[
                    { value: "find" as const, label: "Find a room" },
                    { value: "host" as const, label: "Have a room" },
                    { value: "both" as const, label: "Both" },
                  ].map((item) => {
                    const active = intent === item.value;
                    return (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setIntent(item.value)}
                        className={`flex min-h-[46px] items-center justify-between rounded-[12px] border px-4 text-sm font-medium transition-colors ${
                          active
                            ? "border-white/25 bg-[var(--surface-2)] text-[var(--cream)]"
                            : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--cream)]"
                        }`}
                      >
                        <span>{item.label}</span>
                        {active && <Check className="h-4 w-4 text-[var(--gold)]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep(1)}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[12px] bg-[var(--gold)] px-6 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--gold-soft)] sm:w-auto"
              >
                <span>Continue</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {step >= 1 &&
            step <= 7 &&
            (() => {
              const q = QUIZ_QUESTIONS[step - 1];
              const currentVal = answers[q.key];
              return (
                <motion.div
                  key={`quiz-${q.key}`}
                  initial={{ opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-6"
                >
                  <div>
                    <p className="text-xs text-[var(--quiet)]">{q.dimensionLabel}</p>
                    <h2
                      className="font-serif-display mt-2 text-3xl md:text-4xl text-[var(--cream)]"
                      style={{ textWrap: "balance" }}
                    >
                      {q.question}
                    </h2>
                    <p className="mt-1.5 text-sm text-[var(--muted)]">{q.subtitle}</p>
                  </div>

                  <div className="space-y-2.5">
                    {q.options.map((opt) => {
                      const selected = currentVal === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          disabled={advancing}
                          onClick={() => handleSelectQuizOption(q.key, opt.value)}
                          className={`flex min-h-[68px] w-full items-center justify-between rounded-[16px] border px-5 py-3.5 text-left transition-colors ${
                            selected
                              ? "border-[var(--gold)] bg-[var(--surface-2)]"
                              : "border-[var(--line)] bg-[var(--surface)] hover:border-white/20"
                          }`}
                        >
                          <div className="pr-3">
                            <p className="text-sm font-semibold text-[var(--cream)]">
                              {opt.label}
                            </p>
                            <p className="mt-0.5 text-xs text-[var(--muted)]">
                              {opt.helper}
                            </p>
                          </div>
                          <div
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              selected
                                ? "border-[var(--gold)] bg-[var(--gold)] text-[var(--on-accent)]"
                                : "border-[var(--line-strong)]"
                            }`}
                          >
                            {selected && <Check className="h-3 w-3" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })()}

          {step === 8 && (
            <motion.div
              key="step-8"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-6"
            >
              <div>
                <h2 className="font-serif-display text-3xl md:text-4xl text-[var(--cream)]">
                  Budget and city
                </h2>
                <p className="mt-1.5 text-sm text-[var(--muted)]">
                  We&apos;ll use these as defaults when you search for homes.
                </p>
              </div>

              <div>
                <p className="mb-2.5 text-xs text-[var(--muted)]">
                  Monthly budget
                </p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {BUDGET_PRESETS.map((preset, idx) => {
                    const active = budgetPresetIdx === idx;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setBudgetPresetIdx(idx)}
                        className={`num-lining min-h-[44px] rounded-[12px] border px-3 text-xs font-medium ${
                          active
                            ? "border-white/25 bg-[var(--surface-2)] text-[var(--cream)]"
                            : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs text-[var(--muted)]">City</p>
                <div className="flex flex-wrap gap-2">
                  {CITIES.map((c) => {
                    const active = city === c;
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCity(c)}
                        className={`min-h-[42px] rounded-[12px] border px-4 text-xs font-medium ${
                          active
                            ? "border-white/25 bg-[var(--surface-2)] text-[var(--cream)]"
                            : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)]"
                        }`}
                      >
                        {c}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleFinishQuiz}
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[var(--gold)] px-6 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--gold-soft)] sm:w-auto"
              >
                See my matches
              </button>
            </motion.div>
          )}

          {step === 9 && (
            <div className="py-16 text-center">
              <p className="font-serif-display text-2xl text-[var(--cream)]">
                Reading your answers…
              </p>
              <p className="mt-2 text-xs text-[var(--muted)]">
                Comparing 7 areas and finding your top matches
              </p>
            </div>
          )}

          {step === 10 && (
            <motion.div
              key="step-10"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 md:p-8"
            >
              <p className="text-xs text-[var(--quiet)]">Your living style</p>
              <h2 className="font-serif-display mt-2 text-3xl md:text-4xl text-[var(--cream)]">
                {persona?.name || "The Quiet Curator"}
              </h2>
              <p className="mt-1.5 text-sm text-[var(--muted)]">
                {persona?.tagline ||
                  "You like a home that matches your natural daily rhythm."}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-2.5 border-t border-[var(--line)] pt-5 sm:grid-cols-3">
                {(Object.keys(answers) as (keyof QuizAnswers)[]).map((k) => (
                  <div
                    key={k}
                    className="rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3 py-2.5"
                  >
                    <p className="text-[11px] text-[var(--quiet)]">
                      {DIMENSION_LABELS[k]}
                    </p>
                    <p className="mt-0.5 text-xs font-medium text-[var(--cream)]">
                      {getOptionDisplayLabel(k, answers[k])}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => router.push("/people")}
                  className="min-h-[48px] flex-1 rounded-[12px] bg-[var(--gold)] px-6 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--gold-soft)]"
                >
                  See matches
                </button>
                <button
                  type="button"
                  onClick={() => router.push("/explore")}
                  className="min-h-[48px] flex-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-6 text-sm font-medium text-[var(--cream)]"
                >
                  Browse homes
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div />
    </div>
  );
}
