'use client';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function AdminGuard({ children }) {
    const { user, loading } = useAuth();
    const useRouterRef = useRouter(); // Renamed to avoid confusion if needed, or just useRouter

    useEffect(() => {
        if (!loading) {
            if (!user || user.role !== 'ADMIN') {
                useRouterRef.push('/login');
            }
        }
    }, [user, loading, useRouterRef]);

    if (loading || !user || user.role !== 'ADMIN') {
        return <div style={{ minHeight: '80vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>Chargement...</div>;
    }

    return <>{children}</>;
}
