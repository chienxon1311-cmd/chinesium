"use client";
import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANT: Record<Variant, string> = {
  primary: "btn3d btn-primary",
  secondary: "btn3d glass-strong !border-b-[#d6dbe8] text-navy disabled:opacity-50",
  ghost: "text-brand-600 active:bg-brand-50 disabled:opacity-50",
  danger: "btn3d glass-strong !border-b-[#efc4c4] text-danger-600",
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
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-base font-bold ${VARIANT[variant]} ${className}`}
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
      className={`inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl px-5 text-base font-bold ${VARIANT[variant]} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`glass rounded-3xl p-5 ${className}`}>{children}</div>;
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
    info: "bg-[#eef1f7] text-navy border-gray",
    warn: "bg-gold-100 text-ink border-gold-300",
    error: "bg-[#fde3e1] text-danger-600 border-danger-600/25",
    success: "bg-[#dcf4e7] text-green-dark border-green/30",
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
        className={`relative h-8 w-14 shrink-0 rounded-full transition ${checked ? "bg-brand-600" : "bg-[#d9dde6]"}`}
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
    <div className="flex gap-1 rounded-2xl bg-[#e9ecf3]/80 p-1">
      {options.map((o) => (
        <button
          key={String(o.value)}
          type="button"
          onClick={() => onChange(o.value)}
          className={`min-h-[48px] flex-1 rounded-xl px-2 text-base font-medium ${
            value === o.value ? "bg-white font-bold text-brand-600 shadow-[0_4px_12px_rgba(36,54,107,0.12)]" : "text-muted"
          }`}
          aria-pressed={value === o.value}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
