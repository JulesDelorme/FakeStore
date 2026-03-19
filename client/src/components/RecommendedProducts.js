'use client';
import { useState, useEffect } from 'react';
import { fetchAPI } from '@/lib/api';
import { getViewHistory } from '@/lib/history';
import ProductCard from '@/components/ProductCard';

export default function RecommendedProducts() {
    const [products, setProducts] = useState([]);

    useEffect(() => {
        const history = getViewHistory();
        const query = history.join(',');

        fetchAPI(`/products/recommendations?history=${query}`)
            .then(setProducts)
            .catch(err => console.error("Failed to load recommendations", err));
    }, []);

    if (products.length === 0) return null;

    return (
        <section className="container" style={{ padding: '60px 0', borderTop: '1px solid #222' }}>
            <h3 style={{ marginBottom: '30px', fontSize: '1.8rem' }}>Recommandés pour vous</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '20px' }}>
                {products.map(p => (
                    <ProductCard key={p.id} product={p} />
                ))}
            </div>
        </section>
    );
}
