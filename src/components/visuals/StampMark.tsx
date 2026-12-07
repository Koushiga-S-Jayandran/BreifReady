import { useId } from "react";

interface StampMarkProps {
  label?: string;
  className?: string;
}

/**
 * Rough-edged rubber stamp SVG using feTurbulence + feDisplacementMap.
 * Used strictly in the Proof section and /trust.
 */
export function StampMark({ label = "QUOTE VERIFIED", className = "" }: StampMarkProps) {
  const filterId = useId();

  return (
    <svg
      viewBox="0 0 210 74"
      role="img"
      aria-label={`${label} stamp`}
      className={`inline-block h-auto w-[180px] -rotate-6 opacity-85 select-none ${className}`}
    >
      <defs>
        <filter id={filterId} x="-8%" y="-12%" width="116%" height="124%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.12"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.8"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>

      <g filter={`url(#${filterId})`} fill="none" stroke="var(--confirmed-pill-bg)">
        <rect x="4" y="4" width="202" height="66" rx="4" strokeWidth="2.5" />
        <rect x="9" y="9" width="192" height="56" rx="2" strokeWidth="1" strokeDasharray="3 2" />
        <text
          x="105"
          y="43"
          textAnchor="middle"
          fill="var(--confirmed-pill-bg)"
          stroke="none"
          fontFamily='"JetBrains Mono", ui-monospace, monospace'
          fontSize="16"
          fontWeight="700"
          letterSpacing="1.8"
        >
          {label}
        </text>
      </g>
    </svg>
  );
}
