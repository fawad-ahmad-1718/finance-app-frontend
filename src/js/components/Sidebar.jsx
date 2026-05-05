import React from 'react';
import { useAuth } from '../hooks/useAuth';

const NAV = [
    { id: 'dashboard',    icon: '⬡',  label: 'Dashboard'     },
    { id: 'transactions', icon: '↕',  label: 'Transactions'  },
    { id: 'categories',   icon: '⊞',  label: 'Categories'    },
    { id: 'reports',      icon: '◈',  label: 'Reports'       },
];

export default function Sidebar({ active, onNav, open }) {
    const { user, logout } = useAuth();

    return (
        <aside className={`ff-sidebar${open ? ' open' : ''}`}>
            {/* Logo */}
            <div className="logo">
                <span style={{ fontSize: '1.4rem' }}>💸</span>
                <span>Finance<span style={{ color: 'var(--ff-primary)' }}>Flow</span></span>
            </div>

            {/* Nav */}
            <nav>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: 'var(--ff-muted)', padding: '0 0.875rem', marginBottom: '0.5rem' }}>
                    Menu
                </div>
                {NAV.map(n => (
                    <button
                        key={n.id}
                        className={`ff-nav-item${active === n.id ? ' active' : ''}`}
                        onClick={() => onNav(n.id)}
                    >
                        <span className="nav-icon">{n.icon}</span>
                        {n.label}
                    </button>
                ))}
            </nav>

            {/* User footer */}
            <div style={{ padding: '1rem', borderTop: '1px solid var(--ff-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.875rem' }}>
                    <div style={{
                        width: 36, height: 36, borderRadius: '50%',
                        background: 'linear-gradient(135deg, var(--ff-primary), var(--ff-success))',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: '0.875rem', fontWeight: 700, flexShrink: 0,
                    }}>
                        {user?.name?.[0]?.toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.875rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
                        <div style={{ color: 'var(--ff-muted)', fontSize: '0.75rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
                    </div>
                </div>
                <button className="ff-btn ff-btn-ghost" style={{ width: '100%', justifyContent: 'center', fontSize: '0.82rem', padding: '0.5rem' }} onClick={logout}>
                    ↩ Sign out
                </button>
            </div>
        </aside>
    );
}
