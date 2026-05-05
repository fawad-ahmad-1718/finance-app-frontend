import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import { formatCurrency } from '../utils/format';
import { BarChart, DonutChart } from '../components/Charts';
import { useAuth } from '../hooks/useAuth';

const PRESET_RANGES = [
    { label: 'Last 3 months', months: 3 },
    { label: 'Last 6 months', months: 6 },
    { label: 'Last 12 months', months: 12 },
];

function dateMinusMonths(n) {
    const d = new Date();
    d.setMonth(d.getMonth() - n);
    return d.toISOString().slice(0, 10);
}

export default function Reports({ toast }) {
    const { user } = useAuth();
    const cur = user?.currency ?? 'USD';
    const fmt = (n) => formatCurrency(n, cur);

    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [range, setRange]     = useState({ start: dateMinusMonths(6), end: new Date().toISOString().slice(0, 10) });

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ start_date: range.start, end_date: range.end });
            const data   = await api.get(`/transactions/summary?${params}`);
            setSummary(data);
        } catch {
            toast.error('Failed to load reports.');
        } finally {
            setLoading(false);
        }
    }, [range.start, range.end]);

    useEffect(() => { load(); }, [load]);

    const totalExpByCat = summary?.expense_by_category ?? [];
    const savingsRate   = summary?.income > 0
        ? Math.max(0, ((summary.balance / summary.income) * 100)).toFixed(1)
        : 0;

    return (
        <div className="ff-content">
            <div className="ff-section-header">
                <div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Reports</h1>
                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.875rem' }}>Financial analysis & trends</div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                    {PRESET_RANGES.map(p => (
                        <button
                            key={p.months}
                            className="ff-btn ff-btn-ghost ff-btn-sm"
                            onClick={() => setRange({ start: dateMinusMonths(p.months), end: new Date().toISOString().slice(0, 10) })}
                        >{p.label}</button>
                    ))}
                    <input type="date" className="ff-input" style={{ width: 'auto' }} value={range.start} onChange={e => setRange(p => ({ ...p, start: e.target.value }))} />
                    <span style={{ color: 'var(--ff-muted)' }}>→</span>
                    <input type="date" className="ff-input" style={{ width: 'auto' }} value={range.end} onChange={e => setRange(p => ({ ...p, end: e.target.value }))} />
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--ff-muted)' }}>
                    <span className="ff-spin" style={{ fontSize: '1.5rem' }}>⟳</span>
                </div>
            ) : (
                <>
                    {/* KPI row */}
                    <div className="row g-3 mb-4">
                        {[
                            { label: 'Total Income',  value: fmt(summary?.income),   color: 'var(--ff-success)', icon: '↑' },
                            { label: 'Total Expenses', value: fmt(summary?.expense), color: 'var(--ff-danger)',  icon: '↓' },
                            { label: 'Net Balance',    value: fmt(summary?.balance), color: (summary?.balance ?? 0) >= 0 ? 'var(--ff-success)' : 'var(--ff-danger)', icon: '⚖' },
                            { label: 'Savings Rate',   value: `${savingsRate}%`,     color: savingsRate >= 20 ? 'var(--ff-success)' : savingsRate >= 0 ? 'var(--ff-warning)' : 'var(--ff-danger)', icon: '🎯' },
                        ].map((kpi, i) => (
                            <div key={i} className="col-6 col-md-3">
                                <div className="ff-card" style={{ textAlign: 'center', padding: '1.25rem' }}>
                                    <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>{kpi.icon}</div>
                                    <div style={{ fontFamily: 'var(--ff-mono)', fontSize: '1.2rem', fontWeight: 800, color: kpi.color }}>{kpi.value}</div>
                                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.75rem', marginTop: '0.2rem', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{kpi.label}</div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Monthly chart */}
                    <div className="ff-card mb-4">
                        <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1.25rem' }}>
                            Income vs Expenses — Monthly Breakdown
                        </div>
                        {summary?.monthly?.length ? (
                            <BarChart data={summary.monthly} height={220} />
                        ) : (
                            <div className="ff-empty"><div className="ff-empty-icon">📊</div><div>No data in range</div></div>
                        )}
                    </div>

                    <div className="row g-3 mb-4">
                        {/* Expense breakdown */}
                        <div className="col-12 col-lg-6">
                            <div className="ff-card" style={{ height: '100%' }}>
                                <div style={{ fontWeight: 700, fontSize: '0.95rem', marginBottom: '1.25rem' }}>
                                    Expense Breakdown by Category
                                </div>
                                {totalExpByCat.length ? (
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '1.5rem', flexWrap: 'wrap' }}>
                                        <DonutChart data={totalExpByCat} size={150} />
                                        <div style={{ flex: 1, minWidth: 160 }}>
                                            {totalExpByCat.map((item, i) => {
                                                const pct = summary?.expense > 0 ? ((item.total / summary.expense) * 100) : 0;
                                                return (
                                                    <div key={i} style={{ marginBottom: '0.75rem' }}>
                                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '0.3rem' }}>
                                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                                                <div className="ff-dot" style={{ background: item.category?.color ?? '#6366f1' }} />
                                                                {item.category?.icon} {item.category?.name}
                                                            </span>
                                                            <span style={{ fontFamily: 'var(--ff-mono)', fontWeight: 600 }}>{fmt(item.total)}</span>
                                                        </div>
                                                        <div className="ff-progress">
                                                            <div className="ff-progress-fill" style={{ width: `${pct}%`, background: item.category?.color ?? 'var(--ff-primary)' }} />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="ff-empty"><div className="ff-empty-icon">🍩</div><div>No expense data</div></div>
                                )}
                            </div>
                        </div>

                        {/* Monthly table */}
                        <div className="col-12 col-lg-6">
                            <div className="ff-card" style={{ height: '100%', padding: 0, overflow: 'hidden' }}>
                                <div style={{ padding: '1.25rem 1.5rem', fontWeight: 700, fontSize: '0.95rem', borderBottom: '1px solid var(--ff-border)' }}>
                                    Monthly Summary Table
                                </div>
                                {summary?.monthly?.length ? (
                                    <table className="ff-table">
                                        <thead>
                                            <tr>
                                                <th>Month</th>
                                                <th style={{ color: 'var(--ff-success)' }}>Income</th>
                                                <th style={{ color: 'var(--ff-danger)' }}>Expense</th>
                                                <th>Balance</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {[...summary.monthly].reverse().map((row, i) => {
                                                const bal = (row.income ?? 0) - (row.expense ?? 0);
                                                return (
                                                    <tr key={i}>
                                                        <td style={{ fontFamily: 'var(--ff-mono)', fontSize: '0.82rem' }}>{row.month}</td>
                                                        <td style={{ color: 'var(--ff-success)', fontFamily: 'var(--ff-mono)', fontSize: '0.85rem' }}>{fmt(row.income)}</td>
                                                        <td style={{ color: 'var(--ff-danger)', fontFamily: 'var(--ff-mono)', fontSize: '0.85rem' }}>{fmt(row.expense)}</td>
                                                        <td style={{ color: bal >= 0 ? 'var(--ff-success)' : 'var(--ff-danger)', fontFamily: 'var(--ff-mono)', fontWeight: 700, fontSize: '0.85rem' }}>
                                                            {bal >= 0 ? '+' : ''}{fmt(bal)}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                ) : (
                                    <div className="ff-empty" style={{ padding: '2rem' }}><div>No monthly data</div></div>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
