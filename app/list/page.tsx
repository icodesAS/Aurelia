"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Upload, Check, RefreshCw, ArrowRight, Eye, X } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { seedListings } from "@/lib/seed";
import { publishUserListing, subscribeUserListings } from "@/lib/store";
import {
  Listing,
  RoomType,
  FoodRule,
  Noise,
  SuitableFor,
} from "@/lib/types";
import { ListingWriterOutput, listingWriterFallback } from "@/lib/ai/fallbacks";
import { formatINR, median, round100 } from "@/lib/format";
import GradientCover from "@/components/ui/GradientCover";

const CITIES = ["Rajpura", "Zirakpur", "Mohali", "Chandigarh", "Panchkula"];
const STEPS = ["Location", "Room", "Describe", "Photo & Draft"];

async function resizeImageFile(
  file: File,
  maxSide: number,
  quality: number
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height && width > maxSide) {
          height = Math.round((height * maxSide) / width);
          width = maxSide;
        } else if (height >= width && height > maxSide) {
          width = Math.round((width * maxSide) / height);
          height = maxSide;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = String(reader.result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function ListRoomPage() {
  const router = useRouter();
  const { user, profile, signInGuest } = useAuth();
  const [userListings, setUserListings] = useState<Listing[]>([]);
  const [formStep, setFormStep] = useState(0);
  const [previewSheetOpen, setPreviewSheetOpen] = useState(false);

  const [city, setCity] = useState("Rajpura");
  const [area, setArea] = useState("Near Chitkara University");
  const [roomType, setRoomType] = useState<RoomType>("private_room");
  const [bhk, setBhk] = useState(2);
  const [furnished, setFurnished] = useState(true);
  const [foodRule, setFoodRule] = useState<FoodRule>("veg_only");
  const [vibe, setVibe] = useState<Noise>("quiet");
  const [suitableFor, setSuitableFor] = useState<SuitableFor>("any");
  const [askingRentInput, setAskingRentInput] = useState<string>("");
  const [notes, setNotes] = useState(
    "Corner room with morning sunlight, 5 min walk to campus, study desk and fast Wi-Fi included."
  );

  const [aiBase64, setAiBase64] = useState<string | null>(null);
  const [coverDataUrl, setCoverDataUrl] = useState<string | undefined>(undefined);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<ListingWriterOutput | null>(null);

  const [editTitle, setEditTitle] = useState("");
  const [editTagline, setEditTagline] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [selectedRent, setSelectedRent] = useState<number>(8000);
  const [publishedId, setPublishedId] = useState<string | null>(null);
  const [publishing, setPublishing] = useState(false);

  useEffect(() => {
    const unsub = subscribeUserListings((items) => setUserListings(items));
    return () => unsub();
  }, []);

  const benchmark = useMemo(() => {
    const all = [...userListings, ...seedListings];
    const matching = all
      .filter(
        (l) =>
          l.city.toLowerCase() === city.toLowerCase() && l.roomType === roomType
      )
      .map((l) => l.askingRent);
    return {
      median: median(matching),
      count: matching.length,
    };
  }, [userListings, city, roomType]);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const aiUrl = await resizeImageFile(file, 1024, 0.8);
      const smallCover = await resizeImageFile(file, 640, 0.68);
      setAiBase64(aiUrl.replace(/^data:image\/jpeg;base64,/, ""));
      setCoverDataUrl(smallCover);
    } catch {
      // ignore invalid image
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setPublishedId(null);

    const parsedRent = askingRentInput ? parseInt(askingRentInput, 10) : null;

    const applyOutput = (out: ListingWriterOutput) => {
      setGenerated(out);
      setEditTitle(out.title);
      setEditTagline(out.tagline);
      setEditDesc(out.description);
      setSelectedRent(
        parsedRent && !Number.isNaN(parsedRent)
          ? parsedRent
          : out.suggestedRent.recommended
      );
      setPreviewSheetOpen(true);
    };

    try {
      const res = await fetch("/api/ai/listing-writer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          city,
          area,
          roomType,
          bhk,
          furnished,
          foodRule,
          vibe,
          suitableFor,
          askingRent: parsedRent,
          notes,
          benchmark,
          imageBase64: aiBase64,
          imageMime: "image/jpeg",
        }),
      });
      if (!res.ok) throw new Error("Listing writer failed");
      const json = await res.json();
      if (json?.data) {
        applyOutput(json.data);
      } else {
        throw new Error("Empty listing writer data");
      }
    } catch {
      applyOutput(
        listingWriterFallback(
          {
            city,
            area,
            roomType,
            bhk,
            furnished,
            foodRule,
            vibe,
            suitableFor,
            askingRent: parsedRent,
            notes,
          },
          benchmark
        )
      );
    } finally {
      setGenerating(false);
    }
  };

  const handlePublish = async () => {
    if (publishing) return;
    setPublishing(true);
    try {
      let activeProfile = profile;
      let activeUid = user?.uid || activeProfile?.uid;
      if (!activeUid) {
        const guestProf = await signInGuest(true);
        activeProfile = guestProf;
        activeUid = guestProf?.uid || "guest-demo-user";
      }

      const ownerName = activeProfile?.displayName || "Guest User";

      const created = await publishUserListing({
        ownerId: activeUid,
        ownerName,
        title: editTitle.trim() || generated?.title || "Sunlit Private Room",
        tagline: editTagline.trim() || generated?.tagline || "Calm shared home.",
        description: editDesc.trim() || generated?.description || notes,
        city,
        area,
        nearbyTags: [area.toLowerCase(), city.toLowerCase(), "campus"],
        roomType,
        bhk,
        furnished,
        askingRent: round100(selectedRent),
        foodRule,
        vibe,
        suitableFor,
        amenities: generated?.amenities?.length
          ? generated.amenities
          : furnished
          ? ["Furnished", "Wi-Fi", "Geyser"]
          : ["Geyser"],
        tags: generated?.tags?.length
          ? generated.tags
          : [vibe, city.toLowerCase()],
        residentIds: [],
        coverImage: coverDataUrl,
        gradientSeed: ((city.length + bhk) % 10) + 1,
        source: "user",
        createdAt: Date.now(),
      });

      setPublishedId(created.id);
    } finally {
      setPublishing(false);
    }
  };

  const previewContent = (
    <div className="overflow-hidden rounded-[16px] border border-[var(--line)] bg-[var(--surface)]">
      <GradientCover
        seed={((city.length + bhk) % 10) + 1}
        coverImage={coverDataUrl}
        alt={editTitle || "Room Preview"}
        className="aspect-[16/10]"
      />

      <div className="p-5">
        {generating ? (
          <p className="py-10 text-center text-sm text-[var(--muted)]">
            Writing your listing and checking local rent…
          </p>
        ) : generated ? (
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-xs text-[var(--quiet)]">
                Title
              </label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="min-h-[44px] w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-base font-semibold text-[var(--cream)] focus:border-white/30 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[var(--quiet)]">
                Tagline
              </label>
              <input
                type="text"
                value={editTagline}
                onChange={(e) => setEditTagline(e.target.value)}
                className="min-h-[44px] w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 py-2 text-base text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-[var(--quiet)]">
                Description
              </label>
              <textarea
                rows={4}
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] p-3.5 text-base leading-relaxed text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-sm"
              />
            </div>

            <div className="rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--muted)]">Monthly rent</span>
                <span className="num-lining text-xl font-semibold text-[var(--cream)]">
                  {formatINR(selectedRent)}
                </span>
              </div>
              <input
                type="range"
                min={generated.suggestedRent.low}
                max={generated.suggestedRent.high}
                step={100}
                value={selectedRent}
                onChange={(e) => setSelectedRent(Number(e.target.value))}
                className="mt-3 w-full accent-[var(--gold)]"
              />
              <div className="num-lining mt-1 flex justify-between text-[11px] text-[var(--quiet)]">
                <span>{formatINR(generated.suggestedRent.low)}</span>
                <span>Rec: {formatINR(generated.suggestedRent.recommended)}</span>
                <span>{formatINR(generated.suggestedRent.high)}</span>
              </div>
            </div>

            {publishedId ? (
              <div className="flex items-center justify-between rounded-[12px] border border-[var(--good)]/40 bg-[var(--good)]/10 p-4">
                <span className="text-xs font-medium text-[var(--good)]">
                  Published to Explore
                </span>
                <button
                  type="button"
                  onClick={() => router.push("/explore")}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[10px] bg-[var(--gold)] px-3.5 py-1.5 text-xs font-medium text-[var(--on-accent)]"
                >
                  <span>View</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleGenerate}
                  className="inline-flex min-h-[46px] items-center gap-2 rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-4 text-xs font-medium text-[var(--cream)]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Rewrite</span>
                </button>
                <button
                  type="button"
                  disabled={publishing}
                  onClick={handlePublish}
                  className="flex-1 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-[12px] bg-[var(--gold)] px-5 text-sm font-medium text-[var(--on-accent)] hover:bg-[var(--gold-soft)] disabled:opacity-60"
                >
                  <Check className="h-4 w-4" />
                  <span>{publishing ? "Publishing…" : "Publish"}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs text-[var(--quiet)]">Live draft</p>
            <h2 className="text-lg font-semibold text-[var(--cream)]">
              {roomType === "private_room"
                ? "Private room"
                : roomType === "shared_room"
                ? "Shared room"
                : "Entire flat"}{" "}
              in {area || city}
            </h2>
            <p className="text-xs text-[var(--muted)]">
              {bhk}BHK · {furnished ? "Furnished" : "Unfurnished"} ·{" "}
              {foodRule === "veg_only" ? "Veg-only" : "Any food"} ·{" "}
              <span className="capitalize">{vibe}</span>
            </p>
            <p className="text-sm leading-relaxed text-[var(--muted)]">
              {notes || "Your description will appear here."}
            </p>
            {benchmark.median && (
              <p className="num-lining border-t border-[var(--line)] pt-3 text-xs text-[var(--quiet)]">
                Similar homes in {city}: {formatINR(benchmark.median)}/month
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-8 md:px-6 md:py-12">
      <div className="flex items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
        <div>
          <h1 className="font-serif-display text-[32px] md:text-[42px] text-[var(--cream)]">
            List a room
          </h1>
          <p className="mt-1.5 text-sm text-[var(--muted)]">
            Share a few details and we&apos;ll draft a clear, honest listing.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setPreviewSheetOpen(true)}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-3.5 text-xs font-medium text-[var(--cream)] lg:hidden"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>Preview</span>
        </button>
      </div>

      {/* Step progress indicator */}
      <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {STEPS.map((label, idx) => {
          const active = formStep === idx;
          return (
            <button
              key={label}
              type="button"
              onClick={() => setFormStep(idx)}
              className={`min-h-[38px] shrink-0 rounded-[12px] border px-3.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                active
                  ? "border-white/20 bg-[var(--surface-2)] text-[var(--cream)]"
                  : "border-transparent text-[var(--quiet)] hover:text-[var(--cream)]"
              }`}
            >
              <span className="num-lining mr-1.5">{idx + 1}.</span>
              {label}
            </button>
          );
        })}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Step Form */}
        <div className="lg:col-span-6 rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-5 md:p-6">
          {formStep === 0 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                  City
                </label>
                <div className="flex flex-wrap gap-2">
                  {CITIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCity(c)}
                      className={`min-h-[42px] rounded-[12px] border px-4 text-xs font-medium transition-colors ${
                        city === c
                          ? "border-white/25 bg-[var(--surface-2)] text-[var(--cream)]"
                          : "border-[var(--line)] text-[var(--quiet)] hover:text-[var(--cream)]"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="list-area"
                  className="mb-2 block text-xs font-medium text-[var(--muted)]"
                >
                  Area or landmark
                </label>
                <input
                  id="list-area"
                  type="text"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  className="min-h-[46px] w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-sm"
                />
              </div>
            </div>
          )}

          {formStep === 1 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                  Room type
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "private_room" as const, label: "Private" },
                    { id: "shared_room" as const, label: "Shared" },
                    { id: "entire_flat" as const, label: "Whole flat" },
                  ].map((rt) => (
                    <button
                      key={rt.id}
                      type="button"
                      onClick={() => setRoomType(rt.id)}
                      className={`min-h-[44px] rounded-[12px] border px-3 text-xs font-medium ${
                        roomType === rt.id
                          ? "border-white/25 bg-[var(--surface-2)] text-[var(--cream)]"
                          : "border-[var(--line)] text-[var(--quiet)]"
                      }`}
                    >
                      {rt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                    Flat size
                  </label>
                  <div className="flex min-h-[44px] items-center justify-between rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3">
                    <button
                      type="button"
                      onClick={() => setBhk((b) => Math.max(1, b - 1))}
                      className="min-h-[36px] min-w-[36px] text-sm text-[var(--muted)] hover:text-[var(--cream)]"
                    >
                      −
                    </button>
                    <span className="num-lining text-sm font-medium text-[var(--cream)]">
                      {bhk} BHK
                    </span>
                    <button
                      type="button"
                      onClick={() => setBhk((b) => Math.min(5, b + 1))}
                      className="min-h-[36px] min-w-[36px] text-sm text-[var(--muted)] hover:text-[var(--cream)]"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                    Furnishing
                  </label>
                  <button
                    type="button"
                    onClick={() => setFurnished((f) => !f)}
                    className="min-h-[44px] w-full rounded-[12px] border border-white/20 bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--cream)]"
                  >
                    {furnished ? "Furnished" : "Unfurnished"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                    Kitchen
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFoodRule((r) => (r === "veg_only" ? "any" : "veg_only"))
                    }
                    className="min-h-[44px] w-full rounded-[12px] border border-white/20 bg-[var(--surface-2)] px-3 text-xs font-medium text-[var(--cream)]"
                  >
                    {foodRule === "veg_only" ? "Veg-only" : "Any food"}
                  </button>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                    Home vibe
                  </label>
                  <div className="grid grid-cols-3 gap-1">
                    {(["quiet", "balanced", "lively"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setVibe(v)}
                        className={`min-h-[44px] rounded-[10px] border text-[11px] font-medium capitalize ${
                          vibe === v
                            ? "border-white/25 bg-[var(--surface-2)] text-[var(--cream)]"
                            : "border-[var(--line)] text-[var(--quiet)]"
                        }`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {formStep === 2 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                  Suitable for
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "any" as const, label: "Anyone" },
                    { id: "women_only" as const, label: "Women" },
                    { id: "men_only" as const, label: "Men" },
                  ].map((sf) => (
                    <button
                      key={sf.id}
                      type="button"
                      onClick={() => setSuitableFor(sf.id)}
                      className={`min-h-[44px] rounded-[12px] border px-3 text-xs font-medium ${
                        suitableFor === sf.id
                          ? "border-white/25 bg-[var(--surface-2)] text-[var(--cream)]"
                          : "border-[var(--line)] text-[var(--quiet)]"
                      }`}
                    >
                      {sf.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="list-notes"
                  className="mb-2 block text-xs font-medium text-[var(--muted)]"
                >
                  A few notes about the room
                </label>
                <textarea
                  id="list-notes"
                  rows={4}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Corner room, big window, 5 min walk to campus..."
                  className="w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] p-3.5 text-base text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-sm"
                />
              </div>

              <div>
                <label
                  htmlFor="list-rent"
                  className="mb-2 block text-xs font-medium text-[var(--muted)]"
                >
                  Asking rent (optional, ₹/month)
                </label>
                <input
                  id="list-rent"
                  type="number"
                  value={askingRentInput}
                  onChange={(e) => setAskingRentInput(e.target.value)}
                  placeholder={
                    benchmark.median
                      ? `Similar homes: ₹${benchmark.median}`
                      : "Leave blank for an estimate"
                  }
                  className="min-h-[46px] w-full rounded-[12px] border border-[var(--line)] bg-[var(--surface-2)] px-3.5 text-base text-[var(--cream)] focus:border-white/30 focus:outline-none md:text-sm"
                />
              </div>
            </div>
          )}

          {formStep === 3 && (
            <div className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-medium text-[var(--muted)]">
                  Room photo (optional)
                </label>
                <label className="flex min-h-[100px] cursor-pointer flex-col items-center justify-center gap-2 rounded-[12px] border border-dashed border-[var(--line)] bg-[var(--surface-2)] px-4 py-6 text-xs text-[var(--muted)] transition-colors hover:border-white/25 hover:text-[var(--cream)]">
                  <Upload className="h-5 w-5 text-[var(--muted)]" />
                  <span>
                    {coverDataUrl ? "Photo attached" : "Tap to upload a room photo"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="button"
                disabled={generating}
                onClick={handleGenerate}
                className="flex min-h-[48px] w-full items-center justify-center rounded-[12px] bg-[var(--gold)] px-6 text-sm font-medium text-[var(--on-accent)] transition-colors hover:bg-[var(--gold-soft)] disabled:opacity-60"
              >
                {generating ? "Writing draft…" : "Write my listing"}
              </button>
            </div>
          )}

          {/* Step Footer Navigation */}
          <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <button
              type="button"
              disabled={formStep === 0}
              onClick={() => setFormStep((s) => Math.max(0, s - 1))}
              className="min-h-[44px] px-2 text-xs font-medium text-[var(--muted)] hover:text-[var(--cream)] disabled:opacity-30"
            >
              Back
            </button>
            {formStep < STEPS.length - 1 && (
              <button
                type="button"
                onClick={() => setFormStep((s) => Math.min(STEPS.length - 1, s + 1))}
                className="min-h-[44px] rounded-[12px] bg-[var(--surface-2)] px-5 text-xs font-medium text-[var(--cream)] border border-white/15"
              >
                Next
              </button>
            )}
          </div>
        </div>

        {/* Desktop Side Preview */}
        <div className="hidden lg:block lg:col-span-6">{previewContent}</div>
      </div>

      {/* Mobile Preview Bottom Sheet */}
      {previewSheetOpen && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/60 backdrop-blur-sm lg:hidden">
          <div className="max-h-[88vh] w-full overflow-y-auto rounded-t-[20px] border-t border-[var(--line)] bg-[var(--ink)] p-5 pb-[calc(20px+env(safe-area-inset-bottom))]">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-[var(--cream)]">
                Listing preview
              </span>
              <button
                type="button"
                aria-label="Close preview"
                onClick={() => setPreviewSheetOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--surface)] text-[var(--cream)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {previewContent}
          </div>
        </div>
      )}
    </div>
  );
}
