import { useState, useCallback } from 'react';

let toastId = 0;

export function useToast() {
    const [toasts, setToasts] = useState([]);

    const add = useCallback((message, type = 'info', duration = 3500) => {
        const id = ++toastId;
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration);
    }, []);

    const success = useCallback((msg) => add(msg, 'success'), [add]);
    const error   = useCallback((msg) => add(msg, 'error'),   [add]);
    const info    = useCallback((msg) => add(msg, 'info'),     [add]);

    return { toasts, success, error, info };
}
