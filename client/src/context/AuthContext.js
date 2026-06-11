'use client';
import { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const AuthContext = createContext();

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Restore non-sensitive user info (name, role, id) from localStorage for UI hydration.
        // The actual auth token lives in an httpOnly cookie — JS never touches it.
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try { setUser(JSON.parse(storedUser)); } catch { localStorage.removeItem('user'); }
        }
        setLoading(false);
    }, []);

    // Global 401 handler: when fetchAPI fires 'auth:expired' (cookie missing or expired),
    // silently clear the stale localStorage session and redirect to the login page.
    useEffect(() => {
        const onExpired = () => {
            setUser(null);
            localStorage.removeItem('user');
            // Use location.replace so the user can't go "back" to the protected page
            window.location.replace('/login?session=expired');
        };
        window.addEventListener('auth:expired', onExpired);
        return () => window.removeEventListener('auth:expired', onExpired);
    }, []);

    const login = async (email, password, rememberMe = false) => {
        try {
            const res = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ email, password, rememberMe }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            // 2FA required — tempToken is in an httpOnly cookie, no JS access needed
            if (data.requires2FA) {
                return { success: true, requires2FA: true };
            }

            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
            return { success: true, user: data.user };
        } catch (err) {
            return { success: false, error: err.message || 'Identifiants invalides' };
        }
    };

    const completeTwoFactorLogin = async (otp, rememberMe = false) => {
        try {
            const res = await fetch('/api/auth/2fa/complete-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ otp, rememberMe }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);
            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
            return { success: true, user: data.user };
        } catch (err) {
            return { success: false, error: err.message || 'Code 2FA incorrect' };
        }
    };

    const register = async (name, email, password) => {
        try {
            const res = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ name, email, password }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error);

            setUser(data.user);
            localStorage.setItem('user', JSON.stringify(data.user));
            return { success: true };
        } catch (err) {
            return { success: false, error: err.message || 'Erreur lors de l\'inscription' };
        }
    };

    const logout = async () => {
        try {
            await fetch('/api/auth/logout', {
                method: 'POST',
                credentials: 'include',
            });
        } catch { /* ignore network errors on logout */ }
        setUser(null);
        localStorage.removeItem('user');
        router.push('/');
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, completeTwoFactorLogin }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
