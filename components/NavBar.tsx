"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Compass, Users, PlusCircle, Home, LogOut, RotateCcw } from "lucide-react";
import { useAuth } from "./AuthProvider";

const NAV_LINKS = [
  { href: "/people", label: "People", mobileLabel: "People", icon: Users },
  { href: "/explore", label: "Explore", mobileLabel: "Explore", icon: Compass },
  { href: "/list", label: "List a Room", mobileLabel: "List", icon: PlusCircle },
  { href: "/home", label: "My Home", mobileLabel: "Home", icon: Home },
];

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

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

  return (
    <>
      <header className="sticky top-0 z-40 h-14 border-b border-[var(--line)] bg-[#0B0B0C]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1120px] items-center justify-between gap-6 px-5 md:px-6">
          {/* Wordmark */}
          <Link
            href="/"
            className="font-serif-display text-xl font-medium tracking-[0.14em] text-[var(--cream)] whitespace-nowrap shrink-0 transition-colors hover:text-[var(--gold)]"
          >
            AURELIA
          </Link>

          {/* Desktop links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[var(--quiet)]">
            {NAV_LINKS.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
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

          {/* Right action: 32px avatar circle or compact Sign in */}
          <div className="flex items-center shrink-0" ref={menuRef}>
            {user || profile ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none"
                  aria-label="Account menu"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-[var(--surface-2)] text-xs font-semibold text-[var(--cream)] transition-colors hover:border-[var(--gold)]/60">
                    {initial}
                  </span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-1.5 w-56 rounded-[16px] border border-[var(--line)] bg-[var(--surface-2)] p-2 shadow-2xl">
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
                      className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-xs text-[var(--cream)] transition-colors hover:bg-white/5"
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
                      className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[12px] px-3 py-2 text-left text-xs text-[var(--bad)] transition-colors hover:bg-white/5"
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
                className="inline-flex min-h-[36px] items-center rounded-[12px] border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-xs font-medium text-[var(--cream)] transition-colors hover:border-white/20 whitespace-nowrap shrink-0"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar (< 768px), hidden on detail pages that use a sticky action bar */}
      {!isDetailPage && (
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-40 flex md:hidden items-center justify-around border-t border-[var(--line)] bg-[#0B0B0C]/90 px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] backdrop-blur-xl"
        >
          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[44px] min-w-[60px] flex-col items-center justify-center gap-1 px-2 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                  active ? "text-[var(--gold)]" : "text-[var(--quiet)]"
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
