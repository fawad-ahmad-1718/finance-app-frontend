import React, { useMemo } from 'react';
import { monthLabel } from '../utils/format';

/* ── Tiny SVG bar chart ───────────────────────────────────── */
export function BarChart({ data, height = 180 }) {
    const w = 540, h = height, pad = { top: 20, right: 10, bottom: 36, left: 10 };
    const plotW = w - pad.left - pad.right;
    const plotH = h - pad.top - pad.bottom;

    const maxVal = useMemo(() => {
        const all = data.flatMap(d => [d.income ?? 0, d.expense ?? 0]);
        return Math.max(...all, 1);
    }, [data]);

    if (!data.length) return <div className="ff-empty"><div className="ff-empty-icon">📊</div><div>No data yet</div></div>;

    const n   = data.length;
    const grpW = plotW / n;
    const barW = Math.max(8, grpW * 0.32);
    const gap  = barW * 0.4;

    return (
        <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block', overflow: 'visible' }}>
            <defs>
                <linearGradient id="gradIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity="1" />
                    <stop offset="100%" stopColor="#10b981" stopOpacity="0.5" />
                </linearGradient>
                <linearGradient id="gradExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity="1" />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity="0.5" />
                </linearGradient>
            </defs>

            {/* Grid lines */}
            {[0.25, 0.5, 0.75, 1].map(f => (
                <line key={f}
                    x1={pad.left} x2={pad.left + plotW}
                    y1={pad.top + plotH * (1 - f)} y2={pad.top + plotH * (1 - f)}
                    stroke="rgba(255,255,255,0.05)" strokeWidth="1"
                />
            ))}

            {/* Bars */}
            {data.map((d, i) => {
                const cx   = pad.left + grpW * i + grpW / 2;
                const incH = (d.income  / maxVal) * plotH;
                const expH = (d.expense / maxVal) * plotH;
                return (
                    <g key={i}>
                        {/* Income bar */}
                        <rect
                            x={cx - gap / 2 - barW} y={pad.top + plotH - incH}
                            width={barW} height={Math.max(incH, 2)}
                            rx="4" fill="url(#gradIncome)"
                        >
                            <title>Income: ${d.income?.toFixed(2)}</title>
                        </rect>
                        {/* Expense bar */}
                        <rect
                            x={cx + gap / 2} y={pad.top + plotH - expH}
                            width={barW} height={Math.max(expH, 2)}
                            rx="4" fill="url(#gradExpense)"
                        >
                            <title>Expense: ${d.expense?.toFixed(2)}</title>
                        </rect>
                        {/* Month label */}
                        <text
                            x={cx} y={h - 6}
                            textAnchor="middle"
                            fill="rgba(148,163,184,0.8)"
                            fontSize="11"
                            fontFamily="DM Sans, sans-serif"
                        >
                            {monthLabel(d.month)}
                        </text>
                    </g>
                );
            })}

            {/* Legend */}
            <g transform={`translate(${pad.left}, 4)`}>
                <rect width="10" height="10" rx="2" fill="#10b981" />
                <text x="14" y="9.5" fill="#94a3b8" fontSize="10" fontFamily="DM Sans">Income</text>
                <rect x="68" width="10" height="10" rx="2" fill="#ef4444" />
                <text x="82" y="9.5" fill="#94a3b8" fontSize="10" fontFamily="DM Sans">Expense</text>
            </g>
        </svg>
    );
}

/* ── Donut chart for categories ──────────────────────── */
export function DonutChart({ data, size = 160 }) {
    const total = data.reduce((s, d) => s + d.total, 0);
    if (!total) return <div className="ff-empty" style={{ padding: '1.5rem' }}><div className="ff-empty-icon">🍩</div></div>;

    const cx = size / 2, cy = size / 2, r = size / 2 - 16, ir = r * 0.55;
    let angle = -Math.PI / 2;

    const slices = data.map(d => {
        const pct = d.total / total;
        const sweep = pct * 2 * Math.PI;
        const x1 = cx + r * Math.cos(angle);
        const y1 = cy + r * Math.sin(angle);
        angle += sweep;
        const x2 = cx + r * Math.cos(angle);
        const y2 = cy + r * Math.sin(angle);
        const large = sweep > Math.PI ? 1 : 0;
        // inner arc
        const ix2 = cx + ir * Math.cos(angle - sweep);
        const iy2 = cy + ir * Math.sin(angle - sweep);
        const ix1 = cx + ir * Math.cos(angle);
        const iy1 = cy + ir * Math.sin(angle);
        const path = `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${ir} ${ir} 0 ${large} 0 ${ix2} ${iy2} Z`;
        return { ...d, path, pct };
    });

    return (
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
            {slices.map((s, i) => (
                <path key={i} d={s.path} fill={s.category?.color ?? '#6366f1'} opacity={0.85}>
                    <title>{s.category?.name}: ${s.total.toFixed(2)} ({(s.pct * 100).toFixed(1)}%)</title>
                </path>
            ))}
            <text x={cx} y={cy - 6} textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="700" fontFamily="DM Mono">
                ${(total / 1000).toFixed(1)}k
            </text>
            <text x={cx} y={cy + 10} textAnchor="middle" fill="#94a3b8" fontSize="9" fontFamily="DM Sans">
                TOTAL
            </text>
        </svg>
    );
}
