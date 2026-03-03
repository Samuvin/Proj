import { getSession } from "@/lib/auth";
import { redirect } from "next/navigation";
import { DashboardNav } from "@/components/DashboardNav";
import { DashboardSessionProvider } from "@/components/DashboardSessionContext";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <DashboardSessionProvider userName={session.name} role={session.role}>
      <div className="min-h-screen bg-gradient-to-b from-zinc-50/80 to-white">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-emerald-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          Skip to main content
        </a>
        <DashboardNav userName={session.name} role={session.role} />
        <main className="mx-auto max-w-6xl px-4 py-8" id="main-content" tabIndex={-1}>
          {children}
        </main>
      </div>
    </DashboardSessionProvider>
  );
}
