import { AlertTriangle, CheckCircle2, HelpCircle } from "lucide-react";
import type { Status } from "../lib/types";

interface StatusBadgeProps {
  status: Status;
}

const STATUS_STYLES: Record<
  Status,
  {
    label: string;
    classes: string;
    Icon: typeof CheckCircle2;
  }
> = {
  confirmed: {
    label: "Confirmed",
    classes:
      "bg-[var(--confirmed-bg)] text-[var(--confirmed-fg)] border-[var(--confirmed-fg)]/25",
    Icon: CheckCircle2,
  },
  unclear: {
    label: "Unclear",
    classes:
      "bg-[var(--unclear-bg)] text-[var(--unclear-fg)] border-[var(--unclear-fg)]/25",
    Icon: AlertTriangle,
  },
  missing: {
    label: "Missing",
    classes:
      "bg-[var(--missing-bg)] text-[var(--missing-fg)] border-[var(--missing-fg)]/25",
    Icon: HelpCircle,
  },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, classes, Icon } = STATUS_STYLES[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[6px] border px-2.5 py-1 text-[0.875rem] leading-[1.3] font-medium whitespace-nowrap shrink-0 ${classes}`}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
