'use client';
import { useEffect } from 'react';

export function useViewHistory(productId) {
    useEffect(() => {
        if (!productId) return;

        const saved = localStorage.getItem('althea-history');
        let history = saved ? JSON.parse(saved) : [];

        // Remove if existing to move to top (recent)
        history = history.filter(id => id !== productId);

        // Add to front
        history.unshift(productId);

        // Limit to last 10 items
        if (history.length > 10) history.pop();

        localStorage.setItem('althea-history', JSON.stringify(history));
    }, [productId]);
}

export function getViewHistory() {
    if (typeof window === 'undefined') return [];
    try {
        const saved = localStorage.getItem('althea-history');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
}
