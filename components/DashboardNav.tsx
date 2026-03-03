"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";

interface DashboardNavProps {
  userName: string;
  role: "farmer" | "retailer";
}

const farmerLinks = [
  { href: "/farmer", label: "Dashboard" },
  { href: "/farmer/upload", label: "Upload" },
  { href: "/farmer/history", label: "Upload history" },
  { href: "/farmer/machinery", label: "Machinery" },
  { href: "/farmer/orders", label: "My orders" },
];

const retailerLinks = [
  { href: "/retailer", label: "Dashboard" },
  { href: "/retailer/machinery", label: "My machinery" },
  { href: "/retailer/orders", label: "Orders" },
];

export function DashboardNav({ userName, role }: DashboardNavProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const links = role === "farmer" ? farmerLinks : retailerLinks;

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    const firstFocusable = menuRef.current?.querySelector<HTMLElement>("a, button");
    firstFocusable?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      hamburgerRef.current?.focus();
    };
  }, [mobileOpen]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link
          href={role === "farmer" ? "/farmer" : "/retailer"}
          className="flex items-center gap-2 font-semibold text-zinc-900 transition-opacity hover:opacity-80"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
            {role === "farmer" ? (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" /></svg>
            ) : (
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            )}
          </span>
          {role === "farmer" ? "Farmer" : "Retailer"} Dashboard
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/farmer" &&
                link.href !== "/retailer" &&
                pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-lg pl-4 pr-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-l-2 border-emerald-600 bg-emerald-50 text-emerald-700 pl-[calc(1rem-2px)]"
                    : "border-l-2 border-transparent text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <span className="rounded-lg bg-zinc-100 px-3 py-1.5 text-sm font-medium text-zinc-600" aria-hidden>
            {userName}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border-2 border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-600 shadow-sm transition-all hover:border-zinc-300 hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            Logout
          </button>
        </div>

        {/* Mobile: hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <span className="truncate max-w-[100px] text-sm text-zinc-500">
            {userName}
          </span>
          <button
            ref={hamburgerRef}
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded p-2 text-zinc-600 hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            aria-expanded={mobileOpen}
            aria-label="Toggle menu"
          >
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          ref={menuRef}
          className="animate-fade-in border-t border-zinc-200/80 bg-zinc-50/50 px-4 py-3 md:hidden"
        >
          <nav className="flex flex-col gap-0.5" aria-label="Main">
          {links.map((link) => {
            const isActive =
              pathname === link.href ||
              (link.href !== "/farmer" &&
                link.href !== "/retailer" &&
                pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`relative rounded-xl border-l-2 py-2.5 pl-4 pr-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-emerald-600 bg-emerald-100 text-emerald-800 pl-[calc(1rem-2px)]"
                    : "border-transparent text-zinc-600 hover:bg-zinc-100"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              handleLogout();
            }}
            className="rounded-xl border-l-2 border-transparent px-3 py-2.5 text-left text-sm font-medium text-zinc-600 hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-inset"
          >
            Logout
          </button>
          </nav>
        </div>
      )}
    </header>
  );
}
