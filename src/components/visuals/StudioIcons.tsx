import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function CheckLineIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M4.5 10.5L8.2 14.2L15.5 6.3" />
    </svg>
  );
}

export function WarningLineIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M10 3.5L17 16H3L10 3.5Z" />
      <path d="M10 8.5V11.8" />
      <circle cx="10" cy="13.8" r="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function QuestionLineIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M7.5 7.4C7.7 5.8 8.8 5 10.2 5C11.7 5 12.7 5.9 12.7 7.2C12.7 8.4 11.8 9 10.8 9.6C10.1 10 10 10.5 10 11.4" />
      <circle cx="10" cy="14.2" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function QuoteLineIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M4.5 10.5H8V14.5H4.5V10.5ZM4.5 10.5C4.5 7.7 5.8 6.1 8 5.5" />
      <path d="M12 10.5H15.5V14.5H12V10.5ZM12 10.5C12 7.7 13.3 6.1 15.5 5.5" />
    </svg>
  );
}

export function PencilLineIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M13.2 4.2L15.8 6.8L7.2 15.4L4 16L4.6 12.8L13.2 4.2Z" />
      <path d="M11.4 6L14 8.6" />
    </svg>
  );
}

export function CopyLineIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="7.5" y="7.5" width="8.5" height="9.5" rx="1.5" />
      <path d="M12.5 7.5V5C12.5 4.2 11.8 3.5 11 3.5H5C4.2 3.5 3.5 4.2 3.5 5V12C3.5 12.8 4.2 13.5 5 13.5H7.5" />
    </svg>
  );
}
