import React, { useState } from 'react';
import { AuthProvider, useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import ToastContainer from './Toast';
import Sidebar from './Sidebar';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import Dashboard from '../pages/Dashboard';
import Transactions from '../pages/Transactions';
import Categories from '../pages/Categories';
import Reports from '../pages/Reports';

function Inner() {
    const { user, loading } = useAuth();
    const toast             = useToast();
    const [page, setPage]   = useState('dashboard');
    const [pageExtra, setPageExtra] = useState(null);
    const [authView, setAuthView]   = useState('login');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const navigateTo = (p, extra = null) => {
        setPage(p);
        setPageExtra(extra);
        setSidebarOpen(false);
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'var(--ff-dark)' }}>
                <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '2rem', marginBottom: '0.75rem' }}>💸</div>
                    <div style={{ color: 'var(--ff-muted)', fontSize: '0.875rem' }}>
                        <span className="ff-spin" style={{ display: 'inline-block', marginRight: '0.5rem' }}>⟳</span>
                        Loading FinanceFlow…
                    </div>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <>
                {authView === 'login'
                    ? <LoginPage    onSwitch={() => setAuthView('register')} toast={toast} />
                    : <RegisterPage onSwitch={() => setAuthView('login')}    toast={toast} />
                }
                <ToastContainer toasts={toast.toasts} />
            </>
        );
    }

    const pages = {
        dashboard:    <Dashboard    toast={toast} onNav={navigateTo} />,
        transactions: <Transactions toast={toast} initialType={pageExtra} key={page + pageExtra} />,
        categories:   <Categories   toast={toast} />,
        reports:      <Reports      toast={toast} />,
    };

    return (
        <>
            <div className="ff-layout">
                {/* Mobile overlay */}
                {sidebarOpen && (
                    <div
                        onClick={() => setSidebarOpen(false)}
                        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 99, display: 'none' }}
                        className="d-md-none"
                    />
                )}

                <Sidebar active={page} onNav={navigateTo} open={sidebarOpen} />

                <main className="ff-main">
                    {/* Topbar */}
                    <div className="ff-topbar">
                        {/* Mobile hamburger */}
                        <button
                            className="d-md-none ff-btn ff-btn-ghost ff-btn-sm"
                            onClick={() => setSidebarOpen(o => !o)}
                            style={{ padding: '0.4rem 0.6rem', marginRight: '0.5rem' }}
                        >☰</button>

                        <div style={{ flex: 1, fontWeight: 700, fontSize: '0.95rem' }}>
                            {{ dashboard: 'Dashboard', transactions: 'Transactions', categories: 'Categories', reports: 'Reports' }[page]}
                        </div>

                        <button
                            className="ff-btn ff-btn-primary ff-btn-sm"
                            onClick={() => { setPage('transactions'); setPageExtra(null); }}
                        >
                            ＋ Add Transaction
                        </button>
                    </div>

                    {/* Page content */}
                    {pages[page] ?? pages.dashboard}
                </main>
            </div>

            <ToastContainer toasts={toast.toasts} />
        </>
    );
}

export default function App() {
    return (
        <AuthProvider>
            <Inner />
        </AuthProvider>
    );
}
