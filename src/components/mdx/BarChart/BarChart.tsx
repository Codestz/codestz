'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { BarBand, BarChartProps, BarTone } from './BarChart.types';

const TONE_FILL: Record<BarTone, string> = {
  ink: 'fill-foreground',
  accent: 'fill-secondary',
  muted: 'fill-muted',
  hot: 'fill-accent-1',
};
const DEFAULT_TONES: BarTone[] = ['ink', 'accent', 'muted'];
const MARGIN = { top: 26, right: 8, bottom: 44, left: 46 };
const FALLBACK_WIDTH = 640;

/** A round step for about `target` ticks between 0 and `max` (1, 2, 2.5 or 5 times a power of ten). */
function niceStep(max: number, target = 4): number {
  const raw = max / target;
  const magnitude = Math.pow(10, Math.floor(Math.log10(raw)));
  const residual = raw / magnitude;
  const nice =
    residual <= 1 ? 1 : residual <= 2 ? 2 : residual <= 2.5 ? 2.5 : residual <= 5 ? 5 : 10;
  return nice * magnitude;
}

function toneOf(seriesTone: BarTone | undefined, seriesIndex: number): BarTone {
  return seriesTone ?? DEFAULT_TONES[Math.min(seriesIndex, DEFAULT_TONES.length - 1)];
}

/**
 * BarChart Component - Bars, Grouped Bars and Target Bands
 * Neo-Brutalist frame matching StatBlock and Figure; a plain SVG drawn at the container's real
 * width (so labels stay legible on a phone), themed through the site's tokens for light and dark.
 * Accessible: the SVG carries a title and description, and the numbers are also in a table
 * for screen readers.
 */
export function BarChart({
  title,
  categories,
  series,
  unit = '',
  decimals = 0,
  max,
  xLabel,
  yLabel,
  bands,
  bandLabel = 'Target band',
  highlight = [],
  showValues = true,
  height = 260,
  description,
  caption,
  className,
}: BarChartProps) {
  const id = useId();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(FALLBACK_WIDTH);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver((entries) => {
      const next = Math.round(entries[0]?.contentRect.width ?? 0);
      if (next > 0) setWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const format = (v: number) => `${v.toFixed(decimals)}${unit}`;
  const bandAt = (i: number): BarBand | null => bands?.[i] ?? null;

  const largest = Math.max(
    0,
    ...series.flatMap((s) => s.values),
    ...(bands ?? []).map((b) => (b ? b.max : 0))
  );
  const step = niceStep(max ?? (largest > 0 ? largest : 1));
  const yMax = max ?? Math.ceil(largest / step) * step;
  const top = yMax > 0 ? yMax : step;
  const ticks: number[] = [];
  for (let t = 0; t <= top + step / 1000; t += step) ticks.push(Number(t.toFixed(6)));

  const left = yLabel ? MARGIN.left + 14 : MARGIN.left;
  const bottom = xLabel ? MARGIN.bottom : MARGIN.bottom - 18;
  const plotW = Math.max(width - left - MARGIN.right, 40);
  const plotH = Math.max(height - MARGIN.top - bottom, 40);
  const y = (v: number) => MARGIN.top + plotH - (Math.min(Math.max(v, 0), top) / top) * plotH;

  const catW = plotW / Math.max(categories.length, 1);
  const pad = catW * (series.length > 1 ? 0.16 : 0.2);
  const gap = series.length > 1 ? 3 : 0;
  const barW = Math.max((catW - 2 * pad - gap * (series.length - 1)) / series.length, 2);
  const labelSize = barW < 22 ? 9 : 11;
  const axisSize = catW < 34 ? 10 : 12;

  const summary =
    description ??
    `${title}. ` +
      series
        .map(
          (s) =>
            `${series.length > 1 ? `${s.name}: ` : ''}${categories
              .map((c, i) => `${c} ${format(s.values[i] ?? 0)}`)
              .join(', ')}`
        )
        .join('; ') +
      '.';

  const showLegend = series.length > 1 || (bands?.some(Boolean) ?? false);

  return (
    <figure
      className={cn(
        'my-8 overflow-hidden rounded-none border-[4px] border-foreground bg-bg-elevated shadow-[8px_8px_0px_0px] shadow-black',
        className
      )}
    >
      <div className="border-b-[4px] border-foreground bg-secondary px-4 py-2">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-secondary-text">
          {title}
        </span>
      </div>

      <div ref={wrapRef} className="px-2 pt-3 sm:px-4 sm:pt-4">
        <svg
          role="img"
          aria-labelledby={`${id}-title ${id}-desc`}
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          className="block h-auto font-mono text-foreground"
          focusable="false"
        >
          <title id={`${id}-title`}>{title}</title>
          <desc id={`${id}-desc`}>{summary}</desc>
          <defs>
            <pattern
              id={`${id}-hatch`}
              width="6"
              height="6"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(45)"
            >
              <rect width="6" height="6" className="fill-secondary" opacity="0.28" />
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                className="stroke-foreground"
                strokeWidth="1"
                opacity="0.25"
              />
            </pattern>
          </defs>

          {/* Grid and y ticks */}
          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={left}
                x2={left + plotW}
                y1={y(t)}
                y2={y(t)}
                className="stroke-foreground"
                strokeWidth="1"
                opacity={t === 0 ? 0 : 0.14}
              />
              <text
                x={left - 8}
                y={y(t)}
                dy="0.32em"
                textAnchor="end"
                fontSize={10}
                className="fill-muted"
              >
                {`${Number.isInteger(t) ? t : t.toFixed(1)}${unit}`}
              </text>
            </g>
          ))}

          {/* Target bands, behind the bars */}
          {categories.map((c, i) => {
            const band = bandAt(i);
            if (!band) return null;
            const x = left + i * catW + pad * 0.35;
            const w = catW - pad * 0.7;
            return (
              <rect
                key={`band-${c}`}
                x={x}
                y={y(band.max)}
                width={w}
                height={Math.max(y(band.min) - y(band.max), 1)}
                fill={`url(#${id}-hatch)`}
                className="stroke-foreground"
                strokeWidth="1.5"
                strokeDasharray="4 3"
              />
            );
          })}

          {/* Bars */}
          {categories.map((c, i) => (
            <g key={`cat-${c}`}>
              {series.map((s, si) => {
                const v = s.values[i] ?? 0;
                const tone =
                  series.length === 1 && highlight.includes(i) ? 'hot' : toneOf(s.tone, si);
                const x = left + i * catW + pad + si * (barW + gap);
                const yTop = y(v);
                const h = Math.max(y(0) - yTop, v > 0 ? 1 : 0);
                return (
                  <g key={`${c}-${s.name}`}>
                    {h > 0 && (
                      <rect
                        x={x}
                        y={yTop}
                        width={barW}
                        height={h}
                        className={cn(TONE_FILL[tone], 'stroke-foreground')}
                        strokeWidth="2"
                      />
                    )}
                    {showValues && (
                      <text
                        x={x + barW / 2}
                        y={yTop - 6}
                        textAnchor="middle"
                        fontSize={labelSize}
                        fontWeight={700}
                        className="fill-foreground stroke-bg-elevated"
                        strokeWidth={3}
                        paintOrder="stroke"
                        strokeLinejoin="round"
                      >
                        {format(v)}
                      </text>
                    )}
                  </g>
                );
              })}
              <text
                x={left + i * catW + catW / 2}
                y={MARGIN.top + plotH + 18}
                textAnchor="middle"
                fontSize={axisSize}
                fontWeight={highlight.includes(i) ? 700 : 400}
                className="fill-foreground"
              >
                {c}
              </text>
            </g>
          ))}

          {/* Baseline */}
          <line
            x1={left}
            x2={left + plotW}
            y1={y(0)}
            y2={y(0)}
            className="stroke-foreground"
            strokeWidth="3"
          />

          {xLabel && (
            <text
              x={left + plotW / 2}
              y={height - 6}
              textAnchor="middle"
              fontSize={10}
              className="fill-muted uppercase"
              letterSpacing="0.08em"
            >
              {xLabel}
            </text>
          )}
          {yLabel && (
            <text
              transform={`translate(12 ${MARGIN.top + plotH / 2}) rotate(-90)`}
              textAnchor="middle"
              fontSize={10}
              className="fill-muted uppercase"
              letterSpacing="0.08em"
            >
              {yLabel}
            </text>
          )}
        </svg>

        {showLegend && (
          <ul className="mt-2 mb-1 flex list-none flex-wrap gap-x-5 gap-y-2 p-0 font-mono text-[11px] text-foreground sm:text-xs">
            {series.length > 1 &&
              series.map((s, si) => (
                <li key={s.name} className="flex items-center gap-2">
                  <svg width="14" height="14" aria-hidden="true">
                    <rect
                      x="1"
                      y="1"
                      width="12"
                      height="12"
                      className={cn(TONE_FILL[toneOf(s.tone, si)], 'stroke-foreground')}
                      strokeWidth="2"
                    />
                  </svg>
                  {s.name}
                </li>
              ))}
            {bands?.some(Boolean) && (
              <li className="flex items-center gap-2">
                <svg width="14" height="14" aria-hidden="true">
                  <rect
                    x="1"
                    y="1"
                    width="12"
                    height="12"
                    fill={`url(#${id}-hatch)`}
                    className="stroke-foreground"
                    strokeWidth="1.5"
                    strokeDasharray="3 2"
                  />
                </svg>
                {bandLabel}
              </li>
            )}
          </ul>
        )}

        <div className="sr-only">
          <table>
            <caption>{title}</caption>
            <thead>
              <tr>
                <th scope="col">{xLabel ?? 'Category'}</th>
                {series.map((s) => (
                  <th key={s.name} scope="col">
                    {s.name}
                  </th>
                ))}
                {bands?.some(Boolean) && <th scope="col">{bandLabel}</th>}
              </tr>
            </thead>
            <tbody>
              {categories.map((c, i) => {
                const band = bandAt(i);
                return (
                  <tr key={`row-${c}`}>
                    <th scope="row">{c}</th>
                    {series.map((s) => (
                      <td key={`${c}-${s.name}`}>{format(s.values[i] ?? 0)}</td>
                    ))}
                    {bands?.some(Boolean) && (
                      <td>{band ? `${format(band.min)} to ${format(band.max)}` : 'none'}</td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {caption && (
        <figcaption className="mt-3 border-t-[4px] border-foreground px-4 py-3 font-mono text-xs leading-relaxed text-muted sm:text-sm">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
