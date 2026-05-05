import React, { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser]       = useState(null);
    const [loading, setLoading] = useState(true);

    // On mount — check if already logged in (401 here is normal when not logged in)
    useEffect(() => {
        api.get('/me')
            .then(u => setUser(u))
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const login = async (email, password, remember = false) => {
        const data = await api.post('/login', { email, password, remember });

        // Safely extract user — handle both {user: {...}} and direct user object
        if (data && data.user && data.user.id) {
            setUser(data.user);
        } else if (data && data.id) {
            setUser(data);
        } else {
            // Fallback — fetch /me directly after login (Windows session delay fix)
            try {
                const me = await api.get('/me');
                if (me && me.id) setUser(me);
            } catch {
                // Small delay then retry — Windows session sometimes needs moment to persist
                await new Promise(resolve => setTimeout(resolve, 400));
                const me = await api.get('/me');
                if (me && me.id) setUser(me);
            }
        }
        return data;
    };

    const register = async (payload) => {
        const data = await api.post('/register', payload);

        if (data && data.user && data.user.id) {
            setUser(data.user);
        } else if (data && data.id) {
            setUser(data);
        } else {
            try {
                const me = await api.get('/me');
                if (me && me.id) setUser(me);
            } catch {
                await new Promise(resolve => setTimeout(resolve, 400));
                const me = await api.get('/me');
                if (me && me.id) setUser(me);
            }
        }
        return data;
    };

    const logout = async () => {
        try {
            await api.post('/logout');
        } catch {
            // ignore errors — clear user regardless
        }
        setUser(null);
    };

    const updateUser = (updated) => setUser(updated);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
