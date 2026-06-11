'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

export default function SearchFacets() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [filters, setFilters] = useState({
        q: searchParams.get('q') || '',
        category: searchParams.get('category') || '',
        minPrice: searchParams.get('minPrice') || '',
        maxPrice: searchParams.get('maxPrice') || ''
    });

    const updateFilter = (key, value) => {
        const newFilters = { ...filters, [key]: value };
        setFilters(newFilters);

        // Build query string
        const params = new URLSearchParams();
        if (newFilters.q) params.set('q', newFilters.q);
        if (newFilters.category) params.set('category', newFilters.category);
        if (newFilters.minPrice) params.set('minPrice', newFilters.minPrice);
        if (newFilters.maxPrice) params.set('maxPrice', newFilters.maxPrice);

        router.push(`/shop?${params.toString()}`);
    };

    return (
        <aside style={{ width: '250px', flexShrink: 0, paddingRight: 'var(--spacing-md)', position: 'sticky', top: 'var(--header-height, 100px)', height: 'fit-content' }}>
            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                <h4 style={{ borderBottom: '1px solid var(--color-border)', paddingBottom: '8px' }}>Recherche</h4>
                <input
                    type="text"
                    placeholder="Produit, réf..."
                    value={filters.q}
                    onChange={(e) => updateFilter('q', e.target.value)}
                    style={{
                        width: '100%',
                        padding: '8px',
                        backgroundColor: 'var(--color-bg-secondary)',
                        border: '1px solid var(--color-border)',
                        color: 'var(--color-text-primary)',
                        borderRadius: '4px',
                        marginTop: '8px'
                    }}
                />
            </div>

            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                <h4>Catégories</h4>
                <ul style={{ listStyle: 'none', color: 'var(--color-text-secondary)', marginTop: '8px' }}>
                    {['', 'Mobilier', 'Diagnostic', 'Hygiène', 'Mobilité'].map(cat => (
                        <li key={cat || 'all'} style={{ marginBottom: '4px' }}>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                                <input
                                    type="radio"
                                    name="category"
                                    checked={filters.category === cat}
                                    onChange={() => updateFilter('category', cat)}
                                    style={{ accentColor: 'var(--color-accent)' }}
                                />
                                {cat || 'Toutes'}
                            </label>
                        </li>
                    ))}
                </ul>
            </div>

            <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                <h4>Prix</h4>
                <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                    <input
                        type="number"
                        placeholder="Min"
                        value={filters.minPrice}
                        onChange={(e) => updateFilter('minPrice', e.target.value)}
                        style={{ width: '50%', padding: '4px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)' }}
                    />
                    <input
                        type="number"
                        placeholder="Max"
                        value={filters.maxPrice}
                        onChange={(e) => updateFilter('maxPrice', e.target.value)}
                        style={{ width: '50%', padding: '4px', background: 'var(--color-bg-secondary)', border: '1px solid var(--color-border)', color: 'var(--color-text-primary)' }}
                    />
                </div>
            </div>
        </aside>
    );
}
