import type { InputHTMLAttributes, LabelHTMLAttributes } from "react";

interface LabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode;
  htmlFor: string;
  className?: string;
}

export function Label({ children, htmlFor, className = "", ...props }: LabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className={`mb-2 block text-sm font-semibold text-zinc-700 ${className}`}
      {...props}
    >
      {children}
    </label>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  error?: boolean;
  className?: string;
}

export function Input({
  id,
  error = false,
  className = "",
  ...props
}: InputProps) {
  return (
    <input
      id={id}
      className={`w-full rounded-xl border-2 px-4 py-2.5 text-zinc-900 shadow-sm transition-all placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
        error ? "border-red-400 focus:ring-red-500" : "border-zinc-200 focus:border-emerald-400"
      } ${className}`}
      {...props}
    />
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  id: string;
  error?: boolean;
  className?: string;
}

export function Textarea({
  id,
  error = false,
  className = "",
  ...props
}: TextareaProps) {
  return (
    <textarea
      id={id}
      className={`w-full rounded-xl border-2 px-4 py-2.5 text-zinc-900 shadow-sm transition-all placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${
        error ? "border-red-400 focus:ring-red-500" : "border-zinc-200 focus:border-emerald-400"
      } ${className}`}
      {...props}
    />
  );
}
