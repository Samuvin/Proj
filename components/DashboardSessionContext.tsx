"use client";

import { createContext, useContext, type ReactNode } from "react";

interface DashboardSession {
  userName: string;
  role: "farmer" | "retailer";
}

const DashboardSessionContext = createContext<DashboardSession | null>(null);

export function DashboardSessionProvider({
  userName,
  role,
  children,
}: {
  userName: string;
  role: "farmer" | "retailer";
  children: ReactNode;
}) {
  return (
    <DashboardSessionContext.Provider value={{ userName, role }}>
      {children}
    </DashboardSessionContext.Provider>
  );
}

export function useDashboardSession() {
  const ctx = useContext(DashboardSessionContext);
  return ctx;
}
