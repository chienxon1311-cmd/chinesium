"use client";
import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANT: Record<Variant, string> = {
  primary: "bg-brand-600 text-white shadow-sm active:bg-brand-700 disabled:bg-brand-200",
  secondary: "bg-white text-brand-700 border border-brand-200 active:bg-brand-50 disabled:opacity-50",
  ghost: "text-brand-700 active:bg-brand-50 disabled:opacity-50",
  danger: "bg-white text-danger-600 border border-danger-600/30 active:bg-danger-50",
};

export function Button({
  children,
  variant = "primary",
  className = "",
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold transition active:scale-[0.98] ${VARIANT[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export function LinkButton({
  href,
  children,
  variant = "primary",
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-base font-semibold transition active:scale-[0.98] ${VARIANT[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl bg-white p-5 shadow-[0_1px_3px_rgba(35,48,43,0.08)] ${className}`}>{children}</div>;
}

export function PageTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4 mt-2">
      <h1 className="text-2xl font-bold text-brand-800">{title}</h1>
      {subtitle && <p className="mt-1 text-base text-muted">{subtitle}</p>}
    </div>
  );
}

export function Notice({
  tone = "info",
  children,
  className = "",
}: {
  tone?: "info" | "warn" | "error" | "success";
  children: ReactNode;
  className?: string;
}) {
  const t = {
    info: "bg-brand-50 text-brand-800 border-brand-100",
    warn: "bg-gold-100 text-ink border-gold-300",
    error: "bg-danger-50 text-danger-600 border-danger-600/20",
    success: "bg-brand-50 text-brand-700 border-brand-200",
  }[tone];
  return (
    <div role={tone === "error" ? "alert" : undefined} className={`rounded-2xl border px-4 py-3 text-base ${t} ${className}`}>
      {children}
    </div>
  );
}

export function Spinner({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-block h-5 w-5 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      aria-hidden
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className="flex min-h-[56px] cursor-pointer items-center justify-between gap-4 py-2">
      <span>
        <span className="block text-base font-medium">{label}</span>
        {description && <span className="block text-sm text-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${checked ? "bg-brand-600" : "bg-cream-dark"}`}
      >
        <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${checked ? "left-7" : "left-1"}`} />
      </button>
    </label>
  );
}

export function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex gap-1 rounded-2xl bg-cream-dark p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={`min-h-[48px] flex-1 rounded-xl px-2 text-base font-medium ${
            value === o.value ? "bg-white text-brand-700 shadow-sm" : "text-muted"
          }`}
          aria-pressed={value === o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
