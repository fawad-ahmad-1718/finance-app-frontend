import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';

const ICONS  = ['💼','💻','📈','🍔','🚗','💡','🏠','🎬','🏥','🛍️','📚','✈️','🎵','🍕','☕','💊','🏋️','🎮','🐾','🌿','💅','🎁','🍺','🚀','💰','🔧','📱','🎯','🌍'];
const COLORS = ['#6366f1','#10b981','#ef4444','#f59e0b','#f97316','#8b5cf6','#ec4899','#14b8a6','#06b6d4','#84cc16','#0ea5e9','#d946ef'];

export default function CategoryModal({ category, onClose, onSaved, toast }) {
    const editing = !!category?.id;
    const [form, setForm]     = useState({ name: '', type: 'expense', icon: '💰', color: '#6366f1' });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (editing) {
            setForm({ name: category.name, type: category.type, icon: category.icon ?? '💰', color: category.color ?? '#6366f1' });
        }
    }, [category]);

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setSaving(true);
        try {
            let saved;
            if (editing) {
                saved = await api.put(`/categories/${category.id}`, form);
            } else {
                saved = await api.post('/categories', form);
            }
            toast.success(editing ? 'Category updated!' : 'Category created!');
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
                    <div className="ff-modal-title">{editing ? 'Edit Category' : 'New Category'}</div>
                    <button className="ff-modal-close" onClick={onClose}>✕</button>
                </div>

                <form onSubmit={handleSubmit}>
                    {/* Type toggle */}
                    <div style={{ marginBottom: '1.25rem' }}>
                        <label className="ff-label">Type</label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                            {['income', 'expense'].map(t => (
                                <button
                                    key={t} type="button" onClick={() => set('type', t)}
                                    style={{
                                        flex: 1, padding: '0.6rem', borderRadius: 10, cursor: 'pointer',
                                        border: form.type === t
                                            ? `1.5px solid ${t === 'income' ? 'var(--ff-success)' : 'var(--ff-danger)'}`
                                            : '1.5px solid var(--ff-border)',
                                        background: form.type === t
                                            ? t === 'income' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)'
                                            : 'var(--ff-surface2)',
                                        color: form.type === t
                                            ? t === 'income' ? 'var(--ff-success)' : 'var(--ff-danger)'
                                            : 'var(--ff-muted)',
                                        fontFamily: 'var(--ff-font)', fontWeight: 600, fontSize: '0.875rem',
                                        transition: 'all 0.15s', textTransform: 'capitalize',
                                    }}
                                >{t}</button>
                            ))}
                        </div>
                    </div>

                    {/* Name */}
                    <div style={{ marginBottom: '1.1rem' }}>
                        <label className="ff-label">Name</label>
                        <input
                            className="ff-input" type="text" placeholder="e.g. Groceries"
                            value={form.name} onChange={e => set('name', e.target.value)} required maxLength={100}
                        />
                        {errors.name && <div style={{ color: 'var(--ff-danger)', fontSize: '0.8rem', marginTop: '0.3rem' }}>{errors.name[0]}</div>}
                    </div>

                    {/* Icon picker */}
                    <div style={{ marginBottom: '1.1rem' }}>
                        <label className="ff-label">Icon</label>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', padding: '0.75rem', background: 'var(--ff-surface2)', borderRadius: 10, border: '1px solid var(--ff-border)' }}>
                            {ICONS.map(ic => (
                                <button
                                    key={ic} type="button" onClick={() => set('icon', ic)}
                                    style={{
                                        width: 38, height: 38, fontSize: '1.2rem', cursor: 'pointer',
                                        borderRadius: 8, border: form.icon === ic ? '2px solid var(--ff-primary)' : '2px solid transparent',
                                        background: form.icon === ic ? 'rgba(99,102,241,0.15)' : 'transparent',
                                        transition: 'all 0.1s',
                                    }}
                                >{ic}</button>
                            ))}
                        </div>
                    </div>

                    {/* Color picker */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        <label className="ff-label">Color</label>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', padding: '0.75rem', background: 'var(--ff-surface2)', borderRadius: 10, border: '1px solid var(--ff-border)', alignItems: 'center' }}>
                            {COLORS.map(col => (
                                <button
                                    key={col} type="button" onClick={() => set('color', col)}
                                    style={{
                                        width: 28, height: 28, borderRadius: '50%', background: col, cursor: 'pointer',
                                        border: form.color === col ? '3px solid #fff' : '3px solid transparent',
                                        boxShadow: form.color === col ? `0 0 0 2px ${col}` : 'none',
                                        transition: 'all 0.1s',
                                    }}
                                />
                            ))}
                        </div>
                    </div>

                    {/* Preview */}
                    <div style={{ marginBottom: '1.5rem', padding: '0.875rem 1rem', background: 'var(--ff-surface2)', borderRadius: 10, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: form.color + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', border: `1px solid ${form.color}44` }}>
                            {form.icon}
                        </div>
                        <div>
                            <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{form.name || 'Category name'}</div>
                            <span className={`ff-badge ${form.type}`} style={{ marginTop: '0.2rem' }}>{form.type}</span>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
                        <button type="button" className="ff-btn ff-btn-ghost" onClick={onClose}>Cancel</button>
                        <button type="submit" className="ff-btn ff-btn-primary" disabled={saving}>
                            {saving ? <span className="ff-spin">⟳</span> : null}
                            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create category'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
