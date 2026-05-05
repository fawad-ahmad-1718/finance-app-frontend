import React, { useCallback, useEffect, useState } from 'react';
import { api } from '../utils/api';
import CategoryModal from '../components/CategoryModal';

export default function Categories({ toast }) {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading]       = useState(true);
    const [modal, setModal]           = useState(null);
    const [deleting, setDeleting]     = useState(null);
    const [tab, setTab]               = useState('all');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const data = await api.get('/categories');
            setCategories(data);
        } catch {
            toast.error('Failed to load categories.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const handleSaved = (cat, editing) => {
        if (editing) {
            setCategories(prev => prev.map(c => c.id === cat.id ? cat : c));
        } else {
            setCategories(prev => [...prev, cat]);
        }
        setModal(null);
    };

    const handleDelete = async (cat) => {
        if (!confirm(`Delete category "${cat.name}"? This will fail if it has transactions.`)) return;
        setDeleting(cat.id);
        try {
            await api.delete(`/categories/${cat.id}`);
            setCategories(prev => prev.filter(c => c.id !== cat.id));
            toast.success('Category deleted.');
        } catch (err) {
            toast.error(err.message ?? 'Cannot delete category.');
        } finally {
            setDeleting(null);
        }
    };

    const displayed = tab === 'all' ? categories : categories.filter(c => c.type === tab);
    const incomeCount  = categories.filter(c => c.type === 'income').length;
    const expenseCount = categories.filter(c => c.type === 'expense').length;

    return (
        <div className="ff-content">
            <div className="ff-section-header">
                <div>
                    <h1 style={{ fontSize: '1.4rem', fontWeight: 800, letterSpacing: '-0.02em' }}>Categories</h1>
                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.875rem' }}>{categories.length} categories total</div>
                </div>
                <button className="ff-btn ff-btn-primary" onClick={() => setModal({})}>
                    ＋ New Category
                </button>
            </div>

            {/* Tab filter */}
            <div style={{ display: 'flex', gap: '0.4rem', marginBottom: '1.5rem', background: 'var(--ff-surface)', borderRadius: 12, padding: '0.3rem', width: 'fit-content', border: '1px solid var(--ff-border)' }}>
                {[
                    { id: 'all',     label: `All (${categories.length})` },
                    { id: 'income',  label: `Income (${incomeCount})` },
                    { id: 'expense', label: `Expense (${expenseCount})` },
                ].map(t => (
                    <button
                        key={t.id}
                        onClick={() => setTab(t.id)}
                        style={{
                            padding: '0.45rem 1rem',
                            borderRadius: 9,
                            border: 'none',
                            background: tab === t.id ? 'var(--ff-primary)' : 'transparent',
                            color: tab === t.id ? '#fff' : 'var(--ff-muted)',
                            fontFamily: 'var(--ff-font)',
                            fontWeight: 600,
                            fontSize: '0.82rem',
                            cursor: 'pointer',
                            transition: 'all 0.15s',
                        }}
                    >{t.label}</button>
                ))}
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--ff-muted)' }}>
                    <span className="ff-spin" style={{ fontSize: '1.5rem' }}>⟳</span>
                </div>
            ) : displayed.length === 0 ? (
                <div className="ff-empty">
                    <div className="ff-empty-icon">⊞</div>
                    <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No categories yet</div>
                    <button className="ff-btn ff-btn-primary" style={{ marginTop: '1rem' }} onClick={() => setModal({})}>
                        ＋ Create your first category
                    </button>
                </div>
            ) : (
                <div className="row g-3">
                    {displayed.map(cat => (
                        <div key={cat.id} className="col-12 col-sm-6 col-lg-4 col-xl-3">
                            <div className="ff-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.875rem', borderTop: `3px solid ${cat.color ?? '#6366f1'}` }}>
                                {/* Icon + name */}
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                    <div style={{
                                        width: 44, height: 44, borderRadius: 12,
                                        background: (cat.color ?? '#6366f1') + '22',
                                        border: `1px solid ${cat.color ?? '#6366f1'}44`,
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        fontSize: '1.4rem', flexShrink: 0,
                                    }}>
                                        {cat.icon ?? '💰'}
                                    </div>
                                    <div style={{ minWidth: 0 }}>
                                        <div style={{ fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{cat.name}</div>
                                        <span className={`ff-badge ${cat.type}`} style={{ marginTop: '0.2rem' }}>{cat.type}</span>
                                    </div>
                                </div>

                                {/* Transaction count */}
                                <div style={{ color: 'var(--ff-muted)', fontSize: '0.82rem' }}>
                                    {cat.transactions_count ?? 0} transaction{cat.transactions_count !== 1 ? 's' : ''}
                                </div>

                                {/* Actions */}
                                <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                                    <button className="ff-btn ff-btn-ghost ff-btn-sm" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setModal(cat)}>
                                        ✎ Edit
                                    </button>
                                    <button
                                        className="ff-btn ff-btn-danger ff-btn-sm"
                                        onClick={() => handleDelete(cat)}
                                        disabled={deleting === cat.id}
                                        title="Delete category"
                                    >
                                        {deleting === cat.id ? <span className="ff-spin">⟳</span> : '✕'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {modal !== null && (
                <CategoryModal
                    category={modal}
                    onClose={() => setModal(null)}
                    onSaved={handleSaved}
                    toast={toast}
                />
            )}
        </div>
    );
}
