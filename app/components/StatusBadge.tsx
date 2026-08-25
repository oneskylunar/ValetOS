"use client";

interface StatusBadgeProps {
  status: string;
  accent?: boolean;
  className?: string;
}

export default function StatusBadge({ status, accent = false, className = "" }: StatusBadgeProps) {
  return (
    <span
      className={`px-4 py-2 rounded-full text-sm font-medium ${
        accent
          ? "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20"
          : "bg-fg0/10 text-fg0 border border-fg0/20"
      } ${className}`}
    >
      {status}
    </span>
  );
}
