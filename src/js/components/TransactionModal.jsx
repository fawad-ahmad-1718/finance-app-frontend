import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';

export default function TransactionModal({ transaction, categories, onClose, onSaved, toast }) {
    const editing = !!transaction?.id;
    const [form, setForm] = useState({
        category_id: '',
        type: 'expense',
        amount: '',
        date: new Date().toISOString().slice(0, 10),
        description: '',
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (editing) {
            setForm({
                category_id: transaction.category_id ?? '',
                type:        transaction.type ?? 'expense',
                amount:      transaction.amount ?? '',
                date:        transaction.date ?? new Date().toISOString().slice(0, 10),
                description: transaction.description ?? '',
            });
        }
    }, [transaction]);

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    // Auto-switch category type when type changes
    const filteredCats = categories.filter(c => c.type === form.type);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSaving(true);
        try {
            const payload = { ...form, amount: parseFloat(form.amount) };
            let saved;
            if (editing) {
                saved = await api.put(`/transactions/${transaction.id}`, payload);
            } else {
                saved = await api.post('/transactions', payload);
            }
            toast.success(editing ? 'Transaction updated!' : 'Transaction added!');
            onSaved(saved, editing);
        } catch (err) {
            setErrors(err.errors ?? {});
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="ff-modal-bg" onClick={e => e.target === e.currentTarget && onClose()}>
            <div className="ff-modal">
                <div className="ff-modal-header">
                    <div className="ff-modal-title">
                        {editing ? 'Edit Transaction' : 'New Transaction'}
                    </div>
                    <button className="ff-modal-close" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Type toggle */}
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="ff-label">Type</label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {['income', 'expense'].map(t => (
                                <button
                                    key={t}
                                    type="button"
                                    onClick={() => { set('type', t); set('category_id', ''); }}
                                    style={{
                                        flex: 1,
                                        padding: '0.6rem',
                                        borderRadius: 10,
                                        border: form.type === t
                                            ? `1.5px solid ${t === 'income' ? 'var(--ff-success)' : 'var(--ff-danger)'}`
                                            : '1.5px solid var(--ff-border)',
                                        background: form.type === t
                                            ? t === 'income' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'
                                            : 'var(--ff-surface2)',
                                        color: form.type === t
                                            ? t === 'income' ? 'var(--ff-success)' : 'var(--ff-danger)'
                                            : 'var(--ff-muted)',
                                        fontFamily: 'var(--ff-font)',
                                        fontWeight: 600,
                                        fontSize: '0.875rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.15s',
                                        textTransform: 'capitalize',
                                    }}
                                >
                                    {t === 'income' ? '↑ Income' : '↓ Expense'}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Amount */}
                    <div style={{ marginBottom: '1.1rem' }}>
                        <label className="ff-label">Amount</label>
                        <div style={{ position: 'relative' }}>
                            <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--ff-muted)', fontWeight: 600 }}>$</span>
                            <input
                                className="ff-input" type="number" step="0.01" min="0.01"
                                placeholder="0.00"
                                value={form.amount}
                                onChange={e => set('amount', e.target.value)}
                                style={{ paddingLeft: '1.75rem' }}
                                required
                            />
                        </div>
                        {errors.amount && <Err msg={errors.amount[0]} />}
                    </div>

                    {/* Category */}
                    <div style={{ marginBottom: '1.1rem' }}>
                        <label className="ff-label">Category</label>
                        <select
                            className="ff-input"
                            value={form.category_id}
                            onChange={e => set('category_id', e.target.value)}
                            required
                        >
                            <option value="">Select category…</option>
                            {filteredCats.map(c => (
                                <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                            ))}
                        </select>
                        {errors.category_id && <Err msg={errors.category_id[0]} />}
                    </div>

                    {/* Date */}
                    <div style={{ marginBottom: '1.1rem' }}>
                        <label className="ff-label">Date</label>
                        <input
                            className="ff-input" type="date"
                            value={form.date}
                            onChange={e => set('date', e.target.value)}
                            required
                        />
                        {errors.date && <Err msg={errors.date[0]} />}
                    </div>

                    {/* Description */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="ff-label">Note <span style={{ color: 'var(--ff-muted)' }}>(optional)</span></label>
                        <input
                            className="ff-input" type="text"
                            placeholder="e.g. Monthly groceries"
                            value={form.description}
                            onChange={e => set('description', e.target.value)}
                            maxLength={255}
                        />
                    </div>

                    {/* Actions */}
                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button type="button" className="ff-btn ff-btn-ghost" onClick={onClose}>Cancel</button>
                        <button
                            type="submit"
                            className={`ff-btn ${form.type === 'income' ? 'ff-btn-success' : 'ff-btn-primary'}`}
                            disabled={saving}
                        >
                            {saving ? <span className="ff-spin">⟳</span> : null}
                            {saving ? 'Saving…' : editing ? 'Save changes' : 'Add transaction'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

function Err({ msg }) {
    return <div style={{ color: 'var(--ff-danger)', fontSize: '0.8rem', marginTop: '0.3rem' }}>{msg}</div>;
}
