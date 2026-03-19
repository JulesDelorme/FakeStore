'use client';
import { createContext, useContext, useEffect, useState } from 'react';

const ViewHistoryContext = createContext();

export function ViewHistoryProvider({ children }) {
    const [history, setHistory] = useState([]);

    useEffect(() => {
        const saved = localStorage.getItem('viewHistory');
        if (saved) {
            setHistory(JSON.parse(saved));
        }
    }, []);

    const addToHistory = (productId) => {
        if (!productId) return;

        setHistory(prev => {
            const newHistory = [productId, ...prev.filter(id => id !== productId)].slice(0, 10); // Keep last 10
            localStorage.setItem('viewHistory', JSON.stringify(newHistory));
            return newHistory;
        });
    };

    return (
        <ViewHistoryContext.Provider value={{ history, addToHistory }}>
            {children}
        </ViewHistoryContext.Provider>
    );
}

export function useViewHistory(productId = null) {
    const context = useContext(ViewHistoryContext);
    if (!context) {
        throw new Error('useViewHistory must be used within a ViewHistoryProvider');
    }

    useEffect(() => {
        if (productId) {
            context.addToHistory(productId);
        }
    }, [productId]);

    return context;
}
