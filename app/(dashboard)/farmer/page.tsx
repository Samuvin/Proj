"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDashboardSession } from "@/components/DashboardSessionContext";

interface FarmerStats {
  uploads: number;
  orders: number;
}

const quickLinks = [
  {
    href: "/farmer/upload",
    title: "Upload photo",
    description: "Check musk melon for disease",
    icon: "upload",
  },
  {
    href: "/farmer/history",
    title: "Upload history",
    description: "Past diagnoses",
    icon: "history",
  },
  {
    href: "/farmer/machinery",
    title: "Browse machinery",
    description: "Buy from retailers",
    icon: "machinery",
  },
  {
    href: "/farmer/orders",
    title: "My orders",
    description: "View order history",
    icon: "orders",
  },
];

export default function FarmerDashboardPage() {
  const [stats, setStats] = useState<FarmerStats | null>(null);
  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((data) => {
        if (data.uploads !== undefined) setStats({ uploads: data.uploads, orders: data.orders });
      })
      .catch(() => {});
  }, []);

  const session = useDashboardSession();

  return (
    <div className="animate-fade-in">
      {session?.userName && (
        <p className="mb-1 text-sm font-medium text-zinc-500">Hi, {session.userName}</p>
      )}
      <h1 className="mb-2 text-2xl font-bold text-zinc-900">Farmer Dashboard</h1>
      <p className="mb-6 text-zinc-600">Quick access to your tools</p>
      {stats !== null && (
        <div className="mb-8 flex flex-wrap gap-4">
          <div className="flex items-center gap-3 rounded-xl border-2 border-l-emerald-500 border-l-4 border-zinc-200/80 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
            </span>
            <div>
              <p className="text-2xl font-bold text-zinc-900">{stats.uploads}</p>
              <p className="text-sm text-zinc-600">Uploads</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border-2 border-l-teal-500 border-l-4 border-zinc-200/80 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </span>
            <div>
              <p className="text-2xl font-bold text-zinc-900">{stats.orders}</p>
              <p className="text-sm text-zinc-600">Orders</p>
            </div>
          </div>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex flex-col rounded-2xl border-2 border-zinc-200/80 bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[var(--shadow-card-hover)]"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 transition-colors group-hover:bg-emerald-200">
              {link.icon === "upload" && (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              )}
              {link.icon === "history" && (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              )}
              {link.icon === "machinery" && (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
              )}
              {link.icon === "orders" && (
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
              )}
            </div>
            <h2 className="font-semibold text-zinc-900 group-hover:text-emerald-700">{link.title}</h2>
            <p className="mt-1 text-sm text-zinc-600">{link.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
