import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import { formatCurrency, startOfMonth, endOfMonth } from '../utils/format';
import { BarChart, DonutChart } from '../components/Charts';
import { useAuth } from '../hooks/useAuth';

export default function Dashboard({ toast, onNav }) {
    const { user } = useAuth();
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);
    const [range, setRange] = useState({ start: startOfMonth(), end: endOfMonth() });

    const cur = user?.currency ?? 'USD';
    const fmt = (n) => formatCurrency(n, cur);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ start_date: range.start, end_date: range.end });
            const data = await api.get(`/transactions/summary?${params}`);
            setSummary(data);
        } catch (err) {
            toast.error('Failed to load summary.');
        } finally {
            setLoading(false);
        }
    }, [range.start, range.end]);

    useEffect(() => { load(); }, [load]);

    const recentTx = summary?.expense_by_category ?? [];

    return (
        <div className="ff-content">
            {/* Header */}
            <div className="ff-section-header">
                <div>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                        Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
                    </h1>
                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        Here's your financial overview
                    </div>
                </div>
                {/* Date range filter */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <input
                        type="date" className="ff-input" style={{ width: 'auto' }}
                        value={range.start} onChange={e => setRange(p => ({ ...p, start: e.target.value }))}
                    />
                    <span style={{ color: 'var(--ff-muted)' }}>→</span>
                    <input
                        type="date" className="ff-input" style={{ width: 'auto' }}
                        value={range.end} onChange={e => setRange(p => ({ ...p, end: e.target.value }))}
                    />
                    <button className="ff-btn ff-btn-ghost ff-btn-sm" onClick={() => setRange({ start: startOfMonth(), end: endOfMonth() })}>
                        This month
                    </button>
                </div>
            </div>

            {loading ? <LoadingGrid /> : (
                <>
                    {/* Stat cards */}
                    <div className="row g-3 mb-4">
                        <div className="col-12 col-sm-4">
                            <div className="ff-stat income">
                                <div className="label">Total Income</div>
                                <div className="value">{fmt(summary?.income)}</div>
                                <div style={{ color: 'var(--ff-muted)', fontSize: '0.78rem', marginTop: '0.4rem' }}>
                                    {summary?.transaction_count} transactions
                                </div>
                            </div>
                        </div>
                        <div className="col-12 col-sm-4">
                            <div className="ff-stat expense">
                                <div className="label">Total Expenses</div>
                                <div className="value">{fmt(summary?.expense)}</div>
                                <div style={{ color: 'var(--ff-muted)', fontSize: '0.78rem', marginTop: '0.4rem' }}>
                                    {summary?.expense > 0 && summary?.income > 0
                                        ? `${((summary.expense / summary.income) * 100).toFixed(0)}% of income`
                                        : '—'}
                                </div>
                            </div>
                        </div>
                        <div className="col-12 col-sm-4">
                            <div className="ff-stat balance">
                                <div className="label">Net Balance</div>
                                <div className="value"
                                    style={{ color: (summary?.balance ?? 0) >= 0 ? 'var(--ff-success)' : 'var(--ff-danger)' }}
                                >
                                    {fmt(summary?.balance)}
                                </div>
                                <div style={{ color: 'var(--ff-muted)', fontSize: '0.78rem', marginTop: '0.4rem' }}>
                                    {(summary?.balance ?? 0) >= 0 ? '🟢 Positive' : '🔴 Overspent'}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Savings rate */}
                    {summary?.income > 0 && (
                        <div className="ff-card mb-4" style={{ padding: '1.25rem 1.5rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', alignItems: 'center' }}>
                                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Savings Rate</span>
                                <span style={{ fontFamily: 'var(--ff-mono)', fontWeight: 700, color: savingsColor(summary) }}>
                                    {Math.max(0, ((summary.balance / summary.income) * 100)).toFixed(1)}%
                                </span>
                            </div>
                            <div className="ff-progress">
                                <div className="ff-progress-fill" style={{
                                    width: `${Math.min(100, Math.max(0, (summary.balance / summary.income) * 100))}%`,
                                    background: savingsColor(summary),
                                }} />
                            </div>
                        </div>
                    )}

                    <div className="row g-3 mb-4">
                        {/* Monthly bar chart */}
                        <div className="col-12 col-lg-7">
                            <div className="ff-card" style={{ height: '100%' }}>
                                <div style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.95rem' }}>
                                    Monthly Overview
                                </div>
                                <BarChart data={summary?.monthly ?? []} />
                            </div>
                        </div>

                        {/* Expense breakdown donut */}
                        <div className="col-12 col-lg-5">
                            <div className="ff-card" style={{ height: '100%' }}>
                                <div style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.95rem' }}>
                                    Expenses by Category
                                </div>
                                {recentTx.length ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
                                        <DonutChart data={recentTx} size={140} />
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            {recentTx.slice(0, 6).map((item, i) => {
                                                const pct = summary?.expense > 0
                                                    ? ((item.total / summary.expense) * 100).toFixed(1)
                                                    : 0;
                                                return (
                                                    <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem' }}>
                                                        <div className="ff-dot" style={{ background: item.category?.color ?? '#6366f1' }} />
                                                        <span style={{ fontSize: '0.82rem', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                            {item.category?.icon} {item.category?.name}
                                                        </span>
                                                        <span style={{ fontSize: '0.78rem', color: 'var(--ff-muted)', fontFamily: 'var(--ff-mono)' }}>
                                                            {pct}%
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="ff-empty">
                                        <div className="ff-empty-icon">🍩</div>
                                        <div>No expenses in range</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Quick actions */}
                    <div className="ff-card">
                        <div style={{ fontWeight: 700, marginBottom: '1rem', fontSize: '0.95rem' }}>Quick Actions</div>
                        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                            <button className="ff-btn ff-btn-success" onClick={() => onNav('transactions', 'income')}>
                                ＋ Add Income
                            </button>
                            <button className="ff-btn ff-btn-danger" onClick={() => onNav('transactions', 'expense')}>
                                ＋ Add Expense
                            </button>
                            <button className="ff-btn ff-btn-ghost" onClick={() => onNav('categories')}>
                                ⊞ Manage Categories
                            </button>
                            <button className="ff-btn ff-btn-ghost" onClick={() => onNav('reports')}>
                                ◈ View Reports
                            </button>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
}

function savingsColor(summary) {
    const pct = (summary?.balance / summary?.income) * 100;
    if (pct >= 20) return 'var(--ff-success)';
    if (pct >= 0)  return 'var(--ff-warning)';
    return 'var(--ff-danger)';
}

function LoadingGrid() {
    return (
        <div style={{ opacity: 0.5 }}>
            <div className="row g-3 mb-4">
                {[1, 2, 3].map(i => (
                    <div key={i} className="col-12 col-sm-4">
                        <div className="ff-stat" style={{ minHeight: 100, background: 'var(--ff-surface2)' }} />
                    </div>
                ))}
            </div>
            <div className="ff-card" style={{ minHeight: 240, background: 'var(--ff-surface2)' }} />
        </div>
    );
}
