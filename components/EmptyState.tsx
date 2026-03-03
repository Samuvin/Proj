import type { ReactNode } from "react";

type EmptyStateVariant = "default" | "orders" | "machinery" | "uploads";

interface EmptyStateProps {
  message: string;
  title?: string;
  action?: ReactNode;
  icon?: ReactNode;
  variant?: EmptyStateVariant;
}

const defaultIcon = (
  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
  </svg>
);

const ordersIcon = (
  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
);

const machineryIcon = (
  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
  </svg>
);

const uploadsIcon = (
  <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
  </svg>
);

const variantIcons: Record<EmptyStateVariant, ReactNode> = {
  default: defaultIcon,
  orders: ordersIcon,
  machinery: machineryIcon,
  uploads: uploadsIcon,
};

export function EmptyState({ message, title, action, icon, variant = "default" }: EmptyStateProps) {
  const displayIcon = icon ?? (
    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 text-zinc-400">
      {variantIcons[variant]}
    </div>
  );
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 bg-gradient-to-b from-zinc-50/80 to-white py-16 px-8 text-center animate-fade-in">
      {displayIcon}
      {title && <p className="mt-5 text-lg font-semibold text-zinc-900">{title}</p>}
      <p className={title ? "mt-2 text-base text-zinc-600" : "mt-5 text-base font-medium text-zinc-600"}>{message}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
