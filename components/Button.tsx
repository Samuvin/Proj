import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md shadow-emerald-500/20 hover:from-emerald-700 hover:to-emerald-800 hover:shadow-lg hover:shadow-emerald-500/25 focus:ring-emerald-500 disabled:opacity-50 disabled:hover:shadow-md active:scale-[0.98]",
  secondary:
    "border-2 border-zinc-200 bg-white text-zinc-700 shadow-sm hover:border-zinc-300 hover:bg-zinc-50 hover:shadow focus:ring-zinc-400 disabled:opacity-50 active:scale-[0.98]",
  danger:
    "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-md shadow-red-500/20 hover:from-red-700 hover:to-red-800 hover:shadow-lg focus:ring-red-500 disabled:opacity-50 active:scale-[0.98]",
};

export function Button({
  variant = "primary",
  children,
  className = "",
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
