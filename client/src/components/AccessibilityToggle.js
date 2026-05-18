'use client';
import { useEffect, useState } from 'react';

export default function AccessibilityToggle() {
    const [enabled, setEnabled] = useState(false);

    // On mount, restore preference from localStorage
    useEffect(() => {
        const saved = localStorage.getItem('accessible-mode') === 'true';
        setEnabled(saved);
        if (saved) document.body.classList.add('accessible-mode');
    }, []);

    const toggle = () => {
        const next = !enabled;
        setEnabled(next);
        localStorage.setItem('accessible-mode', String(next));
        document.body.classList.toggle('accessible-mode', next);
    };

    return (
        <button
            onClick={toggle}
            aria-pressed={enabled}
            aria-label={enabled ? 'Désactiver le mode accessible' : 'Activer le mode accessible'}
            title={enabled ? 'Désactiver le mode accessible' : 'Activer le mode accessible'}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 10px',
                border: `1px solid ${enabled ? '#ffffff' : '#444'}`,
                borderRadius: '6px',
                background: enabled ? '#ffffff' : 'transparent',
                color: enabled ? '#000000' : '#999999',
                fontSize: '0.85rem',
                fontWeight: 500,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap',
            }}
        >
            <span aria-hidden="true" style={{ fontSize: '1rem' }}>
                {enabled ? '◉' : '◎'}
            </span>
            <span>Accessibilité</span>
        </button>
    );
}
