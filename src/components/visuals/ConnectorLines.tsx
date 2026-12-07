import { type CSSProperties, type RefObject, useLayoutEffect, useState } from "react";

export interface ConnectorPair {
  id: string;
  color: string;
  glowColor: string;
  fromSelector: string;
  toSelector: string;
  mode?: "vertical-card" | "horizontal-columns";
}

interface ComputedPath {
  id: string;
  color: string;
  glowColor: string;
  d: string;
  x1: number;
  y1: number;
  len: number;
}

interface ConnectorLinesProps {
  containerRef: RefObject<HTMLElement | null>;
  pairs: ConnectorPair[];
  refreshKey?: string | number;
  durationMs?: number;
}

export function ConnectorLines({
  containerRef,
  pairs,
  refreshKey,
  durationMs,
}: ConnectorLinesProps) {
  const [paths, setPaths] = useState<ComputedPath[]>([]);

  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId = 0;

    const measure = () => {
      if (typeof window !== "undefined" && window.innerWidth < 1024) {
        setPaths([]);
        return;
      }

      const rootRect = container.getBoundingClientRect();
      if (rootRect.width === 0 || rootRect.height === 0) return;

      const next: ComputedPath[] = [];

      for (const pair of pairs) {
        const fromEl = container.querySelector(pair.fromSelector) as HTMLElement | null;
        const toEl = container.querySelector(pair.toSelector) as HTMLElement | null;
        if (!fromEl || !toEl) continue;

        const f = fromEl.getBoundingClientRect();
        const t = toEl.getBoundingClientRect();
        if (f.width === 0 || t.width === 0) continue;

        let x1: number;
        let y1: number;
        let x2: number;
        let y2: number;
        let d: string;

        if (pair.mode === "vertical-card") {
          x1 = f.left + f.width * 0.5 - rootRect.left;
          y1 = f.bottom - rootRect.top + 2;
          x2 = t.left + 18 - rootRect.left;
          y2 = t.top + 18 - rootRect.top;
          const dx = Math.max(36, Math.abs(x2 - x1) * 0.55);
          const dy = Math.max(28, (y2 - y1) * 0.5);
          d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 - dx * 0.4).toFixed(1)} ${(
            y1 + dy
          ).toFixed(1)}, ${(x2 - dx * 0.65).toFixed(1)} ${(y2 - dy * 0.2).toFixed(1)}, ${(
            x2 - 4
          ).toFixed(1)} ${y2.toFixed(1)}`;
        } else {
          x1 = f.right - rootRect.left + 4;
          y1 = f.top + f.height / 2 - rootRect.top;
          x2 = t.left - rootRect.left - 6;
          y2 = t.top + Math.min(34, t.height * 0.35) - rootRect.top;
          const span = Math.max(40, Math.abs(x2 - x1) * 0.52);
          d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${(x1 + span).toFixed(1)} ${y1.toFixed(
            1
          )}, ${(x2 - span).toFixed(1)} ${y2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
        }

        const approxLen = Math.hypot(x2 - x1, y2 - y1) * 1.35 + 40;

        next.push({
          id: pair.id,
          color: pair.color,
          glowColor: pair.glowColor,
          d,
          x1,
          y1,
          len: Math.ceil(approxLen),
        });
      }

      setPaths(next);
    };

    const scheduleMeasure = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(measure);
    };

    scheduleMeasure();

    const ro =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(scheduleMeasure) : null;
    ro?.observe(container);

    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", scheduleMeasure, { passive: true });

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", scheduleMeasure);
    };
  }, [containerRef, pairs, refreshKey]);

  if (paths.length === 0) return null;

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 hidden h-full w-full overflow-visible lg:block"
    >
      <defs>
        {paths.map((p) => (
          <marker
            key={`marker-${p.id}`}
            id={`conn-arrow-${p.id}`}
            viewBox="0 0 10 10"
            refX="7.5"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill={p.color} />
          </marker>
        ))}
      </defs>

      {paths.map((p) => (
        <g
          key={p.id}
          style={{ filter: `drop-shadow(0 0 6px ${p.glowColor})` }}
        >
          <circle cx={p.x1} cy={p.y1} r={3.25} fill={p.color} />
          <path
            d={p.d}
            fill="none"
            stroke={p.color}
            strokeWidth={1.5}
            strokeLinecap="round"
            markerEnd={`url(#conn-arrow-${p.id})`}
            className="connector-path"
            style={
              {
                "--conn-len": p.len,
                ...(durationMs ? { "--conn-duration": `${durationMs}ms` } : {}),
              } as CSSProperties
            }
          />
        </g>
      ))}
    </svg>
  );
}
