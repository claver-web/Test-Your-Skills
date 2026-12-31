"use client";

import { useState } from "react";
import type { Point } from "@/lib/analytics";

const W = 760;
const H = 300;
const BOX = { left: 48, right: 18, top: 18, bottom: 34 };

/** Scores over time, 0 to 100%. Point at it, or use the arrow keys, to read one value. The same numbers are in the table below it. */
export function TrendChart({ points, label }: { points: Point[]; label: string }) {
  const [at, setAt] = useState<number | null>(null);
  const x = (i: number) => (points.length === 1 ? (BOX.left + W - BOX.right) / 2 : BOX.left + (i * (W - BOX.left - BOX.right)) / (points.length - 1));
  const y = (v: number) => BOX.top + ((100 - v) * (H - BOX.top - BOX.bottom)) / 100;
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i)} ${y(p.value)}`).join("");
  const average = Math.round((points.reduce((n, p) => n + p.value, 0) / points.length) * 10) / 10;
  const step = Math.ceil(points.length / 7);
  const on = at === null ? null : points[at];

  const nearest = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - box.left) / box.width) * W;
    setAt(points.reduce((best, _, i) => (Math.abs(x(i) - px) < Math.abs(x(best) - px) ? i : best), 0));
  };

  return (
    <figure>
      <div className="relative overflow-x-auto">
        <div className="relative min-w-[34rem]">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block w-full touch-pan-y outline-offset-4"
            role="img"
            tabIndex={0}
            aria-label={`${label}. Latest ${points[points.length - 1].value}%, average ${average}%.`}
            onPointerMove={nearest}
            onPointerLeave={() => setAt(null)}
            onBlur={() => setAt(null)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") setAt(Math.min(points.length - 1, (at ?? -1) + 1));
              else if (e.key === "ArrowLeft") setAt(Math.max(0, (at ?? points.length) - 1));
              else return;
              e.preventDefault();
            }}
          >
            <defs>
              <linearGradient id="under" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#3b82ff" stopOpacity=".3" />
                <stop offset="1" stopColor="#3b82ff" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line x1={BOX.left} x2={W - BOX.right} y1={y(v)} y2={y(v)} stroke="var(--border)" strokeWidth="1" opacity=".6" />
                <text x={BOX.left - 9} y={y(v) + 5} textAnchor="end" fontSize="14" fill="var(--muted)">
                  {v}%
                </text>
              </g>
            ))}
            {points.map((p, i) =>
              i % step === 0 || i === points.length - 1 ? (
                <text key={i} x={x(i)} y={H - 9} textAnchor="middle" fontSize="14" fill="var(--muted)">
                  {i === points.length - 1 || points.length - 1 - i >= step ? p.label : ""}
                </text>
              ) : null,
            )}
            {points.length > 1 && (
              <>
                <path d={`${line}L${x(points.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`} fill="url(#under)" />
                <line x1={BOX.left} x2={W - BOX.right} y1={y(average)} y2={y(average)} stroke="var(--hi)" strokeWidth="1.500" strokeDasharray="6 6" />
                <text x={BOX.left + 6} y={y(average) + (average > 88 ? 18 : -8)} fontSize="14" fill="var(--text)">
                  Your average: {average}%
                </text>
                <path d={line} fill="none" stroke="#3b82ff" strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round" />
              </>
            )}
            {at !== null && <line x1={x(at)} x2={x(at)} y1={BOX.top} y2={H - BOX.bottom} stroke="var(--muted)" strokeWidth="1" />}
            {points.map((p, i) => (
              <circle key={i} cx={x(i)} cy={y(p.value)} r={i === at ? 7 : 5} fill="#3b82ff" stroke="var(--surface)" strokeWidth="2" />
            ))}
          </svg>
          {on && at !== null && (
            <div className="pointer-events-none absolute z-10 w-max max-w-64 rounded-xl border border-line bg-[#0a1536] px-3 py-2 text-sm shadow-xl" style={{ left: `${(x(at) / W) * 100}%`, top: `${(y(on.value) / H) * 100}%`, transform: `translate(${at > points.length / 2 ? "calc(-100% - 12px)" : "12px"}, ${on.value > 60 ? "8px" : "calc(-100% - 8px)"})` }}>
              <b className="block text-lg leading-tight">{on.value}%</b>
              <span className="text-muted">
                {on.label}. {on.note}
              </span>
            </div>
          )}
        </div>
      </div>
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer font-semibold text-brand">Show as a table</summary>
        <table className="mt-2 w-full text-left">
          <thead className="text-muted">
            <tr>
              <th className="py-1 font-semibold">Date</th>
              <th className="py-1 font-semibold">Score</th>
              <th className="py-1 font-semibold">Details</th>
            </tr>
          </thead>
          <tbody>
            {points.map((p, i) => (
              <tr key={i} className="border-t border-line/60">
                <td className="py-1.5 pr-3">{p.label}</td>
                <td className="py-1.5 pr-3 tabular-nums">{p.value}%</td>
                <td className="py-1.5">{p.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
