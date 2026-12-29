import React from 'react';
import { formatBDT } from '../../../shared/format.js';

const INK = '#1C1C18';
const COLORS = {
  tops: '#96230E',
  bottoms: '#00547A',
  footwear: '#F59E0B',
  accessories: '#15803D',
};
const STATUS_COLORS = ['#96230E', '#F59E0B', '#00547A', '#15803D'];

/** Tactile SVG 30-day revenue bar chart in KolarKhosha palette. */
export function RevenueTrend({ data = [] }) {
  const width = 720;
  const height = 230;
  const padL = 56;
  const padR = 16;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const max = Math.max(1, ...data.map((d) => d.revenue));
  const topDays = new Set([...data].sort((a, b) => b.revenue - a.revenue).slice(0, 3).map((d) => d.date));
  const slot = data.length ? plotW / data.length : plotW;
  const barW = Math.max(3, slot - 2.5);

  return (
    <div className="flex flex-col gap-gutter-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-headline text-headline-sm text-light-on-surface">30-Day Revenue Trend</h3>
        <span className="kk-hex text-light-on-surface-variant">PEAK {formatBDT(max)}</span>
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Daily revenue over the last 30 days">
        {[0, 0.5, 1].map((f) => {
          const y = padT + plotH * (1 - f);
          return (
            <g key={f}>
              <line x1={padL} x2={width - padR} y1={y} y2={y} stroke={INK} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="4 4" />
              <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#59413C">
                {f === 0 ? '0' : Math.round((max * f) / 1000) + 'k'}
              </text>
            </g>
          );
        })}
        {data.map((d, i) => {
          const h = d.revenue ? Math.max(3, (d.revenue / max) * plotH) : 0;
          const x = padL + i * slot + (slot - barW) / 2;
          const y = padT + plotH - h;
          return (
            <g key={d.date}>
              <rect
                x={x} y={y} width={barW} height={h} rx="2"
                fill={topDays.has(d.date) ? '#F59E0B' : '#96230E'}
                stroke={INK} strokeWidth="1.6"
              >
                <title>{`${d.date}: ${formatBDT(d.revenue)} · ${d.orders} orders`}</title>
              </rect>
            </g>
          );
        })}
        {data.length > 0 && (
          <>
            <text x={padL} y={height - 10} fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#59413C">{data[0].label}</text>
            <text x={padL + plotW / 2} y={height - 10} textAnchor="middle" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#59413C">{data[Math.floor(data.length / 2)].label}</text>
            <text x={width - padR} y={height - 10} textAnchor="end" fontSize="10" fontFamily="IBM Plex Mono, monospace" fill="#59413C">{data[data.length - 1].label}</text>
          </>
        )}
      </svg>
    </div>
  );
}

/** Tactile SVG donut chart for revenue/category mix. */
export function CategoryDonut({ data = [] }) {
  const total = data.reduce((s, d) => s + d.revenue, 0) || 1;
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col gap-gutter-xs">
      <h3 className="font-headline text-headline-sm text-light-on-surface">Revenue by Category</h3>
      <div className="flex flex-wrap items-center gap-gutter-lg">
        <svg viewBox="0 0 180 180" className="w-44 h-44 shrink-0" role="img" aria-label="Revenue split by category">
          <circle cx="90" cy="90" r={radius} fill="#FDF9F3" stroke={INK} strokeWidth="2" />
          {data.map((d) => {
            const length = (d.revenue / total) * circumference;
            const seg = (
              <circle
                key={d.category}
                cx="90" cy="90" r={radius}
                fill="none"
                stroke={COLORS[d.category] || '#59413C'}
                strokeWidth="24"
                strokeDasharray={`${Math.max(0, length - 2)} ${circumference}`}
                strokeDashoffset={-offset}
                transform="rotate(-90 90 90)"
              >
                <title>{`${d.category}: ${formatBDT(d.revenue)} (${d.units} units)`}</title>
              </circle>
            );
            offset += length;
            return seg;
          })}
          <circle cx="90" cy="90" r={radius - 13} fill="#FDF9F3" stroke={INK} strokeWidth="2" />
          <text x="90" y="86" textAnchor="middle" fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#59413C">TOTAL</text>
          <text x="90" y="105" textAnchor="middle" fontSize="14" fontWeight="700" fontFamily="IBM Plex Mono, monospace" fill={INK}>
            {formatBDT(total)}
          </text>
        </svg>
        <div className="flex flex-col gap-2 flex-1 min-w-[160px]">
          {data.map((d) => (
            <div key={d.category} className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-label text-label-sm capitalize text-light-on-surface">
                <span className="w-3.5 h-3.5 rounded-sm border-2 border-ink-border" style={{ backgroundColor: COLORS[d.category] || '#59413C' }} />
                {d.category}
              </span>
              <span className="kk-hex text-light-on-surface-variant tabular-nums">{d.units} pcs · {formatBDT(d.revenue)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Horizontal tactile bars for the best-selling products. */
export function TopProducts({ data = [] }) {
  const max = Math.max(1, ...data.map((d) => d.units));
  return (
    <div className="flex flex-col gap-gutter-sm">
      <h3 className="font-headline text-headline-sm text-light-on-surface">Top Sellers</h3>
      {data.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant">No sales recorded yet.</p>
      ) : data.map((p, i) => (
        <div key={p.name} className="flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 font-label text-label-sm text-light-on-surface truncate">
              <span className="kk-hex text-light-on-surface-variant">#{String(i + 1).padStart(2, '0')}</span>
              <span className="w-3.5 h-3.5 rounded-full border-2 border-ink-border shrink-0" style={{ backgroundColor: p.dominantHex }} />
              <span className="truncate">{p.name}</span>
            </span>
            <span className="kk-hex text-light-on-surface tabular-nums shrink-0">{p.units} sold · {formatBDT(p.revenue)}</span>
          </div>
          <div className="h-3 rounded-full bg-light-surface-container border-2 border-ink-border overflow-hidden">
            <div className="h-full rounded-full border-r-2 border-ink-border" style={{
              width: `${Math.max(4, (p.units / max) * 100)}%`,
              backgroundColor: COLORS[p.category] || '#96230E',
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Order status distribution bars. */
export function StatusBars({ data = [] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <div className="flex flex-col gap-gutter-sm">
      <h3 className="font-headline text-headline-sm text-light-on-surface">Order Pipeline</h3>
      <svg viewBox="0 0 420 160" className="w-full h-auto" role="img" aria-label="Orders by fulfillment status">
        {data.map((d, i) => {
          const y = 12 + i * 38;
          const barW = (d.count / max) * 260;
          return (
            <g key={d.status}>
              <text x="0" y={y + 16} fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600" fill="#1C1C18">{d.status}</text>
              <rect x="90" y={y + 2} width="260" height="22" rx="6" fill="#F1EDE7" stroke={INK} strokeWidth="1.6" />
              <rect x="90" y={y + 2} width={Math.max(2, barW)} height="22" rx="6" fill={STATUS_COLORS[i % STATUS_COLORS.length]} stroke={INK} strokeWidth="1.6" />
              <text x="362" y={y + 17} fontSize="11" fontFamily="IBM Plex Mono, monospace" fill="#1C1C18">{d.count}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
