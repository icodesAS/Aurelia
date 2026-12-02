"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Compass,
  Users,
  PlusCircle,
  Home,
  KeyRound,
  LogOut,
  RotateCcw,
  Sun,
  Moon,
} from "lucide-react";
import { useAuth } from "./AuthProvider";

const NAV_LINKS = [
  { href: "/", label: "Home", mobileLabel: "Home", icon: Home },
  { href: "/people", label: "People", mobileLabel: "People", icon: Users },
  { href: "/explore", label: "Explore", mobileLabel: "Explore", icon: Compass },
  { href: "/list", label: "List a Room", mobileLabel: "List", icon: PlusCircle },
  { href: "/home", label: "My Flat", mobileLabel: "My Flat", icon: KeyRound },
];

function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = !mounted || resolvedTheme === "dark";

  const handleToggle = () => {
    const next = isDark ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("theme-fade");
    setTheme(next);
    setTimeout(() => root.classList.remove("theme-fade"), 300);
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="group relative flex h-11 w-11 items-center justify-center rounded-[10px] text-[var(--muted)] transition-colors hover:text-[var(--cream)]"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] transition-colors group-hover:bg-[var(--surface-2)] group-active:bg-[var(--surface-2)]">
        <span
          className="transition-transform duration-180 ease-out"
          style={{ transform: isDark ? "rotate(0deg)" : "rotate(-30deg)" }}
        >
          {isDark ? (
            <Sun className="h-[18px] w-[18px]" strokeWidth={1.5} />
          ) : (
            <Moon className="h-[18px] w-[18px]" strokeWidth={1.5} />
          )}
        </span>
      </span>
    </button>
  );
}

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (pathname === "/login" || pathname === "/onboarding") {
    return null;
  }

  const isDetailPage =
    (pathname.startsWith("/people/") && pathname !== "/people") ||
    (pathname.startsWith("/explore/") && pathname !== "/explore");

  const displayName = profile?.displayName || user?.displayName || "Guest";
  const initial = displayName.charAt(0).toUpperCase();

  const isLanding = pathname === "/";
  const headerGlass = !isLanding || scrolled;

  return (
    <>
      <header
        className={`sticky top-0 z-40 h-14 transition-[background-color,border-color,backdrop-filter] duration-[180ms] ease-out ${
          headerGlass
            ? "border-b border-[var(--line)] backdrop-blur-[12px]"
            : "border-b border-transparent bg-transparent"
        }`}
        style={
          headerGlass
            ? { backgroundColor: "color-mix(in srgb, var(--ink) 80%, transparent)" }
            : undefined
        }
      >
        <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 md:px-6">
          {/* Brand mark: minimal orbital emblem + two-tone wordmark */}
          <Link
            href="/"
            className="group flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <svg
              width={20}
              height={20}
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0 transition-transform duration-300 group-hover:rotate-12"
            >
              <ellipse
                cx="12"
                cy="12"
                rx="9.5"
                ry="4.2"
                transform="rotate(-28 12 12)"
                stroke="var(--accent-text)"
                strokeWidth="1.5"
                strokeOpacity="0.85"
              />
              <circle cx="12" cy="12" r="3" fill="var(--gold)" />
            </svg>
            <span className="font-serif-display text-xl font-medium tracking-[0.14em] text-[var(--cream)]">
              <span className="text-[var(--accent-text)]">AU</span>RELIA
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[var(--quiet)]">
            {NAV_LINKS.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative py-1 whitespace-nowrap shrink-0 transition-colors ${
                    active ? "text-[var(--cream)]" : "hover:text-[var(--cream)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right action: ThemeToggle + 32px avatar circle or Sign in */}
          <div className="flex items-center gap-1 md:gap-2 shrink-0" ref={menuRef}>
            <ThemeToggle />

            {user || profile ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none"
                  aria-label="Account menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-strong)] bg-[var(--surface-2)] text-xs font-semibold text-[var(--cream)] transition-colors hover:border-[var(--accent-text)]">
                    {initial}
                  </span>
                </button>

                {menuOpen && (
                  <div className="card-surface absolute right-0 mt-1.5 w-56 rounded-[16px] bg-[var(--surface)] p-2 shadow-xl">
                    <div className="mb-1.5 border-b border-[var(--line)] px-3 py-2">
                      <p className="truncate text-sm font-medium text-[var(--cream)]">
                        {displayName}
                      </p>
                      {profile?.persona && (
                        <p className="mt-0.5 truncate text-xs text-[var(--muted)]">
                          {profile.persona.name}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        router.push("/onboarding");
                      }}
                      className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-xs text-[var(--cream)] transition-colors hover:bg-[var(--surface-2)]"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[var(--muted)]" />
                      <span>Retake quiz</span>
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setMenuOpen(false);
                        await logout();
                        router.push("/");
                      }}
                      className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-xs text-[var(--bad)] transition-colors hover:bg-[var(--surface-2)]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex min-h-[36px] items-center rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--cream)] transition-colors hover:border-[var(--line-strong)] whitespace-nowrap shrink-0"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar (< 768px), hidden on detail pages */}
      {!isDetailPage && (
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden items-center justify-around border-t border-[var(--line)] bg-[var(--ink)]/92 px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] backdrop-blur-xl"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-1 px-1.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  active ? "text-[var(--accent-text)]" : "text-[var(--quiet)]"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.mobileLabel}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </>
  );
}
