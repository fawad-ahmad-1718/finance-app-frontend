import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage({ onSwitch, toast }) {
    const { login } = useAuth();
    const [form, setForm]     = useState({ email: '', password: '', remember: false });
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrors({});
        setLoading(true);
        try {
            await login(form.email, form.password, form.remember);
        } catch (err) {
            setErrors(err.errors ?? { email: [err.message] });
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="ff-auth">
            <div className="ff-auth-box">
                {/* Logo */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>💸</div>
                    <div style={{ fontSize: '1.6rem', fontWeight: 800, letterSpacing: '-0.03em', color: 'var(--ff-text)' }}>
                        Finance<span style={{ color: 'var(--ff-primary)' }}>Flow</span>
                    </div>
                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
                        Personal Finance Tracker
                    </div>
                </div>

                <div className="ff-auth-card">
                    <h2 style={{ fontSize: '1.3rem', marginBottom: '1.5rem', fontWeight: 700 }}>
                        Welcome back
                    </h2>

                    <form onSubmit={handleSubmit}>
                        <div style={{ marginBottom: '1.1rem' }}>
                            <label className="ff-label">Email address</label>
                            <input
                                className="ff-input"
                                type="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={e => set('email', e.target.value)}
                                required
                            />
                            {errors.email && <div style={{ color: 'var(--ff-danger)', fontSize: '0.8rem', marginTop: '0.35rem' }}>{errors.email[0]}</div>}
                        </div>

                        <div style={{ marginBottom: '1.1rem' }}>
                            <label className="ff-label">Password</label>
                            <input
                                className="ff-input"
                                type="password"
                                placeholder="••••••••"
                                value={form.password}
                                onChange={e => set('password', e.target.value)}
                                required
                            />
                            {errors.password && <div style={{ color: 'var(--ff-danger)', fontSize: '0.8rem', marginTop: '0.35rem' }}>{errors.password[0]}</div>}
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem' }}>
                            <input
                                type="checkbox"
                                id="remember"
                                checked={form.remember}
                                onChange={e => set('remember', e.target.checked)}
                                style={{ accentColor: 'var(--ff-primary)', width: 16, height: 16 }}
                            />
                            <label htmlFor="remember" style={{ fontSize: '0.875rem', color: 'var(--ff-muted)', cursor: 'pointer' }}>
                                Remember me
                            </label>
                        </div>

                        <button className="ff-btn ff-btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
                            {loading ? <span className="ff-spin">⟳</span> : null}
                            {loading ? 'Signing in…' : 'Sign in'}
                        </button>
                    </form>

                    {/* Demo credentials */}
                    <div style={{ marginTop: '1.25rem', padding: '0.875rem', background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)', borderRadius: '10px', fontSize: '0.82rem' }}>
                        <div style={{ fontWeight: 700, marginBottom: '0.3rem', color: 'var(--ff-primary-lt)' }}>🔑 Demo account</div>
                        <div style={{ color: 'var(--ff-muted)' }}>Email: <span style={{ color: 'var(--ff-text)', fontFamily: 'var(--ff-mono)' }}>demo@finance.test</span></div>
                        <div style={{ color: 'var(--ff-muted)' }}>Password: <span style={{ color: 'var(--ff-text)', fontFamily: 'var(--ff-mono)' }}>password</span></div>
                    </div>

                    <div style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: 'var(--ff-muted)' }}>
                        Don't have an account?{' '}
                        <button onClick={onSwitch} style={{ background: 'none', border: 'none', color: 'var(--ff-primary-lt)', cursor: 'pointer', fontWeight: 600, fontFamily: 'var(--ff-font)', padding: 0 }}>
                            Register
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
