import React from 'react';

const ICONS = { success: '✓', error: '✕', info: 'ℹ' };

export default function ToastContainer({ toasts }) {
    if (!toasts.length) return null;
    return (
        <div className="ff-toast-container">
            {toasts.map(t => (
                <div key={t.id} className={`ff-toast ${t.type}`}>
                    <span style={{ fontWeight: 700, fontSize: '1rem' }}>{ICONS[t.type]}</span>
                    {t.message}
                </div>
            ))}
        </div>
    );
}
