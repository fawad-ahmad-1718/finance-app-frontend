import React, { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../utils/api';
import { formatCurrency, formatDate, startOfMonth, endOfMonth } from '../utils/format';
import TransactionModal from '../components/TransactionModal';
import { useAuth } from '../hooks/useAuth';

export default function Transactions({ toast, initialType }) {
    const { user } = useAuth();
    const cur = user?.currency ?? 'USD';
    const fmt = (n) => formatCurrency(n, cur);

    const [transactions, setTransactions]   = useState([]);
    const [categories, setCategories]       = useState([]);
    const [meta, setMeta]                   = useState(null);
    const [loading, setLoading]             = useState(true);
    const [modal, setModal]                 = useState(null);   // null | 'new' | transaction obj
    const [deleting, setDeleting]           = useState(null);
    const [filters, setFilters]             = useState({
        start_date:  startOfMonth(),
        end_date:    endOfMonth(),
        category_id: '',
        type:        initialType ?? '',
        search:      '',
        page:        1,
        per_page:    15,
    });

    const setFilter = (k, v) => setFilters(p => ({ ...p, [k]: v, page: 1 }));

    // Load categories once
    useEffect(() => {
        api.get('/categories').then(setCategories).catch(() => {});
    }, []);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
            const data = await api.get(`/transactions?${params}`);
            setTransactions(data.data);
            setMeta(data);
        } catch (err) {
            toast.error('Failed to load transactions.');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => { load(); }, [load]);

    const handleSaved = (tx, editing) => {
        if (editing) {
            setTransactions(prev => prev.map(t => t.id === tx.id ? tx : t));
        } else {
            setTransactions(prev => [tx, ...prev]);
        }
        setModal(null);
    };

    const handleDelete = async (tx) => {
        if (!confirm(`Delete "${tx.description || 'this transaction'}"?`)) return;
        setDeleting(tx.id);
        try {
            await api.delete(`/transactions/${tx.id}`);
            setTransactions(prev => prev.filter(t => t.id !== tx.id));
            toast.success('Transaction deleted.');
        } catch {
            toast.error('Could not delete transaction.');
        } finally {
            setDeleting(null);
        }
    };

    return (
        <div className="ff-content">
            {/* Header */}
            <div className="ff-section-header">
                <div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Transactions</h1>
                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.875rem' }}>
                        {meta ? `${meta.total ?? transactions.length} records` : ''}
                    </div>
                </div>
                <button className="ff-btn ff-btn-primary" onClick={() => setModal({})}>
                    ＋ New Transaction
                </button>
            </div>

            {/* Filters */}
            <div className="ff-card mb-3" style={{ padding: '1.25rem' }}>
                <div className="row g-2">
                    <div className="col-6 col-md-3 col-lg-2">
                        <label className="ff-label">From</label>
                        <input type="date" className="ff-input" value={filters.start_date}
                            onChange={e => setFilter('start_date', e.target.value)} />
                    </div>
                    <div className="col-6 col-md-3 col-lg-2">
                        <label className="ff-label">To</label>
                        <input type="date" className="ff-input" value={filters.end_date}
                            onChange={e => setFilter('end_date', e.target.value)} />
                    </div>
                    <div className="col-6 col-md-3 col-lg-2">
                        <label className="ff-label">Type</label>
                        <select className="ff-input" value={filters.type} onChange={e => setFilter('type', e.target.value)}>
                            <option value="">All types</option>
                            <option value="income">Income</option>
                            <option value="expense">Expense</option>
                        </select>
                    </div>
                    <div className="col-6 col-md-3 col-lg-2">
                        <label className="ff-label">Category</label>
                        <select className="ff-input" value={filters.category_id} onChange={e => setFilter('category_id', e.target.value)}>
                            <option value="">All categories</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                        </select>
                    </div>
                    <div className="col-12 col-md-12 col-lg-4">
                        <label className="ff-label">Search</label>
                        <input type="text" className="ff-input" placeholder="Search notes…"
                            value={filters.search} onChange={e => setFilter('search', e.target.value)} />
                    </div>
                </div>
                <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                    <button className="ff-btn ff-btn-ghost ff-btn-sm" onClick={() => setFilters(p => ({ ...p, start_date: startOfMonth(), end_date: endOfMonth(), type: '', category_id: '', search: '', page: 1 }))}>
                        Reset filters
                    </button>
                </div>
            </div>

            {/* Table */}
            <div className="ff-card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--ff-muted)' }}>
                        <span className="ff-spin" style={{ fontSize: '1.5rem' }}>⟳</span>
                    </div>
                ) : transactions.length === 0 ? (
                    <div className="ff-empty">
                        <div className="ff-empty-icon">💳</div>
                        <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No transactions found</div>
                        <div style={{ fontSize: '0.875rem' }}>Try adjusting filters or add a new transaction.</div>
                        <button className="ff-btn ff-btn-primary" style={{ marginTop: '1rem' }} onClick={() => setModal({})}>
                            ＋ Add Transaction
                        </button>
                    </div>
                ) : (
                    <div style={{ overflowX: 'auto' }}>
                        <table className="ff-table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Description</th>
                                    <th>Category</th>
                                    <th>Type</th>
                                    <th style={{ textAlign: 'right' }}>Amount</th>
                                    <th style={{ textAlign: 'right' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map(tx => (
                                    <tr key={tx.id}>
                                        <td style={{ whiteSpace: 'nowrap', color: 'var(--ff-muted)', fontSize: '0.85rem', fontFamily: 'var(--ff-mono)' }}>
                                            {formatDate(tx.date)}
                                        </td>
                                        <td style={{ maxWidth: '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                            {tx.description || <span style={{ color: 'var(--ff-muted)' }}>—</span>}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                <div className="ff-dot" style={{ background: tx.category?.color ?? '#6366f1' }} />
                                                <span style={{ fontSize: '0.875rem' }}>{tx.category?.icon} {tx.category?.name}</span>
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`ff-badge ${tx.type}`}>
                                                {tx.type === 'income' ? '↑' : '↓'} {tx.type}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right', fontFamily: 'var(--ff-mono)', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                            <span style={{ color: tx.type === 'income' ? 'var(--ff-success)' : 'var(--ff-danger)' }}>
                                                {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                                            </span>
                                        </td>
                                        <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                                            <button className="ff-btn ff-btn-ghost ff-btn-sm" style={{ marginRight: '0.3rem' }} onClick={() => setModal(tx)}>
                                                ✎
                                            </button>
                                            <button
                                                className="ff-btn ff-btn-danger ff-btn-sm"
                                                onClick={() => handleDelete(tx)}
                                                disabled={deleting === tx.id}
                                            >
                                                {deleting === tx.id ? <span className="ff-spin">⟳</span> : '✕'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {meta && meta.last_page > 1 && (
                    <div style={{ padding: '1rem 1.5rem', borderTop: '1px solid var(--ff-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ color: 'var(--ff-muted)', fontSize: '0.82rem' }}>
                            Page {meta.current_page} of {meta.last_page} — {meta.total} total
                        </span>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                            <button
                                className="ff-btn ff-btn-ghost ff-btn-sm"
                                disabled={meta.current_page <= 1}
                                onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
                            >← Prev</button>
                            <button
                                className="ff-btn ff-btn-ghost ff-btn-sm"
                                disabled={meta.current_page >= meta.last_page}
                                onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
                            >Next →</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal */}
            {modal !== null && (
                <TransactionModal
                    transaction={modal}
                    categories={categories}
                    onClose={() => setModal(null)}
                    onSaved={handleSaved}
                    toast={toast}
                />
            )}
        </div>
    );
}
