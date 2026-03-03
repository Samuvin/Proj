"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

interface DashboardNavProps {
  userName: string;
  role: "farmer" | "retailer";
}

const farmerLinks = [
  { href: "/farmer", label: "Dashboard" },
  { href: "/farmer/upload", label: "Upload" },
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
  const links = role === "farmer" ? farmerLinks : retailerLinks;

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="border-b border-zinc-200 bg-white">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link
          href={role === "farmer" ? "/farmer" : "/retailer"}
          className="font-semibold text-zinc-900"
        >
          {role === "farmer" ? "Farmer" : "Retailer"} Dashboard
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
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
                className={`text-sm font-medium ${
                  isActive
                    ? "text-emerald-600"
                    : "text-zinc-600 hover:text-zinc-900"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <span className="text-sm text-zinc-500" aria-hidden>
            {userName}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded border border-zinc-300 bg-white px-3 py-1.5 text-sm text-zinc-600 hover:bg-zinc-50 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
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
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="rounded p-2 text-zinc-600 hover:bg-zinc-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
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
        <div className="border-t border-zinc-200 bg-white px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1" aria-label="Main">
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
                  className={`rounded px-3 py-2 text-sm font-medium ${
                    isActive
                      ? "bg-emerald-50 text-emerald-700"
                      : "text-zinc-600 hover:bg-zinc-50"
                  }`}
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
              className="rounded px-3 py-2 text-left text-sm font-medium text-zinc-600 hover:bg-zinc-50"
            >
              Logout
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
