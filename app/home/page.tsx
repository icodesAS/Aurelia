"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Plus, RotateCw, Check, ArrowRight } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { seedListings, seedUsers } from "@/lib/seed";
import {
  subscribeLatestHousehold,
  updateHouseholdDoc,
  createHouseholdDoc,
} from "@/lib/store";
import { splitRent, computeBalances, settleUp } from "@/lib/household";
import { Household, Expense, Chore } from "@/lib/types";
import { formatINR } from "@/lib/format";
import { splitExplainFallback } from "@/lib/ai/fallbacks";

const MEMBER_COLORS = [
  "var(--person-1)",
  "var(--person-2)",
  "var(--person-3)",
  "var(--rose)",
];

function getMemberColor(index: number): string {
  return MEMBER_COLORS[index % MEMBER_COLORS.length];
}

export default function HouseholdPage() {
  const { user, profile } = useAuth();
  const [household, setHousehold] = useState<Household | null>(null);
  const [splitMode, setSplitMode] = useState<"fair" | "equal">("fair");

  // Expense form
  const [billTitle, setBillTitle] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");

  // Chore form
  const [choreTitle, setChoreTitle] = useState("");
  const [choreFreq, setChoreFreq] = useState<"daily" | "weekly">("weekly");

  // AI Split explanation
  const [splitExplanation, setSplitExplanation] = useState<string | null>(null);
  const [explainingSplit, setExplainingSplit] = useState(false);
  const [creatingHousehold, setCreatingHousehold] = useState(false);

  const activeUid = user?.uid || profile?.uid || "guest-demo-user";

  useEffect(() => {
    const unsub = subscribeLatestHousehold(activeUid, (hh) => {
      setHousehold(hh);
      if (hh && hh.members.length > 0) {
        setPaidBy((prev) => prev || hh.members[0].id);
      }
    });
    return () => unsub();
  }, [activeUid]);

  const handleCreateDefaultHousehold = async () => {
    if (creatingHousehold) return;
    setCreatingHousehold(true);
    try {
      const sampleListing = seedListings[0];
      const members = [
        {
          id: activeUid,
          name: profile?.displayName || "You",
          hue: 40,
          areaSqft: 150,
          attachedBath: true,
          balcony: false,
          ac: false,
        },
        {
          id: seedUsers[2].id,
          name: seedUsers[2].displayName,
          hue: seedUsers[2].hue,
          areaSqft: 120,
          attachedBath: false,
          balcony: false,
          ac: false,
        },
        {
          id: seedUsers[0].id,
          name: seedUsers[0].displayName,
          hue: seedUsers[0].hue,
          areaSqft: 100,
          attachedBath: false,
          balcony: false,
          ac: false,
        },
      ];

      const created = await createHouseholdDoc({
        ownerUid: activeUid,
        listingId: sampleListing.id,
        name: "Sunlit 2BHK",
        totalRent: 24000,
        members,
        expenses: [
          {
            id: "exp_seed_1",
            title: "Wi-Fi & Electricity",
            amount: 3000,
            paidBy: members[0].id,
            splitBetween: members.map((m) => m.id),
            createdAt: Date.now(),
          },
        ],
        chores: [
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
            assignedTo: members[1].id,
            frequency: "weekly",
            done: false,
          },
          {
            id: "c3",
            title: "Buy shared groceries",
            assignedTo: members[2].id,
            frequency: "weekly",
            done: false,
          },
          {
            id: "c4",
            title: "Clean the bathroom",
            assignedTo: members[0].id,
            frequency: "weekly",
            done: true,
          },
        ],
        createdAt: Date.now(),
      });
      setHousehold(created);
      setPaidBy(created.members[0].id);
    } finally {
      setCreatingHousehold(false);
    }
  };

  const rentShares = useMemo(() => {
    if (!household) return [];
    return splitRent(household.totalRent, household.members, splitMode);
  }, [household, splitMode]);

  const balances = useMemo(() => {
    if (!household) return {};
    return computeBalances(household.members, household.expenses);
  }, [household]);

  const transfers = useMemo(() => {
    return settleUp(balances);
  }, [balances]);

  const handleSettleTransfer = async (fromId: string, toId: string, amount: number) => {
    if (!household || amount <= 0) return;
    const fromName =
      household.members.find((m) => m.id === fromId)?.name.split(" ")[0] || "Member";
    const toName =
      household.members.find((m) => m.id === toId)?.name.split(" ")[0] || "Member";

    const settlementExp: Expense = {
      id: `settle_${Date.now()}`,
      title: `Settled: ${fromName} → ${toName}`,
      amount,
      paidBy: fromId,
      splitBetween: [toId],
      createdAt: Date.now(),
    };

    const updated: Household = {
      ...household,
      expenses: [settlementExp, ...household.expenses],
    };
    setHousehold(updated);
    await updateHouseholdDoc(updated);
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!household) return;
    const amt = parseFloat(billAmount);
    if (!billTitle.trim() || Number.isNaN(amt) || amt <= 0) return;

    const newExp: Expense = {
      id: `exp_${Date.now()}`,
      title: billTitle.trim(),
      amount: Math.round(amt),
      paidBy: paidBy || household.members[0].id,
      splitBetween: household.members.map((m) => m.id),
      createdAt: Date.now(),
    };

    const updated: Household = {
      ...household,
      expenses: [newExp, ...household.expenses],
    };
    setHousehold(updated);
    setBillTitle("");
    setBillAmount("");
    await updateHouseholdDoc(updated);
  };

  const handleToggleChore = async (choreId: string) => {
    if (!household) return;
    const updated: Household = {
      ...household,
      chores: household.chores.map((c) =>
        c.id === choreId ? { ...c, done: !c.done } : c
      ),
    };
    setHousehold(updated);
    await updateHouseholdDoc(updated);
  };

  const handleRotateChores = async () => {
    if (!household || household.members.length === 0) return;
    const ids = household.members.map((m) => m.id);
    const updated: Household = {
      ...household,
      chores: household.chores.map((c) => {
        const idx = ids.indexOf(c.assignedTo);
        const nextId = ids[(idx + 1) % ids.length];
        return { ...c, assignedTo: nextId, done: false };
      }),
    };
    setHousehold(updated);
    await updateHouseholdDoc(updated);
  };

  const handleAddChore = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!household || !choreTitle.trim()) return;
    const newChore: Chore = {
      id: `ch_${Date.now()}`,
      title: choreTitle.trim(),
      assignedTo: household.members[0].id,
      frequency: choreFreq,
      done: false,
    };
    const updated: Household = {
      ...household,
      chores: [...household.chores, newChore],
    };
    setHousehold(updated);
    setChoreTitle("");
    await updateHouseholdDoc(updated);
  };

  const handleExplainSplit = async () => {
    if (!household) return;
    setExplainingSplit(true);
    try {
      const sharesPayload = household.members.map((m) => {
        const s = rentShares.find((r) => r.id === m.id);
        return {
          name: m.name,
          areaSqft: m.areaSqft,
          attachedBath: m.attachedBath,
          balcony: m.balcony,
          ac: m.ac,
          share: s?.share ?? 0,
        };
      });
      const res = await fetch("/api/ai/split-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          totalRent: household.totalRent,
          mode: splitMode,
          shares: sharesPayload,
        }),
      });
      if (!res.ok) throw new Error("Split explain failed");
      const json = await res.json();
      if (json?.data?.explanation) {
        setSplitExplanation(json.data.explanation);
      } else {
        setSplitExplanation(splitExplainFallback(splitMode).explanation);
      }
    } catch {
      setSplitExplanation(splitExplainFallback(splitMode).explanation);
    } finally {
      setExplainingSplit(false);
    }
  };

  if (!household) {
    return (
      <div className="mx-auto max-w-md px-5 py-20 text-center">
        <h1 className="font-serif-display text-3xl text-[var(--cream)]">
          No active home yet
        </h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Move into any listing from Explore, or open a sample 3-person home to try rent splits and chores.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            disabled={creatingHousehold}
            onClick={handleCreateDefaultHousehold}
            className="min-h-[48px] rounded-[12px] bg-[var(--gold)] px-6 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--gold-soft)] disabled:opacity-60"
          >
            {creatingHousehold ? "Opening sample home…" : "Open sample home"}
          </button>
          <Link
            href="/explore"
            className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-5 text-xs font-medium text-[var(--cream)]"
          >
            Browse homes
          </Link>
        </div>
      </div>
    );
  }

  const yourMember = household.members[0];
  const yourShare =
    rentShares.find((r) => r.id === yourMember?.id)?.share ?? 0;

  const size = 180;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  let cumulativeFraction = 0;

  const memberNameMap = new Map(household.members.map((m) => [m.id, m.name]));

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8 md:px-6 md:py-12">
      {/* Hero Summary */}
      <div className="border-b border-[var(--line)] pb-6">
        <p className="text-xs text-[var(--quiet)]">{household.name}</p>
        <h1 className="font-serif-display mt-1.5 text-[30px] md:text-[40px] text-[var(--cream)]">
          You pay{" "}
          <span className="num-lining font-semibold text-[var(--accent-text)]">
            {formatINR(yourShare)}
          </span>{" "}
          this month.
        </h1>
        <p className="mt-1.5 text-xs text-[var(--muted)]">
          Total rent{" "}
          <span className="num-lining font-medium text-[var(--cream)]">
            {formatINR(household.totalRent)}
          </span>{" "}
          across {household.members.length} housemates
        </p>
      </div>

      {/* Main Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Who Owes Whom + Shared Bills */}
        <div className="space-y-4 lg:col-span-5 lg:order-2">
          {/* Who Owes Whom */}
          <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="text-base font-semibold text-[var(--cream)]">
              Who owes whom
            </h2>
            <p className="mt-0.5 text-xs text-[var(--quiet)]">
              Shared bills balance
            </p>

            {transfers.length > 0 ? (
              <div className="mt-4 space-y-2.5">
                {transfers.map((t, idx) => (
                  <div
                    key={idx}
                    className="flex min-h-[52px] items-center justify-between gap-3 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 text-xs text-[var(--cream)]">
                      <span className="font-medium">
                        {memberNameMap.get(t.from)?.split(" ")[0] || t.from}
                      </span>
                      <span className="mx-1.5 text-[var(--quiet)]">owes</span>
                      <span className="font-medium">
                        {memberNameMap.get(t.to)?.split(" ")[0] || t.to}
                      </span>
                      <span className="num-lining ml-2 font-semibold text-[var(--accent-text)]">
                        {formatINR(t.amount)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleSettleTransfer(t.from, t.to, t.amount)}
                      className="min-h-[36px] shrink-0 rounded-[10px] bg-[var(--gold)] px-3 py-1.5 text-xs font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)]"
                    >
                      Settle up
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-xs text-[var(--good)]">
                All settled up. Nobody owes anything right now.
              </p>
            )}
          </div>

          {/* Shared Bills */}
          <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5">
            <h2 className="text-base font-semibold text-[var(--cream)]">
              Shared bills
            </h2>

            <form onSubmit={handleAddExpense} className="mt-3.5 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={billTitle}
                  onChange={(e) => setBillTitle(e.target.value)}
                  placeholder="Groceries, Wi-Fi"
                  className="min-h-[44px] rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3 text-base text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-xs"
                />
                <input
                  type="number"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  placeholder="Amount (₹)"
                  className="min-h-[44px] rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3 text-base text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-xs"
                />
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={paidBy}
                  onChange={(e) => setPaidBy(e.target.value)}
                  aria-label="Paid by member"
                  className="min-h-[44px] flex-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3 text-xs text-[var(--cream)] focus:border-white/30 focus:outline-none"
                >
                  {household.members.map((m) => (
                    <option key={m.id} value={m.id}>
                      Paid by {m.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-[12px] bg-[var(--surface-2)] border border-[var(--line-strong)] px-4 text-xs font-medium text-[var(--cream)] hover:border-[var(--accent-text)] whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </button>
              </div>
            </form>

            <div className="mt-4 max-h-48 space-y-2 overflow-y-auto">
              {household.expenses.map((exp) => (
                <div
                  key={exp.id}
                  className="flex items-center justify-between rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)]/60 px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate font-medium text-[var(--cream)]">
                      {exp.title}
                    </p>
                    <p className="text-[11px] text-[var(--quiet)]">
                      Paid by{" "}
                      {memberNameMap.get(exp.paidBy)?.split(" ")[0] ||
                        exp.paidBy}
                    </p>
                  </div>
                  <span className="num-lining shrink-0 font-medium text-[var(--cream)]">
                    {formatINR(exp.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Rent Split Donut */}
        <div className="rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5 md:p-6 lg:col-span-7 lg:order-1">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[var(--cream)]">
                Rent split
              </h2>
              <p className="mt-0.5 text-xs text-[var(--quiet)]">
                Weighted by room size and private features
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] p-1">
              {(["fair", "equal"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setSplitMode(m);
                    setSplitExplanation(null);
                  }}
                  className={`min-h-[34px] rounded-[8px] px-3 text-xs font-medium capitalize transition-colors ${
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

          <div className="mt-6 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
            <div className="flex justify-center md:col-span-5">
              <div
                className="relative flex items-center justify-center"
                style={{ width: size, height: size }}
              >
                <svg
                  width={size}
                  height={size}
                  viewBox={`0 0 ${size} ${size}`}
                  className="-rotate-90 transform"
                >
                  {household.members.map((member, index) => {
                    const shareObj = rentShares.find((r) => r.id === member.id);
                    const share = shareObj?.share ?? 0;
                    const fraction =
                      household.totalRent > 0 ? share / household.totalRent : 0;
                    const arcLength = fraction * circumference;
                    const dashArray = `${Math.max(
                      0,
                      arcLength - 3
                    )} ${circumference}`;
                    const dashOffset = -cumulativeFraction * circumference;
                    cumulativeFraction += fraction;

                    return (
                      <circle
                        key={member.id}
                        cx={size / 2}
                        cy={size / 2}
                        r={radius}
                        fill="none"
                        stroke={getMemberColor(index)}
                        strokeWidth={strokeWidth}
                        strokeDasharray={dashArray}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="butt"
                        className="transition-all duration-300 ease-out"
                      />
                    );
                  })}
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[11px] capitalize text-[var(--quiet)]">
                    {splitMode}
                  </span>
                  <span className="num-lining text-lg font-semibold text-[var(--cream)]">
                    {formatINR(household.totalRent)}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 md:col-span-7">
              {household.members.map((member, index) => {
                const shareObj = rentShares.find((r) => r.id === member.id);
                const color = getMemberColor(index);
                return (
                  <div
                    key={member.id}
                    className="flex items-center justify-between rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-4 py-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[var(--cream)]">
                          {member.name}
                        </p>
                        <p className="text-[11px] text-[var(--quiet)]">
                          {member.areaSqft} sq ft
                          {member.attachedBath ? " · Attached bath" : ""}
                          {member.balcony ? " · Balcony" : ""}
                          {member.ac ? " · AC" : ""}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0 pl-2">
                      <p className="num-lining text-sm font-semibold text-[var(--cream)]">
                        {formatINR(shareObj?.share ?? 0)}
                      </p>
                      <p className="num-lining text-[11px] text-[var(--quiet)]">
                        {shareObj?.pct ?? 0}%
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-5 border-t border-[var(--line)] pt-4">
            {splitExplanation ? (
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                {splitExplanation}
              </p>
            ) : (
              <button
                type="button"
                disabled={explainingSplit}
                onClick={handleExplainSplit}
                className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[var(--accent-text)] hover:underline"
              >
                <span>
                  {explainingSplit ? "Explaining split…" : "Why this split?"}
                </span>
                <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bottom: Chores */}
      <div className="mt-6 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[var(--cream)]">
              Chores
            </h2>
            <p className="mt-0.5 text-xs text-[var(--quiet)]">
              Tap any row to mark it done
            </p>
          </div>

          <button
            type="button"
            onClick={handleRotateChores}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-xs font-medium text-[var(--cream)] hover:border-white/20"
          >
            <RotateCw className="h-3.5 w-3.5 text-[var(--muted)]" />
            <span>Rotate</span>
          </button>
        </div>

        <div className="mt-4 divide-y divide-[var(--line)]">
          {household.chores.map((chore) => {
            const assignee = household.members.find(
              (m) => m.id === chore.assignedTo
            );
            return (
              <button
                key={chore.id}
                type="button"
                onClick={() => handleToggleChore(chore.id)}
                className="flex min-h-[48px] w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border ${
                      chore.done
                        ? "border-[var(--good)] bg-[var(--good)] text-white"
                        : "border-[var(--line-strong)]"
                    }`}
                  >
                    {chore.done && <Check className="h-3.5 w-3.5" />}
                  </span>
                  <span
                    className={`truncate text-sm ${
                      chore.done
                        ? "line-through text-[var(--quiet)]"
                        : "text-[var(--cream)]"
                    }`}
                  >
                    {chore.title}
                  </span>
                </div>

                <span className="shrink-0 text-xs text-[var(--quiet)]">
                  {assignee?.name.split(" ")[0] || "Member"} · {chore.frequency}
                </span>
              </button>
            );
          })}
        </div>

        <form
          onSubmit={handleAddChore}
          className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--line)] pt-4"
        >
          <input
            type="text"
            value={choreTitle}
            onChange={(e) => setChoreTitle(e.target.value)}
            placeholder="Add a chore…"
            className="min-h-[44px] flex-1 min-w-[180px] rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-xs"
          />
          <select
            value={choreFreq}
            onChange={(e) =>
              setChoreFreq(e.target.value as "daily" | "weekly")
            }
            aria-label="Chore frequency"
            className="min-h-[44px] rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3 text-xs text-[var(--cream)]"
          >
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-[12px] border border-[var(--line-strong)] bg-[var(--surface-2)] px-4 text-xs font-medium text-[var(--cream)] hover:border-[var(--accent-text)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </form>
      </div>
    </div>
  );
}
