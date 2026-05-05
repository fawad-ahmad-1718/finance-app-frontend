import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const CURRENCIES = ['USD', 'EUR', 'GBP', 'PKR', 'INR', 'CAD', 'AUD', 'JPY', 'AED'];

export default function RegisterPage({ onSwitch, toast }) {
    const { register } = useAuth();
    const [form, setForm]     = useState({ name: '', email: '', password: '', password_confirmation: '', currency: 'USD' });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        if (form.password !== form.password_confirmation) {
            setErrors({ password_confirmation: ['Passwords do not match.'] });
            return;
        }
        setLoading(true);
        try {
            await register(form);
        } catch (err) {
            setErrors(err.errors ?? {});
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const field = (key, label, type = 'text', placeholder = '') => (
        <div style={{ marginBottom: '1rem' }}>
            <label className="ff-label">{label}</label>
            <input
                className="ff-input"
                type={type}
                placeholder={placeholder}
                value={form[key]}
                onChange={e => set(key, e.target.value)}
                required
            />
            {errors[key] && <div style={{ color: 'var(--ff-danger)', fontSize: '0.8rem', marginTop: '0.3rem' }}>{errors[key][0]}</div>}
        </div>
    );

    return (
        <div className="ff-auth">
            <div className="ff-auth-box">
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💸</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
                        Finance<span style={{ color: 'var(--ff-primary)' }}>Flow</span>
                    </div>
                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>Create your account</div>
                </div>

                <div className="ff-auth-card">
                    <h2 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', fontWeight: 700 }}>Get started</h2>

                    <form onSubmit={handleSubmit}>
                        {field('name',                  'Full name',           'text',     'Alex Johnson')}
                        {field('email',                 'Email address',       'email',    'you@example.com')}
                        {field('password',              'Password',            'password', '••••••••')}
                        {field('password_confirmation', 'Confirm password',    'password', '••••••••')}

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label className="ff-label">Currency</label>
                            <select className="ff-input" value={form.currency} onChange={e => set('currency', e.target.value)}>
                                {CURRENCIES.map(c => <option key={c} value={c}>{c}</option>)}
                            </select>
                        </div>

                        <button className="ff-btn ff-btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
                            {loading ? <span className="ff-spin">⟳</span> : null}
                            {loading ? 'Creating account…' : 'Create account'}
                        </button>
                    </form>

                    <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--ff-muted)' }}>
                        Already have an account?{' '}
                        <button onClick={onSwitch} style={{ background: 'none', border: 'none', color: 'var(--ff-primary-lt)', cursor: 'pointer', fontWeight: 600, fontFamily: 'var(--ff-font)', padding: 0 }}>
                            Sign in
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
