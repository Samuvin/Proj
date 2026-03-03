"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useDashboardSession } from "@/components/DashboardSessionContext";

interface RetailerStats {
  machinery: number;
  orders: number;
  unreadOrders: number;
}

const quickLinks = [
  { href: "/retailer/machinery", title: "My machinery", description: "Add and manage listings", icon: "machinery" },
  { href: "/retailer/orders", title: "Orders", description: "View and fulfill orders", icon: "orders" },
];

export default function RetailerDashboardPage() {
  const [stats, setStats] = useState<RetailerStats | null>(null);
  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((data) => {
        if (data.machinery !== undefined)
          setStats({
            machinery: data.machinery,
            orders: data.orders,
            unreadOrders: data.unreadOrders ?? 0,
          });
      })
      .catch(() => {});
  }, []);

  const session = useDashboardSession();

  return (
    <div className="animate-fade-in">
      {session?.userName && (
        <p className="mb-1 text-sm font-medium text-zinc-500">Welcome back, {session.userName}</p>
      )}
      <h1 className="mb-2 text-2xl font-bold text-zinc-900">Retailer Dashboard</h1>
      <p className="mb-6 text-zinc-600">Manage your listings and orders</p>
      {stats !== null && (
        <div className="mb-8 flex flex-wrap gap-4">
          <div className="flex items-center gap-3 rounded-xl border-2 border-l-emerald-500 border-l-4 border-zinc-200/80 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>
            </span>
            <div>
              <p className="text-2xl font-bold text-zinc-900">{stats.machinery}</p>
              <p className="text-sm text-zinc-600">Listings</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border-2 border-l-zinc-400 border-l-4 border-zinc-200/80 bg-white px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-zinc-600">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>
            </span>
            <div>
              <p className="text-2xl font-bold text-zinc-900">{stats.orders}</p>
              <p className="text-sm text-zinc-600">Orders</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-xl border-2 border-l-amber-500 border-l-4 border-amber-200 bg-amber-50/80 px-5 py-4 shadow-sm">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-200/80 text-amber-700">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            </span>
            <div>
              <p className="text-2xl font-bold text-amber-800">{stats.unreadOrders}</p>
              <p className="text-sm text-amber-700">New orders</p>
            </div>
          </div>
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2">
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex flex-col rounded-2xl border-2 border-zinc-200/80 bg-white p-6 shadow-[var(--shadow-card)] transition-all duration-200 hover:-translate-y-1 hover:border-emerald-300 hover:shadow-[var(--shadow-card-hover)]"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600 transition-colors group-hover:bg-emerald-200">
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
