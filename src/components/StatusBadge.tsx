import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import type { Status } from "../lib/types";

interface StatusBadgeProps {
  status: Status;
}

const STATUS_STYLES: Record<
  Status,
  {
    label: string;
    badgeClass: string;
    iconClass: string;
    Icon: typeof CheckCircle2;
  }
> = {
  confirmed: {
    label: "Confirmed",
    badgeClass: "bg-[var(--confirmed-pill-bg)] text-[var(--confirmed-pill-fg)]",
    iconClass: "text-[var(--confirmed-pill-fg)]",
    Icon: CheckCircle2,
  },
  unclear: {
    label: "Unclear",
    badgeClass: "bg-[var(--unclear-pill-bg)] text-[var(--unclear-pill-fg)]",
    iconClass: "text-[var(--unclear-pill-fg)]",
    Icon: AlertTriangle,
  },
  missing: {
    label: "Missing",
    badgeClass: "bg-[var(--missing-pill-bg)] text-[var(--missing-pill-fg)]",
    iconClass: "text-[var(--missing-pill-fg)]",
    Icon: HelpCircle,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, badgeClass, iconClass, Icon } = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.875rem] leading-[1.3] font-medium whitespace-nowrap shrink-0 ${badgeClass}`}
    >
      <Icon className={`h-4 w-4 shrink-0 ${iconClass}`} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
